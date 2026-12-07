# Módulo 1: Tu propia imagen con Dockerfile y la aplicación Tienda Aurora

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Crear la mini API de Tienda Aurora para contenerizar**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora**.

**Ficha conceptual (las 5 preguntas clave para Tu propia imagen con Dockerfile y la aplicación Tienda Aurora):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora**. |


### Tema 1: Crear la mini API de Tienda Aurora para contenerizar · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear la carpeta `app/` dentro de `~/labs/docker/aurora-ops`: Mantiene tu código separado de scripts y manifiestos
- escribir `app/package.json` y `app/server.mjs`: Responde `/health` y `/productos` en el puerto `PORT` (por defecto `3000`)
- escuchar en `0.0.0.0` (no solo `127.0.0.1`): Imprescindible para que el tráfico que entra al contenedor llegue a tu app

**Problema real:** Aprender Docker solo corriendo `nginx` prefabricado no te enseña a empaquetar tu propio código ni sus dependencias.

#### Cómo funciona

```mermaid
flowchart LR
  Code["app/server.mjs"] --> Build["docker build"] --> Img["Imagen aurora/api:1.0"]
```

1. **Crear la carpeta `app/` dentro de `~/labs/docker/aurora-ops`:** Mantiene tu código separado de scripts y manifiestos.
2. **Escribir `app/package.json` y `app/server.mjs`:** Responde `/health` y `/productos` en el puerto `PORT` (por defecto `3000`).
3. **Escuchar en `0.0.0.0` (no solo `127.0.0.1`):** Imprescindible para que el tráfico que entra al contenedor llegue a tu app.

#### Conceptos clave
- **`0.0.0.0`:** Indica al servidor que escuche en todas las interfaces de red del contenedor, no solo en su loopback privado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p app && echo '{"name":"aurora-api","type":"module"}' > app/package.json
```

**Paso 2 — Escribe `app/server.mjs`** dentro de `~/labs/docker/aurora-ops`:

```js
import http from 'node:http';
const port = Number(process.env.PORT ?? 3000);
const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  if (req.url === '/health') return res.end(JSON.stringify({ ok: true, app: 'aurora-ops' }));
  res.end(JSON.stringify([{ sku: 'CAF-001', nombre: 'Cafe Origen', precio: 1490 }]));
});
server.listen(port, '0.0.0.0', () => console.log('Aurora API escuchando en :' + port));
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
node --check app/server.mjs
```

Esta pequeña API será el corazón de tus Dockerfiles, volúmenes, redes, Compose y hardening durante todo el resto del curso.

**Salida esperada:**
```text
Sin errores de sintaxis en app/server.mjs
```

> **Trampa común:** Escuchar únicamente en `127.0.0.1` dentro del contenedor: `docker run -p 3000:3000` fallará con conexión rechazada desde tu navegador.

**Si algo falla:**
- **No tienes Node instalado en el host:** No pasa nada; en el siguiente tema Docker correrá `app/server.mjs` dentro de `node:22-alpine` sin necesitar Node en tu portátil.

#### Ejercicio verificable 1
¿Por qué tu servidor dentro de un contenedor debe escuchar en `0.0.0.0` en lugar de `127.0.0.1`?

**Respuesta esperada:** Para aceptar conexiones entrantes desde fuera del contenedor a través del puerto publicado con -p

</details>

### Tema 2: Escribir tu primer Dockerfile y entender cada instrucción (FROM, WORKDIR, COPY, CMD) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir imagen base mínima (`node:22-alpine`): Arranca rápido y ocupa poco espacio
- definir `workdir /app`: Evita copiar archivos sueltos en la raíz `/`
- compilar con `docker build -t aurora/api:1.0 ./app`: Genera tu propia imagen reutilizable

**Problema real:** Meter archivos manualmente con `docker commit` crea imágenes imposibles de reproducir o auditar.

#### Cómo funciona

```mermaid
flowchart TD
  F["FROM node:22-alpine"] --> W["WORKDIR /app"] --> C["COPY package.json y server.mjs"] --> E["CMD ['node', 'server.mjs']"]
```

1. **Elegir imagen base mínima (`node:22-alpine`):** Arranca rápido y ocupa poco espacio.
2. **Definir `WORKDIR /app`:** Evita copiar archivos sueltos en la raíz `/`.
3. **Compilar con `docker build -t aurora/api:1.0 ./app`:** Genera tu propia imagen reutilizable.

#### Conceptos clave
- **`Dockerfile`:** Archivo de texto con instrucciones declarativas para construir una imagen Docker reproducible.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `app/Dockerfile`:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY server.mjs ./
EXPOSE 3000
CMD ["node", "server.mjs"]
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker build -t aurora/api:1.0 ./app
```

Observa que `COPY package.json ./` va separado antes del código fuente: cuando añadas librerías, Docker reutilizará esa capa en caché si `package.json` no cambió.

**Salida esperada:**
```text
naming to docker.io/aurora/api:1.0 done
```

> **Trampa común:** Copiar todo con `COPY . .` sin `.dockerignore`: mete `.git`, `node_modules` locales y archivos `.env` secretos dentro de la imagen.

**Si algo falla:**
- **Error `failed to solve: unable to evaluate symlinks in Dockerfile path`:** Asegúrate de pasar `./app` al final de `docker build` (ese es el contexto de compilación).

#### Ejercicio verificable 2
¿Por qué conviene copiar `package.json` (o `pom.xml`/`requirements.txt`) ANTES que el código fuente en un Dockerfile?

**Respuesta esperada:** Para aprovechar la caché de capas de Docker y no reinstalar dependencias cada vez que cambias una línea de código

</details>

### Tema 3: Proteger tu build con .dockerignore y probar tu imagen viva · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `app/.dockerignore` excluyendo `.git`, `node_modules`, `.env*`: Builds más rápidos y cero fugas de secretos
- reconstruir y ejecutar un smoke test real: Levanta `aurora/api:1.0` y verifica su respuesta
- distinguir `cmd` frente a `entrypoint`: `ENTRYPOINT` fija el ejecutable principal; `CMD` define los argumentos por defecto sobrescribibles

**Problema real:** Una imagen incluye accidentalmente `.env` con contraseñas de producción y la carpeta `.git` de 400 MB.

#### Cómo funciona

```mermaid
flowchart LR
  Dir["Carpeta app/"] -->|"Filtra .dockerignore"| Ctx["Contexto limpio"] --> Build["docker build rápido y seguro"]
```

1. **Crear `app/.dockerignore` excluyendo `.git`, `node_modules`, `.env*`:** Builds más rápidos y cero fugas de secretos.
2. **Reconstruir y ejecutar un smoke test real:** Levanta `aurora/api:1.0` y verifica su respuesta.
3. **Distinguir `CMD` frente a `ENTRYPOINT`:** `ENTRYPOINT` fija el ejecutable principal; `CMD` define los argumentos por defecto sobrescribibles.

#### Conceptos clave
- **`.dockerignore`:** Archivo que excluye rutas del contexto de `docker build`, similar a `.gitignore`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `app/.dockerignore`:

```text
node_modules
.git
.env
.env.*
*.log
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker build -t aurora/api:1.0 ./app && docker run --rm aurora/api:1.0 node -e "console.log('Imagen lista')"
```

Sobrescribir el `CMD` por defecto con `node -e ...` te permite ejecutar diagnósticos puntuales sobre la imagen sin modificarla.

**Salida esperada:**
```text
Imagen lista
```

**Trampa común:** Excluir archivos en `.gitignore` pensando que Docker también los ignora: Docker lee exclusivamente `.dockerignore`.

**Si algo falla:**
- **Cambios en `.dockerignore` no aplican:** Verifica que el archivo está dentro de la carpeta pasada como contexto (`./app/.dockerignore`).

#### Ejercicio verificable 3
¿Qué diferencia hay entre `ARG` y `ENV` dentro de un Dockerfile?

**Respuesta esperada:** ARG solo existe durante docker build, mientras ENV queda disponible como variable de entorno dentro del contenedor en ejecución

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Crear la mini API de Tienda Aurora para contenerizar**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Dockerfile` hace `COPY . .` antes de `RUN npm install` / `mvn dependency:go-offline`, invalidando la caché en cada cambio de código. Reordena las capas.

#### Procedimiento recomendado antes de programar (Tu propia imagen con Dockerfile y la aplicación Tienda Aurora)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/docker/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/docker/2).
