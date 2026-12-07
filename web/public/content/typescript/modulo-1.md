# Módulo 1: Uniones discriminadas, tipos literales y Narrowing seguro

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Uniones discriminadas, tipos literales y Narrowing seguro**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Tipos literales y Uniones discriminadas (Discriminated Unions)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Uniones discriminadas, tipos literales y Narrowing seguro**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
TypeScript añade un sistema de **tipos estructurales en tiempo de compilación** encima de JavaScript (se borra por completo al transpilar a JS). Dos tipos son compatibles si comparten la misma forma estructural; usar uniones discriminadas, genéricos y `unknown` traslada errores de producción al editor antes de ejecutar una línea. En este módulo aplicas exactamente ese principio al trabajar con **Uniones discriminadas, tipos literales y Narrowing seguro**.

**Ficha conceptual (las 5 preguntas clave para Uniones discriminadas, tipos literales y Narrowing seguro):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Uniones discriminadas, tipos literales y Narrowing seguro** dentro de `typescript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Uniones discriminadas, tipos literales y Narrowing seguro** en proyectos de typescript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `typescript`. |
| **Por qué se aplica aquí** | Porque dominar **Uniones discriminadas, tipos literales y Narrowing seguro** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Uniones discriminadas, tipos literales y Narrowing seguro**. |


### Tema 1: Tipos literales y Uniones discriminadas (Discriminated Unions) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- modelar `estadopago` con propiedad discriminante `tipo`: Solo `aprobado` tiene `referencia` y solo `rechazado` tiene `motivo`
- asegurar exhaustividad usando `const _: never = estado` en `default`: Si mañana agregas `"reembolsado"`, TypeScript te avisa dónde olvidaste manejarlo
- comprobar con `npx tsc --noemit`: Seguridad matemática en compilación

**Problema real:** Un objeto `Pago` tiene `referencia?: string` y `motivoError?: string` y el código termina lleno de `if (pago.referencia)` inseguros.

#### Cómo funciona

```mermaid
flowchart TD
  U["type EstadoPago"] --> A["{ tipo: 'pendiente' }"]
  U --> B["{ tipo: 'aprobado'; referencia: string }"]
  U --> C["{ tipo: 'rechazado'; motivo: string }"]
```

1. **Modelar `EstadoPago` con propiedad discriminante `tipo`:** Solo `aprobado` tiene `referencia` y solo `rechazado` tiene `motivo`.
2. **Asegurar exhaustividad usando `const _: never = estado` en `default`:** Si mañana agregas `"reembolsado"`, TypeScript te avisa dónde olvidaste manejarlo.
3. **Comprobar con `npx tsc --noEmit`:** Seguridad matemática en compilación.

#### Conceptos clave
- **Unión discriminada:** Unión de objetos que comparten una propiedad literal común para permitir narrowing automático en `switch`/`if`.
- **Tipo `never`:** Representa un valor que nunca puede ocurrir; usado en `default:` garantiza cobertura exhaustiva de todos los casos.

#### Vista previa visual: Unión discriminada (`pendiente` | `pagado` | `rechazado`)

Cada estado tiene exactamente sus propios campos válidos y su representación visual sin `if` frágiles:

```preview
<style>
  .tabs { display: flex; gap: 6px; margin-bottom: 10px; }
  button { padding: 5px 10px; border-radius: 6px; border: 1px solid var(--border); background: var(--card); color: var(--fg); cursor: pointer; font-size: 12px; }
  .panel { padding: 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--card); }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: 700; color: #fff; margin-bottom: 6px; }
</style>
<div class="tabs">
  <button data-s="pendiente">pendiente</button>
  <button data-s="pagado">pagado</button>
  <button data-s="rechazado">rechazado</button>
</div>
<div class="panel" id="p"></div>
<script>
  const ESTADOS = {
    pendiente: { color: '#d97706', label: 'PENDIENTE', texto: 'Esperando confirmación bancaria · expira en 15 min.' },
    pagado:    { color: '#16a34a', label: 'PAGADO', texto: 'Recibo #TRX-9821 aprobado · listo para despacho.' },
    rechazado: { color: '#dc2626', label: 'RECHAZADO', texto: 'Fondos insuficientes · intenta con otro medio.' }
  };
  const p = document.getElementById('p');
  function pintar(tipo) {
    const e = ESTADOS[tipo];
    p.innerHTML = `<span class="badge" style="background:${e.color}">${e.label}</span><div>${e.texto}</div>`;
  }
  document.querySelector('.tabs').onclick = (ev) => { if (ev.target.dataset.s) pintar(ev.target.dataset.s); };
  pintar('pagado');
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/04_uniones.ts`:

```ts
export type EstadoPago =
  | { tipo: 'pendiente' }
  | { tipo: 'aprobado'; referencia: string }
  | { tipo: 'rechazado'; motivo: string };

export function describirPago(estado: EstadoPago): string {
  switch (estado.tipo) {
    case 'pendiente': return 'Pago en proceso...';
    case 'aprobado': return `Aprobado ref=${estado.referencia}`;
    case 'rechazado': return `Rechazado: ${estado.motivo}`;
    default: {
      const exhaustivo: never = estado;
      return exhaustivo;
    }
  }
}

console.log(describirPago({ tipo: 'aprobado', referencia: 'AUR-55' }));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/04_uniones.ts
```

Dentro de `case "aprobado":`, `estado.referencia` es `string` garantizado y `estado.motivo` ni siquiera existe.

**Salida esperada:**
```text
Aprobado ref=AUR-55
```

> **Trampa común:** Usar `as EstadoPago` para forzar un objeto incompleto: los casts `as` mienten al compilador.

**Si algo falla:**
- **Nota:** Evita `enum` numéricos clásicos de TypeScript salvo interoperabilidad; las uniones de literales (`"pendiente" | "aprobado"`) producen cero código JS extra y son más seguras.

#### Ejercicio verificable 1
¿Para qué sirve asignar `const _: never = estado` en la rama `default:` de un `switch` sobre una unión discriminada?

**Respuesta esperada:** Para que el compilador marque un error si alguien añade un nuevo caso a la unión y olvida manejarlo en el switch

</details>

### Tema 2: Narrowing con typeof, in, Array.isArray y Type Predicates (x is T) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir un type guard `esproducto(x: unknown): x is producto`: Comprueba `typeof`, `!== null` y cada campo real
- usar `typeof`, `instanceof`, `in` y `array.isarray` para estrechar tipos: Narrowing nativo sin casts
- importar `producto` desde `./03_modelos.ts`: Continuidad directa sobre tus archivos previos

**Problema real:** Hacer `JSON.parse(texto) as Producto` sin validar nada: si llega un campo faltante, el bug explota 5 archivos más abajo.

#### Cómo funciona

```mermaid
flowchart LR
  Unk["unknown (JSON crudo)"] -->|"if (esProducto(x))"| Prod["Producto verificado en runtime y compile-time"]
```

1. **Escribir un Type Guard `esProducto(x: unknown): x is Producto`:** Comprueba `typeof`, `!== null` y cada campo real.
2. **Usar `typeof`, `instanceof`, `in` y `Array.isArray` para estrechar tipos:** Narrowing nativo sin casts.
3. **Importar `Producto` desde `./03_modelos.ts`:** Continuidad directa sobre tus archivos previos.

#### Conceptos clave
- **Narrowing:** Proceso por el cual TypeScript reduce un tipo amplio (`unknown` o `string | number`) a un tipo más específico dentro de un bloque `if`.
- **Type Predicate (`x is T`):** Firma de retorno booleana que informa al compilador que si la función retorna `true`, `x` tiene tipo `T`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/05_type_guards.ts`:

```ts
import type { Producto } from './03_modelos.ts';

export function esProducto(dato: unknown): dato is Producto {
  if (typeof dato !== 'object' || dato === null) return false;
  const obj = dato as Record<string, unknown>;
  return typeof obj.sku === 'string' && typeof obj.nombre === 'string' && typeof obj.precioCentavos === 'number';
}

const crudo: unknown = JSON.parse('{"sku":"TAZ-002","nombre":"Taza","precioCentavos":2990}');
if (esProducto(crudo)) {
  console.log('Producto valido:', crudo.sku, crudo.precioCentavos);
}
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/05_type_guards.ts
```

Observa `import type { Producto }`: se borra por completo en JavaScript y deja explícito que solo importas el tipo.

**Salida esperada:**
```text
Producto valido: TAZ-002 2990
```

> **Trampa común:** Escribir un Type Guard que devuelve `true` sin comprobar todos los campos obligatorios: engaña a TypeScript.

**Si algo falla:**
- **En proyectos reales con muchos esquemas:** Usa `Zod` (Módulo 8) para generar validación runtime + tipo TypeScript desde una sola definición.

#### Ejercicio verificable 2
¿Qué ventaja tiene usar `import type { Producto }` al importar interfaces o tipos?

**Respuesta esperada:** Garantiza que la importación desaparece por completo en runtime evitando dependencias circulares o cargas innecesarias

</details>

### Tema 3: Tuplas, as const y el operador moderno satisfies · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `satisfies` para configuraciones y tablas de búsqueda: Mejor validación sin perder precisión
- usar tuplas etiquetadas `type rangoprecio = readonly [min: number, max: number]`: Posiciones claras y legibles
- derivar tipos desde constantes con `keyof typeof`: Una sola fuente de verdad

**Problema real:** Anotar `const rutas: Record<string, string> = { home: "/" }` te hace perder el autocompletado `rutas.home` y no avisa si escribes `rutas.hmoe`.

#### Cómo funciona

```mermaid
flowchart LR
  Obj["{ USD: '$', EUR: '€' }"] -->|"satisfies Record<string, string>"| Best["Valida forma + conserva claves exactas"]
```

1. **Usar `satisfies` para configuraciones y tablas de búsqueda:** Mejor validación sin perder precisión.
2. **Usar tuplas etiquetadas `type RangoPrecio = readonly [min: number, max: number]`:** Posiciones claras y legibles.
3. **Derivar tipos desde constantes con `keyof typeof`:** Una sola fuente de verdad.

#### Conceptos clave
- **`satisfies`:** Operador de TypeScript 4.9+ que comprueba que una expresión cumple un tipo sin ensanchar ni perder su tipo inferido más específico.
- **`as const`:** Aserción que convierte valores en literales inmutables (`readonly`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/typescript/aurora-ts` y crea o actualiza `src/06_satisfies.ts`:

```ts
const SIMBOLOS_MONEDA = {
  USD: '$',
  EUR: 'EUR ',
} as const satisfies Record<string, string>;

export type Moneda = keyof typeof SIMBOLOS_MONEDA;

export function etiquetar(centavos: number, moneda: Moneda): string {
  return `${SIMBOLOS_MONEDA[moneda]}${(centavos / 100).toFixed(2)}`;
}

console.log(etiquetar(1490, 'USD'));
```

Ejecuta en tu terminal dentro de `~/labs/typescript/aurora-ts`:

```bash
npx tsc --noEmit && node src/06_satisfies.ts
```

Si añades `MXN: "$"` al objeto `SIMBOLOS_MONEDA`, el tipo `Moneda` se actualiza automáticamente a `"USD" | "EUR" | "MXN"`.

**Salida esperada:**
```text
$14.90
```

**Trampa común:** Duplicar a mano la lista de monedas en un `type Moneda = "USD" | "EUR"` aparte del objeto de símbolos.

**Si algo falla:**
- **Nota:** `keyof typeof OBJ` es el patrón oro para derivar uniones seguras desde cualquier tabla constante.

#### Ejercicio verificable 3
¿Qué problema resuelve el operador `satisfies` frente a una anotación explícita `const mapa: Record<string, string> = ...`?

**Respuesta esperada:** Valida que los valores cumplan el contrato sin perder las claves literales exactas inferidas del objeto

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Tipos literales y Uniones discriminadas (Discriminated Unions)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Uniones discriminadas, tipos literales y Narrowing seguro** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una interfaz define `id?: string` y el código hace `id!.trim()` asumiendo que siempre viene. ¿Qué riesgo oculta el operador `!` y cómo lo resuelves de forma segura?

#### Procedimiento recomendado antes de programar (Uniones discriminadas, tipos literales y Narrowing seguro)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Uniones discriminadas, tipos literales y Narrowing seguro** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Uniones discriminadas, tipos literales y Narrowing seguro** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Uniones discriminadas, tipos literales y Narrowing seguro** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Uniones discriminadas, tipos literales y Narrowing seguro** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Uniones discriminadas, tipos literales y Narrowing seguro** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Uniones discriminadas, tipos literales y Narrowing seguro** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/typescript/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/typescript/2).
