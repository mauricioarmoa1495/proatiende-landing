# ProAtiende — Landing

Web de venta de ProAtiende (https://proatiende.com.ar). Sitio estático en HTML, CSS y JavaScript nativo, sin paso de compilación.

## Estructura

- `index.html`: la página completa.
- `css/`, `js/`, `fonts/`, `img/`: estilos, scripts, tipografías e imágenes.
- `robots.txt` y `sitemap.xml`: SEO.
- `Dockerfile` y `docker/nginx.conf`: imagen nginx para publicarla.

## Probarla en local

```sh
docker build -t proatiende/landing:actual .
docker run --rm -p 8080:80 proatiende/landing:actual
```

Abrir http://localhost:8080.

## Publicarla en el k3s

En el servidor, con el repositorio clonado:

```sh
git pull
docker build -t proatiende/landing:actual .
docker save proatiende/landing:actual | sudo k3s ctr images import -
kubectl -n proatiende rollout restart deployment/landing
```

El despliegue `landing` y el Ingress (`proatiende.com.ar` → landing) están en el repositorio de la aplicación (`k8s/landing.yaml` y `k8s/ingress.yaml`).
