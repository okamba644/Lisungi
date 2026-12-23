// Montre le site construit (dossier `out`) aux téléphones du même Wi-Fi.
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { networkInterfaces } from "node:os";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = resolve(fileURLToPath(new URL("./out", import.meta.url)));
const PORT = Number(process.env.PORT ?? 3000);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".woff2": "font/woff2",
};
const fichier = (chemin) => {
  const f = resolve(join(RACINE, chemin));
  if (f !== RACINE && !f.startsWith(RACINE + sep)) return; // jamais en dehors du site
  const infos = statSync(f, { throwIfNoEntry: false });
  if (infos?.isDirectory()) return fichier(join(chemin, "index.html"));
  return infos ? f : undefined;
};

createServer((demande, reponse) => {
  let trouve;
  try {
    trouve = fichier(decodeURIComponent(demande.url.split("?")[0]));
  } catch {
    trouve = undefined;
  }
  const f = trouve ?? fichier("/404.html");
  if (!f) return reponse.writeHead(404).end();
  reponse.writeHead(trouve ? 200 : 404, { "Content-Type": TYPES[extname(f)] ?? "application/octet-stream" });
  createReadStream(f).pipe(reponse);
}).listen(PORT, "0.0.0.0", () => {
  const adresses = Object.values(networkInterfaces()).flat().filter((i) => i && i.family === "IPv4" && !i.internal);
  console.log("\nLe site est prêt. Sur ton téléphone (même Wi-Fi), ouvre :\n");
  for (const { address } of adresses) console.log(`   http://${address}:${PORT}`);
  console.log("\nLaisse cette fenêtre ouverte. Ctrl + C pour arrêter.\n");
});
