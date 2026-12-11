# Manual Maestro de Infraestructura — FaroLab (Orange Pi + Kali Linux)

Este manual explica **qué hace cada pieza**, **por qué está diseñada así**, **dónde tocar cuando quieras cambiar algo** y **cómo operar y diagnosticar** la plataforma en tu Orange Pi.

---

## 1. Mapa completo de archivos (qué es cada uno y para qué sirve)

| Archivo | Qué es | Para qué sirve |
|---|---|---|
| [web/Dockerfile](../web/Dockerfile) | Receta de imagen Docker *multi-stage* | Compila Angular 21 en Node 22 (etapa 1) y copia solo el resultado estático a Nginx Alpine sin root (etapa 2). |
| [web/.dockerignore](../web/.dockerignore) | Lista de exclusión de Docker | Evita copiar `node_modules`, `dist` o `.git` al contexto de build (ahorra cientos de MB y acelera el build en ARM64). |
| [web/nginx/default.conf](../web/nginx/default.conf) y [cabeceras-seguridad.conf](../web/nginx/cabeceras-seguridad.conf) | Configuración del servidor web interno (va DENTRO de la imagen) | Sirve la SPA en el puerto `8080`, activa `gzip`, define caché, cabeceras de seguridad en cada ruta y expone `/healthz`. Al ir en la imagen, funciona igual en Docker Compose y en Kubernetes. |
| [infra/caddy/Caddyfile](caddy/Caddyfile) | Configuración del *reverse proxy* público | Recibe tráfico en `:80/:443`, comprime (`zstd`/`gzip`), emite logs JSON, reenvía a `web:8080` y publica sus métricas en el puerto interno `:2020` (el API de administración `:2019` queda cerrado). |
| [infra/docker-compose.yml](docker-compose.yml) | Orquestador de los 6 contenedores | Define servicios, red aislada `farolab-net`, volúmenes persistentes, *healthchecks* y límites de RAM. |
| [infra/prometheus/prometheus.yml](prometheus/prometheus.yml) | Configuración de recolección de métricas | Indica a Prometheus qué objetivos *scrapear* cada 15 segundos (`node-exporter`, `cadvisor`, `caddy`). |
| [infra/prometheus/reglas.yml](prometheus/reglas.yml) | Alertas | Temperatura alta (la placa no tiene ventilador), disco casi lleno, memoria baja, objetivos caídos y errores 5xx. |
| [infra/grafana/provisioning/](grafana/provisioning/) y [infra/grafana/dashboards/orangepi.json](grafana/dashboards/orangepi.json) | Aprovisionamiento automático de Grafana | Conecta Grafana con Prometheus y carga el tablero «Orange Pi · FaroLab» (temperatura, CPU, RAM, disco, red, contenedores y tráfico de la página). |
| [infra/.env.example](.env.example) | Plantilla de variables (sin claves) | Muestra qué variables existen. El `.env` real vive FUERA del repositorio, en `~/.config/farolab/.env` del usuario `deploy`; si no existe, el CD lo crea con una contraseña aleatoria. |
| [infra/scripts/bootstrap-orangepi.sh](scripts/bootstrap-orangepi.sh) | Script de aprovisionamiento inicial en Kali | Instala Docker, crea el usuario `deploy`, configura el firewall `ufw` y activa `fail2ban`. |
| [.github/workflows/cd-orangepi.yml](../.github/workflows/cd-orangepi.yml) | Pipeline de despliegue continuo (CD) | En cada `push` a `main`: GitHub valida, prueba y compila la imagen (arm64 + amd64) y la publica en GHCR; después la Orange Pi solo la descarga, reinicia la pila y verifica `/healthz`. |
| [infra/GUIA_ORANGE_PI_KALI.md](GUIA_ORANGE_PI_KALI.md) | Guía rápida de puesta en marcha | Pasos ordenados para la primera instalación en la placa. |

---

## 2. Cómo viajan el tráfico y las métricas

### A. Flujo de una petición web (usuario → página)
1. El usuario en la LAN abre `http://IP_ORANGE_PI:8888/curso/electronica-i/6`.
2. **Firewall:** ojo, los puertos que publica Docker (`8888`, `3001`) no pasan por `ufw`; Docker crea sus propias reglas. `ufw` protege los servicios instalados directamente en la placa. Por eso Prometheus se publica solo en `127.0.0.1`.
3. **Caddy (`farolab-proxy`, puerto 8888 → 80 interno)** recibe la petición, registra el acceso en JSON y hace `reverse_proxy web:8080` por la red interna Docker `farolab-net`.
4. **Nginx (`farolab-web`, puerto 8080)** busca el archivo en `/usr/share/nginx/html`. Como `/curso/electronica-i/6` es una ruta de Angular (no un archivo físico), `try_files $uri $uri/ /index.html` devuelve `index.html`, y Angular carga luego el Markdown y los SVGs desde `/content/...`.

### B. Flujo de observabilidad (hardware/contenedores → dashboards)
1. **`node-exporter`** (con la red del host, para ver las interfaces reales) lee `/proc` y `/sys` del host para medir CPU, RAM, red, disco y temperatura de la Orange Pi.
2. **`cadvisor`** inspecciona `/var/lib/docker` para medir CPU y RAM de cada contenedor por separado.
3. **`caddy:2020`** (puerto interno) expone contadores HTTP (peticiones, códigos de estado, latencias).
4. **Prometheus (`127.0.0.1:9090`, solo local)** consulta a los tres cada `15s`, evalúa las alertas de `reglas.yml` y guarda la serie temporal en el volumen `prometheus_data` (retención máxima `7d`).
5. **Grafana (`:3001` en la LAN)** consulta a Prometheus y muestra el tablero aprovisionado.

---

## 3. Por qué se diseñó así (decisiones de arquitectura)

- **Build *multi-stage* en `web/Dockerfile`:** Compilar Angular requiere Node.js (~400+ MB), pero servir archivos estáticos solo necesita Nginx Alpine (~45 MB). Separarlos reduce espacio en la microSD/eMMC y elimina herramientas de compilación de producción (menor superficie de ataque).
- **Usuario no-root (`nginx` en contenedor, `deploy` en host):** Si alguien comprometiera el proceso Nginx, no tendría permisos de `root` dentro ni fuera del contenedor.
- **Caddy delante de Nginx:** Nginx es rapidísimo sirviendo archivos estáticos; Caddy simplifica TLS automático (Let's Encrypt con 1 línea si luego conectas un dominio), logs JSON listos para analizar y métricas Prometheus nativas.
- **Límites de RAM (`deploy.resources.limits.memory`) y retención `7d`:** Una Orange Pi tiene memoria y almacenamiento limitados (especialmente si usa microSD). Sin límites, Grafana o Prometheus podrían agotar la RAM o llenar la tarjeta con métricas históricas.
- **Compilar en GitHub, desplegar en la placa:** GitHub compila la imagen con sus equipos (Angular se compila una vez, sin emular ARM, porque el resultado no depende del procesador) y la publica en GHCR. La Orange Pi, que no tiene ventilador, solo descarga la imagen: no compila ni instala dependencias.
- **Self-Hosted Runner en ARM64:** la placa escucha a GitHub por salida HTTPS (sin abrir puertos en tu router) y aplica el despliegue localmente.

---

## 4. Dónde y cómo hacer cambios (recetario práctico)

### Caso 1 · Actualizar cursos, textos, estilos o código Angular
- **Dónde:** `web/public/content/` (cursos y SVGs) o `web/src/` (componentes Angular).
- **Cómo:** Edita, valida localmente (`npm run validate:content && npm test -- --watch=false`) y haz `git push origin main`.
- **Qué pasa:** El workflow `.github/workflows/cd-orangepi.yml` detecta cambios en `web/**`, actualiza `farolab-web` en la Orange Pi y valida `/healthz` automáticamente.

### Caso 2 · Publicar con un dominio propio y HTTPS automático
- **Dónde:** `infra/caddy/Caddyfile`
- **Cómo:** Cambia `:80 {` por `tu-dominio.duckdns.org {` (apuntando el DNS a tu IP pública y abriendo puertos `80` y `443` en el router hacia la Orange Pi).
- **Aplicar:** `docker compose -f infra/docker-compose.yml restart caddy`
- **Resultado:** Caddy obtiene y renueva el certificado TLS de Let's Encrypt automáticamente.

### Caso 3 · Cambiar tiempos de caché o cabeceras HTTP
- **Dónde:** `web/nginx/default.conf` (y `web/nginx/cabeceras-seguridad.conf` para las cabeceras, que se incluyen en cada `location`)
- **Por qué:** Si actualizas archivos Markdown/SVG con mucha frecuencia y no quieres esperar 10 minutos de caché en el navegador, cambia `expires 10m;` en `location /content/` por `expires 1m;` o `no-cache`.
- **Aplicar:** `docker compose -f infra/docker-compose.yml restart web`

### Caso 4 · Ajustar RAM si tu Orange Pi tiene poca memoria (1 GB) o mucha (4–8 GB)
- **Dónde:** `infra/docker-compose.yml` (sección `deploy.resources.limits.memory`).
- **Si tienes 1 GB de RAM:** Puedes comentar temporalmente `cadvisor` (consume ~192 MB) y `grafana` cuando no estés midiendo, o usar `128M` en `web` y `192M` en `prometheus`.
- **Aplicar:** `docker compose --env-file ~/.config/farolab/.env -f infra/docker-compose.yml up -d --remove-orphans`

### Caso 5 · Cambiar la contraseña de Grafana
- **Dónde:** `~/.config/farolab/.env` del usuario `deploy` (en la Orange Pi, nunca en el repo). El siguiente despliegue aplica la clave nueva con `grafana cli admin reset-admin-password`.
- **Cómo:** Edita `GRAFANA_ADMIN_PASSWORD` y recrea solo Grafana:
  ```bash
  docker compose --env-file ~/.config/farolab/.env -f infra/docker-compose.yml up -d --force-recreate grafana
  ```

### Caso 6 · Agregar un nuevo servicio (ej. API Node/FastAPI o base de datos PostgreSQL)
1. **En `infra/docker-compose.yml`:** Agrega el nuevo servicio (ej. `api`) conectado a `networks: [farolab-net]`. Si usa DB, monta un volumen nombrado para persistencia.
2. **En `infra/caddy/Caddyfile`:** Enruta `/api/*` al nuevo servicio antes del `reverse_proxy web:8080`:
   ```caddyfile
   handle /api/* {
       reverse_proxy api:3001
   }
   ```
3. **En `infra/prometheus/prometheus.yml`:** Agrega el *job* de métricas del nuevo servicio si expone `/metrics`.
4. **Aplicar:** `docker compose --env-file ~/.config/farolab/.env -f infra/docker-compose.yml up -d --build`

### Caso 7 · Cambiar qué hace el pipeline CI/CD
- **Dónde:** `.github/workflows/cd-orangepi.yml` (despliegue en placa) y `.github/workflows/ci.yml` (pruebas en la nube de GitHub).
- **Ejemplo:** Si quieres que el despliegue también corra pruebas E2E de Playwright en la placa o envíe una notificación a Discord/Telegram al terminar, añade un *step* después de `Post-deploy smoke test`.

---

## 5. Operación diaria y solución de fallos (Runbook)

### Comandos esenciales en la Orange Pi (como usuario `deploy`)
```bash
cd /opt/farolab

# Ver estado de todos los contenedores y healthchecks
docker compose -f infra/docker-compose.yml ps

# Ver consumo real de CPU y RAM de cada contenedor
docker stats --no-stream

# Ver logs en vivo (de todos o de un servicio puntual)
docker compose -f infra/docker-compose.yml logs -f --tail=100
docker compose -f infra/docker-compose.yml logs -f caddy

# Reconstruir manualmente tras un cambio local
docker compose --env-file ~/.config/farolab/.env -f infra/docker-compose.yml up -d --build

# Apagar todo limpiamente (conserva volúmenes de Grafana y Prometheus)
docker compose -f infra/docker-compose.yml down
```

### Diagnóstico rápido de problemas comunes

| Síntoma | Causa probable | Cómo verificar y resolver |
|---|---|---|
| La web responde `502 Bad Gateway` | `farolab-web` está arrancando o falló | `docker compose -f infra/docker-compose.yml logs web` y `curl -i http://127.0.0.1:8888/healthz`. |

### Migrar una instalación anterior

El despliegue automático copia `~/.config/imperial-book/.env` a `~/.config/farolab/.env` si la nueva ruta todavía no existe. En instalaciones manuales, copia ese archivo con sus permisos antes de levantar la pila nueva. Conserva el checkout antiguo y no elimines volúmenes Docker hasta validar que FaroLab responde correctamente; esta guía no ejecuta cambios en la Orange Pi.
| No abre desde tu Mac (`Connection refused`) | UFW bloqueó el puerto o Caddy no corre | En la placa: `docker compose -f infra/docker-compose.yml ps` y `ss -tulpn | grep 8888`. |
| `docker build` muy lento o falla por RAM (solo si compilas en la placa con `--build`) | Orange Pi con poca RAM compilando Angular | Crea un *swapfile* de 2 GB temporal (`sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile`). |
| Se llena el disco / microSD | Imágenes viejas de Docker acumuladas | Ejecuta `docker system df` y limpia con `docker image prune -af` (no borra volúmenes activos). |
| El *runner* de GitHub aparece *Offline* | El servicio `actions.runner` se detuvo | En `/opt/actions-runner`: `sudo ./svc.sh status` y `sudo ./svc.sh restart`. |
| Un cambio rompió producción | Bug en el último commit en `main` | Desde tu Mac: `git revert HEAD && git push origin main` — el runner redesplegará la versión anterior automáticamente. |
