# Módulo 9: BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)

> **De dónde venimos:** En el [Módulo 8: Seguridad Docker](/curso/docker/8) dejaste listo en `~/labs/docker/aurora-ops`: *Contenedor endurecido con non-root, --read-only y --cap-drop=ALL verificado en aurora-ops*. Seguimos trabajando dentro de **la misma carpeta `~/labs/docker/aurora-ops`** de **Tienda Aurora Ops (aurora-ops)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)**.

## Aprende construyendo

### Tema 1: BuildKit: cache mounts y secret mounts sin dejar rastros en la imagen · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar sintaxis buildkit con `# syntax=docker/dockerfile:1`: Habilita cache mounts y secret mounts
- usar `--mount=type=cache` para directorios de caché de paquetes: Acelera compilaciones locales y de CI dramáticamente
- usar `--mount=type=secret` para credenciales de build: Nunca uses `ARG` ni `ENV` para tokens privados

> **Antes de empezar:** A veces necesitas un token privado de npm o Maven SOLO durante `docker build` para bajar un paquete corporativo, sin que ese token quede guardado en la imagen.

> **Problema real:** Alguien pasa `--build-arg NPM_TOKEN=...` y el token queda expuesto para siempre en los metadatos de la imagen.

> **Modelo mental:** `RUN --mount=type=secret,id=npm_token ...` monta el secreto únicamente durante esa línea de compilación y lo borra de la memoria al pasar a la siguiente capa.

#### Cómo funciona

```mermaid
flowchart LR
  Sec["--secret id=npm_token"] -->|"Solo durante este RUN"| Build["npm ci privado"] --> Clean["0 rastros en la imagen final"]
```

1. **Activar sintaxis BuildKit con `# syntax=docker/dockerfile:1`:** Habilita cache mounts y secret mounts.
2. **Usar `--mount=type=cache` para directorios de caché de paquetes:** Acelera compilaciones locales y de CI dramáticamente.
3. **Usar `--mount=type=secret` para credenciales de build:** Nunca uses `ARG` ni `ENV` para tokens privados.

#### Glosario del tema
- **BuildKit:** Motor moderno de construcción de imágenes Docker con ejecución paralela de etapas, cache mounts y secret mounts.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `app/Dockerfile.buildkit` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/server.mjs`, `app/package.json` · Comando para probarlo: `docker build -f app/Dockerfile.buildkit -t aurora/api:2.1 ./app`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `app/Dockerfile.buildkit`:

```dockerfile
# syntax=docker/dockerfile:1
FROM node:22-alpine AS builder
WORKDIR /build
COPY package.json server.mjs ./
RUN --mount=type=cache,target=/root/.npm node --check server.mjs

FROM node:22-alpine AS runtime
WORKDIR /app
COPY --from=builder /build/package.json /build/server.mjs ./
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker build -f app/Dockerfile.buildkit -t aurora/api:2.1 ./app
```

La directiva `# syntax=docker/dockerfile:1` y `--mount=type=cache` funcionan nativamente en Docker moderno.

> **Salida esperada:**
> ```text
> naming to docker.io/aurora/api:2.1 done
> ```

> **Trampa común:** Pasar llaves privadas SSH o tokens npm mediante `COPY id_rsa` o `ARG TOKEN`: quedan grabados en el historial de capas.

> **Si algo falla:**
> - **BuildKit desactivado en un entorno antiguo:** Exporta `DOCKER_BUILDKIT=1` antes de `docker build`.

> **Dudas frecuentes:**
> - *¿Puedo usar `--mount=type=ssh` para repositorios Git privados?* Sí, reenvía el agente SSH del host solo durante ese `RUN`.

#### Ejercicio verificable 1
¿Por qué `--mount=type=secret` en BuildKit es más seguro que `ARG TOKEN` para credenciales necesarias solo durante `docker build`?

**Respuesta esperada:** Porque el secreto solo se monta temporalmente durante la ejecución de ese RUN y nunca queda persistido en las capas ni en el historial de la imagen

</details>

### Tema 2: Imágenes multi-arquitectura (linux/amd64 y linux/arm64) con Buildx · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar builders disponibles con `docker buildx ls`: Verifica soporte `linux/amd64` y `linux/arm64`
- usar `targetarch` / `buildplatform` para compilación cruzada rápida (go/rust/java): Mucho más rápido que emular con QEMU
- publicar multi-arch directo al registry con `--push`: Un solo tag sirve a todas las arquitecturas

> **Antes de empezar:** Desarrollas en un Mac Apple Silicon (`arm64`) o servidor ARM económico (AWS Graviton), pero producción corre en servidores Intel/AMD (`amd64`). Sin multi-arch, la imagen falla con `exec format error`.

> **Problema real:** Construyes la imagen en tu Mac M3, la subes a producción x86_64 y Kubernetes falla al instante con `exec format error`.

> **Modelo mental:** Con `docker buildx build --platform linux/amd64,linux/arm64` creas un manifiesto único (Manifest List): cada máquina descarga automáticamente el binario de su propia arquitectura.

#### Cómo funciona

```mermaid
flowchart LR
  Bx["docker buildx build --platform amd64,arm64"] --> ML["Manifest List aurora/api:2.1"]
  ML --> M1["Mac / Graviton -> arm64"]
  ML --> M2["Servidor x86 -> amd64"]
```

1. **Comprobar builders disponibles con `docker buildx ls`:** Verifica soporte `linux/amd64` y `linux/arm64`.
2. **Usar `TARGETARCH` / `BUILDPLATFORM` para compilación cruzada rápida (Go/Rust/Java):** Mucho más rápido que emular con QEMU.
3. **Publicar multi-arch directo al registry con `--push`:** Un solo tag sirve a todas las arquitecturas.

#### Glosario del tema
- **Manifest List:** Índice OCI bajo un mismo tag que apunta a las imágenes específicas de cada arquitectura (`amd64`, `arm64`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `18_check_buildx.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/Dockerfile.buildkit` · Comando para probarlo: `bash 18_check_buildx.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `18_check_buildx.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker buildx version
docker image inspect aurora/api:2.1 --format "OS={{.Os}} Arch={{.Architecture}}"
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 18_check_buildx.sh
```

Confirmas la versión de Buildx y la arquitectura exacta de tu imagen recién compilada.

> **Salida esperada:**
> ```text
> github.com/docker/buildx v0.x
> OS=linux Arch=arm64 (o amd64)
> ```

> **Trampa común:** Compilar una imagen solo en ARM en tu portátil y subirla a un clúster `amd64` sin especificar `--platform`.

> **Si algo falla:**
> - **Build lento con emulación QEMU en CI:** Para Go/Rust/Java usa `FROM --platform=$BUILDPLATFORM` en `builder` y compila cruzado hacia `$TARGETARCH`.

> **Dudas frecuentes:**
> - *¿Puedo cargar una imagen multi-arch simultánea con `--load` en local?* `--load` solo carga una arquitectura; multi-arch completo requiere `--push` al registro.

#### Ejercicio verificable 2
¿Qué error suele aparecer en un servidor x86_64 (`amd64`) cuando intentas ejecutar una imagen compilada únicamente para Apple Silicon (`arm64`)?

**Respuesta esperada:** exec format error

</details>

### Tema 3: Optimización de caché remota en CI (GHA cache / registry cache) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `mode=max` para cachear también etapas intermedias de multi-stage: `mode=min` solo cachea la etapa final
- combinar con `docker/build-push-action@v6` en github actions: Integración nativa en 6 líneas
- medir tiempo antes y después en tu workflow: Verificación objetiva de mejora

> **Antes de empezar:** Los runners de GitHub Actions nacen limpios en cada ejecución: sin caché remota de BuildKit, cada PR reconstruye todas las capas desde cero.

> **Problema real:** Un pipeline de Docker en CI tarda 12 minutos por cada pequeño cambio de texto.

> **Modelo mental:** Con `--cache-from=type=gha --cache-to=type=gha,mode=max` BuildKit guarda las capas intermedias (incluso las del stage `builder`) y las reutiliza en el siguiente PR en segundos.

#### Cómo funciona

```mermaid
flowchart LR
  CI1["PR #1: build + --cache-to=type=gha,mode=max"] --> Cache["Caché remota"]
  Cache -->|"--cache-from"| CI2["PR #2: build en segundos"]
```

1. **Usar `mode=max` para cachear también etapas intermedias de multi-stage:** `mode=min` solo cachea la etapa final.
2. **Combinar con `docker/build-push-action@v6` en GitHub Actions:** Integración nativa en 6 líneas.
3. **Medir tiempo antes y después en tu workflow:** Verificación objetiva de mejora.

#### Glosario del tema
- **`mode=max`:** Opción de exportación de caché BuildKit que guarda todas las capas intermedias, acelerando drásticamente builds multi-stage en CI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `19_build_ci_snippet.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/Dockerfile.buildkit` · Comando para probarlo: `test -f 19_build_ci_snippet.yaml && echo "Plantilla BuildKit CI lista"`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `19_build_ci_snippet.yaml`:

```yaml
# Fragmento estándar de build multi-arch con caché BuildKit en GitHub Actions:
# uses: docker/build-push-action@v6
# with:
#   context: ./app
#   file: ./app/Dockerfile.buildkit
#   platforms: linux/amd64,linux/arm64
#   cache-from: type=gha
#   cache-to: type=gha,mode=max
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
test -f 19_build_ci_snippet.yaml && echo "Plantilla BuildKit CI lista"
```

Este patrón estándar de la industria reduce pipelines Docker de 10 minutos a menos de 45 segundos.

> **Salida esperada:**
> ```text
> Plantilla BuildKit CI lista
> ```

> **Trampa común:** Usar `mode=min` en un Dockerfile multi-stage pesado y preguntarse por qué la etapa `builder` se vuelve a compilar entera cada vez.

> **Si algo falla:**
> - **La caché remota crece demasiado:** Configura política de expiración o `cache-to: type=registry` con una etiqueta fija `:buildcache`.

> **Dudas frecuentes:**
> - *¿Funciona igual fuera de GitHub Actions?* Sí: con `--cache-from=type=registry,ref=ghcr.io/org/app:buildcache` funciona en GitLab CI, Jenkins y cualquier runner.

#### Ejercicio verificable 3
En BuildKit, ¿por qué conviene usar `mode=max` en `--cache-to` cuando compilas un Dockerfile multi-stage en CI?

**Respuesta esperada:** Porque guarda también las capas de las etapas intermedias (como builder) en lugar de cachear únicamente la imagen final

</details>

> **Hacia dónde vamos:** Ya tienes listo *Dockerfile con BuildKit cache/secret mounts y configuración Buildx multi-arquitectura* dentro de `~/labs/docker/aurora-ops`. En el [Módulo 10: Docker en CI/CD](/curso/docker/10) continuaremos sobre estos mismos archivos para avanzar a **Docker en CI/CD: empaquetado automatizado, tags inmutables y pruebas en contenedores**.
