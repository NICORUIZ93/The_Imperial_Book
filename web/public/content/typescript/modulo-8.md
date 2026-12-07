# Módulo 8: Testing tipado y contratos Full-Stack (API <-> Frontend)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Testing tipado y contratos Full-Stack (API <-> Frontend)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Pruebas automatizadas tipadas con node:test (cero configuración extra)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Testing tipado y contratos Full-Stack (API <-> Frontend)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
TypeScript añade un sistema de **tipos estructurales en tiempo de compilación** encima de JavaScript (se borra por completo al transpilar a JS). Dos tipos son compatibles si comparten la misma forma estructural; usar uniones discriminadas, genéricos y `unknown` traslada errores de producción al editor antes de ejecutar una línea. En este módulo aplicas exactamente ese principio al trabajar con **Testing tipado y contratos Full-Stack (API <-> Frontend)**.

**Ficha conceptual (las 5 preguntas clave para Testing tipado y contratos Full-Stack (API <-> Frontend)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Testing tipado y contratos Full-Stack (API <-> Frontend)** dentro de `typescript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Testing tipado y contratos Full-Stack (API <-> Frontend)** en proyectos de typescript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `typescript`. |
| **Por qué se aplica aquí** | Porque dominar **Testing tipado y contratos Full-Stack (API <-> Frontend)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Testing tipado y contratos Full-Stack (API <-> Frontend)**. |


### Tema 1: Pruebas automatizadas tipadas con node:test (cero configuración extra) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar `validarpedido` (módulo 8) y `reservarstock` (módulo 9) juntos: Cero archivos fantasma: probamos exactamente el código que construiste
- cubrir casos felices y errores tipados (`sin_stock`, `no_existe`): Cobertura real de bordes
- ejecutar tipos + tests en un solo comando: Feedback inmediato

**Problema real:** Pruebas escritas en JS sin tipos se rompen silenciosamente o prueban propiedades que ya ni existen.

**Modelo mental:** Combinar `npx tsc --noEmit && node --test src/*.test.ts` verifica tipos y comportamiento real en menos de 1 segundo.

#### Cómo funciona

```mermaid
flowchart LR
  TSC["1. npx tsc --noEmit"] --> Test["2. node --test src/aurora.test.ts"] --> Green["Tipos + lógica en verde"]
```

1. **Probar `validarPedido` (Módulo 8) y `reservarStock` (Módulo 9) juntos:** Cero archivos fantasma: probamos exactamente el código que construiste.
2. **Cubrir casos felices y errores tipados (`SIN_STOCK`, `NO_EXISTE`):** Cobertura real de bordes.
3. **Ejecutar tipos + tests en un solo comando:** Feedback inmediato.

#### Conceptos clave
- **Test tipado:** Prueba automatizada verificada por `tsc` que garantiza coherencia entre contratos y casos de prueba.
- **Regresión:** Fallo que reaparece en una funcionalidad que antes funcionaba; las pruebas automatizadas lo bloquean al instante.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/aurora.test.ts`:

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { validarPedido } from './19_validacion_frontera.ts';
import { reservarStock } from './20_async_result.ts';

test('validarPedido acepta SKU y cantidad validos', () => {
  const res = validarPedido({ sku: 'CAF-001', cantidad: 2 });
  assert.equal(res.ok, true);
});

test('reservarStock devuelve SIN_STOCK cuando falta inventario', async () => {
  const inv = new Map([['CAF-001', 1]]);
  const res = await reservarStock(inv, 'CAF-001', 5);
  assert.equal(res.ok, false);
  if (!res.ok) assert.equal(res.error, 'SIN_STOCK');
});
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node --test src/aurora.test.ts
```

Verificaste con una sola corrida tanto el compilador estricto de TypeScript como 2 pruebas reales sobre tu lógica de negocio.

**Salida esperada:**
```text
tests 2 | pass 2 | fail 0
```

> **Trampa común:** Usar `as any` dentro de los tests para armar mocks incompletos: oculta roturas cuando un modelo añade un campo obligatorio.

**Si algo falla:**
- **En proyectos con Vitest:** Exactamente la misma filosofía, añadiendo `expectTypeOf` para probar tipos avanzados.

#### Ejercicio verificable 1
¿Por qué es mala práctica usar `as any` al construir objetos de prueba dentro de tus tests TypeScript?

**Respuesta esperada:** Porque oculta errores de compilación cuando cambian los campos obligatorios de tus modelos reales

</details>

### Tema 2: Compartir contratos entre Backend y Frontend (o OpenAPI -> tipos TS) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir contratos de api en `src/23_contratos_api.ts`: Separa peticiones (`Req`), respuestas (`Res`) y errores
- mantener versiones de contrato estables (`/api/v1/...`): Cero sorpresas para clientes
- verificar en ci que el build de frontend y backend pasan juntos contra el mismo contrato: Detección temprana de roturas

**Problema real:** El backend renombra `precioCentavos` a `importeCentavos` y el frontend muestra `$NaN` en producción durante horas.

**Modelo mental:** Dos estrategias probadas: 1) paquete compartido `packages/contracts` en monorepo TS (o tRPC), o 2) generar tipos TS automáticamente desde el `openapi.yaml` de Spring Boot/Go con `openapi-typescript`.

#### Cómo funciona

```mermaid
flowchart LR
  Spec["OpenAPI / packages/contracts"] -->|"tipos compartidos"| FE["Angular / React (0 desincronización)"]
  Spec --> BE["Node / Spring Boot"]
```

1. **Definir contratos de API en `src/23_contratos_api.ts`:** Separa peticiones (`Req`), respuestas (`Res`) y errores.
2. **Mantener versiones de contrato estables (`/api/v1/...`):** Cero sorpresas para clientes.
3. **Verificar en CI que el build de frontend y backend pasan juntos contra el mismo contrato:** Detección temprana de roturas.

#### Conceptos clave
- **End-to-end Type Safety:** Garantía de que un cambio en el contrato del servidor se propaga y verifica en compilación hasta los componentes del cliente.
- **`openapi-typescript`:** Herramienta que genera definiciones `.d.ts` exactas a partir de cualquier especificación OpenAPI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/23_contratos_api.ts`:

```ts
import type { Producto } from './03_modelos.ts';

export interface RespuestaCatalogoV1 {
  readonly version: 'v1';
  readonly items: readonly Producto[];
}

export function crearRespuestaCatalogo(items: readonly Producto[]): RespuestaCatalogoV1 {
  return { version: 'v1', items };
}

console.log(crearRespuestaCatalogo([{ sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1490 }]));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/23_contratos_api.ts
```

Cualquier cliente (React, Angular o CLI) que importe `RespuestaCatalogoV1` recibe el contrato exacto.

**Salida esperada:**
```text
{ version: 'v1', items: [ { sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1490 } ] }
```

> **Trampa común:** Importar código de servidor (conexiones SQL o `node:fs`) dentro del paquete de contratos compartidos: rompe el build del navegador.

**Si algo falla:**
- **Regla de oro:** El paquete de contratos solo exporta `type`, `interface` y esquemas puros sin dependencias de Node ni del navegador.

#### Ejercicio verificable 2
¿Qué ventaja clave ofrece generar tipos TypeScript desde OpenAPI o compartir un paquete de contratos entre backend y frontend?

**Respuesta esperada:** Detecta en compilación cualquier cambio de campo o tipo de la API antes de desplegar a producción

</details>

### Tema 3: Rendimiento del compilador, ESLint tipado y calidad en CI · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- bloquear promesas olvidadas sin `await` con `no-floating-promises`: Atrapa uno de los bugs más frecuentes en Node y web
- preferir anotar tipos de retorno explícitos en funciones `export` públicas: Acelera enormemente la compilación en monorepos (`isolatedDeclarations`)
- medir tiempos de compilación con `npx tsc --noemit --extendeddiagnostics`: Diagnóstico objetivo si el proyecto crece mucho

**Problema real:** El IDE tarda 8 segundos en mostrar errores y se cuelan 40 `as any` sin que nadie los revise.

**Modelo mental:** Activar `"incremental": true`, `typescript-eslint` con reglas `no-explicit-any` + `no-floating-promises` y correr `tsc --noEmit` en CI mantiene la base de código impecable.

#### Cómo funciona

```mermaid
flowchart LR
  CI["CI Pipeline"] --> T["tsc --noEmit"] --> L["ESLint (no-floating-promises)"] --> U["Tests en verde"]
```

1. **Bloquear promesas olvidadas sin `await` con `no-floating-promises`:** Atrapa uno de los bugs más frecuentes en Node y web.
2. **Preferir anotar tipos de retorno explícitos en funciones `export` públicas:** Acelera enormemente la compilación en monorepos (`isolatedDeclarations`).
3. **Medir tiempos de compilación con `npx tsc --noEmit --extendedDiagnostics`:** Diagnóstico objetivo si el proyecto crece mucho.

#### Conceptos clave
- **`no-floating-promises`:** Regla de `typescript-eslint` que marca error cuando llamas una función `async` sin `await`, `.catch()` ni `void`.
- **`--extendedDiagnostics`:** Bandera de `tsc` que muestra cuántos tipos comprobó y cuánto tardó cada fase.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `docs/ci-typescript.md`:

```markdown
# Puerta de calidad TypeScript en CI
1. `npx tsc --noEmit` (0 errores en modo `strict`)
2. Linter `typescript-eslint` con `no-explicit-any` y `no-floating-promises`
3. `node --test src/*.test.ts` (o Vitest) en verde
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
test -f docs/ci-typescript.md && npx tsc --noEmit && echo "Calidad CI verificada"
```

Estas 3 puertas combinadas hacen prácticamente imposible introducir bugs de tipos o promesas perdidas.

**Salida esperada:**
```text
Calidad CI verificada
```

**Trampa común:** Confiar solo en `vite build` o `esbuild` en CI: los bundlers eliminan tipos sin comprobarlos; SIEMPRE ejecuta `tsc --noEmit` aparte.

**Si algo falla:**
- **Nota crucial:** `esbuild`, `swc` y `tsx` NO ejecutan verificación de tipos; `tsc --noEmit` es obligatorio en tu pipeline.

#### Ejercicio verificable 3
¿Por qué debes ejecutar `npx tsc --noEmit` en CI aunque ya ejecutes `vite build` o `esbuild`?

**Respuesta esperada:** Porque Vite/esbuild solo eliminan la sintaxis de tipos para empaquetar rápido y no ejecutan comprobación de tipos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Pruebas automatizadas tipadas con node:test (cero configuración extra)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Testing tipado y contratos Full-Stack (API <-> Frontend)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un genérico `<T>(x: T[]) => x[0]` devuelve `T` sin `undefined`, aunque el arreglo pueda estar vacío. ¿Qué tipo de retorno refleja la realidad con `noUncheckedIndexedAccess`?

#### Procedimiento recomendado antes de programar (Testing tipado y contratos Full-Stack (API <-> Frontend))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Testing tipado y contratos Full-Stack (API <-> Frontend)** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Testing tipado y contratos Full-Stack (API <-> Frontend)** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Testing tipado y contratos Full-Stack (API <-> Frontend)** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Testing tipado y contratos Full-Stack (API <-> Frontend)** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Testing tipado y contratos Full-Stack (API <-> Frontend)** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Testing tipado y contratos Full-Stack (API <-> Frontend)** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/typescript/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/typescript/9).
