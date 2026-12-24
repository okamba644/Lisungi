# Serveur PHP de Lisungi : aucune dépendance à installer.
FROM php:8.3-fpm-alpine
RUN docker-php-ext-install pdo_mysql \
 && mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY docker/api.ini /usr/local/etc/php/conf.d/lisungi.ini
WORKDIR /app
COPY api ./
RUN mkdir -p /donnees && chown www-data:www-data /donnees && chmod 700 /donnees
VOLUME /donnees
