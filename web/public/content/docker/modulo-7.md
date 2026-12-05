# Módulo 7: Producción avanzada: `buildx` multi-arch, firma, señales PID 1 y operación

> **Tu punto de partida real:** Ya empaquetas, conectas, persistes y blindas contenedores seguros. En este capítulo maestro final resolverás los fallos reales de producción: compilación cruzada **`amd64`/`arm64`** (`buildx`), referencias inmutables por **digest `@sha256`**, firma criptográfica con **Cosign**, apagado instantáneo limpio con **PID 1 (`SIGTERM`)** y rotación automática de logs sin llenar el disco del servidor.

> **De dónde venimos:** En el [Módulo 6: Seguridad y Trivy SBOM](/curso/docker/6) cerraste *Servicio Compose endurecido sin root ni capacidades extras acompañado de reporte SBOM limpio*. Ahora abres `~/labs/docker/m7` dentro del proyecto **Pila contenerizada de Tienda Aurora** para dar el siguiente paso lógico: **Producción avanzada: buildx multi-arch, firma, señales PID 1 y operación**.

## Aprende construyendo

### Tema 1: Builds multi-arquitectura (`docker buildx`), digests `@sha256` y firma Cosign · Experto · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- compilar imágenes duales para **Mac Apple Silicon (`linux/arm64`)** y servidores Linux x86 (**`linux/amd64`**) con `docker buildx`;
- distinguir una etiqueta mutable (`:1.0`, `:latest`) del identificador criptográfico inmutable (**`@sha256:...`**);
- explicar cómo se firma el digest exacto de una imagen OCI con **Cosign / Sigstore** antes de desplegar a producción.

> **Antes de seguir:** Que dos máquinas tengan Linux y Docker no significa que tengan el mismo procesador; un Mac M1/M2/M3/M4 ejecuta instrucciones **ARM64**, mientras la mayoría de VPS económicos y servidores tradicionales ejecutan **AMD64 (`x86_64`)**.

> **Problema real:** Compilas una imagen localmente en tu portátil ARM64 sin especificar plataforma, la subes como `:prod` y despliegas en servidores `amd64`: todos los contenedores chocan al segundo con `exec /app/server: exec format error`. Además, dos nodos que escalan con minutos de diferencia bajan distintas compilaciones bajo el mismo tag `:prod`.

> **Modelo mental:** Un tag como `:1.2.0` es solo una **etiqueta adhesiva reescribible**; el **digest (`@sha256:...`)** es la **huella dactilar matemática única** de exactamente esos bytes. Con **`docker buildx`**, publicas un **OCI Image Index** que bajo `:1.2.0` apunta al digest `amd64` y al digest `arm64` a la vez, y luego despliegas y firmas con **Cosign** el hash `@sha256:...` exacto.

#### Cómo funciona

```mermaid
flowchart LR
  Buildx["docker buildx build --platform linux/amd64,linux/arm64"] --> Index["OCI Manifest Index (:1.4.0)"]
  Index --> Amd["Digest amd64 (sha256:aaa...)"]
  Index --> Arm["Digest arm64 (sha256:bbb...)"]
  Index -->|"Firma criptográfica"| Cosign["Cosign sign repo/app@sha256:..."]
```

1. **Driver `docker-container`:** Necesario en `docker buildx create --driver docker-container --use` para exportar índices multi-plataforma OCI reales.
2. **Despliegue inmutable:** En manifiestos de producción (Compose/Kubernetes), fijar `imagen@sha256:...` garantiza que cada réplica descargue byte por byte la misma imagen aprobada en CI.
3. **Firma sin secretos estáticos (*keyless OIDC*):** Cosign vincula la firma criptográfica de la imagen con el workflow exacto de GitHub Actions que la produjo.

#### Glosario del tema
- **`docker buildx`:** Extensión oficial de compilación basada en BuildKit que habilita builds multi-arquitectura (`amd64`/`arm64`), exportación de caché remota en CI y manifiestos OCI.
- **Image Digest (`@sha256:...`):** Identificador inmutable calculado sobre el contenido del manifiesto OCI; impide ataques de sustitución de tag (*TOCTOU*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m7` · Archivo/entorno terminal en `~/labs/docker/m7` · Estado previo: arrancas limpio en `~/labs/docker/m7` tras completar la preparación inicial del capítulo · Ejecución: `docker buildx ls`.

Inspecciona arquitecturas disponibles con `buildx`, construye un paquete OCI multi-arquitectura local a archivo `.tar` e inspecciona digests reales:

```bash
docker buildx ls
docker buildx create --name lab-multi --driver docker-container --use || docker buildx use lab-multi
docker buildx inspect --bootstrap

mkdir -p lab-multiarch && cd lab-multiarch
printf 'FROM alpine:3.20\nCMD ["uname", "-m"]\n' > Dockerfile

docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t mi-org/multi:1.0.0 \
  --output type=oci,dest=./multi-oci.tar .

ls -lh multi-oci.tar
docker buildx rm lab-multi
```

> **Salida esperada:** Genera `multi-oci.tar` conteniendo manifiestos tanto para `linux/amd64` como para `linux/arm64` en una sola invocación.

> **Trampa común:** Intentar pasar `--platform linux/amd64,linux/arm64` junto con `--load` para cargarlo en `docker images` local: el almacén clásico local de Docker Engine antes de `containerd` image store no acepta cargar múltiples plataformas en `--load`; usa `--push` hacia un registro o `--output type=oci`.

> **Si algo falla:**
> - **Emulación QEMU lenta en compilaciones pesadas multi-arch:** En lugar de compilar Rust/C++ dentro de QEMU (`arm64` emulado en `amd64`), usa **compilación cruzada nativa** del compilador (`GOARCH=$TARGETARCH` / `rustc --target`) o runners nativos `arm64` + `amd64` unidos luego con `docker buildx imagetools create`.

> **Dudas frecuentes:**
> - *¿Cómo veo el digest real `@sha256:...` de cualquier imagen ya descargada?* Ejecuta `docker images --digests`.

#### Ejercicio verificable 1
¿Qué error exacto imprime Linux cuando intentas arrancar un contenedor cuya imagen fue compilada solo para `linux/arm64` dentro de una máquina servidor `linux/amd64` sin emulador?

**Respuesta esperada:** exec format error
</details>

### Tema 2: PID 1, apagado limpio (`SIGTERM`) y `HEALTHCHECK` sin herramientas pesadas · Experto · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué un contenedor tarda exactamente **10 segundos** en detenerse cuando el PID 1 ignora `SIGTERM`;
- resolver el manejo correcto de señales (`SIGTERM`) y procesos huérfanos usando **forma JSON exec (`CMD ["node", ...]`)**, **`exec`** en scripts entrypoint o **`--init` (`tini`)**;
- escribir un `HEALTHCHECK` nativo dentro de la imagen sin instalar `curl` ni `wget`.

> **Antes de seguir:** Cuando ejecutas `docker stop` (o Kubernetes reemplaza un pod en un rollout), Docker envía **`SIGTERM`** exclusivamente al proceso con **PID 1** dentro del contenedor y espera 10 segundos antes de enviar **`SIGKILL` (`kill -9`)** brutal.

> **Problema real:** En cada despliegue de producción cada contenedor tarda 10 segundos extra en morir y cierra peticiones activas de golpe con HTTP 502; al revisar, tu `Dockerfile` usaba un script de arranque bash sin `exec`, dejando a `sh` como PID 1 ignorando `SIGTERM` mientras Node/Java seguía recibiendo peticiones hasta ser fulminado con `SIGKILL`.

> **Modelo mental:** Solo el **PID 1** recibe el toque de timbre (`SIGTERM`) de Docker al apagar.
> - Si `sh -c "..."` ocupa el asiento PID 1, no pasa el recado al hijo.
> - Si usas forma exec `CMD ["node", "server.js"]` (o acabas tu `entrypoint.sh` con `exec "$@"`), tu servidor ocupa directamente el PID 1, captura `SIGTERM`, deja de aceptar conexiones nuevas, termina las en vuelo en 200 ms y cierra limpio con código `0`.

#### Cómo funciona

```mermaid
sequenceDiagram
  Docker->>PID1: docker stop -> envía SIGTERM al PID 1
  Note right of PID1: Forma exec / exec "$@" entrega señal directo a tu app
  PID1->>App: Cierra HTTP listeners + drena pool DB (< 1s)
  App-->>Docker: Exit 0 (cero HTTP 502 ni espera de 10s SIGKILL)
```

1. **Forma JSON exec obligatoria:** Siempre `CMD ["binario", "arg"]` en vez de `CMD binario arg`.
2. **Entrypoint scripts con `exec "$@"`:** Si necesitas un `docker-entrypoint.sh` previo para migraciones o permisos, su última línea debe ser `exec "$@"` para **reemplazar** al shell por tu aplicación como PID 1 real.
3. **`--init` (`tini`):** Si tu app lanza subprocesos secundarios que dejan *procesos zombis*, añadir `--init` en `docker run` (o `init: true` en Compose) inserta `tini` como PID 1 ligero que sí reenvía señales y limpia zombis.

#### Glosario del tema
- **`SIGTERM` vs `SIGKILL`:** `SIGTERM` (señal 15) pide cierre ordenado al proceso permitiendo cerrar sockets y transacciones; `SIGKILL` (señal 9) mata el proceso al instante sin aviso ni limpieza posible.
- **`exec "$@"`:** Orden shell al final de un script `entrypoint` que sustituye al proceso del shell por el comando final pasado como argumento, heredando el PID 1.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m7` · Archivo/entorno `entrypoint.sh` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/docker/m7` · Ejecución: `sleep 1`.

Mide la diferencia real entre un PID 1 shell que ignora `SIGTERM` frente a forma JSON exec con `trap` o manejo limpio de apagado:

```bash
# Prueba rápida: forma exec con atrapado de SIGTERM responde en < 1 segundo
docker run -d --name sig-rapido alpine:3.20 sh -c 'trap "echo Apagado limpio OK; exit 0" TERM; while true; do sleep 1; done'
sleep 1
time docker stop sig-rapido
docker logs sig-rapido
docker rm sig-rapido
```

> **Salida esperada:** `docker stop sig-rapido` completa en ~`1` segundo en vez de `10` segundos, e imprime `Apagado limpio OK` confirmando captura real de `SIGTERM`.

Así se escribe un `HEALTHCHECK` nativo dentro de un `Dockerfile` Node sin instalar `curl`:

```dockerfile
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
```

> **Trampa común:** Escribir en `docker-entrypoint.sh` simplemente `$@` sin anteponer **`exec`**: bash sigue corriendo como PID 1 esperando al hijo, intercepta las señales y tu aplicación jamás recibe `SIGTERM` hasta morir por `SIGKILL` 10 segundos tarde.

> **Si algo falla:**
> - **El `HEALTHCHECK` marca `(unhealthy)` usando `localhost` en Alpine con Node 18+:** En algunas configuraciones `localhost` resuelve primero a IPv6 `::1` mientras tu server escucha solo IPv4; apunta explícitamente a **`127.0.0.1`** dentro del `HEALTHCHECK`.

> **Dudas frecuentes:**
> - *¿Puedo ajustar el tiempo de espera antes de `SIGKILL`?* Sí: `docker stop -t 30 mi-app` (o `stop_grace_period: 30s` en `compose.yaml`) si tu app necesita medio minuto para vaciar trabajos largos.

#### Ejercicio verificable 2
Si escribes un script `entrypoint.sh` que termina arrancando la aplicación real mediante los argumentos pasados por `CMD`, ¿qué palabra clave exacta debes anteponer al `$@` final para ceder el PID 1?

**Respuesta esperada:** exec
</details>

### Tema 3: Operación en vivo: rotación de logs, `docker stats`, `events` y proyecto final · Experto · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- prevenir la caída clásica de disco lleno configurando **rotación de logs `json-file`** (`max-size` y `max-file`);
- monitorear consumo vivo de CPU, RAM, disco y red con `docker stats` y trazar reinicios inesperados con `docker events`;
- ensamblar un despliegue productivo completo verificable en Docker + Compose.

> **Antes de seguir:** Toda línea que tu aplicación imprime a consola (`stdout` / `stderr`) es capturada por el demonio Docker y escrita por defecto en archivos JSON sin límite alguno bajo `/var/lib/docker/containers/`.

> **Problema real:** Un servidor VPS de 40 GB se cae el domingo por la noche con `No space left on device`; la aplicación apenas genera 500 MB de datos, pero imprimía logs verbosos de debug en JSON sin rotación configurada, acumulando 36 GB ocultos en un solo archivo de log de contenedor.

> **Modelo mental:** Tu aplicación **nunca debe escribir logs rotados propios en disco dentro del contenedor** (`logs/app.log` rompe el patrón *12-Factor App*). La app escribe limpio a `stdout`/`stderr`, y **Docker (o el agente collector)** se encarga de rotar ese flujo configurando siempre un tope máximo (`max-size: "10m"`, `max-file: "3"` = máximo 30 MB por contenedor garantizado).

#### Cómo funciona

```mermaid
flowchart LR
  App["App escribe JSON limpio a stdout/stderr"] --> Driver["Docker logging driver (json-file / fluentd)"]
  Driver -->|"max-size=10m max-file=3"| Bounded["Disco acotado <= 30 MB/contenedor"]
  Daemon["Docker Engine"] -->|"docker stats / docker events"| Ops["Visibilidad viva de RAM, CPU y reinicios OOM"]
```

1. **Rotación obligatoria:** En `compose.yaml` o `/etc/docker/daemon.json`, fija siempre `max-size` y `max-file`.
2. **Telemetría inmediata:** `docker stats --no-stream` saca una fotografía instantánea de RAM real frente al límite y red de todos los contenedores activos.
3. **Línea de tiempo (`docker events`):** Muestra exactamente cuándo un contenedor arrancó, falló un healthcheck (`health_status: unhealthy`) o murió por `oom`.

#### Glosario del tema
- **`json-file` log rotation:** Opciones `max-size` y `max-file` en el driver de registros de Docker para limitar tamaño y número de archivos históricos en disco por contenedor.
- **`docker events`:** Flujo en tiempo real de eventos emitidos por el demonio (`start`, `die`, `oom`, `health_status`) invaluable durante depuración de incidentes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m7` · Archivo/entorno `compose.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/docker/m7` · Ejecución: `services:`.

Aplica rotación segura en Compose, inspecciona consumo instantáneo con `docker stats --no-stream` y revisa eventos recientes del demonio:

```bash
cat <<'EOF' > compose.prod.yaml
services:
  web:
    image: nginx:alpine
    read_only: true
    tmpfs:
      - /var/cache/nginx:rw,noexec,nosuid,size=32m
      - /var/run:rw,noexec,nosuid,size=8m
    cap_drop:
      - ALL
    cap_add:
      - NET_BIND_SERVICE
    security_opt:
      - no-new-privileges:true
    pids_limit: 64
    deploy:
      resources:
        limits:
          cpus: "0.50"
          memory: 128M
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
    ports:
      - "127.0.0.1:8099:80"
EOF

docker compose -f compose.prod.yaml up -d
docker stats --no-stream
docker events --since 2m --until 0s | tail -n 8
docker compose -f compose.prod.yaml down
```

> **Salida esperada:** `docker stats --no-stream` muestra el contenedor corriendo con límite de `128MiB` y uso ~2–5 %; `docker events` lista la creación, conexión de red y arranque; y el disco queda acotado a `<= 30 MB` de logs pase lo que pase.

> **Trampa común:** Añadir `log-opts` en `/etc/docker/daemon.json` pensando que aplica mágicamente a los contenedores que ya existen en el servidor: los cambios globales del demonio solo aplican a contenedores **recién creados**, por eso conviene fijar `logging:` explícito en Compose y recrear los existentes.

> **Si algo falla:**
> - **NGINX falla bajo `cap_drop: ALL` con `nginx: [emerg] bind() to 0.0.0.0:80 failed (13: Permission denied)`:** El puerto `80` (< 1024) exige o bien correr `nginx-unprivileged` en puerto `8080`, o devolver estrictamente la capacidad única `NET_BIND_SERVICE` vía `cap_add: [NET_BIND_SERVICE]` como muestra el ejemplo arriba.

> **Dudas frecuentes:**
> - *¿Cuánto espacio máximo de logs puede acumular un servicio configurado con `max-size: "10m"` y `max-file: "3"`?* Exactamente `10 MB x 3 = 30 MB` antes de sobrescribir el archivo más antiguo automáticamente.

#### Ejercicio verificable 3
Si configuras el driver `json-file` con `max-size: "20m"` y `max-file: "5"`, ¿cuántos megabytes máximos pueden ocupar los logs de ese contenedor en disco?

**Respuesta esperada:** 100 MB|100|100MB
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el libro completo de Docker de cero a experto desplegando tu servicio integrador endurecido:
1. Imagen multi-stage final liviana (sin herramientas de compilación, `USER` no-root, `.dockerignore` completo y `CMD` exec JSON).
2. `compose.prod.yaml` con red privada `internal: true`, `service_healthy`, `read_only: true`, `cap_drop: [ALL]`, límites de memoria/PIDs y rotación `max-size`/`max-file`.
3. Auditoría limpia con Trivy (`0 CRITICAL`), SBOM exportado y `time docker stop` verificando cierre por `SIGTERM` en ~1 segundo.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Despliegue productivo completo multi-arch con apagado ordenado, healthchecks y logs rotados* cierras el proyecto integral **Pila contenerizada de Tienda Aurora** en `~/labs/docker`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
