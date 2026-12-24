# Installe Lisungi quand la connexion abime les gros telechargements.
# Chaque fichier est repris la ou il s'est coupe, puis verifie (SHA-256).
#   powershell -ExecutionPolicy Bypass -File docker\installer.ps1
param(
  [string[]]$Images = @('mysql:8.4', 'php:8.3-fpm-alpine', 'node:22-alpine', 'nginx:stable-alpine'),
  [string]$Registre = 'https://registry-1.docker.io',
  [string]$Jetons = 'https://auth.docker.io',
  [string]$Dossier = (Join-Path ([IO.Path]::GetTempPath()) 'lisungi-images'),
  [switch]$SansDemarrer
)
$ProgressPreference = 'SilentlyContinue'
$racine = Split-Path $PSScriptRoot -Parent
$curl = 'curl'
if (Get-Command curl.exe -ErrorAction SilentlyContinue) { $curl = 'curl.exe' }
$accepte = 'Accept: application/vnd.oci.image.index.v1+json, application/vnd.docker.distribution.manifest.list.v2+json, application/vnd.oci.image.manifest.v1+json, application/vnd.docker.distribution.manifest.v2+json'

function Arreter($message) { Write-Host "`nARRET : $message" -ForegroundColor Red; exit 1 }

function Obtenir-Jeton($depot) {
  for ($n = 1; $n -le 20; $n++) {
    $r = & $curl -sS -m 60 "$Jetons/token?service=registry.docker.io&scope=repository:${depot}:pull"
    if ($LASTEXITCODE -eq 0) { try { $j = ($r | ConvertFrom-Json).token; if ($j) { return $j } } catch { } }
    Start-Sleep 3
  }
  Arreter 'Docker Hub ne repond pas. Verifie la connexion et relance.'
}

function Empreinte($fichier) { (Get-FileHash -LiteralPath $fichier -Algorithm SHA256).Hash.ToLower() }

# Telecharge un fichier designe par son empreinte, en reprenant apres chaque coupure.
function Prendre($depot, $genre, $empreinte, $taille, $cible) {
  if ((Test-Path $cible) -and (Empreinte $cible) -eq $empreinte) { return }
  $partiel = "$cible.partiel"
  $vides = 0
  for ($n = 1; $n -le 300; $n++) {
    $avant = 0
    if (Test-Path $partiel) { $avant = (Get-Item $partiel).Length }
    if ($avant -lt $taille) {
      $jeton = Obtenir-Jeton $depot
      & $curl -sS -f -L --connect-timeout 30 --speed-limit 1000 --speed-time 60 -C - -H "Authorization: Bearer $jeton" -H $accepte -o $partiel "$Registre/v2/$depot/$genre/sha256:$empreinte"
    }
    $apres = 0
    if (Test-Path $partiel) { $apres = (Get-Item $partiel).Length }
    if ($apres -ge $taille) {
      if ((Empreinte $partiel) -eq $empreinte) { Move-Item $partiel $cible -Force; return }
      Write-Host '    fichier abime, je le reprends a zero'
      Remove-Item $partiel -Force
      $vides++
    } elseif ($apres -gt $avant) {
      Write-Host ('    coupure a {0:N1} Mo sur {1:N1}, je continue...' -f ($apres / 1MB), ($taille / 1MB))
      $vides = 0
    } else { $vides++ }
    if ($vides -ge 15) { break }
    Start-Sleep 2
  }
  Arreter 'Un fichier refuse de se telecharger. Relance la meme commande : ce qui est deja pris est garde.'
}

# Le catalogue d'une image : on lit la version exacte, puis on la verifie.
function Prendre-Catalogue($depot, $version, $cible) {
  for ($n = 1; $n -le 20; $n++) {
    $jeton = Obtenir-Jeton $depot
    & $curl -sS -f -L -m 60 -H "Authorization: Bearer $jeton" -H $accepte -o $cible "$Registre/v2/$depot/manifests/$version"
    if ($LASTEXITCODE -eq 0) { try { return (Get-Content -Raw -LiteralPath $cible | ConvertFrom-Json) } catch { } }
    Start-Sleep 3
  }
  Arreter "Impossible de lire l'image $depot."
}

docker info *> $null
if ($LASTEXITCODE -ne 0) { Arreter 'Docker ne tourne pas. Ouvre Docker Desktop et attends Engine running.' }

$numero = 0
foreach ($image in $Images) {
  $numero++
  Write-Host "`n[$numero/$($Images.Count)] $image" -ForegroundColor Cyan
  docker image inspect $image *> $null
  if ($LASTEXITCODE -eq 0) { Write-Host '  deja installee'; continue }

  $nom, $version = $image -split ':'
  $depot = "library/$nom"
  $lieu = Join-Path $Dossier ($image -replace '[^a-z0-9.]', '-')
  $blobs = Join-Path (Join-Path $lieu 'blobs') 'sha256'
  New-Item -ItemType Directory -Force $blobs | Out-Null

  $index = Prendre-Catalogue $depot $version (Join-Path $Dossier 'catalogue.json')
  $choix = @($index.manifests | Where-Object { $_.platform.os -eq 'linux' -and $_.platform.architecture -eq 'amd64' })[0]
  if (-not $choix) { Arreter "Pas de version pour ce PC : $image" }

  $m = $choix.digest -replace '^sha256:', ''
  Prendre $depot 'manifests' $m $choix.size (Join-Path $blobs $m)
  $manifeste = Get-Content -Raw -LiteralPath (Join-Path $blobs $m) | ConvertFrom-Json

  $morceaux = @($manifeste.config) + @($manifeste.layers)
  $k = 0
  foreach ($b in $morceaux) {
    $k++
    Write-Host ('  morceau {0}/{1} ({2:N1} Mo)' -f $k, $morceaux.Count, ($b.size / 1MB))
    $e = $b.digest -replace '^sha256:', ''
    Prendre $depot 'blobs' $e $b.size (Join-Path $blobs $e)
  }

  $entree = '{"schemaVersion":2,"manifests":[{"mediaType":"' + $choix.mediaType + '","digest":"' + $choix.digest + '","size":' + $choix.size + ',"annotations":{"io.containerd.image.name":"docker.io/' + $depot + ':' + $version + '","org.opencontainers.image.ref.name":"' + $version + '"}}]}'
  $chemins = @($manifeste.layers | ForEach-Object { '"blobs/sha256/' + ($_.digest -replace '^sha256:', '') + '"' }) -join ','
  $ancien = '[{"Config":"blobs/sha256/' + ($manifeste.config.digest -replace '^sha256:', '') + '","RepoTags":["' + $image + '"],"Layers":[' + $chemins + ']}]'
  [IO.File]::WriteAllText((Join-Path $lieu 'index.json'), $entree)
  [IO.File]::WriteAllText((Join-Path $lieu 'manifest.json'), $ancien)
  [IO.File]::WriteAllText((Join-Path $lieu 'oci-layout'), '{"imageLayoutVersion":"1.0.0"}')

  Write-Host '  installation dans Docker...'
  $archive = "$lieu.tar"
  tar -cf $archive -C $lieu blobs index.json manifest.json oci-layout
  if ($LASTEXITCODE -ne 0) { Arreter 'Impossible de preparer le fichier (disque plein ?).' }
  docker load -i $archive
  if ($LASTEXITCODE -ne 0) { Arreter "Docker a refuse l'image $image." }
  docker image inspect $image *> $null
  if ($LASTEXITCODE -ne 0) { Arreter "L'image $image n'apparait pas dans Docker." }
  Remove-Item $archive -Force
  Remove-Item $lieu -Recurse -Force
}
Write-Host "`nToutes les images sont la." -ForegroundColor Green
if ($SansDemarrer) { exit 0 }

Set-Location $racine
if (-not (Test-Path '.env')) { Arreter 'Le fichier .env manque dans le dossier Lisungi.' }
for ($n = 1; $n -le 6; $n++) {
  Write-Host "`nConstruction du site, essai $n..." -ForegroundColor Cyan
  docker compose up -d --build
  if ($LASTEXITCODE -eq 0) {
    docker compose ps
    Write-Host "`nC'est pret : http://localhost:8080" -ForegroundColor Green
    exit 0
  }
  Start-Sleep 5
}
Arreter 'La construction bloque. Copie les 30 dernieres lignes a Claude.'
