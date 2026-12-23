# Etape 1 : construire le site
FROM node:22-alpine AS construction
WORKDIR /app
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/next.config.ts web/tsconfig.json ./
COPY web/public ./public
COPY web/src ./src
RUN npm run build

# Etape 2 : servir les fichiers
FROM nginx:stable-alpine
COPY docker/site.conf /etc/nginx/conf.d/default.conf
COPY --from=construction /app/out /usr/share/nginx/html
