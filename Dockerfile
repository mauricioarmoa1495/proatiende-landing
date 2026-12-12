# proatiende-landing: sitio estatico servido por nginx (sin build).
# Imagen base como ARG: el CI la pasa desde el espejo del registry interno
# (10.10.9.17:5050/consult/imagenes-base, fijada por digest); en local queda la publica.
# Version fija; REVISAR al instalar (ultima 1.x de nginx-unprivileged, la misma que panel y app).
ARG NGINX_IMAGE=nginxinc/nginx-unprivileged:1.28.0-alpine

# Corre como uid 101 en 8080.
FROM ${NGINX_IMAGE}
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY css/ /usr/share/nginx/html/css/
COPY fonts/ /usr/share/nginx/html/fonts/
COPY img/ /usr/share/nginx/html/img/
COPY js/ /usr/share/nginx/html/js/
COPY index.html robots.txt sitemap.xml /usr/share/nginx/html/
EXPOSE 8080
