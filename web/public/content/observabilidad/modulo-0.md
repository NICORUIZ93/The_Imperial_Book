# Módulo 0: Qué es observabilidad y los 3 pilares explicados sin jerga

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `docker` y `probabilidad-estadistica` (para percentiles p95/p99 y Error Budgets/SLOs).
> - **Resultado verificable:** Instrumentar métricas (Prometheus), logs (Loki), trazas (OpenTelemetry) y alertas basadas en SLO.
> - **Qué NO cubre (Fuente Única de Verdad):** **Es dueño único de Observabilidad y SRE.**

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Qué es observabilidad y los 3 pilares explicados sin jerga**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Monitoreo clásico vs Observabilidad: los 3 pilares**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Qué es observabilidad y los 3 pilares explicados sin jerga**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Monitorear dice si algo está caído; **observar** permite explicar *por qué* ocurre un comportamiento inédito combinando los tres pilares: **métricas** (agregados numéricos y percentiles p95/p99), **logs estructurados** (eventos discretos con contexto JSON) y **trazas distribuidas** (recorrido completo de una petición). En este módulo aplicas exactamente ese principio al trabajar con **Qué es observabilidad y los 3 pilares explicados sin jerga**.

**Ficha conceptual (las 5 preguntas clave para Qué es observabilidad y los 3 pilares explicados sin jerga):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Qué es observabilidad y los 3 pilares explicados sin jerga** dentro de `observabilidad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Qué es observabilidad y los 3 pilares explicados sin jerga** en proyectos de observabilidad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `observabilidad`. |
| **Por qué se aplica aquí** | Porque dominar **Qué es observabilidad y los 3 pilares explicados sin jerga** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Qué es observabilidad y los 3 pilares explicados sin jerga**. |


### Tema 1: Monitoreo clásico vs Observabilidad: los 3 pilares · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir el rol complementario de los 3 pilares: Métricas avisan -> Trazas ubican -> Logs explican
- crear tu carpeta viva `~/labs/observabilidad/aurora-obs`: Todo el curso instrumentará este mismo servicio
- emitir logs json limpios a `stdout`: Listos para cualquier agregador

**Problema real:** Un equipo solo mira CPU y RAM y descubre que las ventas llevan caídas 2 horas por quejas de clientes.

#### Cómo funciona

```mermaid
flowchart LR
  App["aurora-obs"] --> M["Métricas (¿va mal?)"]
  App --> T["Trazas (¿dónde tarda?)"]
  App --> L["Logs (¿por qué falló?)"]
```

1. **Distinguir el rol complementario de los 3 pilares:** Métricas avisan -> Trazas ubican -> Logs explican.
2. **Crear tu carpeta viva `~/labs/observabilidad/aurora-obs`:** Todo el curso instrumentará este mismo servicio.
3. **Emitir logs JSON limpios a `stdout`:** Listos para cualquier agregador.

#### Conceptos clave
- **Observabilidad:** Capacidad de diagnosticar causas internas desconocidas analizando métricas, logs y trazas externas.
- **Correlación:** Enlazar logs y trazas de la misma petición mediante `traceId`.

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Docker + Docker Compose, curl y Node.js 22 LTS** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Docker.DockerDesktop OpenJS.NodeJS.LTS` |
| **macOS** (Terminal + Homebrew) | `brew install node curl && brew install --cask docker` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y docker.io docker-compose-v2 curl nodejs` |

**Verificación rápida en tu terminal:**
```bash
docker compose version && curl --version | head -n 1
```

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Waterfall de Traza Distribuida y Calculadora SLO](/visuals/temas/observabilidad/trazas-slo-pipeline.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p ~/labs/observabilidad/aurora-obs/src ~/labs/observabilidad/aurora-obs/prom ~/labs/observabilidad/aurora-obs/otel ~/labs/observabilidad/aurora-obs/docs ~/labs/observabilidad/aurora-obs/scripts && cd ~/labs/observabilidad/aurora-obs && echo '{"name":"aurora-obs","type":"module"}' > package.json
```

**Paso 2 — Escribe `src/logger.mjs`** dentro de `~/labs/observabilidad/aurora-obs`:

```js
export function logJson(nivel, mensaje, extra = {}) {
  process.stdout.write(JSON.stringify({ ts: new Date().toISOString(), nivel, servicio: 'aurora-obs', mensaje, ...extra }) + '
');
}
logJson('info', 'Servicio iniciado', { version: '1.0' });
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
node src/logger.mjs
```

Cada línea emitida es JSON válido consultable por máquina en Loki o Elasticsearch.

**Salida esperada:**
```text
{"ts":"...","nivel":"info","servicio":"aurora-obs","mensaje":"Servicio iniciado","version":"1.0"}
```

> **Trampa común:** Escribir texto libre multilínea con `console.log` imposible de filtrar en producción.

**Si algo falla:**
- **Error de sintaxis:** Verifica Node 20+ y `"type":"module"` en `package.json`.

#### Ejercicio verificable 1
¿Qué pregunta distinta responde cada uno de los 3 pilares de observabilidad?

**Respuesta esperada:** Métricas detectan si hay problema y cuánto impacta; trazas localizan dónde está la demora; logs detallan qué ocurrió exactamente

</details>

### Tema 2: Niveles de log útiles y wide events (canonical log lines) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar niveles con disciplina (`error`, `warn`, `info`, `debug`): `debug` apagado por defecto en producción
- preferir 1 wide event por petición: Reduce volumen 5x y facilita consultas analíticas
- escribir `src/wide-event.mjs`: Patrón reutilizable en cualquier middleware HTTP

**Problema real:** Un servidor genera 30 GB diarios de logs `DEBUG` inútiles en producción.

#### Cómo funciona

```mermaid
flowchart LR
  Req["Petición HTTP"] -->|"1 wide event al final"| Log["{ ruta, status, duracionMs, traceId, pedidoId }"]
```

1. **Usar niveles con disciplina (`error`, `warn`, `info`, `debug`):** `debug` apagado por defecto en producción.
2. **Preferir 1 wide event por petición:** Reduce volumen 5x y facilita consultas analíticas.
3. **Escribir `src/wide-event.mjs`:** Patrón reutilizable en cualquier middleware HTTP.

#### Conceptos clave
- **Wide event:** Registro JSON único por petición que concentra todos sus metadatos, estado y duración.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `src/wide-event.mjs`:

```js
import { logJson } from './logger.mjs';
export function registrarPeticion({ ruta, status, duracionMs, traceId }) {
  const nivel = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info';
  logJson(nivel, 'http_request', { ruta, status, duracionMs, traceId });
}
registrarPeticion({ ruta: '/api/pedidos', status: 201, duracionMs: 42, traceId: 'tr-001' });
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
node src/wide-event.mjs
```

Automáticamente asigna nivel `error` a `5xx`, `warn` a `4xx` e `info` a `2xx`.

**Salida esperada:**
```text
{"ts":"...","nivel":"info","servicio":"aurora-obs","mensaje":"http_request","ruta":"/api/pedidos","status":201,"duracionMs":42,"traceId":"tr-001"}
```

> **Trampa común:** Loguear un `404` de usuario como `ERROR` llenando alertas de falsos fallos del servidor.

**Si algo falla:**
- **Nota:** `4xx` suele ser `warn` o `info`; `5xx` siempre es `error`.

#### Ejercicio verificable 2
¿Qué ventaja tiene emitir un único *wide event* al terminar cada petición HTTP frente a imprimir 10 logs sueltos?

**Respuesta esperada:** Reduce volumen y costes mientras agrupa ruta, status, duración y traceId en una sola línea consultable

</details>

### Tema 3: Privacidad en logs: redacción automática de PII y tokens · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir lista explícita de campos prohibidos: Aplica también a cabeceras HTTP
- probar la redacción con datos simulados: Verificación directa en `src/redactar.mjs`
- recordar que los logs suelen conservarse 30+ días y ser visibles para muchos ingenieros: Nunca pongas secretos ahí

**Problema real:** Una auditoría descubre números de tarjeta y correos de clientes almacenados en texto claro en Loki.

#### Cómo funciona

```mermaid
flowchart LR
  In["{ sku, token, password }"] --> Red["redactar()"] --> Out["{ sku, token: '[REDACTADO]' }"]
```

1. **Definir lista explícita de campos prohibidos:** Aplica también a cabeceras HTTP.
2. **Probar la redacción con datos simulados:** Verificación directa en `src/redactar.mjs`.
3. **Recordar que los logs suelen conservarse 30+ días y ser visibles para muchos ingenieros:** Nunca pongas secretos ahí.

#### Conceptos clave
- **PII:** Información personal identificable que debe protegerse o redactarse por leyes de privacidad y seguridad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/observabilidad/aurora-obs` y crea o actualiza `src/redactar.mjs`:

```js
const PROHIBIDOS = new Set(['password', 'token', 'authorization', 'tarjeta', 'cvv']);
export function redactar(obj) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, PROHIBIDOS.has(k.toLowerCase()) ? '[REDACTADO]' : v]));
}
console.log(redactar({ pedidoId: 'P-1', authorization: 'Bearer secret' }));
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
node src/redactar.mjs
```

Cualquier clave prohibida queda saneada automáticamente antes de tocar `stdout`.

**Salida esperada:**
```text
{ pedidoId: 'P-1', authorization: '[REDACTADO]' }
```

**Trampa común:** Hacer `JSON.stringify(req.body)` al recibir un error de login: imprime la contraseña del usuario en el log.

**Si algo falla:**
- **En Pino/Spring:** Usa filtros nativos (`redact` en Pino o conversores Logback).

#### Ejercicio verificable 3
¿Qué identificador seguro debes loguear para rastrear la compra de un cliente sin exponer PII?

**Respuesta esperada:** Un identificador opaco como clienteId (UUID) en lugar de correo, teléfono o documento

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Monitoreo clásico vs Observabilidad: los 3 pilares**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Qué es observabilidad y los 3 pilares explicados sin jerga** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un dashboard muestra solo el promedio de latencia (p50 = 40 ms) y oculta que el 5% más lento (p95/p99) tarda 6 segundos por bloqueos de BD.

#### Procedimiento recomendado antes de programar (Qué es observabilidad y los 3 pilares explicados sin jerga)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Qué es observabilidad y los 3 pilares explicados sin jerga** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Qué es observabilidad y los 3 pilares explicados sin jerga** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es observabilidad y los 3 pilares explicados sin jerga** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es observabilidad y los 3 pilares explicados sin jerga** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Qué es observabilidad y los 3 pilares explicados sin jerga** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Qué es observabilidad y los 3 pilares explicados sin jerga** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/observabilidad/1).
