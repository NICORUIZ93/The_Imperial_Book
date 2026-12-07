# Módulo 0: Tu primer microservicio en Node.js desde cero

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **node-microservices** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Tu primer microservicio en Node.js desde cero**, comprobando su comportamiento con pruebas reproducibles.

## Antes de comenzar — Instalación desde cero (Windows, macOS y Linux)

Partimos desde cero absoluto sin asumir herramientas preinstaladas:

| Herramienta | Windows (PowerShell) | macOS (Terminal) | Linux (Ubuntu / Debian) | Verificación |
|---|---|---|---|---|
| **Node.js 22 LTS** | `winget install OpenJS.NodeJS.LTS` | `brew install node@22` | `curl -fsSL https://deb.nodesource.com/setup_22.x \| sudo -E bash - && sudo apt install -y nodejs` | `node -v && npm -v` |
| **Docker** | `winget install Docker.DockerDesktop` | `brew install --cask docker` (o `colima`) | `sudo apt install -y docker.io docker-compose-plugin` | `docker --version` |
| **Git** | `winget install Git.Git` | `brew install git` | `sudo apt install -y git` | `git --version` |
| **VS Code** | `winget install Microsoft.VisualStudioCode` | `brew install --cask visual-studio-code` | `sudo snap install code --classic` | `code --version` |

**Si algo falla con `PATH`:** reinicia la terminal tras instalar Node.js. Si `node -v` muestra una versión vieja (< 20), instala `nvm` / `fnm` y activa Node 22 LTS para usar `fetch` nativo, `AbortSignal.timeout` y `node:test` sin librerías extra. Bibliografía de apoyo: *Microservicios, un enfoque integrado* (Roldán, Valderas y Torres) y *Sistemas Operativos Distribuidos* (Tanenbaum).

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué hace un servidor Node.js y tus primeras 15 líneas HTTP**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Tu primer microservicio en Node.js desde cero**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Tu primer microservicio en Node.js desde cero**.

**Ficha conceptual (las 5 preguntas clave para Tu primer microservicio en Node.js desde cero):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Tu primer microservicio en Node.js desde cero** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Tu primer microservicio en Node.js desde cero** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Tu primer microservicio en Node.js desde cero** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Tu primer microservicio en Node.js desde cero**. |


### Tema 1: Qué hace un servidor Node.js y tus primeras 15 líneas HTTP · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear la carpeta `node-catalogo`: Vive junto a tus demás servicios dentro de `~/labs/node-microservices/aurora-node-ms`
- inicializar `package.json` con `"type": "module"`: Te permite usar `import` moderno en JavaScript
- arrancar con `node --check` o `node server.mjs`: Verificas sintaxis y respuesta JSON sin instalar nada extra

**Problema real:** Muchos principiantes instalan 200 paquetes sin entender qué recibe ni qué devuelve una petición HTTP básica.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["curl :3001/health"] --> Srv["node-catalogo/server.mjs (:3001)"]
  Srv --> Res["200 OK { servicio, estado }"]
```

1. **Crear la carpeta `node-catalogo`:** Vive junto a tus demás servicios dentro de `~/labs/node-microservices/aurora-node-ms`.
2. **Inicializar `package.json` con `"type": "module"`:** Te permite usar `import` moderno en JavaScript.
3. **Arrancar con `node --check` o `node server.mjs`:** Verificas sintaxis y respuesta JSON sin instalar nada extra.

#### Conceptos clave
- **Puerto (`3001`):** Número de puerta donde escucha este microservicio para no chocar con otros servicios locales.
- **`/health`:** Dirección de chequeo rápido que indica si el servicio está vivo.

[Laboratorio visual interactivo: Event Loop de Node.js en Microservicios de Alta Concurrencia](/visuals/temas/javascript/event-loop-promesas-lab.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sin errores de sintaxis (al correr node node-catalogo/server.mjs imprime: node-catalogo escuchando en :3001)
```

> **Trampa común:** Olvidar llamar a `return;` después de `res.end(...)`: el código sigue bajando y falla con `ERR_STREAM_WRITE_AFTER_END`.

**Si algo falla:**
- **`node: command not found`:** Instala Node.js 22 LTS desde nodejs.org y abre una terminal nueva.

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

**Problema real:** Devolver siempre código `200 OK` con `{"ok":false}` confunde a clientes, gateways y herramientas de monitoreo.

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

#### Conceptos clave
- **Código `404 Not Found`:** Indica que el recurso solicitado no existe; el cliente no debe reintentar igual.
- **Contrato HTTP:** Acuerdo estable de URLs, métodos, códigos y estructura JSON que ofrece un microservicio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en catalogo-store.mjs
```

> **Trampa común:** Exponer el stack trace completo del error al usuario final en respuestas JSON de producción.

**Si algo falla:**
- **`Cannot use import statement outside a module`:** Verifica que `node-catalogo/package.json` contiene `"type": "module"`.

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

**Problema real:** Un despliegue corta 30 pagos en curso porque Node no escuchó la señal `SIGTERM` del contenedor.

#### Cómo funciona

```mermaid
flowchart LR
  Sig["SIGTERM (Docker / K8s)"] --> Close["server.close()"]
  Close --> Done["Termina peticiones activas y sale (0)"]
```

1. **Leer `PORT` desde `process.env`:** Nunca fijes configuraciones de producción en el código.
2. **Registrar listener para `SIGTERM` y `SIGINT`:** Cierra el servidor HTTP de forma limpia.
3. **Definir un límite de tiempo de cierre:** Evita quedarse colgado si una conexión nunca termina.

#### Conceptos clave
- **Graceful Shutdown:** Cierre ordenado que deja de aceptar tráfico nuevo y completa las peticiones en curso antes de salir.
- **`SIGTERM`:** Señal estándar del sistema operativo para pedir a un proceso que se apague limpiamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en shutdown.mjs
```

**Trampa común:** Llamar a `process.exit(0)` inmediatamente dentro del handler de `SIGTERM` sin esperar el callback de `server.close(...)`.

**Si algo falla:**
- **El proceso no cierra con Ctrl+C:** Revisa si hay timers (`setInterval`) o sockets abiertos sin cerrar.

#### Ejercicio verificable 3
¿Qué función cumple `server.close(...)` al recibir una señal `SIGTERM`?

**Respuesta esperada:** Deja de aceptar conexiones nuevas y espera a terminar las peticiones en curso antes de cerrar el proceso

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué hace un servidor Node.js y tus primeras 15 líneas HTTP**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Tu primer microservicio en Node.js desde cero** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un microservicio Node hace llamadas HTTP encadenadas sin `AbortController` / timeout, acumulando sockets abiertos hasta agotar descriptores.

#### Procedimiento recomendado antes de programar (Tu primer microservicio en Node.js desde cero)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Tu primer microservicio en Node.js desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Tu primer microservicio en Node.js desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Tu primer microservicio en Node.js desde cero** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Tu primer microservicio en Node.js desde cero** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Tu primer microservicio en Node.js desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Tu primer microservicio en Node.js desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/node-microservices/1).
