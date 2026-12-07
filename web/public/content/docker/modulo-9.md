# Módulo 9: BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **BuildKit: cache mounts y secret mounts sin dejar rastros en la imagen**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)**.

**Ficha conceptual (las 5 preguntas clave para BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)**. |


### Tema 1: BuildKit: cache mounts y secret mounts sin dejar rastros en la imagen · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar sintaxis buildkit con `# syntax=docker/dockerfile:1`: Habilita cache mounts y secret mounts
- usar `--mount=type=cache` para directorios de caché de paquetes: Acelera compilaciones locales y de CI dramáticamente
- usar `--mount=type=secret` para credenciales de build: Nunca uses `ARG` ni `ENV` para tokens privados

**Problema real:** Alguien pasa `--build-arg NPM_TOKEN=...` y el token queda expuesto para siempre en los metadatos de la imagen.

**Modelo mental:** `RUN --mount=type=secret,id=npm_token ...` monta el secreto únicamente durante esa línea de compilación y lo borra de la memoria al pasar a la siguiente capa.

#### Cómo funciona

```mermaid
flowchart LR
  Sec["--secret id=npm_token"] -->|"Solo durante este RUN"| Build["npm ci privado"] --> Clean["0 rastros en la imagen final"]
```

1. **Activar sintaxis BuildKit con `# syntax=docker/dockerfile:1`:** Habilita cache mounts y secret mounts.
2. **Usar `--mount=type=cache` para directorios de caché de paquetes:** Acelera compilaciones locales y de CI dramáticamente.
3. **Usar `--mount=type=secret` para credenciales de build:** Nunca uses `ARG` ni `ENV` para tokens privados.

#### Conceptos clave
- **BuildKit:** Motor moderno de construcción de imágenes Docker con ejecución paralela de etapas, cache mounts y secret mounts.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
naming to docker.io/aurora/api:2.1 done
```

> **Trampa común:** Pasar llaves privadas SSH o tokens npm mediante `COPY id_rsa` o `ARG TOKEN`: quedan grabados en el historial de capas.

**Si algo falla:**
- **BuildKit desactivado en un entorno antiguo:** Exporta `DOCKER_BUILDKIT=1` antes de `docker build`.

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

**Problema real:** Construyes la imagen en tu Mac M3, la subes a producción x86_64 y Kubernetes falla al instante con `exec format error`.

**Modelo mental:** Con `docker buildx build --platform linux/amd64,linux/arm64` creas un manifiesto único (Manifest List): cada máquina descarga automáticamente el binario de su propia arquitectura.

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

#### Conceptos clave
- **Manifest List:** Índice OCI bajo un mismo tag que apunta a las imágenes específicas de cada arquitectura (`amd64`, `arm64`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
github.com/docker/buildx v0.x
OS=linux Arch=arm64 (o amd64)
```

> **Trampa común:** Compilar una imagen solo en ARM en tu portátil y subirla a un clúster `amd64` sin especificar `--platform`.

**Si algo falla:**
- **Build lento con emulación QEMU en CI:** Para Go/Rust/Java usa `FROM --platform=$BUILDPLATFORM` en `builder` y compila cruzado hacia `$TARGETARCH`.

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

**Problema real:** Un pipeline de Docker en CI tarda 12 minutos por cada pequeño cambio de texto.

**Modelo mental:** Con `--cache-from=type=gha --cache-to=type=gha,mode=max` BuildKit guarda las capas intermedias (incluso las del stage `builder`) y las reutiliza en el siguiente PR en segundos.

#### Cómo funciona

```mermaid
flowchart LR
  CI1["PR #1: build + --cache-to=type=gha,mode=max"] --> Cache["Caché remota"]
  Cache -->|"--cache-from"| CI2["PR #2: build en segundos"]
```

1. **Usar `mode=max` para cachear también etapas intermedias de multi-stage:** `mode=min` solo cachea la etapa final.
2. **Combinar con `docker/build-push-action@v6` en GitHub Actions:** Integración nativa en 6 líneas.
3. **Medir tiempo antes y después en tu workflow:** Verificación objetiva de mejora.

#### Conceptos clave
- **`mode=max`:** Opción de exportación de caché BuildKit que guarda todas las capas intermedias, acelerando drásticamente builds multi-stage en CI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Plantilla BuildKit CI lista
```

**Trampa común:** Usar `mode=min` en un Dockerfile multi-stage pesado y preguntarse por qué la etapa `builder` se vuelve a compilar entera cada vez.

**Si algo falla:**
- **La caché remota crece demasiado:** Configura política de expiración o `cache-to: type=registry` con una etiqueta fija `:buildcache`.

#### Ejercicio verificable 3
En BuildKit, ¿por qué conviene usar `mode=max` en `--cache-to` cuando compilas un Dockerfile multi-stage en CI?

**Respuesta esperada:** Porque guarda también las capas de las etapas intermedias (como builder) en lugar de cachear únicamente la imagen final

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **BuildKit: cache mounts y secret mounts sin dejar rastros en la imagen**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Dockerfile` usa `FROM node:latest` y dos meses después el build falla sin haber tocado el código. ¿Por qué fijar la versión exacta y el digest evita builds irreproducibles?

#### Procedimiento recomendado antes de programar (BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **BuildKit avanzado, caché remota y compilación multi-arquitectura (amd64/arm64)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/docker/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/docker/10).
