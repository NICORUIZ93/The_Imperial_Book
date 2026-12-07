# Módulo 2: Capas, caché inteligente y builds multi-stage ultracompactos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Capas, caché inteligente y builds multi-stage ultracompactos**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Cómo funciona el caché de capas e inspeccionar tamaños con docker history**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Capas, caché inteligente y builds multi-stage ultracompactos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **Capas, caché inteligente y builds multi-stage ultracompactos**.

**Ficha conceptual (las 5 preguntas clave para Capas, caché inteligente y builds multi-stage ultracompactos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Capas, caché inteligente y builds multi-stage ultracompactos** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Capas, caché inteligente y builds multi-stage ultracompactos** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **Capas, caché inteligente y builds multi-stage ultracompactos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Capas, caché inteligente y builds multi-stage ultracompactos**. |


### Tema 1: Cómo funciona el caché de capas e inspeccionar tamaños con docker history · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inspeccionar el peso de cada capa con `docker history`: Detecta al instante qué instrucción infló tu imagen
- encadenar limpieza en el mismo `run` (`apk add ... && rm -rf /var/cache/apk/*`): Borrar archivos en un `RUN` posterior NO reduce el tamaño de la capa anterior
- verificar `aurora/api:1.0`: Comprueba sus capas reales

**Problema real:** Un equipo coloca `COPY . .` en la línea 3 antes de instalar dependencias y cada build tarda 8 minutos en vez de 5 segundos.

#### Cómo funciona

```mermaid
flowchart TD
  L1["1. FROM (cambia cada mes)"] --> L2["2. COPY package.json + npm ci (cambia cada semana)"] --> L3["3. COPY src/ (cambia cada hora)"]
```

1. **Inspeccionar el peso de cada capa con `docker history`:** Detecta al instante qué instrucción infló tu imagen.
2. **Encadenar limpieza en el mismo `RUN` (`apk add ... && rm -rf /var/cache/apk/*`):** Borrar archivos en un `RUN` posterior NO reduce el tamaño de la capa anterior.
3. **Verificar `aurora/api:1.0`:** Comprueba sus capas reales.

#### Conceptos clave
- **Invalidación de caché:** Reconstrucción automática de una capa y todas las posteriores cuando cambia alguno de sus archivos o comandos.

[Laboratorio visual interactivo: Optimiza el orden de capas y prueba volúmenes](/visuals/temas/docker/capas-cache-volumenes.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `04_inspeccionar_capas.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker history aurora/api:1.0 --format "table {{.Size}}\t{{.CreatedBy}}"
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 04_inspeccionar_capas.sh
```

Verás exactamente cuántos bytes aporta cada línea de tu Dockerfile.

**Salida esperada:**
```text
Lista de capas y tamaños de aurora/api:1.0
```

> **Trampa común:** Instalar herramientas en un `RUN` y borrarlas en otro `RUN`: el archivo borrado sigue ocupando espacio en la capa previa.

**Si algo falla:**
- **Caché obsoleta al instalar paquetes del sistema:** Reconstruye con `docker build --no-cache ...` cuando necesites actualizar índices de seguridad.

#### Ejercicio verificable 1
¿Por qué borrar un archivo grande en un segundo `RUN rm ...` NO reduce el tamaño total de una imagen Docker?

**Respuesta esperada:** Porque las capas son inmutables y el archivo sigue guardado dentro de la capa anterior; debe crearse y borrarse en el mismo RUN

</details>

### Tema 2: Builds multi-stage: compilar en grande, publicar en pequeño · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `from node:22-alpine as builder` y `from node:22-alpine as runtime`: Separa compilación de ejecución
- copiar solo los artefactos finales con `copy --from=builder`: Cero herramientas de build en producción
- compilar con `docker build -f app/dockerfile.multistage -t aurora/api:2.0 ./app`: Verifica la imagen limpia

**Problema real:** Una imagen de producción incluye compiladores, `git`, `curl` y código fuente de pruebas pesando 900 MB.

#### Cómo funciona

```mermaid
flowchart LR
  B["Stage 1: builder (SDK + build)"] -->|"COPY --from=builder"| R["Stage 2: runtime limpio y pequeño"]
```

1. **Definir `FROM node:22-alpine AS builder` y `FROM node:22-alpine AS runtime`:** Separa compilación de ejecución.
2. **Copiar solo los artefactos finales con `COPY --from=builder`:** Cero herramientas de build en producción.
3. **Compilar con `docker build -f app/Dockerfile.multistage -t aurora/api:2.0 ./app`:** Verifica la imagen limpia.

#### Conceptos clave
- **Multi-stage build:** Dockerfile con múltiples `FROM` donde la etapa final copia únicamente los artefactos necesarios de etapas previas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `app/Dockerfile.multistage`:

```dockerfile
FROM node:22-alpine AS builder
WORKDIR /build
COPY package.json server.mjs ./
RUN node --check server.mjs

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /build/package.json /build/server.mjs ./
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker build -f app/Dockerfile.multistage -t aurora/api:2.0 ./app
```

Además de validar sintaxis en `builder`, la etapa `runtime` corre ya con `USER node` (sin privilegios de administrador).

**Salida esperada:**
```text
naming to docker.io/aurora/api:2.0 done
```

> **Trampa común:** Olvidar `--chown=node:node` cuando la app necesita escribir en una carpeta temporal: `USER node` no tendrá permiso sobre archivos propiedad de `root`.

**Si algo falla:**
- **Compilar solo una etapa para depurar:** Usa `docker build --target builder -f app/Dockerfile.multistage ./app`.

#### Ejercicio verificable 2
¿Qué instrucción de un Dockerfile multi-stage copia únicamente los artefactos compilados desde la etapa `builder` hacia la imagen final?

**Respuesta esperada:** COPY --from=builder

</details>

### Tema 3: Variables de entorno y configuración limpia en tiempo de ejecución · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- pasar configuración con `-e` o `--env-file`: Mantiene los secretos fuera de la imagen
- definir valores por defecto seguros en el código: Facilita el arranque local sin configuración compleja
- probar `aurora/api:2.0` con `port=4000`: Confirmas que obedece la variable sin reconstruir

**Problema real:** Un equipo construye `api-dev`, `api-qa` y `api-prod` distintas y un bug de producción jamás se reproduce igual en QA.

#### Cómo funciona

```mermaid
flowchart LR
  Img["Misma imagen aurora/api:2.0"] --> Dev["-e PORT=3001 (Dev)"]
  Img --> Prod["-e PORT=8080 (Prod)"]
```

1. **Pasar configuración con `-e` o `--env-file`:** Mantiene los secretos fuera de la imagen.
2. **Definir valores por defecto seguros en el código:** Facilita el arranque local sin configuración compleja.
3. **Probar `aurora/api:2.0` con `PORT=4000`:** Confirmas que obedece la variable sin reconstruir.

#### Conceptos clave
- **Imagen inmutable:** Artefacto único promovido idéntico de desarrollo a producción cambiando únicamente su configuración externa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `05_config_runtime.env`:

```dotenv
PORT=4000
NODE_ENV=production
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker run --rm --env-file 05_config_runtime.env aurora/api:2.0 node -e "console.log('PORT='+process.env.PORT)"
```

La imagen lee `PORT=4000` inyectado desde fuera sin tocar una línea del `Dockerfile`.

**Salida esperada:**
```text
PORT=4000
```

**Trampa común:** Hornear contraseñas de base de datos dentro de `ENV DB_PASS=secreto` en el Dockerfile: cualquiera las lee con `docker inspect` o `docker history`.

**Si algo falla:**
- **Archivo `.env` no encontrado:** Asegúrate de ejecutar desde `~/labs/docker/aurora-ops`.

#### Ejercicio verificable 3
¿Por qué nunca debes escribir contraseñas reales en una instrucción `ENV` dentro del `Dockerfile`?

**Respuesta esperada:** Porque quedan grabadas en texto claro dentro de las capas de la imagen y cualquiera puede verlas con docker inspect o docker history

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Cómo funciona el caché de capas e inspeccionar tamaños con docker history**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Capas, caché inteligente y builds multi-stage ultracompactos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El contenedor arranca como `root` por defecto; si un atacante explota la app dentro del contenedor, tiene privilegios elevados. ¿Qué instrucción (`USER`) mitiga este riesgo?

#### Procedimiento recomendado antes de programar (Capas, caché inteligente y builds multi-stage ultracompactos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Capas, caché inteligente y builds multi-stage ultracompactos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Capas, caché inteligente y builds multi-stage ultracompactos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Capas, caché inteligente y builds multi-stage ultracompactos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Capas, caché inteligente y builds multi-stage ultracompactos** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Capas, caché inteligente y builds multi-stage ultracompactos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Capas, caché inteligente y builds multi-stage ultracompactos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/docker/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/docker/3).
