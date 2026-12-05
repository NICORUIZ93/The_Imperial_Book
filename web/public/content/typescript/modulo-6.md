# Módulo 6: Validación en runtime con Zod, contratos HTTP y pruebas de tipos

> **Tu punto de partida real:** Ya dominas las transformaciones avanzadas en tiempo de compilación. Ahora cierras la brecha más peligrosa en aplicaciones reales: **validar datos desconocidos en runtime con Zod** usando una única fuente de verdad (`z.infer`), blindar contratos HTTP e idempotencia, y probar automáticamente tus propios tipos en CI con **Vitest `expectTypeOf`**.

> **De dónde venimos:** En el [Módulo 5: Tipos mapeados e infer](/curso/typescript/5) cerraste *Suite de transformadores de tipos con Mapped Types, Template Literals e inferencia condicional*. Ahora abres `~/labs/typescript/m6` dentro del proyecto **Migración a TypeScript** para dar el siguiente paso lógico: **Validación en runtime con Zod, contratos HTTP y pruebas de tipos**.

## Aprende construyendo

### Tema 1: Tipos estáticos adentro, datos desconocidos afuera: schemas Zod y `z.infer` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué la frontera de red/archivos (`fetch`, `req.body`, `localStorage`, `.env`) exige **validación en runtime** además de TypeScript;
- declarar esquemas **Zod** (`z.object`, `z.string().email()`, `z.discriminatedUnion`) y derivar el tipo TypeScript con **`z.infer<typeof Schema>`**;
- usar **`safeParse`** para integrar validaciones limpias con manejo funcional de errores sin lanzar excepciones inesperadas.

> **Antes de seguir:** Nunca mantengas dos definiciones paralelas a mano: una `interface CrearUsuario` en TypeScript y aparte un validador manual de campos. Tarde o temprano divergen. Con **Zod**, el **schema es la única fuente de verdad** para runtime **y** para compilación.

> **Problema real:** Defines `interface Webhook { monto: number; evento: "pago" }` y escribes `const body = (await req.json()) as Webhook`. Un cliente envía `{ "monto": "cien" }` o falta `"evento"`; el código compila feliz, entra a tu dominio y explota más adelante intentando hacer `body.monto.toFixed(2)` o guardando `"NaN"` en tu base de datos!

> **Modelo mental:** Imagina tu aplicación como una fortaleza con aduana en la muralla exterior. Afuera (HTTP, archivos, variables de entorno) todo entra tipado como **`unknown`**. En la puerta instalas un **escáner Zod (`Schema.safeParse(entrada)`)**: si el paquete cumple todas las reglas en tiempo de ejecución, entra a la fortaleza ya transformado en un tipo estático exacto **`z.infer<typeof Schema>`**. Adentro de tu dominio ya no necesitas dudar ni repetir validaciones porque todo pasó la aduana!

#### Cómo funciona

```mermaid
flowchart LR
  Ext["Frontera HTTP / JSON (unknown)"] -->|"Schema.safeParse(raw)"| Check{"¿Válido en runtime?"}
  Check -->|"success: false"| Err["error.issues (400 Bad Request detallado)"]
  Check -->|"success: true"| Dom["data: z.infer<typeof Schema> (seguro adentro)"]
```

1. **Única fuente de verdad (`z.infer`):** `const UsuarioSchema = z.object({ id: z.string().uuid(), edad: z.number().int().min(18) }); type Usuario = z.infer<typeof UsuarioSchema>;` genera automáticamente el tipo exacto.
2. **`safeParse` vs `parse`:** `.parse(raw)` lanza `ZodError` si falla; **`.safeParse(raw)`** devuelve una unión discriminada `{ success: true; data } | { success: false; error }` que encaja perfecto con programación segura sin `try/catch`.
3. **Uniones discriminadas y Branded en Zod:** Zod soporta nativamente `z.discriminatedUnion("tipo", [...])` (validación rápida O(1)) y `.brand<"ClienteId">()` para fabricar branded types validados directamente desde la frontera!

#### Glosario del tema
- **Zod:** Biblioteca de validación de esquemas TypeScript-first que valida datos desconocidos en tiempo de ejecución y deduce automáticamente sus tipos estáticos.
- **`z.infer<typeof Schema>`:** Utilidad de tipo de Zod que extrae el tipo TypeScript resultante que produce un esquema validado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m6` · Archivo/entorno `src/index.ts` · Estado previo: arrancas limpio en `~/labs/typescript/m6` tras completar la preparación inicial del capítulo · Ejecución: `npx tsx src/index.ts`.

Escribe una validación completa de frontera usando Zod (`z.object`, `z.discriminatedUnion`, `safeParse` y `z.infer` — compatible con proyectos que instalen `npm install zod`):

```ts
import { z } from "zod";

const EventoPagoSchema = z.discriminatedUnion("tipo", [
  z.object({
    tipo: z.literal("aprobado"),
    ordenId: z.string().min(3),
    centavos: z.number().int().positive(),
  }),
  z.object({
    tipo: z.literal("rechazado"),
    ordenId: z.string().min(3),
    motivo: z.string().min(1),
  }),
]);

// Tipo derivado automáticamente: nunca duplicado a mano
type EventoPago = z.infer<typeof EventoPagoSchema>;

function procesarWebhook(payloadDesconocido: unknown): string {
  const resultado = EventoPagoSchema.safeParse(payloadDesconocido);
  if (!resultado.success) {
    return `Payload inválido: ${resultado.error.issues[0]?.message ?? "error de esquema"}`;
  }
  const evento: EventoPago = resultado.data;
  return evento.tipo === "aprobado"
    ? `Pago aprobado ${evento.ordenId}: ${evento.centavos}c`
    : `Pago rechazado ${evento.ordenId}: ${evento.motivo}`;
}

console.log(procesarWebhook({ tipo: "aprobado", ordenId: "ORD-9", centavos: 5000 }));
console.log(procesarWebhook({ tipo: "aprobado", ordenId: "ORD-9", centavos: -10 }));
```

> **Salida esperada:** La primera llamada valida en runtime y devuelve `Pago aprobado ORD-9: 5000c`; la segunda detecta en runtime que `-10` viola `.positive()` devolviendo `Payload inválido: ...` antes de tocar la lógica interna.

> **Trampa común:** Usar `.passthrough()` o `.catchall(z.any())` sin necesidad, o escribir una `interface` aparte a mano junto al esquema Zod: usa el comportamiento estricto por defecto (que ignora claves desconocidas limpiamente o `.strict()` cuando quieras rechazar campos extra) y deriva siempre el tipo con `z.infer`.

> **Si algo falla:**
> - **`z.infer<EventoSchema>` da error `refers to a value, but is being used as a type`:** Al igual que `ReturnType`, debes poner **`typeof`**: `z.infer<typeof EventoSchema>`.
> - **Un string numérico `"42"` de query params HTTP falla en `z.number()`:** Usa `z.coerce.number()` para coercionar limpiamente strings provenientes de query strings o variables de entorno (`process.env`).

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre `z.input<typeof S>` y `z.output<typeof S>` (`z.infer`)?* Si tu schema usa `.default(...)` o `.transform(...)`, `z.input` representa lo que puede entrar antes de transformar (opcional) y `z.infer` (`z.output`) representa el objeto garantizado que sale ya validado y completado.

#### Ejercicio verificable 1
¿Qué utilidad de tipo de Zod utilizas para derivar automáticamente el tipo TypeScript desde un esquema llamado `UsuarioSchema` sin duplicar una `interface` aparte?

**Respuesta esperada:** z.infer<typeof UsuarioSchema>|z.infer
</details>

### Tema 2: Contratos HTTP tipados de extremo a extremo e idempotencia segura · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- entender qué es un **contrato HTTP ejecutable** (request + response + errores validados compartidos entre cliente y servidor);
- distinguir cambios **compatibles hacia atrás** de cambios que **rompen consumidores** aunque el JSON siga siendo válido;
- diseñar endpoints seguros frente a reintentos y entregas duplicadas mediante **claves de idempotencia** tipadas.

> **Antes de seguir:** En redes reales las peticiones se reintentan: un cliente móvil pierde señal justo al recibir el `200 OK` y vuelve a enviar el `POST /pagos`; o un broker de webhooks entrega dos veces el mismo evento. Si tu endpoint no es idempotente, cobras dos veces al mismo usuario!

> **Problema real:** El equipo backend cambia el significado del campo `"monto"` (de pesos a centavos) o elimina un estado `"en_revision"` creyendo que no rompió el esquema JSON básico, rompiendo silenciosamente al cliente; además, un reintento de red duplica un cargo porque el endpoint `POST` no comprobó una clave única de idempotencia.

> **Modelo mental:** Un contrato HTTP profesional no es solo un documento PDF o comentarios: es **código compartido ejecutable** (schemas Zod o especificaciones OpenAPI generadas desde un único contrato) que valida tanto el cuerpo de entrada como la salida saliente. Y para garantizar **efectos exactamente una vez**, no confíes en que la red nunca reintente: exige una **`Idempotency-Key`** única por operación de negocio y guarda el resultado asociado a esa clave en la misma transacción; si llega repetida, devuelves el mismo resultado guardado sin ejecutar el efecto dos veces!

#### Cómo funciona

```mermaid
flowchart LR
  Req["POST /cobros + Idempotency-Key + Body"] --> Val["1. Validar Body con Contrato Zod"]
  Val -->|"Clave nueva"| Exec["2. Ejecutar efecto + guardar resultado con Key"]
  Val -->|"Clave repetida (mismo hash)"| Replay["2. Devolver resultado previo sin duplicar cobro"]
  Val -->|"Clave repetida con distinto Body"| Conflict["409 Conflict (protección anti-colisión)"]
```

1. **Contrato compartido (`Request` / `Response` / `Error`):** Define en un paquete o módulo común tanto el schema de petición, el de respuesta exitosa (`200/201`) como los códigos de error de negocio (`400`, `409`, `422`).
2. **Idempotencia como efecto, no como promesa:** Guardar la `Idempotency-Key` junto a un hash del payload dentro de una transacción atómica garantiza que dos peticiones paralelas idénticas nunca produzcan doble cobro ni doble orden.
3. **Evolución segura de contratos:** Agregar campos opcionales o nuevos valores en respuesta que el cliente ignore suele ser compatible; volver obligatorio un campo antes opcional o cambiar unidades (`segundos` -> `ms`) rompe semánticamente al consumidor aunque tenga el mismo tipo `number`.

#### Glosario del tema
- **Idempotencia:** Propiedad de una operación que puede invocarse una o múltiples veces con la misma clave produciendo exactamente el mismo efecto en estado y la misma respuesta al cliente.
- **Contrato ejecutado (Contract-first):** Definición única de esquemas de petición y respuesta utilizada tanto para validación en tiempo de ejecución como para inferencia de tipos cliente/servidor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m6` · Archivo/entorno `src/index.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/typescript/m6` · Ejecución: `npx tsx src/index.ts`.

Implementa un contrato tipado compartido junto a un manejador simulado de endpoint `POST` idempotente que rechaza colisiones de payload distinto y re-emite respuestas previas ante reintentos:

```ts
import { z } from "zod";

const CrearOrdenContrato = {
  headers: z.object({ idempotencyKey: z.string().min(8) }),
  body: z.object({ clienteId: z.string(), totalCentavos: z.number().int().positive() }),
  response: z.object({ ordenId: z.string(), totalCentavos: z.number(), duplicado: z.boolean() }),
};

type CrearOrdenBody = z.infer<typeof CrearOrdenContrato.body>;
type CrearOrdenRes = z.infer<typeof CrearOrdenContrato.response>;

const registroIdempotencia = new Map<string, { firma: string; res: CrearOrdenRes }>();

async function postCrearOrden(rawHeaders: unknown, rawBody: unknown): Promise<{ status: number; data: unknown }> {
  const h = CrearOrdenContrato.headers.safeParse(rawHeaders);
  const b = CrearOrdenContrato.body.safeParse(rawBody);
  if (!h.success || !b.success) return { status: 400, data: { error: "Contrato inválido" } };

  const key = h.data.idempotencyKey;
  const firma = JSON.stringify(b.data);
  const previo = registroIdempotencia.get(key);

  if (previo) {
    if (previo.firma !== firma) return { status: 409, data: { error: "Idempotency-Key usada con distinto payload" } };
    return { status: 200, data: { ...previo.res, duplicado: true } };
  }

  const creada: CrearOrdenRes = { ordenId: `ORD-${registroIdempotencia.size + 1}`, totalCentavos: b.data.totalCentavos, duplicado: false };
  registroIdempotencia.set(key, { firma, res: creada });
  return { status: 201, data: creada };
}

async function probar() {
  const hdrs = { idempotencyKey: "req-abc-12345" };
  const payload: CrearOrdenBody = { clienteId: "cli_1", totalCentavos: 2500 };
  console.log("1er intento:", await postCrearOrden(hdrs, payload));
  console.log("Reintento idéntico:", await postCrearOrden(hdrs, payload));
  console.log("Misma key, otro monto:", await postCrearOrden(hdrs, { clienteId: "cli_1", totalCentavos: 9999 }));
}
probar();
```

> **Salida esperada:** El primer intento devuelve `status: 201` con `ORD-1` y `duplicado: false`; el reintento devuelve `status: 200` con la misma `ORD-1` (`duplicado: true`) sin crear una segunda orden; y reutilizar la misma clave con otro monto devuelve `409 Conflict`.

> **Trampa común:** Cachear únicamente el `idempotencyKey` sin comprobar que el cuerpo de la petición coincida (`firma`), permitiendo que un bug del cliente reuse una clave vieja para ejecutar un pago distinto y reciba silenciosamente la respuesta antigua!

> **Si algo falla:**
> - **En producción con múltiples instancias detrás de balanceador:** Nunca guardes `registroIdempotencia` en un `Map` en memoria RAM del proceso; persístelo en PostgreSQL (clave única en BD dentro de la misma transacción) o Redis con TTL atómico.

> **Dudas frecuentes:**
> - *¿Qué cabecera HTTP es estándar en APIs como Stripe para idempotencia?* `Idempotency-Key: <uuid-v4>` generada por el cliente antes del primer intento y conservada intacta en sus reintentos.

#### Ejercicio verificable 2
Si un cliente reenvía exactamente la misma petición `POST /pagos` con la misma `Idempotency-Key` debido a un corte de red, pero un segundo bug envía la **misma** `Idempotency-Key` con un **monto distinto**, ¿qué código de estado HTTP corresponde devolver en el segundo caso para proteger la integridad?

**Respuesta esperada:** 409|409 Conflict|422
</details>

### Tema 3: Pruebas automatizadas de tipos en CI con Vitest `expectTypeOf` (`*.test-d.ts`) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- probar **tipos complejos** (genéricos, tipos condicionales, overloads, branding) igual que pruebas lógica con unit tests;
- configurar archivos **`*.test-d.ts`** en Vitest usando **`expectTypeOf`**;
- evitar regresiones silenciosas cuando refactorizas utilidades de tipos en librerías compartidas.

> **Antes de seguir:** Cuando escribes tipos avanzados (`Getters<T>`, `DeepReadonly<T>`, `Result<T, E>`), un pequeño cambio en un `extends` puede romper silenciosamente la inferencia convirtiendo un tipo preciso en `any` o `unknown` sin que tus tests de runtime se den cuenta!

> **Problema real:** Cambias una línea dentro de tu utility type `ExtraerRuta<T>` y todas tus pruebas unitarias de runtime en Vitest siguen en verde (porque JavaScript en ejecución no ve los tipos), pero los consumidores externos de tu librería pierden el autocompletado o reciben `any`!

> **Modelo mental:** **`expectTypeOf`** (incluido en Vitest) es `expect(...)` **pero ejecutado por el compilador TypeScript**. En archivos terminados en **`.test-d.ts`**, Vitest invoca al verificador de tipos (`--typecheck`) y falla el pipeline de CI si `toEqualTypeOf<Esperado>()` detecta que un tipo inferido se ensanchó a `any`, perdió `readonly` o dejó de rechazar un argumento prohibido (`@ts-expect-error`).

#### Cómo funciona

```mermaid
flowchart LR
  Suite["archivo.test-d.ts"] -->|"vitest typecheck / vitest --typecheck"| TSC["Compilador tsc verifica aserciones"]
  TSC -->|"expectTypeOf(fn).returns.toEqualTypeOf<T>()"| Pass["Verde en CI si coincide exactamente"]
  TSC -->|"Si inferencia cayó a any o cambió"| Fail["CI rojo antes de publicar"]
```

1. **Aserción exacta (`toEqualTypeOf` vs `toMatchTypeOf`):** Prefiere **`toEqualTypeOf`** siempre que quieras igualdad estructural estricta (incluso distingue `any` de tipos concretos); usa `toMatchTypeOf` solo cuando verifiques compatibilidad parcial.
2. **Probar rechazos intencionales (`@ts-expect-error`):** Para verificar que un `branded type` o una restricción *realmente bloquea* una llamada inválida, coloca `// @ts-expect-error` encima de la línea prohibida; si esa línea llegara a compilar sin error, `tsc` falla el test!
3. **Ejecución rápida en CI:** `npx vitest typecheck` revisa todos los archivos `*.test-d.ts` junto al resto de tu suite de pruebas.

#### Glosario del tema
- **`*.test-d.ts`:** Convención de archivos de prueba exclusivos para aserciones estáticas de tipos ejecutados por Vitest `--typecheck` (o `tsd`).
- **`expectTypeOf`:** API fluida de Vitest (basada en `expect-type`) para afirmar igualdad, parámetros, retornos y restricciones sobre tipos en tiempo de compilación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m6` · Archivo/entorno `.test-d.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/typescript/m6` · Ejecución: `npx tsx .test-d.ts`.

Escribe una suite `contratos.test-d.ts` demostrando aserciones estrictas con `expectTypeOf` y verificaciones negativas con `@ts-expect-error`:

```ts
// contratos.test-d.ts
import { describe, expectTypeOf, it } from "vitest";

type Desenvolver<T> = T extends Promise<infer U> ? U : T;
declare const userSym: unique symbol;
type UserId = string & { readonly [userSym]: true };

function saludar(id: UserId): Promise<string> {
  return Promise.resolve(`Hola ${id}`);
}

describe("Contratos de tipos", () => {
  it("desenvuelve promesas correctamente", () => {
    expectTypeOf<Desenvolver<Promise<number>>>().toEqualTypeOf<number>();
    expectTypeOf<Desenvolver<string>>().toEqualTypeOf<string>();
  });

  it("exige UserId branded y retorna Promise<string>", () => {
    expectTypeOf(saludar).parameter(0).toEqualTypeOf<UserId>();
    expectTypeOf(saludar).returns.toEqualTypeOf<Promise<string>>();

    // @ts-expect-error No debe aceptar un string plano sin validar
    saludar("texto-sin-brand");
  });
});
```

Ejecución en un proyecto configurado con Vitest (`vitest` + `typescript`):

```bash
# npx vitest typecheck
```

> **Salida esperada:** `vitest typecheck` pasa en verde validando tanto que `Desenvolver<Promise<number>>` equivale exactamente a `number` (no `any`), como que `saludar("texto-sin-brand")` falla exactamente donde indica `// @ts-expect-error`.

> **Trampa común:** Usar `// @ts-ignore` en lugar de `// @ts-expect-error` al probar casos inválidos, o olvidar habilitar `--typecheck` en el script de `package.json`: con `@ts-ignore`, si el tipo se rompe y deja de dar error, la prueba sigue pasando silenciosamente; **`@ts-expect-error` sí falla si no ocurre el error esperado**.

> **Si algo falla:**
> - **Vitest corre `*.test-d.ts` como tests normales y dice `No test suite found` o falla por falta de `--typecheck`:** Ejecuta `vitest typecheck` (o configura `test: { typecheck: { enabled: true } }` en `vitest.config.ts`).

> **Dudas frecuentes:**
> - *¿`expectTypeOf(x).toEqualTypeOf<any>()` pasa si `x` es `string`?* ¡No! A diferencia de `extends`, `toEqualTypeOf` detecta `any` de forma estricta evitando falsos positivos cuando una inferencia falla a `any`.

#### Ejercicio verificable 3
Cuando quieres verificar en un archivo `.test-d.ts` que una llamada prohibida **realmente produce un error de compilación** (y que la prueba falle si llegara a compilar), ¿qué directiva comentada de TypeScript colocas justo encima de esa línea?

**Respuesta esperada:** @ts-expect-error|// @ts-expect-error
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra la capa de contratos y pruebas tipadas:
1. Define un `CrearPagoSchema` con Zod (`monto` entero positivo, `moneda` literal `"USD" | "EUR"`) y deriva `type CrearPago = z.infer<typeof CrearPagoSchema>`.
2. Implementa una validación `safeParse` sobre entrada `unknown` junto a una tabla de idempotencia que rechace colisiones de payload distinto con `409`.
3. Redacta un archivo `pagos.test-d.ts` con `expectTypeOf` comprobando los tipos inferidos desde Zod y al menos un `// @ts-expect-error`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Frontera HTTP validada con Zod + z.infer acompañada de suite automatizada de pruebas de tipos* en `~/labs/typescript/m6`. En el [Módulo 7: Monorepos y librería](/curso/typescript/7) tomarás exactamente esta base para construir **Monorepos, tipos recursivos/condicionales, Zod en runtime y librería publicada**.
