# Serveur PHP de Lisungi : aucune dépendance à installer.
FROM php:8.3-fpm-alpine
# Un outil a la fois, avec plusieurs essais, pour les connexions qui coupent.
RUN essayer() { for i in $(seq 1 20); do "$@" && return 0; sleep 3; done; return 1; }; \
    set -e; \
    for outil in $PHPIZE_DEPS; do essayer apk add --no-cache "$outil"; done; \
    essayer docker-php-ext-install pdo_mysql; \
    apk del --no-network $PHPIZE_DEPS; \
    php -m | grep -q pdo_mysql; \
    mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY docker/api.ini /usr/local/etc/php/conf.d/lisungi.ini
WORKDIR /app
COPY api ./
RUN mkdir -p /donnees && chown www-data:www-data /donnees && chmod 700 /donnees
VOLUME /donnees
# Met la base a niveau, puis demarre le serveur.
CMD ["sh", "-c", "php maj-base.php && exec php-fpm"]
