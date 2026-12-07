# Módulo 9: Testing y calidad de código

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Testing y calidad de código**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Unit testing con Vitest**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Testing y calidad de código**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
JavaScript es un lenguaje de **un solo hilo de ejecución** apoyado en un **Event Loop**, Call Stack, Web APIs y colas de microtareas (Promises) y macrotareas (`setTimeout`). Los objetos se enlazan por cadena de prototipos, las funciones forman clausuras (*closures*) sobre su ámbito léxico y nunca debes bloquear el hilo principal con cómputo síncrono pesado. En este módulo aplicas exactamente ese principio al trabajar con **Testing y calidad de código**.

**Ficha conceptual (las 5 preguntas clave para Testing y calidad de código):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Testing y calidad de código** dentro de `javascript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Testing y calidad de código** en proyectos de javascript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `javascript`. |
| **Por qué se aplica aquí** | Porque dominar **Testing y calidad de código** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Testing y calidad de código**. |


### Tema 1: Unit testing con Vitest · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Instalar y configurar Vitest escribiendo pruebas unitarias claras bajo el patrón *Arrange–Act–Assert* (AAA).
- Verificar tanto valores devueltos como excepciones esperadas pasando un *callback* a `expect(() => ...)`.
- Interpretar la salida de un fallo en consola para diagnosticar el código antes de ajustar expectativas.

**Problema real:** Un desarrollador escribe `expect(crearGuia(' ')).toThrow(TypeError)` invocando la función directamente antes de que `expect` pueda interceptar el error; el test explota antes de llegar a la aserción o en otros casos pasa falsamente sin probar el contrato.

**Modelo mental:** Una prueba unitaria aísla una unidad pura de lógica ejecutándola en memoria en milisegundos. Bajo AAA, primero preparas entradas (*Arrange*), luego ejecutas la función (*Act*) y finalmente comparas contra el contrato esperado (*Assert*). Para comprobar excepciones, `expect` necesita recibir una función envoltorio para invocarla dentro de su propio bloque `try/catch`.

#### Conceptos clave
- **Arrange–Act–Assert (AAA):** Estructura estándar de tres fases para organizar cada caso de prueba de forma legible e independiente.
- **`.toEqual` vs. `.toBe`:** `.toEqual` compara igualdad profunda de propiedades en objetos/arrays, mientras `.toBe` compara identidad referencial estricta (`Object.is`).
- **Aserción de excepción (`.toThrow`):** Verificación que ejecuta una función envoltorio y confirma que lanza el tipo o mensaje de error esperado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-vitest
cd ejemplo-vitest
npm init -y
npm install -D vitest
npm pkg set scripts.test="vitest run"
mkdir src test
```

```js
export function crearGuia(numero) {
  // La unidad concentra una regla observable del dominio.
  if (!numero?.trim()) throw new TypeError("numero es obligatorio");
  return { numero, estado: "CREADA" };
}
```

```js
import { describe, it, expect } from "vitest";
import { crearGuia } from "../src/guia.js";

describe("crearGuia", () => {
  it("crea una guía en estado inicial", () => {
    const numero = "RF-101";                 // Arrange
    const resultado = crearGuia(numero);      // Act
    expect(resultado).toEqual({ numero, estado: "CREADA" }); // Assert
  });

  it("rechaza un número vacío", () => {
    // La función se entrega a expect sin ejecutarla antes de la aserción.
    expect(() => crearGuia(" ")).toThrow(TypeError);
  });
});
```

```bash
npm test
```

> **Trampa común:** Usar `.toBe({ numero, estado: 'CREADA' })` al comparar un objeto recién retornado: fallará aunque sus propiedades sean idénticas porque son dos referencias distintas en memoria; usa `.toEqual(...)`.

#### Ejercicio verificable 1

En `crearGuia.test.js`, ¿por qué el segundo test escribe `expect(() => crearGuia(" ")).toThrow(TypeError)` en lugar de `expect(crearGuia(" ")).toThrow(TypeError)`?

**Respuesta esperada:** Porque si llamas a `crearGuia(" ")` directamente, la excepción `TypeError` se lanza antes de invocar a `expect(...)` y aborta el test sin que Vitest pueda capturarla y verificarla.

</details>

### Tema 2: ESLint, Prettier y cobertura de código · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Diferenciar las responsabilidades de *linting* (ESLint), formateo (Prettier) y reporte de cobertura (`v8`).
- Configurar scripts reproducibles de verificación automática (`lint`, `format:check`, `test:coverage`, `verify`).
- Usar reportes de cobertura de ramas para detectar caminos condicionales sin pruebas, sin obsesionarse con un 100 % artificial.

**Problema real:** Un equipo mantiene un 95 % de cobertura de líneas mediante tests superficiales sin aserciones reales, mientras una rama `else` de error crítico nunca fue ejercitada y falla en producción tras un refactor que `eqeqeq` tampoco detectó por falta de linter en CI.

**Modelo mental:** ESLint analiza el AST buscando errores lógicos y malas prácticas (variables muertas, `==`); Prettier reescribe únicamente formato visual determinista; y la cobertura mide qué sentencias o ramas del grafo de control ejecutaron las pruebas. Combinados en un script `verify`, forman la puerta de calidad previa al despliegue.

#### Conceptos clave
- **Análisis estático (linter):** Inspección automática del código fuente sin ejecutarlo para detectar errores potenciales y violaciones de reglas.
- **Cobertura de ramas (branch coverage):** Porcentaje de caminos condicionales (`if/else`, ternarios, `?.`) efectivamente recorridos durante la ejecución de la suite.
- **Formato determinista:** Reescritura automática de estilo (indentación, comillas, saltos) aplicada por Prettier para eliminar discusiones en revisiones de código.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
npm install --save-dev eslint @eslint/js prettier @vitest/coverage-v8
```

```bash
mkdir ejemplo-calidad-js
cd ejemplo-calidad-js
npm init -y
npm install -D eslint prettier vitest
mkdir src
```

```js
import js from "@eslint/js";

export default [
  js.configs.recommended,
  {
    files: ["src/**/*.js"],
    languageOptions: { globals: { document: "readonly", fetch: "readonly" } },
    rules: { eqeqeq: "error", "no-unused-vars": "error" },
  },
];
```

```json
{
  "scripts": {
    "lint": "eslint .",
    "format:check": "prettier --check .",
    "test:coverage": "vitest run --coverage",
    "verify": "npm run lint && npm run format:check && npm test"
  }
}
```

```bash
npm run lint
npm run format:check
npm run test:coverage
```

> **Trampa común:** Ejecutar `prettier --write .` dentro del script de CI (`verify`) en lugar de `prettier --check .`: `--write` modifica archivos en la máquina de CI y pasa en verde ocultando que el código subido al repositorio estaba sin formatear.

#### Ejercicio verificable 2

En la configuración de ESLint de este tema, ¿por qué se declara `globals: { document: "readonly", fetch: "readonly" }` y qué comando del `package.json` falla primero si dejaste una variable declarada sin usar?

**Respuesta esperada:** Se declaran para indicar a ESLint que `document` y `fetch` existen en el entorno del navegador sin lanzar falsos errores de `no-undef`; el comando que falla primero en `npm run verify` es `npm run lint` por la regla `"no-unused-vars": "error"`.

</details>

### Tema 3: Mocks, spies y fakes · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Elegir entre *spy*, *mock* y *fake* según el nivel de aislamiento requerido por una prueba.
- Controlar el paso del tiempo de manera determinista con `vi.useFakeTimers()` y `vi.advanceTimersByTime()`.
- Restaurar relojes y dobles de prueba en `afterEach` para evitar contaminación entre tests.

**Problema real:** Una suite usa `vi.useFakeTimers()` en un test de `debounce` y olvida restaurar `vi.useRealTimers()` al terminar; los tests posteriores de `async/await` con tiempos reales se quedan colgados esperando un reloj congelado hasta agotar el timeout de Vitest.

**Modelo mental:** Los dobles de prueba reemplazan fronteras lentas o no deterministas (tiempo, red, aleatoriedad) para que la lógica pura bajo prueba siga ejecutándose en milisegundos. `vi.useFakeTimers()` intercepta `setTimeout`/`Date.now` en memoria, permitiendo adelantar exactamente el reloj virtual sin esperar tiempo real del sistema operativo.

#### LA ANALOGÍA
**Conceptos clave:** aislar la unidad bajo prueba, `vi.fn()`, fake timers.

Un spy (espía) observa las invocaciones de una función real (o de un método de un objeto) sin alterar su comportamiento subyacente, permitiendo verificar después si fue invocada, cuántas veces, y con qué argumentos exactos, sin necesidad de modificar el código bajo prueba para exponer esa información de otra forma. Un mock reemplaza completamente la implementación real de una función o dependencia por una versión controlada y predecible, útil cuando la dependencia real es costosa, lenta, no determinista, o simplemente inapropiada de ejecutar realmente durante una prueba unitaria (una llamada de red real, una escritura real a una base de datos). Un fake es una implementación alternativa simplificada pero funcionalmente equivalente de una dependencia (por ejemplo, una base de datos en memoria en vez de una conexión real), útil cuando se necesita un comportamiento más elaborado que un simple mock estático, pero sin la complejidad y el coste de la dependencia real completa.

`vi.fn()` crea una función simulada que registra automáticamente cada invocación (sus argumentos, cuántas veces fue llamada, qué devolvió), permitiendo aserciones como `expect(spy).toHaveBeenCalledWith("hola")` para verificar exactamente cómo fue usada. `vi.useFakeTimers()` reemplaza los temporizadores reales del entorno (`setTimeout`, `setInterval`) por versiones controladas manualmente por la prueba: en vez de esperar realmente los milisegundos configurados (lo cual haría la suite de pruebas lenta e impráctica para funciones como `debounce`, visto en el Módulo 1), `vi.advanceTimersByTime(ms)` avanza instantáneamente el reloj simulado, disparando cualquier callback de temporizador que debería haberse ejecutado en ese intervalo simulado, permitiendo probar comportamiento dependiente del tiempo en milisegundos reales de ejecución de la prueba, sin ninguna espera real.

Distinguir con precisión mock, spy y fake evita confusión de vocabulario común entre desarrolladores que aprenden testing: un spy observa sin alterar comportamiento; un mock reemplaza completamente con una versión controlada; un fake es una implementación alternativa funcional pero simplificada. En la práctica, muchas bibliotecas de testing (incluyendo Vitest) usan el término "mock" de forma más amplia para referirse a cualquiera de estos tres conceptos indistintamente en su API pública, así que el contexto específico de uso suele ser más importante que memorizar rígidamente la terminología exacta.

Usar mocks y spies con moderación es importante: sobre-mockear una prueba (reemplazando tantas partes del sistema bajo prueba que la prueba termina verificando principalmente el comportamiento de los mocks en vez del comportamiento real del código) reduce el valor real de la prueba como señal confiable de que el código funciona correctamente en producción, un riesgo real que vale la pena tener presente al diseñar cada prueba.

**Analogía:** un spy es como una cámara de vigilancia que registra todo lo que ocurre en una habitación sin intervenir en absoluto en lo que sucede ahí; un mock es como un actor de reparto que reemplaza completamente a una persona real en un ensayo de teatro, actuando exactamente el guion que se le indica; un fake es como un maniquí de entrenamiento médico que se comporta de forma funcionalmente similar a un paciente real para practicar un procedimiento, sin ser una persona real.

**¿Por qué es importante?** Mocks, spies y fakes permiten aislar la unidad de código realmente bajo prueba de sus dependencias externas costosas o no deterministas, haciendo las pruebas rápidas, deterministas y enfocadas exclusivamente en verificar el comportamiento específico que interesa en cada caso.

#### Conceptos clave
- **Spy (`vi.spyOn`):** Envoltorio que registra llamadas, argumentos y retornos de una función manteniendo (por defecto) su implementación original.
- **Mock (`vi.fn`):** Doble programable que sustituye una dependencia para controlar exactamente qué devuelve y verificar cómo fue invocada.
- **Fake timers:** Sustitución virtual de los temporizadores del runtime que permite avanzar el reloj de forma instantánea y determinista en pruebas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-mocks
cd ejemplo-mocks
npm init -y
npm install -D vitest
mkdir src test
```

```js
import { afterEach, describe, expect, it, vi } from "vitest";
import { debounce } from "../util/debounce.js";

afterEach(() => {
  // Evita que reloj y funciones simuladas contaminen el siguiente caso.
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("filtro de guías", () => {
  it("busca una vez con el último texto", () => {
    vi.useFakeTimers();
    const buscar = vi.fn();
    const buscarConPausa = debounce(buscar, 300);

    buscarConPausa("E");
    buscarConPausa("EN");
    buscarConPausa("EN_RUTA");
    expect(buscar).not.toHaveBeenCalled();

    vi.advanceTimersByTime(300);
    expect(buscar).toHaveBeenCalledTimes(1);
    expect(buscar).toHaveBeenCalledWith("EN_RUTA");
  });
});
```

```bash
npm test -- src/ui/filtro-guias.test.js
```

**Trampa común:** Activar `vi.useFakeTimers()` después de instanciar o programar el primer `setTimeout`, o usar `vi.clearAllMocks()` creyendo que restaura la implementación original espiada con `vi.spyOn` (solo borra el historial de llamadas; para restaurar usa `vi.restoreAllMocks()`).

#### Ejercicio verificable 3

En el test de `filtro-guias`, ¿cuántas veces se llama a `buscar` antes de `vi.advanceTimersByTime(300)` y con qué argumento exacto se llama después?

**Respuesta esperada:** Antes de avanzar el reloj se llama `0` veces porque cada nueva pulsación reinicia el temporizador de `debounce`; tras avanzar `300 ms` se llama exactamente `1` vez con el argumento `'EN_RUTA'`.

</details>

### Tema 4: Mockear fetch · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Probar clientes HTTP basados en `fetch` cubriendo éxito (`200`), errores HTTP (`404`/`500`) y fallos de red sin tráfico real.
- Construir respuestas simuladas compatibles con el contrato usado por tu código (`ok`, `status`, `json()`).
- Inyectar `fetchImpl = fetch` o espiar `globalThis.fetch` restaurando el entorno después de cada caso.

**Problema real:** Un mock de `fetch` devuelve `{ ok: true, json: () => respuesta }` de forma síncrona o sin `status`, ocultando que el código en producción olvidó un `await` delante de `respuesta.json()` o lee `respuesta.status` en el manejador de error.

**Modelo mental:** Para probar un adaptador HTTP de forma fiable necesitas reproducir el contrato mínimo real de `Response`: `ok`, `status` y métodos asíncronos como `json: async () => ...`. Además, aceptar `fetchImpl = fetch` como parámetro opcional permite pasar un doble limpio por test sin mutar globales, y `vi.spyOn(globalThis, 'fetch')` con `vi.restoreAllMocks()` garantiza aislamiento si se intercepta el global.

#### Conceptos clave
- **`mockResolvedValue`:** Método de Vitest/Jest que configura un mock para devolver una `Promise` resuelta con el objeto indicado.
- **Inyección de dependencias (`fetchImpl = fetch`):** Parámetro con valor por defecto que facilita sustituir el cliente HTTP en pruebas sin parchear `globalThis`.
- **Contrato mínimo de `Response`:** Subconjunto de propiedades (`ok`, `status`, `json`) que el código consumidor realmente invoca sobre el resultado de `fetch`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-fetch-mock
cd ejemplo-fetch-mock
npm init -y
npm install -D vitest
mkdir src test
```

```js
export async function obtenerGuia(numero, fetchImpl = fetch) {
  const respuesta = await fetchImpl(`/api/guias/${encodeURIComponent(numero)}`);
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
  return respuesta.json();
}
```

```js
import { afterEach, describe, expect, it, vi } from "vitest";
import { obtenerGuia } from "./cliente-guias.js";

afterEach(() => vi.restoreAllMocks());

describe("obtenerGuia", () => {
  it("devuelve la guía solicitada", async () => {
    const respuesta = { numero: "RF-101", estado: "CREADA" };
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      // json también es asíncrono en un Response real.
      json: async () => respuesta,
    });

    await expect(obtenerGuia("RF-101")).resolves.toEqual(respuesta);
    expect(fetchMock).toHaveBeenCalledWith("/api/guias/RF-101");
  });

  it("convierte un 404 en error explícito", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: false, status: 404 });
    await expect(obtenerGuia("RF-404")).rejects.toThrow("HTTP 404");
  });
});
```

```bash
npm test -- src/api/cliente-guias.test.js
```

**Trampa común:** Usar `mockRejectedValue` para simular un HTTP 404: `fetch` real NO rechaza ante un 404, sino que resuelve con `{ ok: false, status: 404 }`; `mockRejectedValue` solo debe usarse para simular cortes de red o `AbortError`.

#### Ejercicio verificable 4

En `obtenerGuia`, ¿por qué la llamada a `encodeURIComponent(numero)` es importante y qué probarías si quisieras verificar un corte de conexión usando `vi.spyOn(globalThis, "fetch")`?

**Respuesta esperada:** `encodeURIComponent(numero)` evita que caracteres especiales como `/` o `?` rompan la ruta de la URL; para simular un corte de red usarías `.mockRejectedValueOnce(new TypeError('Failed to fetch'))` y verificarías `await expect(obtenerGuia('RF-101')).rejects.toThrow('Failed to fetch')`.

</details>

#### Comprueba lo construido

Ejecuta la batería de pruebas sobre el cliente HTTP simulando respuestas `200`, timeouts con `AbortController` y errores `5xx` sin depender de red externa:

```bash
npm test -- src/api/cliente-guias.test.js
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Unit testing con Vitest**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Testing y calidad de código** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucle `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 10)` imprime `3, 3, 3`. ¿Qué cambia si reemplazas `var` por `let` y por qué?

#### Procedimiento recomendado antes de programar (Testing y calidad de código)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Testing y calidad de código** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Testing y calidad de código** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Testing y calidad de código** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Testing y calidad de código** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Testing y calidad de código** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Testing y calidad de código** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/javascript/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/javascript/10).
