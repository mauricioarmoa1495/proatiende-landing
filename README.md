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

## WhatsApp

Los botones de WhatsApp están ocultos mientras `data-whatsapp` (en el `<body>` de `index.html`) esté vacío. Para
mostrarlos alcanza con cargar ahí el número con código de país y área, solo dígitos: `54911XXXXXXXX`.

## Publicarla en el k3s

Igual que el resto de ProAtiende: push a `main` del proyecto GitLab `consult/proatiende-landing` y el pipeline
(`.gitlab-ci.yml`) construye la imagen con Kaniko, la sube al registry interno y la fija por digest en el Deployment
`consultorio-landing` del namespace `consultorio`.

El Deployment y el Service están en `k8s/landing.yaml`: se aplican a mano una sola vez y después el CI solo cambia la
imagen. La primera vez, en la VM:

```sh
kubectl apply -f k8s/landing.yaml
```

El pod queda en ImagePullBackOff hasta que corre el pipeline (o reintentar su job `deploy`).

Lo compartido con el resto de ProAtiende está en el repositorio de la API (`consultorio-api/deploy`): la ruta
`proatiende.com.ar` del edge (`www.` redirige al raíz), la NetworkPolicy que deja pasar al edge y el permiso del CI para
desplegar `consultorio-landing`. Tiene que estar aplicado antes del primer deploy.

La política de seguridad de contenido (CSP) de `docker/nginx.conf` solo permite recursos propios: si se agrega un
script, fuente o imagen externa, hay que sumarlo ahí.
