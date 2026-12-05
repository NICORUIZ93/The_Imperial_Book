# Módulo 5: Optimización avanzada, Multi-Stage y BuildKit moderno

> **Tu punto de partida real:** Ya orquestas contenedores y Compose. Ahora darás el salto de imágenes pesadas de 900 MB llenas de compiladores e historiales lentos hacia **imágenes de producción ultracompactas (< 30–100 MB)** con **builds multi-stage**, variantes `alpine`/`distroless`/`scratch` y las capacidades modernas de **BuildKit** (`--mount=type=cache` y `--mount=type=secret`).

> **De dónde venimos:** En el [Módulo 4: Docker Compose y Floci](/curso/docker/4) cerraste *Pila compose.yaml multi-servicio con healthchecks reales, perfiles opcionales y Floci local validado*. Ahora abres `~/labs/docker/m5` dentro del proyecto **Pila contenerizada de Tienda Aurora** para dar el siguiente paso lógico: **Optimización avanzada, Multi-Stage y BuildKit moderno**.

## Aprende construyendo

### Tema 1: Compilación Multi-Stage: separar herramientas de build del runtime final · Integración · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué una imagen de producción jamás debe contener compiladores (`gcc`, `javac`, `tsc`), devDependencies ni código fuente original si genera binarios;
- dividir un `Dockerfile` en etapa **`builder`** (`AS builder`) y etapa limpia **`runner`**;
- medir la reducción brutal de tamaño y superficie de ataque antes vs después con `docker images`.

> **Antes de seguir:** Cada `FROM` dentro de un mismo `Dockerfile` inicia una etapa limpia distinta que puede copiar únicamente el artefacto compilado desde una etapa previa mediante `COPY --from=builder ...`.

> **Problema real:** Compilas una aplicación Go, Rust, Java o TypeScript/Angular en una sola etapa: la imagen final pesa `1.1 GB`, incluye compilador C, Maven/npm entero, caché y miles de herramientas shell que ayudan a un atacante si logra ejecución remota.

> **Modelo mental:** La **etapa `builder`** es el taller de carpintería lleno de sierras, virutas y planos; la **etapa final** es la caja embalada que envías al cliente con el mueble terminado y nada más. Con `COPY --from=builder`, tomas solo el binario o carpeta `dist/` dejando toda la maquinaria pesada atrás.

#### Cómo funciona

```mermaid
flowchart LR
  Stage1["Etapa 1: FROM node:22 AS builder (compila TS/Angular -> /app/dist)"] -->|"COPY --from=builder /app/dist ."| Stage2["Etapa 2: FROM nginx:alpine (solo estáticos, ~45 MB)"]
```

1. **Etapa con nombre (`FROM ... AS builder`):** Contienen SDKs completos y herramientas de build que desaparecen de la imagen final.
2. **Transferencia selectiva (`COPY --from=builder`):** Traes estrictamente `dist/`, el binario Go/Rust compilado o el `.jar` empaquetado.
3. **Imágenes `target` seleccionables:** Puedes detenerte en `--target dev` durante desarrollo o construir la etapa final mínima en CI/CD.

#### Glosario del tema
- **Multi-stage build:** Técnica de `Dockerfile` que usa múltiples declaraciones `FROM` para compilar artefactos en etapas ricas en herramientas y copiar solo el resultado mínimo a una imagen limpia.
- **`COPY --from=<etapa>`:** Instrucción que copia archivos desde una etapa previa del `Dockerfile` (o desde otra imagen externa) a la etapa actual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m5` · Archivo/entorno `Dockerfile` · Estado previo: arrancas limpio en `~/labs/docker/m5` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p lab-multistage && cd lab-multistage`.

Construye un `Dockerfile` multi-stage real compilando un ejecutable mínimo y compáralo con el tamaño de la etapa compiladora:

```bash
mkdir -p lab-multistage && cd lab-multistage
cat <<'EOF' > hola.c
#include <stdio.h>
int main(void) { puts("Ejecutable limpio desde multi-stage!"); return 0; }
EOF

cat <<'EOF' > Dockerfile
FROM alpine:3.20 AS builder
RUN apk add --no-cache build-base
WORKDIR /src
COPY hola.c .
RUN gcc -static -O2 hola.c -o /hola

FROM scratch
COPY --from=builder /hola /hola
ENTRYPOINT ["/hola"]
EOF

docker build -t mi-app-tiny:1.0 .
docker image ls mi-app-tiny:1.0
docker run --rm mi-app-tiny:1.0
```

> **Salida esperada:** `docker image ls` muestra `mi-app-tiny:1.0` ocupando **menos de 200 KB**, y `docker run` imprime `Ejecutable limpio desde multi-stage!`. (La imagen compiladora `alpine + build-base` superaba 150 MB!).

> **Trampa común:** Hacer `FROM node:22-alpine AS builder`, correr `npm ci` (incluyendo `devDependencies`), olvidar limpiar o copiar el `node_modules` entero hacia la etapa final cuando únicamente necesitabas el bundle estático de Angular/React/Vite o dependencias `--omit=dev`.

> **Si algo falla:**
> - **`exec /hola: no such file or directory` al usar `scratch` o `alpine` con binarios dinámicos:** Compilaste un binario C/Go enlazado dinámicamente contra `glibc` (de Debian/Ubuntu) pero intentas correrlo en `musl` (Alpine) o `scratch` (sin librerías). Compila estático (`-static` / `CGO_ENABLED=0`) o empata las librerías base.

> **Dudas frecuentes:**
> - *¿Para aplicaciones Node.js o Python interpretadas también sirve multi-stage?* Sí: compilas TypeScript, Sass o ruedas nativas en la etapa `builder` (donde sí hay `python3`, `make`, `g++`), y en la etapa final copias solo JS compilado + `node_modules` de producción (`--omit=dev`).

#### Ejercicio verificable 1
En un `Dockerfile` multi-stage cuya primera etapa se llama `FROM golang:1.23 AS compila`, ¿qué opción debes añadir a `COPY` en la segunda etapa para traer `/out/api` desde esa primera etapa?

**Respuesta esperada:** --from=compila
</details>

### Tema 2: Elección de imagen base: `debian-slim` vs `alpine` vs `distroless` vs `scratch` · Integración · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- evaluar los compromisos técnicos reales entre imágenes completas, **`slim`**, **`alpine`**, **`distroless`** y **`scratch`**;
- evitar fallos ocultos de DNS o librerías nativas Python/Node causadas por **`musl libc`** en `alpine`;
- elegir `distroless` (Google) o `chiseled` (Canonical) para Java/Node/Go cuando buscas mínima superficie CVE sin perder depuración moderna.

> **Antes de seguir:** No siempre "la más pequeña gana automáticamente": elegir una base sin sopesar compatibilidad binaria (`glibc` vs `musl`) o disponibilidad de certificados CA provoca bugs difíciles en producción.

> **Problema real:** Migras una API Python con `pandas`/`numpy` o una app Node con dependencias nativas C++ a `python:3.12-alpine`; el build tarda 18 minutos compilando todo desde código fuente C porque los paquetes precompilados (*wheels*) de Linux usan `glibc` (Debian), no `musl` (Alpine).

> **Modelo mental:** Cada base se ubica en una escala de compromiso entre **comodidad de depuración**, **compatibilidad `glibc`** y **seguridad mínima**:
> - `scratch` (0 MB): solo para binarios estáticos puros (Go/Rust).
> - `distroless`: contiene únicamente el runtime (Node/JVM/Python) y certificados TLS; **ni siquiera trae shell `sh`** ni `apt` (cero herramientas para atacantes).
> - `debian-slim` (~75 MB): compatible al 100 % con binarios estándar `glibc` en Python/Node.
> - `alpine` (~8 MB): excelente para NGINX, CLI o Go/Node puro sin extensiones C complejas.

#### Cómo funciona

```mermaid
flowchart LR
  Type{"¿Qué corres?"} -->|"Binario estático Go / Rust"| Scratch["FROM scratch o distroless/static"]
  Type -->|"Java / Node puro máximo blindaje"| Distro["FROM gcr.io/distroless/nodejs22-debian12"]
  Type -->|"Python data/ML o binarios nativos C"| Slim["FROM python:3.12-slim (glibc nativa)"]
  Type -->|"NGINX / Go sencillo con shell útil"| Alpine["FROM nginx:alpine (musl ultraligero)"]
```

1. **Superficie mínima en producción (`distroless`):** Sin `/bin/sh`, sin `curl`, sin `apt`: reduce de golpe decenas de CVEs del sistema operativo base.
2. **`slim` para Python/C++ nativo:** En Python evita compilar ruedas `numpy`/`scipy`/`cryptography` durante minutos manteniendo ~50 MB comprimidos.
3. **Certificados TLS en `scratch`:** Recuerda copiar `/etc/ssl/certs/ca-certificates.crt` desde el builder si un binario en `scratch` hará peticiones `HTTPS` salientes!

#### Glosario del tema
- **`glibc` vs `musl`:** Las dos bibliotecas estándar C principales de Linux; Debian/Ubuntu usan `glibc` (compatibilidad universal con binarios), Alpine usa `musl` (muy pequeña, a veces requiere compilar paquetes nativos desde fuente).
- **Imagen Distroless:** Imagen mantenida por Google que empaqueta exclusivamente tu runtime de lenguaje y sus dependencias esenciales sin gestor de paquetes ni shell.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m5` · Archivo/entorno terminal en `~/labs/docker/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/docker/m5` · Ejecución: `docker pull -q alpine:3.20`.

Compara los pesos y ausencia de shell inspeccionando una imagen `slim` frente a `alpine` y verificando qué certificados incluye:

```bash
docker pull -q alpine:3.20
docker pull -q debian:bookworm-slim
docker images --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}" | grep -E "REPOSITORY|alpine|bookworm-slim"
```

> **Salida esperada:** Muestra `alpine:3.20` alrededor de `7–8 MB` y `debian:bookworm-slim` alrededor de `75 MB` (frente a > 120–900 MB de imágenes completas).

> **Trampa común:** Elegir `scratch` o `distroless` para una app que hace peticiones HTTPS (`fetch`, `axios`, `http.Get`), olvidar incluir `ca-certificates` y descubrir en producción `x509: certificate signed by unknown authority` en todas las llamadas a APIs de pago. Copia `/etc/ssl/certs/ca-certificates.crt` desde la etapa `builder`.

> **Si algo falla:**
> - **En Alpine la compilación falla buscando `gcc` o cabeceras C al instalar paquete Python/Node:** Cambia a `-slim` (ej. `python:3.12-slim`) para ahorrar tiempo de build y obtener compatibilidad inmediata con ruedas binarias.

> **Dudas frecuentes:**
> - *Si `distroless` no tiene `sh`, ¿cómo inspecciono si algo falla?* Con `docker run --network container:mi-app` (para red), `docker logs`, `docker cp` o usando temporalmente el tag `:debug` de distroless que incluye *busybox* únicamente para diagnóstico puntual.

#### Ejercicio verificable 2
Si una imagen Go montada `FROM scratch` falla al hacer peticiones HTTPS salientes con error de autoridad de certificado desconocida, ¿qué archivo crítico del sistema olvidaste copiar desde la etapa `builder`?

**Respuesta esperada:** /etc/ssl/certs/ca-certificates.crt|ca-certificates|certificados CA
</details>

### Tema 3: BuildKit moderno: `--mount=type=cache` y `--mount=type=secret` · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- acelerar instalaciones en recompilaciones donde cambió una sola dependencia montando caché persistente de BuildKit (`--mount=type=cache`);
- consumir llaves SSH o tokens `.npmrc`/`.netrc` privados durante el build usando `--mount=type=secret` con **cero rastros en `docker history`**;
- evitar las fugas clásicas de secretos mediante `ARG TOKEN` o `COPY .npmrc`.

> **Antes de seguir:** Activar `ARG MI_TOKEN=...` en un `Dockerfile` no mantiene el valor secreto: `ARG` queda escrito en claro dentro de los metadatos de la imagen visible para cualquiera con `docker history --no-trunc`.

> **Problema real:** Tienes un registro privado de paquetes; pasas `--build-arg NPM_TOKEN=...`, creas `~/.npmrc` en un `RUN` y luego añades `RUN rm -f ~/.npmrc` al final. Al publicar la imagen, cualquier auditor extrae la capa intermedia o lee `docker history` y obtiene tu token intacto.

> **Modelo mental:** **`--mount=type=secret`** funciona como prestarle una llave maestra al compilador detrás de una puerta mientras corre ese único comando `RUN`: el secreto vive montado temporalmente en memoria (`/run/secrets/...`), el instalador lo lee para autenticar la descarga y apenas termina ese `RUN`, la llave se retira **sin grabarse en ninguna capa ni metadato**. Y **`--mount=type=cache`** le da al `npm`/`pip`/`maven` una despensa persistente entre builds para no bajar mil paquetes de cero cuando añades 1 librería nueva.

#### Cómo funciona

```mermaid
flowchart LR
  HostSec["Archivo secreto local (.npmrc)"] -->|"--mount=type=secret,id=npmrc"| Run["Paso RUN npm ci"]
  Cache["Caché persistente BuildKit /root/.npm"] <-->|"--mount=type=cache"| Run
  Run --> CleanLayer["Capa generada: 100 % limpia de secretos y sin archivos temporales"]
```

1. **Cabecera BuildKit (`# syntax=docker/dockerfile:1`):** Habilita la sintaxis avanzada de `--mount` de forma reproducible sin importar la versión exacta instalada en el host.
2. **Cache mount (`--mount=type=cache,target=/root/.npm`):** A diferencia de la caché clásica todo-o-nada de capa, si añades 1 paquete nuevo a `package.json`, conserva los 200 paquetes anteriores ya descargados.
3. **Secret mount (`--mount=type=secret,id=...,target=...`):** Jamás deja registro en disco dentro de la imagen ni en `docker history`.

#### Glosario del tema
- **BuildKit:** Motor moderno de construcción de imágenes Docker (por defecto desde Docker 23+) que permite builds en paralelo, montaje de caché persistente y secretos efímeros.
- **`--mount=type=secret`:** Montaje efímero en memoria disponible solo durante el `RUN` donde se declara, garantizando cero filtración de credenciales en capas o metadatos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pila contenerizada de Tienda Aurora** · Carpeta `~/labs/docker/m5` · Archivo/entorno `package.json` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/docker/m5` · Ejecución: `mkdir -p lab-buildkit && cd lab-buildkit`.

Prueba un secreto efímero con `--mount=type=secret` y confirma con `docker history` que el valor jamás quedó guardado en la imagen:

```bash
mkdir -p lab-buildkit && cd lab-buildkit
echo "TOKEN_ULTRA_SECRETO_123" > token.txt

cat <<'EOF' > Dockerfile
# syntax=docker/dockerfile:1
FROM alpine:3.20
RUN --mount=type=secret,id=mi_token,target=/run/secrets/mi_token \
    sh -c 'echo "Leído secreto de longitud: $(wc -c < /run/secrets/mi_token)" > /resultado.txt'
CMD ["cat", "/resultado.txt"]
EOF

DOCKER_BUILDKIT=1 docker build --secret id=mi_token,src=token.txt -t test-secret:1.0 .
docker run --rm test-secret:1.0
docker history --no-trunc test-secret:1.0
rm -f token.txt
```

> **Salida esperada:** El contenedor imprime `Leído secreto de longitud: 24`, pero ni `/run/secrets/mi_token` existe en el contenedor (`cat /run/secrets/mi_token` falla), ni `TOKEN_ULTRA_SECRETO_123` aparece jamás en `docker history --no-trunc`.

> **Trampa común:** En algunos `RUN` de BuildKit usar caché (`--mount=type=cache`) sobre paquetes APT con `--no-cache` apagado o sin `sharing=locked` cuando dos builds corren en paralelo en el mismo servidor CI. Para `apt` añade `sharing=locked` al cache mount evitando bloqueos simultáneos de `dpkg`.

> **Si algo falla:**
> - **`invalid field in mount option` o error al usar `--secret`:** Confirma que BuildKit está activo (`DOCKER_BUILDKIT=1` o Docker 23+) e incluye `# syntax=docker/dockerfile:1` en la primera línea exacta del `Dockerfile`.

> **Dudas frecuentes:**
> - *¿Este secreto pasado con `--secret` sigue existiendo cuando hago `docker run`?* No! `--secret` sirve **únicamente durante el build** (ej. descargar paquetes privados). Los secretos que la app necesita al *ejecutarse* se inyectan luego en `docker run` / Compose / Kubernetes / Vault.

#### Ejercicio verificable 3
Si necesitas descargar dependencias desde un repositorio privado dentro de un `Dockerfile` durante `docker build`, ¿qué opción de `--mount` protege la credencial para que jamás aparezca en `docker history` ni dentro de las capas de la imagen?

**Respuesta esperada:** --mount=type=secret|type=secret
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Optimiza el `Dockerfile` de una API propia aplicando lo aprendido:
1. Convierte el build a **multi-stage** (`builder` + etapa final `alpine`/`slim`/`distroless`) comparando tamaño antes y después con `docker images`.
2. Añade `--mount=type=cache` sobre la caché del gestor de paquetes y mide la diferencia de tiempo al añadir una dependencia.
3. Simula un archivo secreto en build con `--mount=type=secret` confirmando con `docker history --no-trunc` que no quedó rastro del valor.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Dockerfile multi-stage optimizado con BuildKit cache/secret mounts y análisis comparativo de peso* en `~/labs/docker/m5`. En el [Módulo 6: Seguridad y Trivy SBOM](/curso/docker/6) tomarás exactamente esta base para construir **Seguridad en contenedores: sin root, capabilities, solo lectura y CVEs**.
