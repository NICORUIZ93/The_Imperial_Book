# Módulo 1: Tu propia imagen con Dockerfile y la aplicación Tienda Aurora

> **De dónde venimos:** En el [Módulo 0: Primeros pasos Docker](/curso/docker/0) dejaste listo en `~/labs/docker/aurora-ops`: *Tu carpeta viva ~/labs/docker/aurora-ops creada y tu primer contenedor ejecutado y limpiado*. Seguimos trabajando dentro de **la misma carpeta `~/labs/docker/aurora-ops`** de **Tienda Aurora Ops (aurora-ops)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Tu propia imagen con Dockerfile y la aplicación Tienda Aurora**.

## Aprende construyendo

### Tema 1: Crear la mini API de Tienda Aurora para contenerizar · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear la carpeta `app/` dentro de `~/labs/docker/aurora-ops`: Mantiene tu código separado de scripts y manifiestos
- escribir `app/package.json` y `app/server.mjs`: Responde `/health` y `/productos` en el puerto `PORT` (por defecto `3000`)
- escuchar en `0.0.0.0` (no solo `127.0.0.1`): Imprescindible para que el tráfico que entra al contenedor llegue a tu app

> **Antes de empezar:** Para dominar Docker de verdad, empaquetaremos una aplicación propia real que evolucionará durante todo el curso (sin archivos fantasma).

> **Problema real:** Aprender Docker solo corriendo `nginx` prefabricado no te enseña a empaquetar tu propio código ni sus dependencias.

> **En palabras sencillas:** Creamos una API mínima en `app/server.mjs` que responde el catálogo de Tienda Aurora y un `/health`: 15 líneas claras sin dependencias pesadas.

#### Cómo funciona

```mermaid
flowchart LR
  Code["app/server.mjs"] --> Build["docker build"] --> Img["Imagen aurora/api:1.0"]
```

1. **Crear la carpeta `app/` dentro de `~/labs/docker/aurora-ops`:** Mantiene tu código separado de scripts y manifiestos.
2. **Escribir `app/package.json` y `app/server.mjs`:** Responde `/health` y `/productos` en el puerto `PORT` (por defecto `3000`).
3. **Escuchar en `0.0.0.0` (no solo `127.0.0.1`):** Imprescindible para que el tráfico que entra al contenedor llegue a tu app.

#### Glosario del tema
- **`0.0.0.0`:** Indica al servidor que escuche en todas las interfaces de red del contenedor, no solo en su loopback privado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `app/server.mjs` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/docker/aurora-ops` (ya tienes `01_verificar.sh`, `02_ciclo_vida.sh`, `03_imagenes_tags.sh`) · Comando para probarlo: `node --check app/server.mjs`.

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

> **Salida esperada:**
> ```text
> Sin errores de sintaxis en app/server.mjs
> ```

> **Trampa común:** Escuchar únicamente en `127.0.0.1` dentro del contenedor: `docker run -p 3000:3000` fallará con conexión rechazada desde tu navegador.

> **Si algo falla:**
> - **No tienes Node instalado en el host:** No pasa nada; en el siguiente tema Docker correrá `app/server.mjs` dentro de `node:22-alpine` sin necesitar Node en tu portátil.

> **Dudas frecuentes:**
> - *¿Sirve el mismo flujo para Java, Python o Go?* Exactamente igual: cambias la imagen base (`eclipse-temurin`, `python`, `golang`) y el comando `CMD`.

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

> **Antes de empezar:** Un `Dockerfile` es una receta paso a paso para que Docker construya tu imagen automáticamente.

> **Problema real:** Meter archivos manualmente con `docker commit` crea imágenes imposibles de reproducir o auditar.

> **En palabras sencillas:** Cada línea del `Dockerfile` (`FROM`, `WORKDIR`, `COPY`, `CMD`) apila una **capa** nueva encima de la anterior, como pisos de un edificio.

#### Cómo funciona

```mermaid
flowchart TD
  F["FROM node:22-alpine"] --> W["WORKDIR /app"] --> C["COPY package.json y server.mjs"] --> E["CMD ['node', 'server.mjs']"]
```

1. **Elegir imagen base mínima (`node:22-alpine`):** Arranca rápido y ocupa poco espacio.
2. **Definir `WORKDIR /app`:** Evita copiar archivos sueltos en la raíz `/`.
3. **Compilar con `docker build -t aurora/api:1.0 ./app`:** Genera tu propia imagen reutilizable.

#### Glosario del tema
- **`Dockerfile`:** Archivo de texto con instrucciones declarativas para construir una imagen Docker reproducible.
- **Capa (*layer*):** Diferencia inmutable generada por cada instrucción `RUN`/`COPY` que Docker cachea para acelerar compilaciones.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `app/Dockerfile` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/package.json`, `app/server.mjs` · Comando para probarlo: `docker build -t aurora/api:1.0 ./app`.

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

> **Salida esperada:**
> ```text
> naming to docker.io/aurora/api:1.0 done
> ```

> **Trampa común:** Copiar todo con `COPY . .` sin `.dockerignore`: mete `.git`, `node_modules` locales y archivos `.env` secretos dentro de la imagen.

> **Si algo falla:**
> - **Error `failed to solve: unable to evaluate symlinks in Dockerfile path`:** Asegúrate de pasar `./app` al final de `docker build` (ese es el contexto de compilación).

> **Dudas frecuentes:**
> - *¿Qué hace `EXPOSE 3000`?* Solo documenta qué puerto usa la app; el puerto real se publica con `-p 3000:3000` al ejecutar.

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

> **Antes de empezar:** Antes de construir, Docker envía todo el contexto de la carpeta al daemon. `.dockerignore` bloquea basura y secretos.

> **Problema real:** Una imagen incluye accidentalmente `.env` con contraseñas de producción y la carpeta `.git` de 400 MB.

> **En palabras sencillas:** `.dockerignore` es el filtro de equipaje en el aeropuerto: lo que listes ahí jamás sube a la imagen.

#### Cómo funciona

```mermaid
flowchart LR
  Dir["Carpeta app/"] -->|"Filtra .dockerignore"| Ctx["Contexto limpio"] --> Build["docker build rápido y seguro"]
```

1. **Crear `app/.dockerignore` excluyendo `.git`, `node_modules`, `.env*`:** Builds más rápidos y cero fugas de secretos.
2. **Reconstruir y ejecutar un smoke test real:** Levanta `aurora/api:1.0` y verifica su respuesta.
3. **Distinguir `CMD` frente a `ENTRYPOINT`:** `ENTRYPOINT` fija el ejecutable principal; `CMD` define los argumentos por defecto sobrescribibles.

#### Glosario del tema
- **`.dockerignore`:** Archivo que excluye rutas del contexto de `docker build`, similar a `.gitignore`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `app/.dockerignore` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/Dockerfile` · Comando para probarlo: `docker build -t aurora/api:1.0 ./app && docker run --rm aurora/api:1.0 node -e "console.log('Imagen lista')"`.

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

> **Salida esperada:**
> ```text
> Imagen lista
> ```

> **Trampa común:** Excluir archivos en `.gitignore` pensando que Docker también los ignora: Docker lee exclusivamente `.dockerignore`.

> **Si algo falla:**
> - **Cambios en `.dockerignore` no aplican:** Verifica que el archivo está dentro de la carpeta pasada como contexto (`./app/.dockerignore`).

> **Dudas frecuentes:**
> - *¿Puedo pasar variables al construir?* Sí, con `ARG` (solo en build) frente a `ENV` (persiste en el contenedor en ejecución).

#### Ejercicio verificable 3
¿Qué diferencia hay entre `ARG` y `ENV` dentro de un Dockerfile?

**Respuesta esperada:** ARG solo existe durante docker build, mientras ENV queda disponible como variable de entorno dentro del contenedor en ejecución

</details>

> **Hacia dónde vamos:** Ya tienes listo *API aurora-api/server.mjs y su Dockerfile compilado en la imagen aurora/api:1.0* dentro de `~/labs/docker/aurora-ops`. En el [Módulo 2: Multi-stage y caché](/curso/docker/2) continuaremos sobre estos mismos archivos para avanzar a **Capas, caché inteligente y builds multi-stage ultracompactos**.
