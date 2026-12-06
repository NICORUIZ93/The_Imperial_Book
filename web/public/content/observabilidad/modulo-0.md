# Módulo 0: Qué es observabilidad y los 3 pilares explicados sin jerga

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/observabilidad/aurora-obs` construyendo paso a paso **Plataforma Tienda Aurora Obs (aurora-obs)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Monitoreo clásico vs Observabilidad: los 3 pilares · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir el rol complementario de los 3 pilares: Métricas avisan -> Trazas ubican -> Logs explican
- crear tu carpeta viva `~/labs/observabilidad/aurora-obs`: Todo el curso instrumentará este mismo servicio
- emitir logs json limpios a `stdout`: Listos para cualquier agregador

> **Antes de empezar:** Si tu tienda online se vuelve lenta a las 3 PM, ¿cómo sabes en 30 segundos qué componente falló sin adivinar?

> **Problema real:** Un equipo solo mira CPU y RAM y descubre que las ventas llevan caídas 2 horas por quejas de clientes.

> **En palabras sencillas:** En un auto de carreras: **Métricas** son el tablero (velocidad, errores/s); **Logs** son la caja negra que anota qué pasó; **Trazas** son el GPS que cronometra cuánto tiempo pasó en cada servicio.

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

#### Glosario del tema
- **Observabilidad:** Capacidad de diagnosticar causas internas desconocidas analizando métricas, logs y trazas externas.
- **Correlación:** Enlazar logs y trazas de la misma petición mediante `traceId`.


[Laboratorio visual interactivo: Waterfall de Traza Distribuida y Calculadora SLO](/visuals/temas/observabilidad/trazas-slo-pipeline.html)


> **En 60 segundos:** **Qué resuelve:** saber **por qué** falló o está lento tu sistema en producción usando los 3 pilares (Logs JSON, Métricas RED/USE y Trazas OpenTelemetry) sin adivinar a ciegas. **Úsalo** antes del primer despliegue real. **Evita** crear 200 alertas ruidosas que nadie lee.

> **Sí vs No:**
> - Sí — Usa logs estructurados JSON con `traceId`, mide latencia con percentiles (`p95`/`p99`) y alerta sobre síntomas de usuario (SLOs), no sobre cada pico puntual de CPU.
> - No — Confiar en el promedio de latencia (oculta el 5 % de usuarios con 8 s de espera) ni loguear contraseñas, JWT o datos bancarios.

> **Predice antes de ejecutar:** Si 95 peticiones responden en 20 ms y 5 peticiones tardan 4 000 ms, ¿qué métrica revela el dolor real de esos clientes: el promedio o el `p99`?
>
> Respuesta: El **`p99` (4 000 ms)**. El promedio (~219 ms) maquilla la tragedia y te hace creer que todo está bien mientras 1 de cada 20 clientes abandona la compra.

> **Consejo de comunidad y producción:** Los equipos SRE coinciden en que un buen `traceId` compartido entre logs, métricas y trazas reduce el tiempo medio de diagnóstico (MTTR) de horas a minutos.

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

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `src/logger.mjs` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/observabilidad/aurora-obs` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `node src/logger.mjs`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p ~/labs/observabilidad/aurora-obs/src ~/labs/observabilidad/aurora-obs/prom ~/labs/observabilidad/aurora-obs/otel ~/labs/observabilidad/aurora-obs/docs ~/labs/observabilidad/aurora-obs/scripts && cd ~/labs/observabilidad/aurora-obs && echo '{"name":"aurora-obs","type":"module"}' > package.json
```

**Paso 2 — Escribe `src/logger.mjs`** dentro de `~/labs/observabilidad/aurora-obs`:

```js
export function logJson(nivel, mensaje, extra = {}) {
  process.stdout.write(JSON.stringify({ ts: new Date().toISOString(), nivel, servicio: 'aurora-obs', mensaje, ...extra }) + '\n');
}
logJson('info', 'Servicio iniciado', { version: '1.0' });
```

Ejecuta en tu terminal dentro de `~/labs/observabilidad/aurora-obs`:

```bash
node src/logger.mjs
```

Cada línea emitida es JSON válido consultable por máquina en Loki o Elasticsearch.

> **Salida esperada:**
> ```text
> {"ts":"...","nivel":"info","servicio":"aurora-obs","mensaje":"Servicio iniciado","version":"1.0"}
> ```

> **Trampa común:** Escribir texto libre multilínea con `console.log` imposible de filtrar en producción.

> **Si algo falla:**
> - **Error de sintaxis:** Verifica Node 20+ y `"type":"module"` en `package.json`.

> **Dudas frecuentes:**
> - *¿Necesito los 3 pilares en un proyecto pequeño?* Empieza con logs JSON + métricas RED.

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

> **Antes de empezar:** Emitir 12 líneas sueltas por cada petición HTTP satura el almacenamiento y dificulta ver el panorama completo de esa compra.

> **Problema real:** Un servidor genera 30 GB diarios de logs `DEBUG` inútiles en producción.

> **En palabras sencillas:** Un **wide event** (*canonical log line*) emite UNA sola línea JSON rica al finalizar cada petición con ruta, status, duración, `traceId` y `pedidoId`.

#### Cómo funciona

```mermaid
flowchart LR
  Req["Petición HTTP"] -->|"1 wide event al final"| Log["{ ruta, status, duracionMs, traceId, pedidoId }"]
```

1. **Usar niveles con disciplina (`error`, `warn`, `info`, `debug`):** `debug` apagado por defecto en producción.
2. **Preferir 1 wide event por petición:** Reduce volumen 5x y facilita consultas analíticas.
3. **Escribir `src/wide-event.mjs`:** Patrón reutilizable en cualquier middleware HTTP.

#### Glosario del tema
- **Wide event:** Registro JSON único por petición que concentra todos sus metadatos, estado y duración.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `src/wide-event.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `src/logger.mjs` · Comando para probarlo: `node src/wide-event.mjs`.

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

> **Salida esperada:**
> ```text
> {"ts":"...","nivel":"info","servicio":"aurora-obs","mensaje":"http_request","ruta":"/api/pedidos","status":201,"duracionMs":42,"traceId":"tr-001"}
> ```

> **Trampa común:** Loguear un `404` de usuario como `ERROR` llenando alertas de falsos fallos del servidor.

> **Si algo falla:**
> - **Nota:** `4xx` suele ser `warn` o `info`; `5xx` siempre es `error`.

> **Dudas frecuentes:**
> - *¿Qué librería usar en Node real?* `pino` por su mínimo impacto en el Event Loop.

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

> **Antes de empezar:** Un solo log imprimiendo `req.headers` expone los JWT `Authorization: Bearer ...` y contraseñas de tus clientes a todo el equipo.

> **Problema real:** Una auditoría descubre números de tarjeta y correos de clientes almacenados en texto claro en Loki.

> **En palabras sencillas:** Pasa siempre tus objetos por una capa de **redacción** que sustituye campos sensibles (`password`, `token`, `authorization`, `tarjeta`) por `[REDACTADO]` antes de serializar.

#### Cómo funciona

```mermaid
flowchart LR
  In["{ sku, token, password }"] --> Red["redactar()"] --> Out["{ sku, token: '[REDACTADO]' }"]
```

1. **Definir lista explícita de campos prohibidos:** Aplica también a cabeceras HTTP.
2. **Probar la redacción con datos simulados:** Verificación directa en `src/redactar.mjs`.
3. **Recordar que los logs suelen conservarse 30+ días y ser visibles para muchos ingenieros:** Nunca pongas secretos ahí.

#### Glosario del tema
- **PII:** Información personal identificable que debe protegerse o redactarse por leyes de privacidad y seguridad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora Obs (aurora-obs)** · Carpeta única `~/labs/observabilidad/aurora-obs` · Archivo que creas o editas ahora: `src/redactar.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/observabilidad/aurora-obs`: `src/logger.mjs` · Comando para probarlo: `node src/redactar.mjs`.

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

> **Salida esperada:**
> ```text
> { pedidoId: 'P-1', authorization: '[REDACTADO]' }
> ```

> **Trampa común:** Hacer `JSON.stringify(req.body)` al recibir un error de login: imprime la contraseña del usuario en el log.

> **Si algo falla:**
> - **En Pino/Spring:** Usa filtros nativos (`redact` en Pino o conversores Logback).

> **Dudas frecuentes:**
> - *¿Y si necesito buscar a un cliente en logs?* Loguea su `clienteId` opaco (UUID), nunca su email ni documento.

#### Ejercicio verificable 3
¿Qué identificador seguro debes loguear para rastrear la compra de un cliente sin exponer PII?

**Respuesta esperada:** Un identificador opaco como clienteId (UUID) en lugar de correo, teléfono o documento

</details>

> **Hacia dónde vamos:** Ya tienes listo *Carpeta viva ~/labs/observabilidad/aurora-obs con tu primer logger JSON estructurado* dentro de `~/labs/observabilidad/aurora-obs`. En el [Módulo 1: Métricas RED y USE](/curso/observabilidad/1) continuaremos sobre estos mismos archivos para avanzar a **Métricas esenciales: Counter, Gauge, Histogram y señales RED / USE**.
