# Etape 1 : construire le site
FROM node:22-alpine AS construction
WORKDIR /app
COPY web/package.json web/package-lock.json ./
# Le cache et les essais servent quand la connexion coupe : rien n'est repris a zero.
RUN --mount=type=cache,target=/root/.npm \
    for i in 1 2 3 4 5 6 7 8 9 10; do \
      npm ci --prefer-offline --no-audit --no-fund --fetch-retries=8 --maxsockets=3 && exit 0; \
      echo "Coupure, essai suivant..."; sleep 3; \
    done; exit 1
COPY web/next.config.ts web/tsconfig.json ./
COPY web/public ./public
COPY web/src ./src
# Relie le site au serveur PHP, au lieu d'afficher les exemples.
ENV NEXT_PUBLIC_SERVEUR=1
RUN npm run build

# Etape 2 : servir les fichiers
FROM nginx:stable-alpine
COPY docker/site.conf /etc/nginx/conf.d/default.conf
COPY --from=construction /app/out /usr/share/nginx/html
