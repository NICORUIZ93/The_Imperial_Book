# Módulo 7: Ruta Node · Testing en Node.js: pruebas unitarias, HTTP y contratos

> **De dónde venimos:** En el [Módulo 5: Node · Config y discovery Node](/curso/microservicios/5) dejaste listo en `~/labs/microservicios/aurora-ms`: *Módulo de configuración fail-fast validada al arranque para node-pedidos*. Seguimos trabajando dentro de **la misma carpeta `~/labs/microservicios/aurora-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Node · Testing en Node.js: pruebas unitarias, HTTP y contratos**.

## Aprende construyendo

### Tema 1: Pruebas unitarias rápidas sin dependencias externas con node:test · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar camino feliz y casos inválidos: Verifica tanto `{ sku: "CAF-001", cantidad: 2 }` como cantidad `0` o negativa
- usar `assert.deepequal` y `assert.equal` de `node:assert/strict`: Comparación estricta sin coerciones raras
- ejecutar con `node --test`: Funciona igual en tu portátil y en GitHub Actions

> **Antes de empezar:** Node 22 incluye un runner de pruebas oficial (`node:test` y `node:assert/strict`) que corre en milisegundos sin instalar nada extra.

> **Problema real:** Un equipo retrasa escribir pruebas porque pasa horas peleando con configuraciones ESM de frameworks externos.

> **Modelo mental:** Una prueba unitaria es un inspector de calidad que prueba tu función con datos buenos y malos en menos de un parpadeo.

#### Cómo funciona

```mermaid
flowchart LR
  T["node --test"] --> V["validarCrearPedido(...)"]
  V --> Ok["Assertions verdes en <50ms"]
```

1. **Probar camino feliz y casos inválidos:** Verifica tanto `{ sku: "CAF-001", cantidad: 2 }` como cantidad `0` o negativa.
2. **Usar `assert.deepEqual` y `assert.equal` de `node:assert/strict`:** Comparación estricta sin coerciones raras.
3. **Ejecutar con `node --test`:** Funciona igual en tu portátil y en GitHub Actions.

#### Glosario del tema
- **`node:test`:** Módulo nativo integrado en Node.js para escribir y ejecutar suites de pruebas automatizadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/microservicios/aurora-ms` · Archivo que creas o editas ahora: `node-pedidos/validador-pedido.test.mjs` · Qué tienes listo antes de este paso: ya creados en `~/labs/microservicios/aurora-ms`: `node-pedidos/validador-pedido.mjs` · Comando para probarlo: `node --test node-pedidos/validador-pedido.test.mjs`.

Asegúrate de estar dentro de `~/labs/microservicios/aurora-ms` y crea o actualiza `node-pedidos/validador-pedido.test.mjs`:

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

Ejecuta en tu terminal dentro de `~/labs/microservicios/aurora-ms`:

```bash
node --test node-pedidos/validador-pedido.test.mjs
```

Acabas de ejecutar pruebas reales en milisegundos directamente sobre `validador-pedido.mjs` que creaste en el Módulo 3.

> **Salida esperada:**
> ```text
> tests 2 | pass 2 | fail 0
> ```

> **Trampa común:** Hacer que una prueba unitaria dependa de internet o de otro microservicio encendido.

> **Si algo falla:**
> - **`ERR_MODULE_NOT_FOUND`:** Asegúrate de ejecutar el comando desde `~/labs/microservicios/aurora-ms` y que `validador-pedido.mjs` ya existe.

> **Dudas frecuentes:**
> - *¿Puedo usar Vitest o Jest en proyectos grandes?* Sí, la estructura `test(...)` y `expect/assert` es casi idéntica.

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

> **Antes de empezar:** Las pruebas unitarias prueban tu lógica; las pruebas de integración prueban tu capa HTTP y SQL real contra una base de datos efímera.

> **Problema real:** Las consultas SQL pasan con un mock en memoria pero fallan en producción por un error de sintaxis de PostgreSQL.

> **Modelo mental:** Testcontainers levanta un PostgreSQL real en Docker durante 3 segundos para tu prueba, aplica `001_pedidos.sql` y lo destruye al terminar.

#### Cómo funciona

```mermaid
flowchart LR
  Test["Suite integración"] --> TC["Testcontainers (PostgreSQL efímero)"]
  TC --> SQL["001_pedidos.sql real"]
```

1. **Probar `aProblemJson` y tus endpoints HTTP:** Asegura códigos `201`, `400` y `404` reales.
2. **Usar PostgreSQL efímero en integración:** Nunca corras pruebas destructivas sobre la base de desarrollo compartida.
3. **Separar `test:unit` (milisegundos) de `test:int` (segundos):** Feedback rápido al programar y confianza total en CI.

#### Glosario del tema
- **Testcontainers:** Librería que crea y destruye contenedores Docker reales efímeros dentro de tus pruebas automatizadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/microservicios/aurora-ms` · Archivo que creas o editas ahora: `node-pedidos/errores-http.test.mjs` · Qué tienes listo antes de este paso: ya creados en `~/labs/microservicios/aurora-ms`: `node-pedidos/errores-http.mjs` · Comando para probarlo: `node --test node-pedidos/errores-http.test.mjs`.

Asegúrate de estar dentro de `~/labs/microservicios/aurora-ms` y crea o actualiza `node-pedidos/errores-http.test.mjs`:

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

Ejecuta en tu terminal dentro de `~/labs/microservicios/aurora-ms`:

```bash
node --test node-pedidos/errores-http.test.mjs
```

Verificas que tus errores de dominio mantienen el código `404` y propagan el `requestId` exacto.

> **Salida esperada:**
> ```text
> tests 1 | pass 1 | fail 0
> ```

> **Trampa común:** Dejar puertos fijos (`5432`) en pruebas de integración: chocan con tu PostgreSQL local; deja que Testcontainers asigne un puerto aleatorio.

> **Si algo falla:**
> - **Docker no está encendido al usar Testcontainers:** Arranca Docker Desktop / Colima antes de ejecutar pruebas con contenedores.

> **Dudas frecuentes:**
> - *¿Qué hace Supertest?* Permite disparar peticiones HTTP contra una app Express/NestJS sin abrir un puerto fijo.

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

> **Antes de empezar:** Cuando `node-catalogo` cambia el nombre de `precioCentavos` a `precio`, rompe a `node-pedidos` en producción aunque ambos tengan 100 % de tests unitarios en verde.

> **Problema real:** Un cambio inocente en el JSON de un servicio tumba a tres servicios consumidores al desplegar.

> **Modelo mental:** Un contrato Pact es una promesa firmada por el consumidor (`node-pedidos`) que el proveedor (`node-catalogo`) verifica automáticamente en su propio CI antes de desplegar.

#### Cómo funciona

```mermaid
flowchart LR
  Cons["node-pedidos define expectativas"] --> Broker["Pact Broker"]
  Broker --> Prov["node-catalogo verifica antes de desplegar"]
```

1. **Describir solo los campos que el consumidor usa realmente:** Permite al proveedor añadir campos nuevos sin romper nada.
2. **Publicar contratos desde CI del consumidor:** Cada versión queda trazada por commit.
3. **Verificar en CI del proveedor antes de liberar:** Bloquea cambios incompatibles antes de llegar a producción.

#### Glosario del tema
- **Consumer-Driven Contract Testing:** Pruebas donde el consumidor especifica qué campos necesita y el proveedor garantiza no romperlos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/microservicios/aurora-ms` · Archivo que creas o editas ahora: `node-pedidos/contrato-catalogo.test.mjs` · Qué tienes listo antes de este paso: ya creados en `~/labs/microservicios/aurora-ms`: `node-catalogo/catalogo-store.mjs`, `node-pedidos/package.json` · Comando para probarlo: `node --test node-pedidos/contrato-catalogo.test.mjs`.

Asegúrate de estar dentro de `~/labs/microservicios/aurora-ms` y crea o actualiza `node-pedidos/contrato-catalogo.test.mjs`:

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

Ejecuta en tu terminal dentro de `~/labs/microservicios/aurora-ms`:

```bash
node --test node-pedidos/contrato-catalogo.test.mjs
```

Esta verificación garantiza que `precioCentavos` sigue siendo un entero exacto como espera `node-pedidos`.

> **Salida esperada:**
> ```text
> tests 1 | pass 1 | fail 0
> ```

> **Trampa común:** Aserciones demasiado rígidas que prohíben al proveedor agregar campos nuevos opcionales.

> **Si algo falla:**
> - **¿Puedo evolucionar un campo sin romper?** Añade el campo nuevo manteniendo el viejo temporalmente (patrón Expand & Contract).

> **Dudas frecuentes:**
> - *¿Contract testing reemplaza todas las pruebas E2E?* Reduce las E2E a 2 o 3 flujos críticos porque los contratos ya prueban cada frontera.

#### Ejercicio verificable 3
¿Qué problema resuelve el Consumer-Driven Contract Testing que los tests unitarios aislados no detectan?

**Respuesta esperada:** Detecta cambios incompatibles en el contrato JSON entre un servicio proveedor y sus consumidores antes de desplegar

</details>

> **Hacia dónde vamos:** Ya tienes listo *Suite automatizada ejecutable con node --test cubriendo validación y errores de node-pedidos* dentro de `~/labs/microservicios/aurora-ms`. En el [Módulo 10: Node · Comunicación Node](/curso/microservicios/10) continuaremos sobre estos mismos archivos para avanzar a **Ruta Node · Comunicación entre servicios: Fetch con timeout, gRPC y eventos**.
