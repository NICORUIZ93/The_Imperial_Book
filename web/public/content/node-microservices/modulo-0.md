# Módulo 0: Tu primer microservicio en Node.js desde cero

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/node-microservices/aurora-node-ms` construyendo paso a paso **Tienda Aurora Microservicios (aurora-ms)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Antes de comenzar — Instalación desde cero (Windows, macOS y Linux)

Partimos desde cero absoluto sin asumir herramientas preinstaladas:

| Herramienta | Windows (PowerShell) | macOS (Terminal) | Linux (Ubuntu / Debian) | Verificación |
|---|---|---|---|---|
| **Node.js 22 LTS** | `winget install OpenJS.NodeJS.LTS` | `brew install node@22` | `curl -fsSL https://deb.nodesource.com/setup_22.x \| sudo -E bash - && sudo apt install -y nodejs` | `node -v && npm -v` |
| **Docker** | `winget install Docker.DockerDesktop` | `brew install --cask docker` (o `colima`) | `sudo apt install -y docker.io docker-compose-plugin` | `docker --version` |
| **Git** | `winget install Git.Git` | `brew install git` | `sudo apt install -y git` | `git --version` |
| **VS Code** | `winget install Microsoft.VisualStudioCode` | `brew install --cask visual-studio-code` | `sudo snap install code --classic` | `code --version` |

> **Si algo falla con `PATH`:** reinicia la terminal tras instalar Node.js. Si `node -v` muestra una versión vieja (< 20), instala `nvm` / `fnm` y activa Node 22 LTS para usar `fetch` nativo, `AbortSignal.timeout` y `node:test` sin librerías extra. Bibliografía de apoyo: *Microservicios, un enfoque integrado* (Roldán, Valderas y Torres) y *Sistemas Operativos Distribuidos* (Tanenbaum).

## Aprende construyendo

### Tema 1: Qué hace un servidor Node.js y tus primeras 15 líneas HTTP · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear la carpeta `node-catalogo`: Vive junto a tus demás servicios dentro de `~/labs/node-microservices/aurora-node-ms`
- inicializar `package.json` con `"type": "module"`: Te permite usar `import` moderno en JavaScript
- arrancar con `node --check` o `node server.mjs`: Verificas sintaxis y respuesta JSON sin instalar nada extra

> **Antes de empezar:** Antes de instalar librerías grandes, conviene ver que Node.js ya trae todo lo necesario para abrir un pequeño servidor web en pocas líneas.

> **Problema real:** Muchos principiantes instalan 200 paquetes sin entender qué recibe ni qué devuelve una petición HTTP básica.

> **En palabras sencillas:** Piensa en `node-catalogo` como una ventanilla dedicada solo a responder precios de productos en el puerto `3001`: recibe una pregunta (`req`) y devuelve una respuesta (`res`) en texto JSON.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["curl :3001/health"] --> Srv["node-catalogo/server.mjs (:3001)"]
  Srv --> Res["200 OK { servicio, estado }"]
```

1. **Crear la carpeta `node-catalogo`:** Vive junto a tus demás servicios dentro de `~/labs/node-microservices/aurora-node-ms`.
2. **Inicializar `package.json` con `"type": "module"`:** Te permite usar `import` moderno en JavaScript.
3. **Arrancar con `node --check` o `node server.mjs`:** Verificas sintaxis y respuesta JSON sin instalar nada extra.

#### Glosario del tema
- **Puerto (`3001`):** Número de puerta donde escucha este microservicio para no chocar con otros servicios locales.
- **`/health`:** Dirección de chequeo rápido que indica si el servicio está vivo.


[Laboratorio visual interactivo: Event Loop de Node.js en Microservicios de Alta Concurrencia](/visuals/temas/javascript/event-loop-promesas-lab.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-catalogo/server.mjs` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/node-microservices/aurora-node-ms` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `node --check node-catalogo/server.mjs`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p node-catalogo && echo '{"name":"node-catalogo","type":"module"}' > node-catalogo/package.json
```

**Paso 2 — Escribe `node-catalogo/server.mjs`** dentro de `~/labs/node-microservices/aurora-node-ms`:

```js
import http from 'node:http';

const PORT = Number(process.env.PORT ?? 3001);
const productos = [
  { sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1490 },
  { sku: 'TAZ-002', nombre: 'Taza Ceramica', precioCentavos: 2990 },
];

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  if (req.url === '/health') {
    res.end(JSON.stringify({ servicio: 'node-catalogo', estado: 'UP' }));
    return;
  }
  if (req.url === '/api/v1/productos') {
    res.end(JSON.stringify(productos));
    return;
  }
  res.statusCode = 404;
  res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
});

server.listen(PORT, () => console.log('node-catalogo escuchando en :' + PORT));
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-catalogo/server.mjs
```

El servidor responde en JSON tanto en `/health` como en `/api/v1/productos`, y devuelve un `404` limpio para rutas desconocidas.

> **Salida esperada:**
> ```text
> Sin errores de sintaxis (al correr node node-catalogo/server.mjs imprime: node-catalogo escuchando en :3001)
> ```

> **Trampa común:** Olvidar llamar a `return;` después de `res.end(...)`: el código sigue bajando y falla con `ERR_STREAM_WRITE_AFTER_END`.

> **Si algo falla:**
> - **`node: command not found`:** Instala Node.js 22 LTS desde nodejs.org y abre una terminal nueva.

> **Dudas frecuentes:**
> - *¿Puedo probarlo en el navegador?* Sí: ejecuta `node node-catalogo/server.mjs` y abre `http://localhost:3001/health`.

#### Ejercicio verificable 1
¿Por qué asignamos un puerto distinto (`3001`) a `node-catalogo` frente a otros servicios locales?

**Respuesta esperada:** Para que varios microservicios puedan ejecutarse a la vez en tu computadora sin colisionar en el mismo puerto

</details>

### Tema 2: Contratos limpios JSON, códigos HTTP y separación de rutas · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- separar la lógica de búsqueda en `catalogo-store.mjs`: Mantienes las reglas separadas del servidor HTTP
- normalizar el sku antes de buscar: `sku.trim().toUpperCase()` evita fallos tontos por espacios o minúsculas
- usar códigos http semánticos: `200` encontrado, `404` inexistente, `400` entrada inválida

> **Antes de empezar:** Cuando otro servicio llame a `node-catalogo`, necesita respuestas predecibles: `200` si todo fue bien, `400` si pidió mal y `404` si el SKU no existe.

> **Problema real:** Devolver siempre código `200 OK` con `{"ok":false}` confunde a clientes, gateways y herramientas de monitoreo.

> **En palabras sencillas:** Los códigos HTTP son el semáforo universal entre servicios: `2xx` verde (éxito), `4xx` amarillo (error del que pide) y `5xx` rojo (fallo interno del servidor).

#### Cómo funciona

```mermaid
flowchart LR
  Req["GET /api/v1/productos/NO-EXISTE"] --> R{"¿Existe SKU?"}
  R -->|"Sí"| Ok["200 OK + producto"]
  R -->|"No"| NF["404 Not Found + detalle"]
```

1. **Separar la lógica de búsqueda en `catalogo-store.mjs`:** Mantienes las reglas separadas del servidor HTTP.
2. **Normalizar el SKU antes de buscar:** `sku.trim().toUpperCase()` evita fallos tontos por espacios o minúsculas.
3. **Usar códigos HTTP semánticos:** `200` encontrado, `404` inexistente, `400` entrada inválida.

#### Glosario del tema
- **Código `404 Not Found`:** Indica que el recurso solicitado no existe; el cliente no debe reintentar igual.
- **Contrato HTTP:** Acuerdo estable de URLs, métodos, códigos y estructura JSON que ofrece un microservicio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-catalogo/catalogo-store.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-catalogo/package.json` · Comando para probarlo: `node --check node-catalogo/catalogo-store.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-catalogo/catalogo-store.mjs`:

```js
const CATALOGO = new Map([
  ['CAF-001', { sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1490 }],
  ['TAZ-002', { sku: 'TAZ-002', nombre: 'Taza Ceramica', precioCentavos: 2990 }],
]);

export function buscarPorSku(skuBruto) {
  const sku = String(skuBruto ?? '').trim().toUpperCase();
  return CATALOGO.get(sku) ?? null;
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-catalogo/catalogo-store.mjs
```

Usar `Map` da búsqueda en tiempo constante `O(1)` y devuelve `null` explícito cuando el producto no existe.

> **Salida esperada:**
> ```text
> Sintaxis válida en catalogo-store.mjs
> ```

> **Trampa común:** Exponer el stack trace completo del error al usuario final en respuestas JSON de producción.

> **Si algo falla:**
> - **`Cannot use import statement outside a module`:** Verifica que `node-catalogo/package.json` contiene `"type": "module"`.

> **Dudas frecuentes:**
> - *¿Por qué incluir `/v1/` en la ruta?* Permite lanzar `/api/v2/` en el futuro sin romper a los servicios que aún usan `/v1/`.

#### Ejercicio verificable 2
¿Qué código HTTP debe devolver `node-catalogo` cuando le consultan un SKU que no existe?

**Respuesta esperada:** 404 Not Found

</details>

### Tema 3: Apagado ordenado (Graceful Shutdown) y variables de entorno · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- leer `port` desde `process.env`: Nunca fijes configuraciones de producción en el código
- registrar listener para `sigterm` y `sigint`: Cierra el servidor HTTP de forma limpia
- definir un límite de tiempo de cierre: Evita quedarse colgado si una conexión nunca termina

> **Antes de empezar:** En la nube los servidores se reinician constantemente al desplegar versiones nuevas. Si tu proceso muere de golpe, corta peticiones a la mitad.

> **Problema real:** Un despliegue corta 30 pagos en curso porque Node no escuchó la señal `SIGTERM` del contenedor.

> **En palabras sencillas:** Escuchar `SIGTERM` es como bajar la persiana de la tienda diciendo «no entran clientes nuevos, termino de cobrar a los de adentro y cierro tranquilo».

#### Cómo funciona

```mermaid
flowchart LR
  Sig["SIGTERM (Docker / K8s)"] --> Close["server.close()"]
  Close --> Done["Termina peticiones activas y sale (0)"]
```

1. **Leer `PORT` desde `process.env`:** Nunca fijes configuraciones de producción en el código.
2. **Registrar listener para `SIGTERM` y `SIGINT`:** Cierra el servidor HTTP de forma limpia.
3. **Definir un límite de tiempo de cierre:** Evita quedarse colgado si una conexión nunca termina.

#### Glosario del tema
- **Graceful Shutdown:** Cierre ordenado que deja de aceptar tráfico nuevo y completa las peticiones en curso antes de salir.
- **`SIGTERM`:** Señal estándar del sistema operativo para pedir a un proceso que se apague limpiamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-catalogo/shutdown.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-catalogo/package.json` · Comando para probarlo: `node --check node-catalogo/shutdown.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-catalogo/shutdown.mjs`:

```js
export function registrarApagadoOrdenado(server, nombreServicio) {
  const cerrar = (senal) => {
    console.log(`[${nombreServicio}] Recibida ${senal}, cerrando peticiones en curso...`);
    server.close(() => {
      console.log(`[${nombreServicio}] Cierre limpio completado.`);
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => cerrar('SIGTERM'));
  process.on('SIGINT', () => cerrar('SIGINT'));
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-catalogo/shutdown.mjs
```

Con 10 líneas reutilizables proteges cada microservicio Node durante reinicios y despliegues en Docker o Kubernetes.

> **Salida esperada:**
> ```text
> Sintaxis válida en shutdown.mjs
> ```

> **Trampa común:** Llamar a `process.exit(0)` inmediatamente dentro del handler de `SIGTERM` sin esperar el callback de `server.close(...)`.

> **Si algo falla:**
> - **El proceso no cierra con Ctrl+C:** Revisa si hay timers (`setInterval`) o sockets abiertos sin cerrar.

> **Dudas frecuentes:**
> - *¿Cuándo se dispara `SIGINT` frente a `SIGTERM`?* `SIGINT` cuando pulsas Ctrl+C en tu terminal; `SIGTERM` cuando Docker o Kubernetes detienen tu contenedor.

#### Ejercicio verificable 3
¿Qué función cumple `server.close(...)` al recibir una señal `SIGTERM`?

**Respuesta esperada:** Deja de aceptar conexiones nuevas y espera a terminar las peticiones en curso antes de cerrar el proceso

</details>

> **Hacia dónde vamos:** Ya tienes listo *Microservicio autónomo node-catalogo (:3001) funcionando con /health y /api/v1/productos en ~/labs/node-microservices/aurora-node-ms* dentro de `~/labs/node-microservices/aurora-node-ms`. En el [Módulo 1: Express y NestJS](/curso/node-microservices/1) continuaremos sobre estos mismos archivos para avanzar a **Ruta Node · APIs estructuradas con Express/NestJS, validación y DTOs**.
