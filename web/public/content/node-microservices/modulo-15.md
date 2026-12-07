# Módulo 15: Proyecto final: capstone microservicios Node/TypeScript

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto final: capstone microservicios Node/TypeScript**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Orquestación completa de la Ruta Node con Docker Compose**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto final: capstone microservicios Node/TypeScript**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto final: capstone microservicios Node/TypeScript**.

**Ficha conceptual (las 5 preguntas clave para Proyecto final: capstone microservicios Node/TypeScript):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto final: capstone microservicios Node/TypeScript** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto final: capstone microservicios Node/TypeScript** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto final: capstone microservicios Node/TypeScript** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto final: capstone microservicios Node/TypeScript**. |


### Tema 1: Orquestación completa de la Ruta Node con Docker Compose · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conectar servicios por nombre dns interno: `CATALOGO_URL=http://node-catalogo:3001`
- añadir `healthcheck` a postgresql y servicios: Asegura arranque ordenado
- exponer solo el borde (`3000`) en producción: En local puedes mapear los puertos para depurar

**Problema real:** Probar 3 servicios y PostgreSQL abriendo 5 terminales manuales hace que nadie reproduzca el sistema completo.

**Modelo mental:** `compose-node-ms.yaml` es la partitura de orquesta: arranca PostgreSQL, `node-catalogo`, `node-pedidos` y `node-bff` en la misma red privada con sus variables de entorno y chequeos de salud.

#### Cómo funciona

```mermaid
flowchart LR
  BFF["node-bff :3000"] --> Cat["node-catalogo :3001"]
  BFF --> Ped["node-pedidos :3002"]
  Ped --> PG["PostgreSQL"]
```

1. **Conectar servicios por nombre DNS interno:** `CATALOGO_URL=http://node-catalogo:3001`.
2. **Añadir `healthcheck` a PostgreSQL y servicios:** Asegura arranque ordenado.
3. **Exponer solo el borde (`3000`) en producción:** En local puedes mapear los puertos para depurar.

#### Conceptos clave
- **Orquestación local:** Levantamiento reproducible de todos los servicios y dependencias con un solo archivo Compose.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `compose-node-ms.yaml`:

```yaml
services:
  postgres-pedidos:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: aurora
      POSTGRES_PASSWORD: aurora
      POSTGRES_DB: node_pedidos
  node-catalogo:
    build: ./node-catalogo
    ports: ["3001:3001"]
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f compose-node-ms.yaml && echo "Compose Ruta Node listo"
```

Este archivo une el `Dockerfile` de `node-catalogo` y PostgreSQL en una sola red privada reproducible.

**Salida esperada:**
```text
Compose Ruta Node listo
```

> **Trampa común:** Dejar contraseñas de desarrollo en un Compose usado en producción: en producción se inyectan desde un gestor de secretos.

**Si algo falla:**
- **Puerto `3001` ocupado en local:** Cambia el mapeo del host a `"3101:3001"` sin tocar el código del contenedor.

#### Ejercicio verificable 1
¿Cómo se comunican `node-pedidos` y `node-catalogo` dentro de una red de Docker Compose sin conocer sus direcciones IP?

**Respuesta esperada:** Mediante el nombre del servicio en compose.yaml resuelto automáticamente por el DNS interno de Docker

</details>

### Tema 2: Prueba integral de resiliencia: caída controlada y degradación limpia · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar `armarfichamovil` con un servicio de reseñas que rechaza la promesa: Confirma que el producto sigue entregándose íntegro
- probar `circuitbreakersimple` abriendo tras 3 fallos: Confirma fallo rápido y ejecución del fallback
- ejecutar toda la suite de golpe con `node --test`: Valida todos los módulos construidos en la Ruta Node

**Problema real:** El equipo asume que el Circuit Breaker y el BFF funcionan, pero nunca apagó un servicio para verificarlo.

**Modelo mental:** Simular la caída de reseñas o catálogo en una prueba automatizada demuestra con evidencia real que tu degradación parcial y tus fallbacks responden sin romper la app.

#### Cómo funciona

```mermaid
flowchart LR
  Sim["Simular caída de reseñas"] --> BFF["armarFichaMovil()"]
  BFF --> Res["Producto OK + resenas: [] (sin 500)"]
```

1. **Probar `armarFichaMovil` con un servicio de reseñas que rechaza la promesa:** Confirma que el producto sigue entregándose íntegro.
2. **Probar `CircuitBreakerSimple` abriendo tras 3 fallos:** Confirma fallo rápido y ejecución del fallback.
3. **Ejecutar toda la suite de golpe con `node --test`:** Valida todos los módulos construidos en la Ruta Node.

#### Conceptos clave
- **Prueba de caos controlada:** Experimento seguro para verificar que el sistema degrada correctamente ante un fallo real de dependencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-bff/ficha-producto.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { armarFichaMovil } from './ficha-producto.mjs';

test('degrada limpiamente si falla el servicio de resenas', async () => {
  const ficha = await armarFichaMovil({
    obtenerProducto: async () => ({ sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1490 }),
    obtenerResenas: async () => { throw new Error('Servicio resenas caido'); },
  });
  assert.equal(ficha.sku, 'CAF-001');
  assert.deepEqual(ficha.resenas, []);
});
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --test node-pedidos/*.test.mjs node-bff/*.test.mjs
```

Acabas de verificar en una sola corrida todos los contratos, validaciones, errores y la degradación resiliente del BFF.

**Salida esperada:**
```text
All tests passed (4/4 tests en verde)
```

> **Trampa común:** Hacer pruebas de caos directamente en producción sin haber probado primero en pruebas automatizadas y staging.

**Si algo falla:**
- **Un test falla por ruta relativa:** Ejecuta el comando desde la raíz `~/labs/node-microservices/aurora-node-ms`.

#### Ejercicio verificable 2
¿Qué verifica la prueba `degrada limpiamente si falla el servicio de resenas`?

**Respuesta esperada:** Que el BFF sigue devolviendo la ficha del producto con una lista vacía de reseñas en vez de responder error 500

</details>

### Tema 3: Defensa arquitectónica ante comité (ARB) y cierre de portafolio · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mostrar el mapa de servicios y propiedad de datos: Cada servicio posee su esquema; cero tablas compartidas
- explicar los modos de fallo y compensaciones: Outbox + consumidor idempotente + Saga + Circuit Breaker
- documentar en `readme-node.md` los comandos exactos de verificación: Reproducible por cualquier evaluador en 2 minutos

**Problema real:** Un ingeniero propone 12 microservicios en una entrevista y no sabe defender el coste operativo ni la consistencia de datos.

**Modelo mental:** Una defensa arquitectónica sólida responde 4 preguntas con evidencia: límites de datos, modo de fallo, observabilidad y retorno real frente a un monolito modular.

#### Cómo funciona

```mermaid
flowchart LR
  Ev["Código + Tests + SLOs + ADRs"] --> ARB["Defensa ante Architecture Review Board"]
```

1. **Mostrar el mapa de servicios y propiedad de datos:** Cada servicio posee su esquema; cero tablas compartidas.
2. **Explicar los modos de fallo y compensaciones:** Outbox + consumidor idempotente + Saga + Circuit Breaker.
3. **Documentar en `README-NODE.md` los comandos exactos de verificación:** Reproducible por cualquier evaluador en 2 minutos.

#### Conceptos clave
- **ARB (Architecture Review Board):** Revisión técnica donde se evalúan riesgos, trade-offs y sostenibilidad de una arquitectura antes de invertir en ella.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `docs/README-NODE.md`:

```markdown
# Tienda Aurora Microservicios — Ruta Node
1. Servicios independientes en `~/labs/node-microservices/aurora-node-ms`: `node-catalogo`, `node-pedidos`, `node-bff`.
2. Pruebas automatizadas: `node --test node-pedidos/*.test.mjs node-bff/*.test.mjs`.
3. Decisiones y operación documentadas en `docs/slo-node-pedidos.md` y `docs/adr-node-strangler.md`.
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f docs/README-NODE.md && echo "Portafolio Ruta Node completo"
```

Cierras la Ruta Node con código real, pruebas verificables, SLOs, ADR y criterio claro de arquitecto.

**Salida esperada:**
```text
Portafolio Ruta Node completo
```

**Trampa común:** Defender una arquitectura por moda tecnológica en lugar de por restricciones reales de negocio, equipo y escala.

**Si algo falla:**
- **¿Qué sigue ahora?** Puedes combinar esta ruta con [Kubernetes](/curso/kubernetes/0), [Observabilidad](/curso/observabilidad/0) o [Seguridad](/curso/seguridad/0).

#### Ejercicio verificable 3
¿Qué evidencia concreta fortalece una defensa ante un Architecture Review Board (ARB)?

**Respuesta esperada:** Límites claros de datos, análisis de modos de fallo, pruebas de resiliencia, SLOs medibles y ADRs con compromisos explícitos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Orquestación completa de la Ruta Node con Docker Compose**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto final: capstone microservicios Node/TypeScript** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un microservicio Node hace llamadas HTTP encadenadas sin `AbortController` / timeout, acumulando sockets abiertos hasta agotar descriptores.

#### Procedimiento recomendado antes de programar (Proyecto final: capstone microservicios Node/TypeScript)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto final: capstone microservicios Node/TypeScript** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto final: capstone microservicios Node/TypeScript** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final: capstone microservicios Node/TypeScript** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final: capstone microservicios Node/TypeScript** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto final: capstone microservicios Node/TypeScript** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto final: capstone microservicios Node/TypeScript** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 14](/curso/node-microservices/14) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **node-microservices**.
