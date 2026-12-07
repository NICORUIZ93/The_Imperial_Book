# Módulo 4: Testing en Node.js: pruebas unitarias, HTTP y contratos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Testing en Node.js: pruebas unitarias, HTTP y contratos**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Pruebas unitarias rápidas sin dependencias externas con node:test**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Testing en Node.js: pruebas unitarias, HTTP y contratos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Testing en Node.js: pruebas unitarias, HTTP y contratos**.

**Ficha conceptual (las 5 preguntas clave para Testing en Node.js: pruebas unitarias, HTTP y contratos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Testing en Node.js: pruebas unitarias, HTTP y contratos** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Testing en Node.js: pruebas unitarias, HTTP y contratos** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Testing en Node.js: pruebas unitarias, HTTP y contratos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Testing en Node.js: pruebas unitarias, HTTP y contratos**. |


### Tema 1: Pruebas unitarias rápidas sin dependencias externas con node:test · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar camino feliz y casos inválidos: Verifica tanto `{ sku: "CAF-001", cantidad: 2 }` como cantidad `0` o negativa
- usar `assert.deepequal` y `assert.equal` de `node:assert/strict`: Comparación estricta sin coerciones raras
- ejecutar con `node --test`: Funciona igual en tu portátil y en GitHub Actions

**Problema real:** Un equipo retrasa escribir pruebas porque pasa horas peleando con configuraciones ESM de frameworks externos.

**Modelo mental:** Una prueba unitaria es un inspector de calidad que prueba tu función con datos buenos y malos en menos de un parpadeo.

#### Cómo funciona

```mermaid
flowchart LR
  T["node --test"] --> V["validarCrearPedido(...)"]
  V --> Ok["Assertions verdes en <50ms"]
```

1. **Probar camino feliz y casos inválidos:** Verifica tanto `{ sku: "CAF-001", cantidad: 2 }` como cantidad `0` o negativa.
2. **Usar `assert.deepEqual` y `assert.equal` de `node:assert/strict`:** Comparación estricta sin coerciones raras.
3. **Ejecutar con `node --test`:** Funciona igual en tu portátil y en GitHub Actions.

#### Conceptos clave
- **`node:test`:** Módulo nativo integrado en Node.js para escribir y ejecutar suites de pruebas automatizadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/validador-pedido.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { validarCrearPedido } from './validador-pedido.mjs';

test('acepta un pedido valido y normaliza el SKU', () => {
  const res = validarCrearPedido({ sku: ' caf-001 ', cantidad: 2 });
  assert.equal(res.ok, true);
  assert.deepEqual(res.dato, { sku: 'CAF-001', cantidad: 2 });
});

test('rechaza cantidades menores a 1', () => {
  const res = validarCrearPedido({ sku: 'CAF-001', cantidad: 0 });
  assert.equal(res.ok, false);
  assert.ok(res.errores.length > 0);
});
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --test node-pedidos/validador-pedido.test.mjs
```

Acabas de ejecutar pruebas reales en milisegundos directamente sobre `validador-pedido.mjs` que creaste en el Módulo 3.

**Salida esperada:**
```text
tests 2 | pass 2 | fail 0
```

> **Trampa común:** Hacer que una prueba unitaria dependa de internet o de otro microservicio encendido.

**Si algo falla:**
- **`ERR_MODULE_NOT_FOUND`:** Asegúrate de ejecutar el comando desde `~/labs/node-microservices/aurora-node-ms` y que `validador-pedido.mjs` ya existe.

#### Ejercicio verificable 1
¿Qué módulo nativo de Node.js permite correr pruebas unitarias sin instalar librerías adicionales?

**Respuesta esperada:** node:test

</details>

### Tema 2: Pruebas de integración HTTP y Testcontainers para PostgreSQL real · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar `aproblemjson` y tus endpoints http: Asegura códigos `201`, `400` y `404` reales
- usar postgresql efímero en integración: Nunca corras pruebas destructivas sobre la base de desarrollo compartida
- separar `test:unit` (milisegundos) de `test:int` (segundos): Feedback rápido al programar y confianza total en CI

**Problema real:** Las consultas SQL pasan con un mock en memoria pero fallan en producción por un error de sintaxis de PostgreSQL.

**Modelo mental:** Testcontainers levanta un PostgreSQL real en Docker durante 3 segundos para tu prueba, aplica `001_pedidos.sql` y lo destruye al terminar.

#### Cómo funciona

```mermaid
flowchart LR
  Test["Suite integración"] --> TC["Testcontainers (PostgreSQL efímero)"]
  TC --> SQL["001_pedidos.sql real"]
```

1. **Probar `aProblemJson` y tus endpoints HTTP:** Asegura códigos `201`, `400` y `404` reales.
2. **Usar PostgreSQL efímero en integración:** Nunca corras pruebas destructivas sobre la base de desarrollo compartida.
3. **Separar `test:unit` (milisegundos) de `test:int` (segundos):** Feedback rápido al programar y confianza total en CI.

#### Conceptos clave
- **Testcontainers:** Librería que crea y destruye contenedores Docker reales efímeros dentro de tus pruebas automatizadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/errores-http.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { AppError, aProblemJson } from './errores-http.mjs';

test('formatea AppError como problem+json sin perder requestId', () => {
  const err = new AppError(404, 'SKU no encontrado', 'No existe CAF-999');
  const res = aProblemJson(err, 'req-123');
  assert.equal(res.status, 404);
  assert.equal(res.body.requestId, 'req-123');
});
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --test node-pedidos/errores-http.test.mjs
```

Verificas que tus errores de dominio mantienen el código `404` y propagan el `requestId` exacto.

**Salida esperada:**
```text
tests 1 | pass 1 | fail 0
```

> **Trampa común:** Dejar puertos fijos (`5432`) en pruebas de integración: chocan con tu PostgreSQL local; deja que Testcontainers asigne un puerto aleatorio.

**Si algo falla:**
- **Docker no está encendido al usar Testcontainers:** Arranca Docker Desktop / Colima antes de ejecutar pruebas con contenedores.

#### Ejercicio verificable 2
¿Por qué las pruebas de integración contra PostgreSQL real con Testcontainers complementan a los mocks unitarios?

**Respuesta esperada:** Porque validan migraciones, restricciones CHECK y consultas SQL reales que los mocks en memoria no detectan

</details>

### Tema 3: Contract Testing (Pact) entre node-pedidos y node-catalogo · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- describir solo los campos que el consumidor usa realmente: Permite al proveedor añadir campos nuevos sin romper nada
- publicar contratos desde ci del consumidor: Cada versión queda trazada por commit
- verificar en ci del proveedor antes de liberar: Bloquea cambios incompatibles antes de llegar a producción

**Problema real:** Un cambio inocente en el JSON de un servicio tumba a tres servicios consumidores al desplegar.

**Modelo mental:** Un contrato Pact es una promesa firmada por el consumidor (`node-pedidos`) que el proveedor (`node-catalogo`) verifica automáticamente en su propio CI antes de desplegar.

#### Cómo funciona

```mermaid
flowchart LR
  Cons["node-pedidos define expectativas"] --> Broker["Pact Broker"]
  Broker --> Prov["node-catalogo verifica antes de desplegar"]
```

1. **Describir solo los campos que el consumidor usa realmente:** Permite al proveedor añadir campos nuevos sin romper nada.
2. **Publicar contratos desde CI del consumidor:** Cada versión queda trazada por commit.
3. **Verificar en CI del proveedor antes de liberar:** Bloquea cambios incompatibles antes de llegar a producción.

#### Conceptos clave
- **Consumer-Driven Contract Testing:** Pruebas donde el consumidor especifica qué campos necesita y el proveedor garantiza no romperlos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/contrato-catalogo.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { buscarPorSku } from '../node-catalogo/catalogo-store.mjs';

test('contrato catalogo: entrega sku, nombre y precioCentavos entero', () => {
  const prod = buscarPorSku('CAF-001');
  assert.ok(prod);
  assert.equal(typeof prod.sku, 'string');
  assert.equal(typeof prod.precioCentavos, 'number');
  assert.ok(Number.isInteger(prod.precioCentavos));
});
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --test node-pedidos/contrato-catalogo.test.mjs
```

Esta verificación garantiza que `precioCentavos` sigue siendo un entero exacto como espera `node-pedidos`.

**Salida esperada:**
```text
tests 1 | pass 1 | fail 0
```

**Trampa común:** Aserciones demasiado rígidas que prohíben al proveedor agregar campos nuevos opcionales.

**Si algo falla:**
- **¿Puedo evolucionar un campo sin romper?** Añade el campo nuevo manteniendo el viejo temporalmente (patrón Expand & Contract).

#### Ejercicio verificable 3
¿Qué problema resuelve el Consumer-Driven Contract Testing que los tests unitarios aislados no detectan?

**Respuesta esperada:** Detecta cambios incompatibles en el contrato JSON entre un servicio proveedor y sus consumidores antes de desplegar

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Pruebas unitarias rápidas sin dependencias externas con node:test**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Testing en Node.js: pruebas unitarias, HTTP y contratos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dos servicios validan contratos JSON de memoria sin esquemas compartidos ni pruebas de contrato; un cambio de campo rompe al consumidor en producción.

#### Procedimiento recomendado antes de programar (Testing en Node.js: pruebas unitarias, HTTP y contratos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Testing en Node.js: pruebas unitarias, HTTP y contratos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Testing en Node.js: pruebas unitarias, HTTP y contratos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing en Node.js: pruebas unitarias, HTTP y contratos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Testing en Node.js: pruebas unitarias, HTTP y contratos** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Testing en Node.js: pruebas unitarias, HTTP y contratos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Testing en Node.js: pruebas unitarias, HTTP y contratos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/node-microservices/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/node-microservices/5).
