# ProAtiende — Landing

Web de venta de ProAtiende (https://proatiende.com.ar). Sitio estático en HTML, CSS y JavaScript nativo, sin paso de compilación.

## Estructura

- `index.html`: la página completa.
- `css/`, `js/`, `fonts/`, `img/`: estilos, scripts, tipografías e imágenes.
- `robots.txt` y `sitemap.xml`: SEO.
- `Dockerfile` y `docker/nginx.conf`: imagen nginx para publicarla.

## Probarla en local

```sh
docker build -t proatiende/landing:local .
docker run --rm -p 8088:8080 proatiende/landing:local
```

Abrir http://localhost:8088. Sin Docker alcanza con un servidor estático (`python -m http.server 8088`), pero sin las cabeceras de `docker/nginx.conf`.

## Publicarla en el k3s

Igual que el resto de ProAtiende: push a `main` del proyecto GitLab `consult/proatiende-landing` y el pipeline
(`.gitlab-ci.yml`) construye la imagen con Kaniko, la sube al registry interno y la fija por digest en el Deployment
`consultorio-landing` del namespace `consultorio`.

El Deployment, su Service y la ruta `proatiende.com.ar` del edge (`www.` redirige al raíz) están en el repositorio de la
API: `consultorio-api/deploy/k8s/landing.yaml` y `consultorio-api/deploy/edge/nginx.conf`.

La política de seguridad de contenido (CSP) de `docker/nginx.conf` solo permite recursos propios: si se agrega un
script, fuente o imagen externa, hay que sumarlo ahí.
