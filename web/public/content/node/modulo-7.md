# Módulo 7: Testing e integración continua

> **De dónde venimos:** En el [Módulo 6: Auth](/curso/node/6) cerraste *Práctica verificable de Auth*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/node/aurora-node` (proyecto **API operativa de entregas Tienda Aurora (aurora-node)**) para dar el siguiente paso lógico: **Testing e integración continua**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/node/aurora-node`.

## Aprende construyendo

### Tema 1: node:test — test runner nativo sin dependencias · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Ejecutar pruebas unitarias con `node --test` y aserciones estrictas de `node:assert/strict` sin instalar frameworks externos.
- Verificar el patrón de descubrimiento automático de archivos de prueba para detectar suites silenciosamente vacías (`tests 0`).
- Escribir pruebas aisladas para módulos ESM en Node.js usando el runner oficial integrado.

> **Problema real:** Un microservicio ligero o librería interna en Node.js instala cientos de megabytes de dependencias de desarrollo solo para ejecutar pruebas unitarias simples, o peor aún, su pipeline pasa en verde con `0` pruebas ejecutadas porque un archivo fue renombrado fuera del patrón de descubrimiento.

> **Modelo mental:** `node:test` incorpora el motor de pruebas y `node:assert/strict` las aserciones directamente en el runtime de Node.js; el runner busca archivos con convenciones como `*.test.js` o dentro de `test/`, los ejecuta en subprocesos aislados y reporta el conteo exacto de casos ejecutados y fallidos.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Command[node --test] --> Discover[Descubrir archivos de prueba]
  Discover --> Cases[Ejecutar node:test]
  Cases --> Assertions[node:assert/strict]
  Assertions --> Summary[Revisar tests y failures]
  Summary -->|tests igual a cero| Fail[Corregir descubrimiento]
```

1. **Descubrimiento y ejecución nativa:** Al lanzar `node --test`, el runner integrado busca archivos de prueba por convención (`*.test.js`, carpeta `test/`) y ejecuta cada caso registrado con `node:test` sin instalar frameworks externos.
2. **Verificación estricta:** Dentro de cada caso, `node:assert/strict` compara valores y tipos de forma exacta (`===` y comparación profunda), fallando la prueba ante cualquier discrepancia silenciosa.
3. **Lectura crítica del resumen:** Al terminar, revisas el total de `tests` y `failures`: si `tests` es `0`, el runner no ejecutó nada (falso verde por ruta o patrón incorrecto) y debes corregir el descubrimiento antes de confiar en el resultado.

#### Glosario del tema

- **Test runner nativo (`node:test`)**
  - **Definición técnica:** Módulo estándar de Node.js que expone `test`, `describe`, hooks de ciclo de vida y ejecución concurrente mediante el flag `node --test`.
  - **En palabras sencillas:** El ejecutor de pruebas que ya viene instalado dentro del propio Node.js sin usar `npm install`.
  - **Ejemplo:** `import { test } from "node:test"; test("suma", () => { ... });`
  - **Error típico:** Nombrar un archivo `sumarPrueba.js` fuera de `test/` y creer que `node --test` lo ejecutó cuando en realidad reportó `# tests 0`.

- **Aserción estricta (`node:assert/strict`)**
  - **Definición técnica:** Variante del módulo `node:assert` donde las comparaciones (`equal`, `deepEqual`) usan semántica estricta (`Object.is`) en lugar de coerción débil (`==`).
  - **En palabras sencillas:** Comprobaciones exactas que fallan si un valor es `"5"` en lugar del número `5`.
  - **Ejemplo:** `assert.strictEqual(sumar(2, 3), 5)` falla si la función devuelve `"5"`.
  - **Error típico:** Importar `node:assert` sin `/strict` y usar `assert.equal(5, "5")`, dejando pasar errores de tipo en producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-node-test
cd practica-node-test
mkdir src test
```

```json
{
  "name": "practica-node-test",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test"
  }
}
```

```js
export function sumar(a, b) {
  return a + b;
}
```

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { sumar } from "./sumar.js";

test("suma dos valores", () => {
  assert.strictEqual(sumar(2, 3), 5);
});
```

```bash
npm test
```

```bash
mv src/sumar.test.js src/sumarPrueba.js
npm test
```

> **Trampa común:** Confiar únicamente en el código de salida `0` de `node --test` sin revisar `# tests N`. Cuando ningún archivo coincide con los patrones de descubrimiento (`*.test.js`, `test/*.js`, etc.), una suite mal ubicada puede terminar sin fallos pero con cero casos ejecutados.

#### Ejercicio verificable 1
Tras ejecutar `mv src/sumar.test.js src/sumarPrueba.js` y correr `npm test`, ¿qué ocurre con el resumen de `node --test` y cómo harías que el archivo vuelva a descubrirse sin cambiar su ubicación en `src/`?

<details>
<summary>Ver solución comentada</summary>

Al quitar el sufijo `.test.js` dentro de `src/`, el descubridor por defecto de `node --test` deja de reconocer el archivo como prueba y reporta `# tests 0`. Para que vuelva a ejecutarse sin moverlo de `src/`, debes renombrarlo a un patrón reconocido por Node (como `src/sumar.test.js`, `src/sumar-test.js` o `src/sumar_test.js`) o pasar el glob explícito en el script (`node --test "src/**/*Prueba.js"`).

</details>

**Respuesta esperada:** El runner reporta `# tests 0` porque `src/sumarPrueba.js` no cumple el patrón de descubrimiento; se corrige restaurando el sufijo `.test.js` o pasando un patrón explícito a `node --test`.

</details>

### Tema 2: TDD práctico: rojo, verde y refactor con node:test · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Aplicar el ciclo Rojo -> Verde -> Refactor sobre reglas de negocio reales de un backend Node.js.
- Diseñar pruebas que especifiquen comportamiento observable antes de escribir la implementación.
- Refactorizar funciones de dominio con la red de seguridad de `node:test --test-reporter=spec`.

> **Problema real:** Al implementar lógica de tarifas o reglas de facturación directamente sin pruebas previas, los casos borde (como kilos fraccionados o ciudades distintas) se descubren en producción y cada cambio posterior rompe cálculos que ya funcionaban.

> **Modelo mental:** En TDD la prueba es la especificación ejecutable: primero confirmas que falla por la razón correcta (Rojo), luego escribes el código mínimo para satisfacer el contrato (Verde) y finalmente limpias duplicación o nombres sin alterar el comportamiento (Refactor).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    R[Rojo: prueba que falla] --> V[Verde: código mínimo]
    V --> F[Refactor con pruebas en verde]
    F --> R
```

1. **Rojo (especificar el fallo):** Escribes primero una prueba en `node:test` para un comportamiento que todavía no existe y verificas que falla por la razón esperada, confirmando que la prueba realmente evalúa el requisito.
2. **Verde (código mínimo):** Implementas solo el código necesario para que esa prueba pase sin sobre-diseñar ni añadir ramas que nadie está probando.
3. **Refactor protegido:** Con toda la suite en verde como red de seguridad, limpias duplicación y mejoras nombres; si algo se rompe, las pruebas avisan al instante antes de iniciar el siguiente ciclo.

#### Glosario del tema

- **Fase Rojo (Red)**
  - **Definición técnica:** Primera etapa del ciclo TDD donde se escribe una prueba automatizada para un requisito aún no implementado y se verifica que falla exactamente por la ausencia de ese comportamiento.
  - **En palabras sencillas:** Comprobar primero que la prueba realmente detecta el fallo antes de programar la solución.
  - **Ejemplo:** Ejecutar `npm test` cuando `tarifa()` lanza `Error("Comportamiento aún no implementado")`.
  - **Error típico:** Escribir una prueba que pasa desde el primer segundo por un bug en la aserción, creando un falso positivo permanente.

- **Código mínimo (Fase Verde)**
  - **Definición técnica:** Implementación más simple posible que hace pasar todas las pruebas actuales sin anticipar requisitos futuros no especificados.
  - **En palabras sencillas:** Resolver solo lo que la prueba pide ahora, sin sobre-ingeniería prematura.
  - **Ejemplo:** Calcular `base + Math.ceil(kilos) * 1200` en lugar de diseñar una jerarquía de clases para descuentos inexistentes.
  - **Error típico:** Refactorizar y añadir diez casos extra en la fase Verde antes de tener una prueba que los respalde.

- **Refactor con red de seguridad**
  - **Definición técnica:** Reestructuración interna del código (extraer constantes, mejorar nombres, eliminar duplicación) preservando intacto el comportamiento verificado por la suite en verde.
  - **En palabras sencillas:** Limpiar y ordenar el código sabiendo que `npm test` avisará al instante si rompes algo.
  - **Ejemplo:** Extraer `TARIFA_BASE_POR_CIUDAD` y `COSTO_POR_KILO` mientras las pruebas de `tarifa()` siguen pasando.
  - **Error típico:** Cambiar la firma pública y las pruebas al mismo tiempo durante el refactor, perdiendo la garantía de equivalencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-tdd-tarifas
cd practica-tdd-tarifas
```

```json
{
  "name": "practica-tdd-tarifas",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test --test-reporter=spec"
  }
}
```

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { tarifa } from "./tarifa.js";

test("cobra la base de la ciudad más 1200 por kilo iniciado", () => {
  assert.equal(tarifa({ ciudad: "Bogotá", kilos: 2.5 }), 5000 + 3 * 1200);
});
```

```js
export function tarifa() {
  throw new Error("Comportamiento aún no implementado");
}
```

```js
export function tarifa({ ciudad, kilos }) {
  const base = ciudad === "Bogotá" ? 5000 : 7000;
  return base + Math.ceil(kilos) * 1200;
}
```

> **Trampa común:** Saltarse la ejecución en Rojo y pasar directo a escribir la función completa. Si nunca viste fallar la prueba, no tienes certeza de que realmente está ejercitando tu código ni de que la aserción atraparía una regresión.

#### Ejercicio verificable 2
Agrega una segunda prueba en Rojo para un envío fuera de Bogotá con `kilos: 1.1` (donde la base es `7000` y se cobran 2 kilos iniciados). ¿Qué valor exacto debe afirmar la prueba y qué paso sigue antes de refactorizar las constantes de precios?

<details>
<summary>Ver solución comentada</summary>

Para `{ ciudad: "Medellín", kilos: 1.1 }`, `Math.ceil(1.1)` es `2`, por lo que el total esperado es `7000 + 2 * 1200 = 9400`. Primero ejecutas `npm test` para confirmar si pasa o falla según el estado actual, te aseguras de que toda la suite esté en Verde y solo entonces extraes constantes o mapas de ciudades en la fase de Refactor.

</details>

**Respuesta esperada:** La aserción debe esperar `9400` (`7000 + 2 * 1200`), y solo tras tener todas las pruebas en Verde se procede a refactorizar las constantes de tarifas.

</details>

### Tema 3: Cobertura de pruebas con node:test: líneas, ramas y umbrales · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Medir cobertura de líneas, ramas y funciones usando `--experimental-test-coverage` en Node.js.
- Distinguir por qué un 100 % de cobertura de líneas puede ocultar ramas críticas (`if`/`throw`) sin probar.
- Identificar caminos no ejercitados y completar la suite hasta cubrir los flujos de error y casos alternativos.

> **Problema real:** Un equipo exige 90 % de cobertura de líneas en CI y celebra alcanzar el 100 % en una función de tarifas, pero en producción un peso negativo o un envío urgente falla porque las ramas `if (kilos <= 0)` y `if (urgente)` nunca se evaluaron como verdaderas.

> **Modelo mental:** La cobertura de líneas cuenta si el intérprete pasó por una línea; la cobertura de ramas cuenta si cada decisión booleana (`true` y `false`) fue ejecutada. Un `if` de una sola línea tiene 100 % de cobertura de líneas en cuanto se evalúa una vez, pero solo 50 % de ramas hasta que pruebas ambos desenlaces.

#### CÓMO FUNCIONA
```mermaid
flowchart TB
    T["tarifa(kilos, urgente)"] --> D{"kilos <= 0"}
    D -->|"sí: sin probar"| E["RangeError"]
    D -->|"no: probado"| U{"urgente"}
    U -->|"sí: sin probar"| X["base * 2"]
    U -->|"no: probado"| B["base"]
```

1. **Árbol de decisiones en `tarifa(kilos, urgente)`:** Cada `if` abre dos caminos posibles: validar si `kilos <= 0` (lanza `RangeError`) y comprobar si el envío es `urgente` (multiplica `base * 2` frente a devolver `base`).
2. **Por qué la cobertura de líneas engaña:** Si solo pruebas un caso normal (`kilos > 0` y `urgente = false`), las ramas de error y recargo quedan sin visitar aunque el archivo reporte un porcentaje alto de líneas ejecutadas.
3. **Causa y efecto de los umbrales por rama:** Exigir cobertura de ramas en `node:test` obliga a escribir pruebas para las entradas límite (`kilos <= 0` y `urgente = true`), evitando que bugs ocultos en caminos poco frecuentes lleguen a producción.

#### Glosario del tema

- **Cobertura de líneas (Line coverage)**
  - **Definición técnica:** Porcentaje de líneas ejecutables del código fuente que fueron alcanzadas al menos una vez durante la corrida de pruebas.
  - **En palabras sencillas:** Qué fracción del archivo se leyó al correr los tests.
  - **Ejemplo:** `tarifa.mjs | 100.00` aunque `urgente = true` nunca se haya probado.
  - **Error típico:** Usar únicamente la cobertura de líneas como indicador de calidad, ignorando condiciones en una sola línea.

- **Cobertura de ramas (Branch coverage)**
  - **Definición técnica:** Porcentaje de desenlaces posibles en estructuras de control (`if`, ternarios, `??`, `&&`, `||`, valores por defecto) que fueron evaluados durante las pruebas.
  - **En palabras sencillas:** Cuántos caminos distintos ("sí" y "no") recorrieron tus pruebas dentro de cada decisión.
  - **Ejemplo:** `branch % = 50.00` cuando solo se prueba `tarifa(2)` y faltan `kilos <= 0` y `urgente = true`.
  - **Error típico:** Suponer que "no hay líneas sin cubrir" significa que todos los errores y excepciones están probados.

- **Umbral de cobertura (Coverage threshold)**
  - **Definición técnica:** Límite mínimo porcentual configurado en el runner o en CI por debajo del cual la ejecución de pruebas falla automáticamente.
  - **En palabras sencillas:** El piso mínimo de cobertura que el pipeline exige para aceptar un cambio.
  - **Ejemplo:** Ejecutar Node con `--test-coverage-branches=80` para impedir PRs que dejen ramas nuevas sin pruebas.
  - **Error típico:** Fijar 100 % global ciego que empuja a escribir tests sin aserciones solo para inflar números.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```js
export function tarifa(kilos, urgente = false) {
  if (kilos <= 0) throw new RangeError('peso inválido');
  const base = 1000 + kilos * 120;
  if (urgente) return base * 2;
  return base;
}
```

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tarifa } from './tarifa.mjs';

test('tarifa normal', () => {
  assert.equal(tarifa(2), 1240);
});
```

```bash
cd academia-labs/node/cobertura
node --test --experimental-test-coverage --test-reporter=spec tarifa.test.mjs
```

```text
✔ tarifa normal
ℹ pass 1
ℹ file            | line % | branch % | funcs % | uncovered lines
ℹ tarifa.mjs      | 100.00 |    50.00 |  100.00 |
```

> **Trampa común:** Mirar la columna `uncovered lines` vacía y `line % = 100.00` y concluir que `tarifa.mjs` está completamente probada. En el ejemplo anterior, tanto `if (kilos <= 0)` como `if (urgente)` están escritos en una sola línea, por lo que las líneas se marcan como ejecutadas aunque las ramas verdaderas jamás se dispararon.

#### Ejercicio verificable 3
¿Qué dos pruebas adicionales debes añadir a `tarifa.test.mjs` para llevar `branch %` al `100.00 %` en `tarifa.mjs`, y qué aserción de `node:assert/strict` usarías para validar el `RangeError`?

<details>
<summary>Ver solución comentada</summary>

Debes añadir:
1. Un caso con peso inválido (`tarifa(0)` o `tarifa(-1)`) verificado con `assert.throws(() => tarifa(0), RangeError)` para cubrir la rama `kilos <= 0`.
2. Un caso con envío urgente (`assert.equal(tarifa(2, true), 2480)`) para cubrir la rama `if (urgente)` y el parámetro `urgente` distinto al valor por defecto.

</details>

**Respuesta esperada:** Añadir una prueba con `assert.throws(() => tarifa(0), RangeError)` y otra con `assert.equal(tarifa(2, true), 2480)` para ejercitar las ramas restantes y alcanzar `100.00 %` en `branch %`.

</details>

### Tema 4: Vitest y Supertest — pruebas de integración HTTP reales · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Separar la definición de la aplicación Express (`app`) del arranque del puerto (`app.listen`) para probarla en memoria sin conflictos de puertos.
- Verificar contratos HTTP completos (códigos de estado, cabeceras, parsing JSON y validación de entrada) con Vitest y Supertest.
- Escribir pruebas de integración rápidas que ejerciten middlewares y rutas reales de extremo a extremo.

> **Problema real:** Probar controladores llamando funciones de Express con objetos `req` y `res` falsos oculta bugs reales de middlewares (`express.json()`), rutas mal escritas, códigos HTTP equivocados y serialización de respuestas.

> **Modelo mental:** Supertest levanta tu instancia `app` en un puerto efímero local, envía una petición HTTP real y cierra el socket al terminar cada caso; así verificas el stack HTTP verdadero sin gestionar puertos fijos ni procesos externos.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Vitest[Vitest Runner] --> Supertest[request app]
  Supertest --> Express[Middlewares + Rutas Express]
  Express --> Response[Status + Headers + JSON]
  Response --> Expect[expect status y body]
```

1. **Orquestación sin servidor persistente:** Vitest ejecuta la suite y pasa la instancia `app` de Express a `request(app)` de Supertest, que levanta un puerto efímero en memoria por prueba y lo cierra al terminar.
2. **Recorrido real de la pila HTTP:** La petición atraviesa los mismos middlewares (JSON, validación, auth) y rutas reales de Express que en producción, en vez de invocar controladores sueltos con objetos `req`/`res` inventados.
3. **Aserciones sobre el contrato:** Supertest captura código de estado, cabeceras y cuerpo JSON reales, permitiendo que `expect` valide exactamente lo que verá un cliente HTTP.

#### Glosario del tema

- **Prueba de integración HTTP**
  - **Definición técnica:** Prueba automatizada que ejercita el ciclo completo de petición y respuesta a través del enrutador, middlewares y controladores de la aplicación.
  - **En palabras sencillas:** Probar la API mandándole peticiones HTTP reales en lugar de llamar funciones sueltas.
  - **Ejemplo:** `await request(app).post("/tareas").send({ titulo: "  " })` validando que responde `400`.
  - **Error típico:** Exportar un archivo que llama directamente a `app.listen(3000)`, provocando errores `EADDRINUSE` cuando corren varios archivos de prueba en paralelo.

- **Supertest**
  - **Definición técnica:** Librería de testing sobre SuperAgent que envuelve una aplicación Node/Express para enviar solicitudes HTTP y encadenar aserciones sobre la respuesta.
  - **En palabras sencillas:** Un cliente HTTP pensado para pruebas que habla directo con tu `app` sin necesidad de levantar el servidor manualmente.
  - **Ejemplo:** `const response = await request(app).get("/health");`
  - **Error típico:** Olvidar `await` delante de `request(app)...`, haciendo que la prueba termine antes de recibir la respuesta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-vitest-http
cd practica-vitest-http
mkdir src test
```

```json
{
  "name": "practica-vitest-http",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "vitest run"
  }
}
```

```bash
npm install express
npm install --save-dev vitest supertest
```

```js
import express from "express";

export const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.post("/tareas", (req, res) => {
  const { titulo } = req.body;
  if (typeof titulo !== "string" || titulo.trim() === "") {
    return res.status(400).json({ error: "titulo es obligatorio" });
  }
  return res.status(201).json({ id: 1, titulo: titulo.trim() });
});
```

```js
import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";

describe("contrato HTTP", () => {
  it("GET /health devuelve 200 y el cuerpo esperado", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("POST /tareas rechaza un título vacío", async () => {
    const response = await request(app)
      .post("/tareas")
      .send({ titulo: "  " });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "titulo es obligatorio" });
  });
});
```

```bash
npm test
```

> **Trampa común:** Olvidar separar `src/app.js` de `src/server.js` y ejecutar `app.listen(3000)` dentro del módulo que importan las pruebas. Eso deja el event loop abierto tras finalizar Vitest o provoca colisiones de puerto en CI.

#### Ejercicio verificable 4
Añade un tercer caso en `describe("contrato HTTP", ...)` que envíe `POST /tareas` con `{ titulo: "  Revisar PR  " }`. ¿Qué código de estado y qué JSON exacto debe validar la prueba?

<details>
<summary>Ver solución comentada</summary>

La ruta hace `titulo.trim()` y responde con código `201` y el objeto `{ id: 1, titulo: "Revisar PR" }`. En Vitest + Supertest:
```js
const response = await request(app)
  .post("/tareas")
  .send({ titulo: "  Revisar PR  " });
expect(response.status).toBe(201);
expect(response.body).toEqual({ id: 1, titulo: "Revisar PR" });
```

</details>

**Respuesta esperada:** Estado `201` y cuerpo `{ id: 1, titulo: "Revisar PR" }` (con los espacios extremos recortados por `trim()`).

</details>

### Tema 5: Testcontainers — bases de datos de prueba reales y efímeras · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Levantar una instancia real y aislada de PostgreSQL por suite de pruebas usando `@testcontainers/postgresql`.
- Verificar consultas SQL, restricciones `NOT NULL`/`UNIQUE` y transacciones contra el mismo motor que corre en producción.
- Garantizar la limpieza segura del cliente y del contenedor en `afterAll` incluso cuando ocurren errores.

> **Problema real:** Sustituir PostgreSQL por mocks en memoria o SQLite en los tests deja pasar errores reales de sintaxis SQL, violaciones de `UNIQUE`, tipos de columna o comportamientos de transacciones que solo explotan al desplegar.

> **Modelo mental:** Testcontainers automatiza el ciclo de vida de Docker desde tus tests: crea un contenedor con versión fijada (`postgres:16-alpine`) en un puerto libre aleatorio, entrega su `connectionString` al cliente `pg` y destruye el contenedor al terminar para que cada ejecución sea reproducible desde cero.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Test[Test de integración] --> Start[Iniciar PostgreSQL fijado]
  Start --> Schema[Crear esquema limpio]
  Schema --> Query[Probar restricciones y transacciones reales]
  Query --> Assert[Verificar resultados]
  Assert --> Finally[Cerrar cliente y contenedor]
```

1. **Base de datos real y reproducible:** El test arranca con Testcontainers una imagen de PostgreSQL con versión fijada en un puerto aleatorio, evitando diferencias entre un mock en memoria y el motor SQL de producción.
2. **Pruebas de reglas del motor:** Sobre un esquema limpio recién aplicado, el código ejecuta consultas, restricciones `UNIQUE`/`CHECK` y transacciones reales para confirmar que el SQL y el aislamiento responden como se espera.
3. **Limpieza determinista:** Al finalizar (incluso si una aserción falla), el bloque `finally` cierra el pool de conexiones y destruye el contenedor efímero para no dejar datos residuales ni puertos ocupados.

#### Glosario del tema

- **Contenedor efímero**
  - **Definición técnica:** Instancia Docker creada bajo demanda para una ejecución de pruebas y destruida automáticamente al finalizar, sin estado compartido entre corridas.
  - **En palabras sencillas:** Una base de datos real de usar y tirar que nace limpia para tus tests y desaparece al terminar.
  - **Ejemplo:** `await new PostgreSqlContainer("postgres:16-alpine").start()`.
  - **Error típico:** Usar la etiqueta `:latest` en lugar de fijar la versión del motor, haciendo que la suite cambie de comportamiento sin modificar código.

- **Timeout de hook (`beforeAll(..., 120_000)`)**
  - **Definición técnica:** Tiempo máximo configurado para un hook asíncrono del test runner antes de abortar la prueba por demora.
  - **En palabras sencillas:** Darle margen suficiente al arranque inicial de Docker para descargar o levantar PostgreSQL.
  - **Ejemplo:** Pasar `120_000` ms como segundo argumento de `beforeAll`.
  - **Error típico:** Dejar el timeout por defecto de 5 segundos y ver fallar la suite en CI mientras se descarga la imagen de PostgreSQL.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-testcontainers
cd practica-testcontainers
mkdir test
```

```json
{
  "name": "practica-testcontainers",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "vitest run"
  }
}
```

```bash
npm install pg
npm install --save-dev vitest @testcontainers/postgresql
```

```bash
docker info
```

```js
import { PostgreSqlContainer } from "@testcontainers/postgresql";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const { Client } = pg;
let container;
let client;

beforeAll(async () => {
  container = await new PostgreSqlContainer("postgres:16-alpine").start();
  client = new Client({ connectionString: container.getConnectionUri() });
  await client.connect();
  await client.query(`
    CREATE TABLE tareas (
      id SERIAL PRIMARY KEY,
      titulo TEXT NOT NULL UNIQUE
    )
  `);
}, 120_000);

afterAll(async () => {
  try {
    if (client) await client.end();
  } finally {
    if (container) await container.stop();
  }
});

describe("PostgreSQL efímero", () => {
  it("inserta y recupera una tarea con SQL real", async () => {
    await client.query("INSERT INTO tareas(titulo) VALUES ($1)", ["Entregar"]);
    const result = await client.query(
      "SELECT titulo FROM tareas WHERE titulo = $1",
      ["Entregar"],
    );

    expect(result.rows).toEqual([{ titulo: "Entregar" }]);
    expect(container.getPort()).toBeGreaterThan(0);
  });
});
```

```bash
npm test
```

> **Trampa común:** Cerrar `client.end()` y `container.stop()` sin un bloque `try/finally` en `afterAll`. Si `client.end()` falla o el cliente nunca se conectó, `container.stop()` no llega a ejecutarse y quedan contenedores huérfanos consumiendo memoria en la máquina o el runner.

#### Ejercicio verificable 5
¿Qué error devuelve PostgreSQL si intentas insertar una segunda fila con `titulo = "Entregar"` en la tabla `tareas` del ejemplo, y por qué un mock en memoria no habría detectado este bug si olvidaras el índice `UNIQUE` en la migración?

<details>
<summary>Ver solución comentada</summary>

PostgreSQL rechaza la inserción duplicada lanzando un error de violación de restricción única (código SQLSTATE `23505`, `unique_violation`). Un mock en memoria suele simular el retorno esperado sin ejecutar el motor SQL real, por lo que jamás detectaría una migración incompleta o una consulta incompatible con PostgreSQL.

</details>

**Respuesta esperada:** PostgreSQL lanza un error de violación de unicidad (`23505`), demostrando una restricción real del motor que un mock en memoria no verifica.

</details>

### Tema 6: Mocks de servicios externos y CI · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Aislar llamadas a proveedores externos mediante inyección de dependencias y dobles de prueba (`vi.fn()`).
- Simular respuestas exitosas, errores de contrato y timeouts sin depender de red real en los tests.
- Automatizar la ejecución reproducible de la suite en GitHub Actions usando `npm ci`.

> **Problema real:** Si tu suite llama a APIs externas reales (mapas, pagos, correo), los tests se vuelven lentos, intermitentes ante caídas de red, consumen cuota de terceros y no permiten reproducir fácilmente un timeout o una respuesta corrupta.

> **Modelo mental:** Mockea únicamente en las fronteras que no controlas (servicios HTTP externos) recibiendo el cliente por parámetro; así pruebas tus propias reglas ante éxito y fallo de forma determinista y dejas que CI verifique cada commit con `npm ci` + `npm test`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Test[Test de regla propia] --> Port[Puerto del proveedor]
  Port --> Fake[Fake controlado sin red]
  Fake -->|éxito, timeout o error| Result[Resultado observable]
  Result --> Assert[Aserciones de argumentos y llamadas]
  Assert --> CI[npm ci y suite en CI]
```

1. **Sustitución en el puerto de frontera:** La prueba ejercita tu regla de negocio inyectando un *fake* en el puerto del proveedor externo, eliminando llamadas reales por red que harían la suite lenta o intermitente.
2. **Simulación de escenarios adversos:** El *fake* devuelve respuestas controladas (éxito, timeout o error HTTP 500), permitiéndote verificar que tus reintentos, timeouts y mapeos de error funcionan ante fallos difíciles de reproducir en vivo.
3. **Verificación y ejecución en CI:** Las aserciones inspeccionan los argumentos enviados y el número exacto de llamadas, y en CI `npm ci` instala versiones bloqueadas para correr toda la suite de forma determinista en cada push.

#### Glosario del tema

- **Doble de prueba / Mock (`vi.fn()`)**
  - **Definición técnica:** Función instrumentada que sustituye una dependencia externa, controla su valor de retorno o rechazo y registra con qué argumentos y cuántas veces fue invocada.
  - **En palabras sencillas:** Un sustituto controlado de un servicio externo que responde exactamente lo que tu test necesita probar.
  - **Ejemplo:** `vi.fn().mockRejectedValue(new Error("timeout"))` para simular una caída de red.
  - **Error típico:** Mockear tu propia lógica interna en lugar del cliente externo, terminando por probar que el mock devuelve lo que el propio test configuró.

- **Instalación determinista (`npm ci`)**
  - **Definición técnica:** Comando de npm que instala exactamente las versiones fijadas en `package-lock.json`, borrando `node_modules` previos y fallando si el lockfile no coincide con `package.json`.
  - **En palabras sencillas:** Instalar en CI exactamente las mismas dependencias que funcionaron en local, sin sorpresas.
  - **Ejemplo:** `- run: npm ci` seguido de `- run: npm test` en `.github/workflows/ci.yml`.
  - **Error típico:** Usar `npm install` en CI, lo que puede descargar versiones menores distintas y ocultar desincronizaciones del `package-lock.json`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-mocks-ci
cd practica-mocks-ci
mkdir -p src test .github/workflows
```

```json
{
  "name": "practica-mocks-ci",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "vitest run"
  }
}
```

```bash
npm install --save-dev vitest
```

```js
export async function calcularRuta(cliente, origen, destino) {
  const respuesta = await cliente.route(origen, destino);
  if (!respuesta.ok) {
    throw new Error("Proveedor de rutas no disponible");
  }
  return respuesta.distanceKm;
}
```

```js
import { describe, expect, it, vi } from "vitest";
import { calcularRuta } from "../src/rutas.js";

describe("calcularRuta", () => {
  it("usa el contrato del proveedor y devuelve la distancia", async () => {
    const cliente = {
      route: vi.fn().mockResolvedValue({ ok: true, distanceKm: 4.2 }),
    };

    await expect(calcularRuta(cliente, "A", "B")).resolves.toBe(4.2);
    expect(cliente.route).toHaveBeenCalledWith("A", "B");
    expect(cliente.route).toHaveBeenCalledTimes(1);
  });

  it("propaga un timeout sin inventar una distancia", async () => {
    const cliente = {
      route: vi.fn().mockRejectedValue(new Error("timeout")),
    };

    await expect(calcularRuta(cliente, "A", "B")).rejects.toThrow("timeout");
  });
});
```

```yaml
name: CI

on:
  push:
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test
```

> **Trampa común:** Reutilizar el mismo `vi.fn()` entre pruebas sin limpiarlo (`mockClear()` en `beforeEach`). El conteo de `toHaveBeenCalledTimes(1)` se acumula entre casos y hace que las pruebas dependan del orden de ejecución.

#### Ejercicio verificable 6
En `calcularRuta`, escribe el caso de prueba cuando el proveedor responde `{ ok: false, distanceKm: 0 }`. ¿Qué error exacto debe rechazar la promesa?

<details>
<summary>Ver solución comentada</summary>

Cuando `respuesta.ok` es `false`, `calcularRuta` lanza `new Error("Proveedor de rutas no disponible")`:
```js
it("rechaza cuando el proveedor responde ok: false", async () => {
  const cliente = {
    route: vi.fn().mockResolvedValue({ ok: false, distanceKm: 0 }),
  };

  await expect(calcularRuta(cliente, "A", "B")).rejects.toThrow(
    "Proveedor de rutas no disponible",
  );
});
```

</details>

**Respuesta esperada:** La promesa debe rechazarse con `Error("Proveedor de rutas no disponible")`, verificado con `await expect(...).rejects.toThrow("Proveedor de rutas no disponible")`.

</details>

### Tema 7: Alternativas de testing y debugging · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Elegir con criterio entre `node:test`, Vitest y Jest según las dependencias, velocidad y necesidades del proyecto Node.js.
- Depurar código y pruebas paso a paso con `debugger` y el inspector de Node (`node --inspect-brk`).
- Inspeccionar variables en tiempo de ejecución sin llenar el código de `console.log` temporales.

> **Problema real:** Cuando una prueba falla por un estado intermedio inesperado, llenar diez archivos con `console.log` ensucia el diff, altera tiempos asíncronos y alarga el diagnóstico frente a detener la ejecución en un punto exacto con el depurador.

> **Modelo mental:** Elegir el runner adecuado reduce fricción (`node:test` para cero dependencias, Vitest para ESM/TypeScript rápidos y mocks ergonómicos), mientras que el protocolo V8 Inspector (`--inspect-brk` + `debugger`) te permite pausar el proceso en el frame exacto e inspeccionar la pila y los cierres léxicos en vivo.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Code[Código + sentencia debugger] --> Flag["node --inspect-brk src/depurar.js"]
  Flag --> Protocol[V8 Inspector ws://127.0.0.1:9229]
  Protocol --> Client[VS Code o Chrome DevTools]
  Client --> Step[Inspeccionar variables y avanzar paso a paso]
```

1. **Arranque pausado con inspector:** Lanzar `node --inspect-brk src/depurar.js` detiene el script en la primera línea (y en cualquier sentencia `debugger`) para darte tiempo de conectar el depurador antes de que el código termine.
2. **Canal de depuración de V8:** Node abre el protocolo V8 Inspector en `ws://127.0.0.1:9229`, exponiendo la pila de llamadas, los cierres (*closures*) y el estado de memoria en tiempo real.
3. **Inspección paso a paso:** VS Code o Chrome DevTools se conectan a ese WebSocket y te dejan evaluar expresiones, poner puntos de ruptura condicionales y avanzar línea por línea hasta aislar la causa raíz sin llenar el código de `console.log`.

#### Glosario del tema

- **V8 Inspector (`--inspect` / `--inspect-brk`)**
  - **Definición técnica:** Interfaz de depuración integrada en Node.js que expone el protocolo Chrome DevTools por WebSocket (puerto 9229 por defecto) para pausar, evaluar expresiones y recorrer el call stack.
  - **En palabras sencillas:** El modo depuración nativo de Node para pausar el programa y ver qué vale cada variable en ese instante.
  - **Ejemplo:** `node --inspect-brk src/depurar.js` pausa el script en la primera línea antes de ejecutar nada.
  - **Error típico:** Exponer `--inspect=0.0.0.0:9229` en un servidor accesible por red, permitiendo ejecución remota de código a cualquiera que alcance el puerto.

- **Sentencia `debugger`**
  - **Definición técnica:** Palabra clave estándar de ECMAScript que actúa como punto de interrupción programático cuando hay un depurador adjunto, y no tiene efecto si el proceso corre normalmente.
  - **En palabras sencillas:** Un freno escrito en el código que solo detiene la ejecución si abriste el depurador.
  - **Ejemplo:** Colocar `debugger;` justo después de `const resultado = sumar(a, b);` para inspeccionar `{ a, b, resultado }`.
  - **Error típico:** Dejar sentencias `debugger;` olvidadas en el código subido a producción o en ramas principales sin pasar un linter.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **API operativa de entregas Tienda Aurora (aurora-node)** · Carpeta viva `~/labs/node/aurora-node` · Estado previo: continúas sobre tu carpeta viva `~/labs/node/aurora-node` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir practica-debug-testing
cd practica-debug-testing
mkdir src test
```

```json
{
  "name": "practica-debug-testing",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "vitest run"
  }
}
```

```bash
npm install --save-dev vitest
```

```js
export function sumar(a, b) {
  return a + b;
}
```

```js
import { expect, it } from "vitest";
import { sumar } from "../src/sumar.js";

it("suma dos valores", () => {
  expect(sumar(2, 3)).toBe(5);
});
```

```js
import { sumar } from "./sumar.js";

const a = 2;
const b = 3;
const resultado = sumar(a, b);
debugger;
console.log({ a, b, resultado });
```

> **Trampa común:** Ejecutar `node --inspect src/depurar.js` en un script corto que termina en milisegundos; el proceso finaliza antes de que puedas conectar Chrome DevTools o VS Code. Para scripts breves o pruebas puntuales usa `--inspect-brk`, que pausa en la primera instrucción esperando al depurador.

#### Ejercicio verificable 7
¿Qué diferencia hay entre ejecutar `node --inspect src/depurar.js` y `node --inspect-brk src/depurar.js`, y en qué dirección IP debes enlazar el inspector para no exponerlo a la red local?

<details>
<summary>Ver solución comentada</summary>

`--inspect` inicia el script inmediatamente y, si es corto, termina antes de que conectes el depurador; `--inspect-brk` pausa el proceso antes de la primera línea de código hasta que un cliente se conecte. Siempre debe enlazarse únicamente a `127.0.0.1` (el valor por defecto local) y nunca a `0.0.0.0` en entornos compartidos o productivos.

</details>

**Respuesta esperada:** `--inspect-brk` pausa en la primera línea antes de ejecutar (ideal para scripts cortos), y el inspector debe mantenerse en `127.0.0.1` para evitar acceso remoto no autorizado.

</details>

### Proyecto y configuración

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir laboratorio-entregas-testing
cd laboratorio-entregas-testing
mkdir -p src test scripts herramienta .github/workflows
```

```json
{
  "name": "laboratorio-entregas-testing",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "vitest run",
    "test:native": "node scripts/verificar-pruebas-nativas.mjs"
  }
}
```

```bash
npm install express pg
npm install --save-dev vitest supertest @testcontainers/postgresql
```

```js
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.js"],
  },
});
```

</details>

#### Aplicación y persistencia

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```js
export function crearRepositorio(client) {
  return {
    async crear(destinatario) {
      const result = await client.query(
        "INSERT INTO entregas(destinatario) VALUES ($1) RETURNING id, destinatario, confirmada",
        [destinatario],
      );
      return result.rows[0];
    },

    async obtener(id) {
      const result = await client.query(
        "SELECT id, destinatario, confirmada FROM entregas WHERE id = $1",
        [id],
      );
      return result.rows[0] ?? null;
    },

    async confirmar(id) {
      const result = await client.query(
        "UPDATE entregas SET confirmada = TRUE WHERE id = $1 RETURNING id, destinatario, confirmada",
        [id],
      );
      return result.rows[0] ?? null;
    },
  };
}
```

```js
import express from "express";

export function crearApp({ repositorio, notificar }) {
  const app = express();
  app.use(express.json());

  app.post("/entregas", async (req, res, next) => {
    try {
      const { destinatario } = req.body;
      if (typeof destinatario !== "string" || destinatario.trim() === "") {
        return res.status(400).json({ error: "destinatario es obligatorio" });
      }

      const entrega = await repositorio.crear(destinatario.trim());
      await notificar(entrega);
      return res.status(201).json(entrega);
    } catch (error) {
      return next(error);
    }
  });

  app.get("/entregas/:id", async (req, res, next) => {
    try {
      const entrega = await repositorio.obtener(req.params.id);
      if (!entrega) return res.status(404).json({ error: "entrega no encontrada" });
      return res.status(200).json(entrega);
    } catch (error) {
      return next(error);
    }
  });

  app.patch("/entregas/:id/confirmar", async (req, res, next) => {
    try {
      const entrega = await repositorio.confirmar(req.params.id);
      if (!entrega) return res.status(404).json({ error: "entrega no encontrada" });
      return res.status(200).json(entrega);
    } catch (error) {
      return next(error);
    }
  });

  app.use((error, _req, res, _next) => {
    console.error(error);
    res.status(500).json({ error: "error interno" });
  });

  return app;
}
```

```js
export async function notificarEntrega(cliente, entrega) {
  const respuesta = await cliente.enviar({
    destinatario: entrega.destinatario,
    entregaId: entrega.id,
  });

  if (!respuesta.ok) {
    throw new Error("El notificador rechazó la entrega");
  }
}
```

</details>

#### Integración HTTP con PostgreSQL efímero

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```js
import { PostgreSqlContainer } from "@testcontainers/postgresql";
import pg from "pg";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { crearApp } from "../src/app.js";
import { crearRepositorio } from "../src/repositorio.js";

const { Client } = pg;
let container;
let client;
let app;
let notificar;

beforeAll(async () => {
  container = await new PostgreSqlContainer("postgres:16-alpine").start();
  client = new Client({ connectionString: container.getConnectionUri() });
  await client.connect();
  await client.query(`
    CREATE TABLE entregas (
      id SERIAL PRIMARY KEY,
      destinatario TEXT NOT NULL,
      confirmada BOOLEAN NOT NULL DEFAULT FALSE
    )
  `);

  notificar = vi.fn().mockResolvedValue({ ok: true });
  app = crearApp({ repositorio: crearRepositorio(client), notificar });
}, 120_000);

afterAll(async () => {
  try {
    if (client) await client.end();
  } finally {
    if (container) await container.stop();
  }
});

beforeEach(async () => {
  await client.query("TRUNCATE TABLE entregas RESTART IDENTITY");
  notificar.mockClear();
});

describe("API de entregas", () => {
  it("rechaza un alta sin destinatario", async () => {
    const response = await request(app).post("/entregas").send({});

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "destinatario es obligatorio" });
    expect(notificar).not.toHaveBeenCalled();
  });

  it("crea, consulta y confirma una entrega con efecto persistido", async () => {
    const creada = await request(app)
      .post("/entregas")
      .send({ destinatario: "Ada" });

    expect(creada.status).toBe(201);
    expect(creada.body).toEqual({ id: 1, destinatario: "Ada", confirmada: false });
    expect(notificar).toHaveBeenCalledWith(creada.body);

    const consultada = await request(app).get("/entregas/1");
    expect(consultada.status).toBe(200);
    expect(consultada.body.destinatario).toBe("Ada");

    const confirmada = await request(app).patch("/entregas/1/confirmar");
    expect(confirmada.status).toBe(200);
    expect(confirmada.body.confirmada).toBe(true);

    const persistida = await client.query(
      "SELECT confirmada FROM entregas WHERE id = 1",
    );
    expect(persistida.rows[0].confirmada).toBe(true);
  });
});
```

</details>

#### Prueba del servicio externo sin red

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```js
import { describe, expect, it, vi } from "vitest";
import { notificarEntrega } from "../src/notificaciones.js";

const entrega = { id: 7, destinatario: "Ada", confirmada: false };

describe("notificarEntrega", () => {
  it("envía el contrato esperado", async () => {
    const cliente = { enviar: vi.fn().mockResolvedValue({ ok: true }) };

    await notificarEntrega(cliente, entrega);

    expect(cliente.enviar).toHaveBeenCalledWith({
      destinatario: "Ada",
      entregaId: 7,
    });
  });

  it("no convierte un timeout en éxito", async () => {
    const cliente = { enviar: vi.fn().mockRejectedValue(new Error("timeout")) };

    await expect(notificarEntrega(cliente, entrega)).rejects.toThrow("timeout");
  });

  it("rechaza una respuesta no válida del proveedor", async () => {
    const cliente = { enviar: vi.fn().mockResolvedValue({ ok: false }) };

    await expect(notificarEntrega(cliente, entrega)).rejects.toThrow(
      "El notificador rechazó la entrega",
    );
  });
});
```

</details>

#### Prueba nativa y comprobación de descubrimiento

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```json
{
  "name": "herramienta-nativa-entregas",
  "version": "1.0.0",
  "private": true,
  "type": "module"
}
```

```js
export function puedeConfirmar(estado) {
  return estado === "pendiente";
}
```

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { puedeConfirmar } from "./estado.js";

test("una entrega pendiente se puede confirmar", () => {
  assert.equal(puedeConfirmar("pendiente"), true);
});

test("una entrega confirmada no se confirma dos veces", () => {
  assert.equal(puedeConfirmar("confirmada"), false);
});
```

```js
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const cwd = fileURLToPath(new URL("../herramienta/", import.meta.url));
const resultado = spawnSync(process.execPath, ["--test"], {
  cwd,
  encoding: "utf8",
});

process.stdout.write(resultado.stdout);
process.stderr.write(resultado.stderr);

if (resultado.status !== 0) {
  process.exit(resultado.status ?? 1);
}

const resumen = resultado.stdout.match(/# tests (\d+)/);
const descubiertas = resumen ? Number(resumen[1]) : 0;
if (descubiertas === 0) {
  console.error("node --test no descubrió pruebas");
  process.exit(1);
}
```

</details>

#### Ejecución, fallo diagnosticado y CI

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
npm run test:native
npm test
```

```yaml
name: CI

on:
  push:
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run test:native
      - run: npm test
```

</details>

#### Ejercicio independiente y cierre del proyecto

Añade una prueba con `node:test` que verifique la expiración real de caché o límite de peticiones sin `setTimeout` reales (usando `t.mock.timers.enable()`), y ejecuta la suite nativa con cobertura mínima en terminal:

```bash
node --test --experimental-test-coverage
```

Asegúrate de que las líneas cubiertas superan el umbral definido en tu workflow antes de abrir el pull request.

> **Hacia dónde vamos:** En el [Módulo 8: Async avanzado](/curso/node/8) continuarás dentro de tu misma carpeta viva `~/labs/node/aurora-node` (sin empezar en carpetas desconectadas) para avanzar hacia **Patrones asíncronos avanzados**.
