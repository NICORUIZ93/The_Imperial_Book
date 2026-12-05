# Módulo 4: Build multi-arquitectura, firma de artefactos y operación de contenedores

> Compila imágenes multi-arquitectura (`amd64` y `arm64`) reproducibles con `docker buildx`, genera inventarios SBOM verificando vulnerabilidades antes de publicar, firma tus digest con Cosign y controla logs y salud en runtime.

## Aprende construyendo

### Tema 1: Builds multi-arquitectura con `buildx`, digest inmutables y OCI · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- construir e inspeccionar manifiestos multi-arquitectura (`linux/amd64` + `linux/arm64`) con `docker buildx`;
- distinguir una etiqueta mutable (`:latest`, `:v1`) del identificador criptográfico inmutable (`@sha256:...`);
- aprovechar caché remota en CI (`--cache-from` / `--cache-to` tipo `gha` o `registry`).

> **Problema real:** desarrollas en Mac Apple Silicon (`arm64`) y compilas una imagen con `docker build`; la subes al registro como `:prod` y el servidor Linux en AWS (`amd64`) falla al arrancar con `exec format error`.

> **Modelo mental:** una etiqueta como `:latest` o `:1.2.0` es un simple puntero móvil en el registro, igual que una rama de Git; el **digest (`sha256:...`)** es el hash criptográfico del manifiesto exacto. En producción, una *manifest list* OCI apunta bajo una misma etiqueta al digest `arm64` para tu portátil y al digest `amd64` para el servidor x86.

#### Cómo funciona

```mermaid
flowchart LR
  Buildx["docker buildx build --platform linux/amd64,linux/arm64"] --> Index["OCI Image Index (Tag :1.4.0)"]
  Index --> Amd["Manifest linux/amd64 (sha256:aaa...)"]
  Index --> Arm["Manifest linux/arm64 (sha256:bbb...)"]
```

1. Con `docker buildx build --platform linux/amd64,linux/arm64`, el builder compila de forma independiente los artefactos binarios para arquitectura x86 y ARM.
2. En lugar de publicar un único manifiesto, `buildx` genera un **OCI Image Index** bajo el tag `:1.4.0` que referencia dos manifiestos concretos identificados por su digest inmutable (`sha256:aaa...` y `sha256:bbb...`).
3. Cuando un portátil Apple Silicon o un servidor Linux x86 hacen `pull`, descargan automáticamente los bytes exactos de su CPU, eliminando errores `exec format error` en producción.

#### Glosario del tema
- **Image Digest (`@sha256:...`):** identificador inmutable basado en el hash del contenido de la imagen OCI; garantiza que todos los nodos descarguen exactamente los mismos bytes.
- **Image Index (Manifest List):** descriptor OCI que agrupa múltiples manifiestos por arquitectura (`amd64`, `arm64`) bajo una sola referencia lógica.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Crea un builder multi-plataforma con driver `docker-container` e inspecciona las plataformas soportadas en el manifiesto resultante:

```bash
# Crear e inicializar builder multi-arch
docker buildx create --name multiarch --driver docker-container --use
docker buildx inspect --bootstrap

# Compilar para amd64 y arm64 (en local con --load solo una plataforma; multi-arch requiere --push o --output type=oci)
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t ghcr.io/mi-org/api:1.0.0 \
  --output type=oci,dest=/tmp/api-oci.tar .

# Inspeccionar el digest real de un manifiesto remoto
# docker buildx imagetools inspect ghcr.io/mi-org/api:1.0.0
```

> **Trampa común:** desplegar en producción usando `:latest` o sobrescribiendo la misma etiqueta `:prod`. Si dos nodos escalan en momentos distintos tras un push, pueden terminar ejecutando versiones diferentes bajo el mismo nombre y romper rollbacks.

#### Ejercicio verificable 1
¿Qué error clásico de ejecución aparece cuando una imagen compilada únicamente para `linux/arm64` intenta arrancar en un nodo servidor `linux/amd64` sin emulación QEMU?

**Respuesta esperada:** exec format error
</details>

### Tema 2: SBOM, escaneo de vulnerabilidades y firma criptográfica (Cosign / Trivy) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- generar un **SBOM** (*Software Bill of Materials*) en formato CycloneDX/SPDX de cualquier imagen OCI;
- escanear paquetes OS y dependencias de aplicación buscando CVEs críticos con Trivy;
- comprender la firma sin llaves permanentes (*keyless signing* con OIDC y Cosign) sobre el digest de la imagen.

> **Problema real:** aparece una vulnerabilidad crítica día cero (estilo Log4Shell o OpenSSL); sin un registro SBOM indexado por digest, el equipo tarda días entrando a cada repositorio y contenedor intentando averiguar qué versiones exactas corren en producción.

> **Modelo mental:** un Dockerfile limpio produce una imagen pequeña, un SBOM entrega la lista exacta de ingredientes que contiene esa imagen, y Cosign sella el paquete con una firma criptográfica vinculada al workflow de GitHub Actions que la compiló.

#### Cómo funciona

```mermaid
flowchart LR
  Img["Imagen por Digest (@sha256)"] --> Trivy["Trivy: escaneo CVE + SBOM SPDX/CycloneDX"]
  Trivy -->|"0 CRITICAL"| Sign["Cosign sign --yes (OIDC + Rekor)"]
  Sign --> Verify["Cluster verifica firma antes de programar Pod"]
```

1. El pipeline toma la imagen fijada por su digest inmutable (`@sha256`) y la analiza con **Trivy**, generando un inventario **SBOM** (SPDX o CycloneDX) y auditando vulnerabilidades CVE en paquetes del sistema y dependencias.
2. Solo si pasa el umbral de `0 CRITICAL`, `cosign sign --yes` firma criptográficamente ese digest exacto sin llaves estáticas usando identidad **OIDC** y registro público **Rekor**.
3. Antes de programar el Pod, el clúster verifica la firma, bloqueando imágenes alteradas (*TOCTOU*) y permitiendo localizar al instante servicios afectados ante un zero-day.

#### Glosario del tema
- **SBOM (Software Bill of Materials):** inventario estructurado de todas las librerías, paquetes del sistema y licencias empaquetadas dentro de un artefacto.
- **Cosign (Sigstore):** herramienta estándar CNCF para firmar y verificar imágenes OCI y atestaciones almacenándolas en el propio registro sin cambiar el código de la app.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Genera un SBOM CycloneDX y valida vulnerabilidades altas/críticas con Trivy fallando con código de salida distinto de cero si existen riesgos bloqueantes:

```bash
# Generar inventario SBOM en JSON CycloneDX
trivy image --format cyclonedx --output sbom.cdx.json alpine:3.20

# Bloquear CI si existen vulnerabilidades CRITICAL o HIGH ya parcheadas (--ignore-unfixed)
trivy image --severity CRITICAL,HIGH --ignore-unfixed --exit-code 1 alpine:3.20
```

> **Trampa común:** firmar una etiqueta mutable `:1.0` después del push por nombre en lugar de firmar el digest exacto (`repo/app@sha256:...`). Entre el build y la firma alguien podría sobreescribir el tag `:1.0` con una imagen alterada (*TOCTOU*).

#### Ejercicio verificable 2
¿Qué formato estándar de inventario enumera todas las librerías y paquetes incluidos dentro de una imagen de contenedor para auditar rápidamente qué despliegues están afectados ante un nuevo CVE?

**Respuesta esperada:** SBOM|Software Bill of Materials
</details>

### Tema 3: Operación en vivo: Healthchecks reales, rotación de logs y depuración · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir `HEALTHCHECK` eficientes en contenedor sin depender de herramientas externas pesadas como `curl`;
- evitar que el driver de logs `json-file` llene el disco del servidor configurando `max-size` y `max-file`;
- diagnosticar en vivo uso de CPU/memoria (`docker stats`), eventos OOM (`docker inspect`) y señales de apagado (`SIGTERM`).

> **Problema real:** un servidor Linux se queda al 100 % de disco después de dos semanas aunque las bases de datos apenas ocupan 2 GB; al buscar con `du`, encuentras un archivo `*-json.log` de 48 GB dentro de `/var/lib/docker/containers/` porque Docker por defecto jamás rota logs sin límites configurados.

> **Modelo mental:** Docker trata `stdout`/`stderr` del PID 1 como el flujo oficial de registros, y también envía `SIGTERM` exactamente al **PID 1** al hacer `docker stop`. Si tu script de entrada corre un shell `sh -c` que no reenvía señales, Docker espera 10 segundos y mata la app a la fuerza con `SIGKILL`, corrompiendo peticiones abiertas.

#### Cómo funciona

```mermaid
flowchart LR
  Stop["docker stop"] -->|"SIGTERM"| Pid1["PID 1 (exec node server.js o tini)"]
  Pid1 -->|"Cierre ordenado < 10s"| Exit["Salida limpia 0 (sin SIGKILL)"]
  Stdout["stdout/stderr"] -->|"json-file max-size=10m max-file=3"| Disk["Disco acotado <= 30 MB/contenedor"]
```

Durante un apagado con `docker stop`, el motor envía `SIGTERM` directamente al **PID 1**; usar la forma JSON exec (`["node", "server.js"]`) o `tini` en lugar de `sh -c` permite que la app drene peticiones abiertas y termine con código `0` en menos de 10 segundos sin ser abatida por `SIGKILL`. Simultáneamente, todo lo emitido por `stdout`/`stderr` pasa al driver `json-file` acotado con `max-size=10m` y `max-file=3`, limitando el espacio a 30 MB por contenedor para impedir que archivos `*-json.log` saturen el disco del servidor.

#### Glosario del tema
- **PID 1 en contenedor:** primer proceso arrancado por `ENTRYPOINT`/`CMD`, encargado de recibir `SIGTERM` y recoger procesos zombis; conviene usar formato JSON exec (`["node", "server.js"]`) y no forma shell.
- **OOMKilled:** estado marcado por el kernel cuando un contenedor supera su límite `--memory` y el kernel lo mata (`exit code 137`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Configura rotación automática de logs en Compose y forma JSON exec correcta en `Dockerfile`:

```yaml
services:
  api:
    image: mi-api:1.0.0
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
```

```dockerfile
# Forma exec correcta: Node es PID 1 y recibe SIGTERM directo (sin sh -c)
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]

CMD ["node", "dist/server.js"]
```

Inspecciona si un contenedor murió por falta de memoria (`OOMKilled`) tras un reinicio:

```bash
docker inspect --format='OOM={{.State.OOMKilled}} ExitCode={{.State.ExitCode}}' <container_id>
```

> **Trampa común:** escribir `CMD node server.js` en forma *shell* en lugar de `CMD ["node", "server.js"]`. La forma shell envuelve tu app dentro de `/bin/sh -c`, haciendo que `sh` sea el PID 1 e ignore o no reenvíe `SIGTERM` a Node/Java, retrasando cada deploy 10 segundos por timeout hasta `SIGKILL`.

#### Ejercicio verificable 3
Si un contenedor termina abruptamente con código de salida `137` (`128 + 9`), ¿qué campo de `docker inspect` debes revisar inmediatamente para confirmar si fue detenido por superar el límite de RAM asignado?

**Respuesta esperada:** OOMKilled|.State.OOMKilled
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el track Docker aplicando los controles de producción sobre tu imagen de API:
- Genera su SBOM con Trivy y comprueba 0 vulnerabilidades `CRITICAL` parcheadas;
- Cambia `CMD` a forma JSON exec, configura rotación `max-size`/`max-file` en `docker-compose.yml` y demuestra con un log o trap que `SIGTERM` llega en <1s al proceso principal.
