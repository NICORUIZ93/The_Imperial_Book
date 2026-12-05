# Módulo 7 · Testing profesional en Node.js

Probar un microservicio en Node.js exige equilibrio entre velocidad y confianza: pruebas unitarias rápidas con **Jest** (o `node:test` nativo en Node 24) para reglas puras de dominio, **Supertest** para verificar middlewares, validación y códigos HTTP sin levantar puertos manuales, **Contract Testing (Pact)** contra rupturas entre equipos y **Testcontainers** para validar queries reales contra PostgreSQL o Redis en lugar de simular el SQL en memoria.

## Objetivos del módulo

- Diseñar pruebas unitarias aisladas y rápidas para reglas de negocio evitando abusar de mocks sobre la lógica propia.
- Verificar contratos HTTP completos (rutas, headers, payloads inválidos `400`, status `201`) mediante Supertest o `fetch` contra puertos efímeros cerrando siempre recursos.
- Proteger integraciones entre servicios Node.js independientes usando Pact consumer-driven contracts.
- Validar consultas reales, índices y migraciones levantando PostgreSQL efímero con Testcontainers for Node.

> **De dónde venimos:** En el [Módulo 6: Spring · Testing Java](/curso/microservicios/6) cerraste *Suite de pruebas con feedback rápido y confianza de integración*. Ahora abres `~/labs/microservicios/m7` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Testing en Node.js**.

## Aprende construyendo

### Tema 1: Pruebas unitarias con Jest / `node:test` · Intermedio · 120 min

> **Problema real:** Un desarrollador mockea la función de impuestos, el formateador y el repositorio para probar una función de facturación de 10 líneas; el test simplemente repite lo que hace el mock y pasa verde incluso con la fórmula de cálculo rota.

> **Modelo mental:** Reserva los tests unitarios para funciones puras, políticas y casos de borde (cero, negativos, redondeos, desbordamientos) donde el código real se ejecuta tal cual en menos de un milisegundo.

<details>
<summary>Capa 1: Versión esencial — Aserciones puras y casos de borde en Node 24</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m7` · Archivo/entorno `calc.mjs` · Estado previo: arrancas limpio en `~/labs/microservicios/m7` tras completar la preparación inicial del capítulo · Ejecución: `node calc.mjs`.

```js
// calc.mjs
export function total(qty, price) {
  if (!Number.isInteger(qty) || qty <= 0) throw new Error('qty must be positive integer');
  return qty * price;
}
```

```js
// calc.test.mjs
import assert from 'node:assert/strict';
import { total } from './calc.mjs';

assert.equal(total(2, 10), 20);
assert.throws(() => total(0, 10), /positive/);
console.log('ok');
```

En Node.js 24 el runner integrado `node --test` (y con Jest `npx jest`) descubre automáticamente `*.test.mjs` sin configuración pesada cuando solo necesitas lógica pura y mocks puntuales.

</details>

<details>
<summary>Capa 2: Profundización profesional — Pirámide equilibrada y mutación</summary>

- **Regla práctica**: nunca hagas mock de lo que estás intentando validar ni de estructuras simples de datos. Simula únicamente dependencias con efectos externos (reloj del sistema `Date.now`, clientes HTTP externos, random UUID).
- Cuida el tiempo del suite unitario: debe ejecutarse completo en < 2 segundos para mantener el flujo TDD en cada guardado.

</details>

> **Trampa común:** Alcanzar 100% de cobertura en Jest mockeando completamente Prisma/HTTP sin probar jamás una petición ni una consulta SQL real.

#### Glosario del tema

- **`node:test` / Jest**: ejecutores de pruebas unitarias con soporte de aserciones, timers falsos y reporting de cobertura.
- **Caso borde**: entrada límite (cero, negativo, string vacío, fecha bisiesta) donde fallan la mayoría de los cálculos reales.

#### Ejercicio verificable

¿Qué dos casos límite mínimos debería validar siempre una prueba unitaria de `applyDiscount(amount, percent)`?

<details>
<summary>Ver solución comentada</summary>

Al menos `percent < 0` o `percent > 100` (debe rechazar con error explícito), `amount <= 0` y redondeo monetario exacto en decimales (preferiblemente trabajando internamente en centavos enteros antes que `float`).

</details>

---

### Tema 2: Pruebas de integración HTTP con Supertest · Intermedio · 90 min

> **Problema real:** Los tests HTTP arrancan el servidor fijo en el puerto `3000`, chocan cuando corren en paralelo (`EADDRINUSE`) y dejan handles abiertos que congelan el pipeline CI hasta agotar los 10 minutos de timeout.

> **Modelo mental:** Importa tu instancia `app` de Express/NestJS **sin llamar a `app.listen(3000)` dentro del código exportado**. Supertest (o `server.listen(0)` en Node) enlaza un puerto efímero libre asignado por el sistema operativo, ejecuta la petición y cierra ordenadamente al terminar.

<details>
<summary>Capa 1: Versión esencial — Servidor efímero en puerto `0` y cierre limpio</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m7` · Archivo/entorno `app.js` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m7` · Ejecución: `node app.js`.

```js
// app.test.mjs
import assert from 'node:assert/strict';
import http from 'node:http';

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  res.writeHead(404).end();
});

server.listen(0, '127.0.0.1', async () => {
  try {
    const { port } = server.address();
    const r = await fetch(`http://127.0.0.1:${port}/health`);
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { ok: true });
    console.log('ok');
  } finally {
    server.close();
  }
});
```

Con Supertest (`npm i -D supertest`): `await request(app).post('/orders').send({ sku: '' }).expect(400)`.

</details>

<details>
<summary>Capa 2: Profundización profesional — Separar `app.js` de `server.js`</summary>

Separa `createApp()` (configuración de rutas, middlewares, error handlers) de `server.ts` (donde llamas `listen()`). Así Supertest y Jest pueden cargar `app` limpiamente en paralelo sin colisiones de puertos ni timers colgantes (`afterAll(() => pool.end())`).

</details>

> **Trampa común:** Ejecutar `app.listen(3000)` como efecto secundario al importar el módulo principal, provocando colisiones de puerto en CI y procesos colgados al acabar los tests.

#### Glosario del tema

- **Supertest**: librería Node.js sobre `superagent` que inyecta peticiones HTTP contra una app Express/Koa/NestJS administrando el ciclo del socket automáticamente.
- **Handle abierto**: timer, socket o pool activo que impide salir limpiamente a Node.js al finalizar las aserciones.

#### Ejercicio verificable

Si Jest muestra el aviso `Jest did not exit one second after the test run has completed`, ¿qué olvidaste cerrar probablemente en tus pruebas?

<details>
<summary>Ver solución comentada</summary>

Un recurso abierto en background: conexiones de PostgreSQL/Prisma (`await prisma.$disconnect()`), clientes Redis, servidores HTTP iniciados a mano sin `server.close()` o intervalos `setInterval` sin `clearInterval`.

</details>

---

### Tema 3: Contract Testing con Pact en Node.js · Avanzado · 120 min

> **Problema real:** El BFF en Node.js espera `{ id: "102" }` como string; el microservicio proveedor en Java cambia `id` a número entero `102` y rompe silenciosamente las comparaciones estrictas `===` en JavaScript.

> **Modelo mental:** Pact genera un archivo JSON de contrato desde el test del consumidor Node (`@pact-foundation/pact`) especificando exactamente forma y tipo esperado (`Matchers.string('102')`), que el proveedor verifica automáticamente contra su código en su propio pipeline CI.

```mermaid
flowchart LR
  C[Consumer Node Test] --> PACT[Archivo Pact JSON]
  PACT --> V[Verificacion en Provider CI]
```

<details>
<summary>Capa 1: Versión esencial — Verificar forma y tipo en frontera</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m7` · Archivo/entorno `contract.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m7` · Ejecución: `node contract.mjs`.

```js
// contract.mjs
const expectedShape = { path: '/orders/1', status: 200, body: { id: '1' } };
const providerResponse = { id: '1', createdAt: '2026-12-05T10:00:00Z' };

const matches =
  typeof providerResponse.id === typeof expectedShape.body.id;

console.log('contract-valid:', matches); // true incluso con campos aditivos
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Evitar pruebas E2E acopladas</summary>

No uses Pact para probar lógica interna ni secuencias complejas de negocio de diez pasos; limítalo a asegurar la forma y reglas de serialización/deserialización de peticiones REST y mensajes Kafka/RabbitMQ entre productor y consumidor reales.

</details>

> **Trampa común:** Asertar igualdad rígida sobre fechas o IDs generados (`"2026-12-05..."`) en contratos en vez de matchers estructurales de formato (`Matchers.iso8601DateTime()` / `Matchers.uuid()`).

#### Glosario del tema

- **Matcher de Pact**: regla declarativa por tipo/patrón (`integer`, `string`, `iso8601`) que evita fragilidad por valores aleatorios en contratos.
- **Consumer-Driven Contract**: mecanismo donde el cliente define qué necesita y el servidor demuestra en cada commit que no lo rompe.

#### Ejercicio verificable

¿Por qué falla un contrato en Node.js cuando el proveedor añade un campo opcional nuevo si escribiste mal el test del consumidor?

<details>
<summary>Ver solución comentada</summary>

Si el consumidor compara `assert.deepEqual(res.body, { id: '1' })` (estricto de propiedades), cualquier campo nuevo agregado por el proveedor rompe el test aunque el consumidor real lo ignore sin problemas (violación del Principio de Robustez de Postel). Los contratos deben comprobar presencia y tipo de los campos consumidos, no ausencia de campos extras.

</details>

---

### Tema 4: Testcontainers para Node.js · Avanzado · 120 min

> **Problema real:** Al simular consultas con arrays en memoria dentro de tests unitarios en Node, jamás descubres que tu índice único compuesto en PostgreSQL permite duplicados con `NULL` o que tu migración Prisma tiene un sintaxis SQL inválido.

> **Modelo mental:** Con `@testcontainers/postgresql`, tu suite de integración levanta un contenedor Docker real y desechable de PostgreSQL en segundos, aplica todas las migraciones (`prisma migrate deploy`) y valida tus consultas SQL y transacciones reales en un entorno limpio.

<details>
<summary>Capa 1: Versión esencial — Matriz de decisión y configuración Node</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m7` · Archivo/entorno `.test.js` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m7` · Ejecución: `node .test.js`.

```js
// level.mjs
function testLevel(needsRealDb) {
  return needsRealDb ? 'testcontainers-postgres' : 'unit-pure';
}
console.log(testLevel(true));
console.log(testLevel(false));
```

Ejemplo básico en Vitest / Jest con `npm i -D testcontainers @testcontainers/postgresql`:

```js
import { PostgreSqlContainer } from '@testcontainers/postgresql';

// en beforeAll con timeout generoso (60_000 ms) para pull/arranque inicial:
const container = await new PostgreSqlContainer('postgres:16-alpine').start();
const connectionString = container.getConnectionUri();
// Aplicar migraciones sobre connectionString y probar repositorios reales...
// en afterAll: await container.stop();
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Aislamiento y velocidad en suites Node</summary>

1. Arranca el contenedor PostgreSQL una sola vez en un `globalSetup` o suite padre en lugar de crear un contenedor por cada archivo `.test.js`.
2. Aísla cada test truncando tablas (`TRUNCATE ... RESTART IDENTITY CASCADE`) o ejecutando cada prueba dentro de una transacción que hace `ROLLBACK` al terminar.

</details>

> **Trampa común:** Dejar el timeout por defecto de Jest (5 segundos) en pruebas Testcontainers: la primera descarga o arranque de PostgreSQL tarda unos segundos extra y fallará por timeout falsamente.

#### Glosario del tema

- **`@testcontainers/postgresql`**: paquete oficial para controlar contenedores PostgreSQL efímeros mediante la API Node de Testcontainers.
- **Aislamiento entre tests**: garantía de que los registros creados por un caso de prueba no contaminan las aserciones de pruebas posteriores.

#### Ejercicio verificable

¿Cómo garantizas que 30 pruebas de integración en Node contra un mismo PostgreSQL Testcontainer no fallen al correr por datos residuales entre tests?

<details>
<summary>Ver solución comentada</summary>

Limpiando tablas explícitamente en `beforeEach` (`TRUNCATE orders, outbox RESTART IDENTITY CASCADE`) o generando identificadores/tenants únicos por test mientras cada suite cierra sus clientes al terminar (`afterAll`).

</details>

---

## Cierre del módulo

Un pipeline de testing fiable en Node.js combina ejecución instantánea en lógica pura con Jest/`node:test`, cobertura de borde HTTP mediante Supertest en puertos efímeros, contratos Pact para integraciones desacopladas y Testcontainers con motores reales allí donde el mock oculta bugs de SQL o migraciones.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Suite de pruebas Node con confianza de integración* en `~/labs/microservicios/m7`. En el [Módulo 8: Spring · Caching Redis](/curso/microservicios/8) tomarás exactamente esta base para construir **Ruta Spring · Caching con Redis en Spring**.
