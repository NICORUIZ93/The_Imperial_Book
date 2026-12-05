# Módulo 1: Uniones, literales, narrowing e interfaces

> **Tu punto de partida real:** Ya compilas código con `tsc` en modo estricto. Ahora aprendes el corazón diario de TypeScript: describir objetos claros con `interface` y `type`, acotar valores válidos con uniones literales y `satisfies`, y estrechar tipos (*narrowing*) sin hacer trampas con `as`.

> **De dónde venimos:** En el [Módulo 0: Intro, tsc y strict](/curso/typescript/0) cerraste *Proyecto TypeScript inicial configurado con strict: true, noImplicitAny y ejecución limpia en Node*. Ahora abres `~/labs/typescript/m1` dentro del proyecto **Migración a TypeScript** para dar el siguiente paso lógico: **Uniones, literales, narrowing e interfaces**.

## Aprende construyendo

### Tema 1: Interfaces frente a `type` aliases, propiedades opcionales y `readonly` · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- modelar la forma exacta de objetos usando **`interface`** y **`type`** comprendiendo qué comparte y qué distingue a ambos;
- proteger propiedades contra mutaciones accidentales con **`readonly`** y distinguir campos opcionales (`?`);
- entender el **tipado estructural (*duck typing*)** de TypeScript.

> **Antes de seguir:** TypeScript usa **tipado estructural**, no nominal como Java: si una función espera `{ nombre: string }` y le pasas un objeto que tiene `nombre` (aunque venga de otra clase o literal sin decir `implements`), TypeScript lo acepta porque cumple la **estructura**.

> **Problema real:** Tienes una entidad `GuiaEnvio` y una función `crearGuia(datos)` recibe directamente el mismo objeto completo con `estado` y `creadaEn`, permitiendo que quien llama invente un `estado` falso o mute accidentalmente el `id` de una entidad ya creada.

> **Modelo mental:** Tanto **`interface`** como **`type`** sirven para describir contratos de objetos, y se borran por completo al compilar a JavaScript. Como regla práctica: usa **`interface`** para describir **formas de objetos y contratos extensibles** (`interface Usuario extends EntidadBase`), y usa **`type`** siempre que necesites **uniones (`A | B`), intersecciones, tuplas o tipos utilitarios/condicionales**. Añade **`readonly`** a identificadores o campos que nadie debe sobrescribir tras crear el objeto.

#### Cómo funciona

```mermaid
flowchart LR
  Cmd["interface CrearPedido { readonly clienteId: string; nota?: string }"] -->|"Procesado por dominio"| Entity["interface Pedido extends CrearPedido { readonly id: string; estado: Estado }"]
  Entity -->|"readonly bloquea mutación"| Safe["pedido.id = 'otro' -> Error de compilación"]
```

1. **Separar entrada de entidad:** Define un contrato específico para crear (`CrearUsuario`) distinto de la entidad persistida (`Usuario`) para que quien invoca no falsifique `id` ni `creadaEn`.
2. **Propiedades opcionales (`?`) vs `| undefined`:** `nota?: string` significa que la propiedad puede omitirse por completo del objeto (y su lectura es `string | undefined`).
3. **Inmutabilidad estática (`readonly`):** `readonly id: string` y `readonly string[]` (`ReadonlyArray<string>`) impiden en compilación reasignar propiedades o hacer `.push()` sobre listas de solo lectura.

#### Glosario del tema
- **Tipado estructural:** Sistema donde la compatibilidad entre tipos se determina por sus miembros y propiedades reales, no por el nombre explícito de la clase o interfaz declarada.
- **`readonly`:** Modificador de TypeScript que marca una propiedad o arreglo como no modificable en tiempo de compilación después de su creación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m1` · Archivo/entorno `src/index.ts` · Estado previo: arrancas limpio en `~/labs/typescript/m1` tras completar la preparación inicial del capítulo · Ejecución: `npx tsx src/index.ts`.

Modela la entrada de creación frente a la entidad resultante usando `interface`, herencia con `extends`, campos opcionales y `readonly`:

```ts
interface CrearProducto {
  readonly sku: string;
  nombre: string;
  descripcion?: string;
}

interface Producto extends CrearProducto {
  readonly id: string;
  readonly tags: readonly string[];
}

function registrarProducto(entrada: CrearProducto): Producto {
  return {
    ...entrada,
    id: `PROD-${entrada.sku}`,
    tags: ["catalogo"],
  };
}

const prod = registrarProducto({ sku: "KB-01", nombre: "Teclado Mecánico" });
console.log(prod.id, prod.descripcion ?? "Sin descripción");
// prod.id = "OTRO";       // Error: Cannot assign to 'id' because it is a read-only property
// prod.tags.push("x");    // Error: Property 'push' does not exist on type 'readonly string[]'
```

> **Salida esperada:** Imprime `PROD-KB-01 Sin descripción`, mientras las líneas comentadas ilustran exactamente qué mutaciones bloquea el compilador gracias a `readonly`.

> **Trampa común:** Pensar que `readonly` en TypeScript congela el objeto en JavaScript en ejecución (`Object.freeze`): `readonly` es una protección **estática de compilación** (cero costo en runtime). Si recibes objetos externos mutables o necesitas congelamiento real en runtime, combínalo con `Object.freeze`.

> **Si algo falla:**
> - **Error `Type 'string | undefined' is not assignable to type 'string' with exactOptionalPropertyTypes`:** Si activaste `exactOptionalPropertyTypes`, pasar `{ descripcion: undefined }` explícito falla; omite la propiedad o declara `descripcion?: string | undefined`.
> - **Conflicto por *declaration merging* accidental con `interface`:** Si declaras dos `interface Config` en el mismo ámbito, TypeScript las fusiona; con `type Config = ...` te avisa de identificador duplicado.

> **Dudas frecuentes:**
> - *¿Puedo extender una `interface` desde un `type` o viceversa?* Un `type` puede usar intersección (`type B = A & { extra: number }`) sobre interfaces o tipos; una `interface` puede hacer `extends` de otra `interface` o de un `type` objeto estático conocido.

#### Ejercicio verificable 1
¿Qué modificador colocas delante de una propiedad dentro de una `interface` (por ejemplo `id: string`) para que TypeScript impida modificar su valor después de construir el objeto?

**Respuesta esperada:** readonly
</details>

### Tema 2: Union types, tipos literales y `satisfies` para validar sin perder precisión · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- restringir valores permitidos a un conjunto exacto mediante **tipos literales** y **union types (`|`)**;
- preservar tipos literales exactos en objetos constantes con **`as const`**;
- validar un objeto contra un contrato **sin perder su inferencia específica** utilizando el operador **`satisfies`**.

> **Antes de seguir:** En JavaScript escribes `estado = "ENTREGADA "` con un espacio al final o `"CANCELDA"` mal escrito y nadie te avisa hasta que falla un filtro en producción. Un **literal union type** elimina esos errores de tipeo en el acto.

> **Problema real:** Defines un mapa de rutas `const rutas: Record<string, string> = { inicio: "/", perfil: "/me" }`. Al anotar `: Record<string, string>`, TypeScript olvida qué claves exactas existen y autocompleta `rutas.loquesea` como válido! Pero si quitas la anotación, pierdes validación temprana si escribes mal un valor del diccionario.

> **Modelo mental:** Un **tipo literal** es un valor exacto convertido en tipo (`"pendiente"` solo acepta ese string exacto, no cualquier `string`). Al unir varios con **`|`** (`type Estado = "pendiente" | "enviado" | "entregado"`), creas un conjunto cerrado autocompletado por el IDE. Y el operador **`satisfies`** (TypeScript 4.9+) te da lo mejor de ambos mundos: **verifica** que tu objeto cumple la forma del contrato, pero **conserva los tipos literales y claves exactas** que escribiste en el objeto!

#### Cómo funciona

```mermaid
flowchart LR
  Lit["type Metodo = 'GET' | 'POST'"] -->|"Union literal"| Safe["Rechaza 'DELET' en editor"]
  Obj["const rutas = { home: '/', api: '/v1' } as const satisfies Record<string, string>"] --> Check["Valida que todos los valores son string"]
  Obj --> Keep["Conserva claves exactas 'home' | 'api' y valores '/' | '/v1'"]
```

1. **Uniones literales (`|`):** Funcionan con strings (`"dev" | "prod"`), números (`200 | 201 | 204`) o booleanos, integrándose directo en el autocompletado sin generar objetos extra en JS como los `enum` numéricos antiguos.
2. **`as const`:** Convierte todas las propiedades de un objeto o array en `readonly` con sus valores literales exactos en lugar de ensancharlos a `string` o `number`.
3. **`satisfies`:** Valida contra un tipo padre (`satisfies Config`) sin borrar la precisión concreta de las propiedades inferidas.

#### Glosario del tema
- **Literal union type:** Unión de valores literales exactos (`"CREADA" | "EN_RUTA" | "ENTREGADA"`) que actúa como alternativa ligera y libre de código en runtime frente a `enum`.
- **Operador `satisfies`:** Operador de TypeScript que comprueba que una expresión es compatible con un tipo sin ensanchar ni perder el tipo específico inferido de esa expresión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m1` · Archivo/entorno `src/index.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/typescript/m1` · Ejecución: `npx tsx src/index.ts`.

Compara qué ocurre con un diccionario de colores anotado directamente frente al uso profesional de `satisfies` junto a uniones literales:

```ts
type NivelLog = "info" | "warn" | "error";

type ColorHex = `#${string}` | [number, number, number];

const paleta = {
  info: "#3178c6",
  warn: [233, 180, 0],
  error: "#e11d48",
} satisfies Record<NivelLog, ColorHex>;

// Gracias a 'satisfies', TS sabe exactamente que paleta.info es string y paleta.warn es tupla/array:
console.log(paleta.info.toUpperCase());
console.log(paleta.warn.map((n) => n * 2));
```

> **Salida esperada:** `paleta.info` mantiene su tipo exacto `string` (permitiendo `.toUpperCase()` sin narrowing) y `paleta.warn` mantiene tipo numérico de array (permitiendo `.map`), mientras que si olvidaras la clave `error` o escribieras `"azul"` sin `#`, `satisfies` marcaría error al instante!

> **Trampa común:** Usar `enum` tradicional de TypeScript por costumbre cuando solo necesitas un conjunto de strings: los `enum` generan objetos IIFE extra en JavaScript compilado y permiten números inesperados en enums numéricos; prefiere `type MiEstado = "A" | "B"` o `const ESTADOS = { A: "A", B: "B" } as const`.

> **Si algo falla:**
> - **El compilador ensancha `"GET"` a `string` al pasarlo dentro de un objeto:** Añade `as const` al objeto o propiedad (`{ metodo: "GET" as const }`) para preservar el tipo literal.

> **Dudas frecuentes:**
> - *¿Puedo combinar `as const` y `satisfies` juntos?* Sí: `const cfg = { ... } as const satisfies Contrato` hace ambas cosas: congela todo como `readonly` literal y además comprueba que cumple `Contrato`.

#### Ejercicio verificable 2
Si quieres verificar que un objeto de configuración cumple con `Record<string, string | number>` sin perder el autocompletado exacto de sus claves ni el tipo concreto de cada valor, ¿qué operador usas al final de la declaración en lugar de `: Record<...>`?

**Respuesta esperada:** satisfies
</details>

### Tema 3: Narrowing seguro con `typeof`, `in`, `instanceof` y type predicates (`is`) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- estrechar uniones (`string | number`, `Error | Respuesta`) usando guardas nativas de JavaScript (`typeof`, `in`, `instanceof`, `Array.isArray`);
- escribir **type predicates** personalizados (`x is Usuario`) para validar estructuras en tiempo de ejecución;
- erradicar los peligrosos casts manuales `valor as MiTipo` de tus codebases.

> **Antes de seguir:** Usar **`as MiTipo`** (*type assertion*) le dice al compilador *"cállate y confía en mí"*. Si mientes, TypeScript no lo sabe y el programa revienta en producción. El **narrowing** demuestra con código real de JavaScript qué tipo tiene la variable en cada rama.

> **Problema real:** Recibes un JSON parseado (`unknown`) desde una API o manejas un parámetro `dato: string | number | Date`. Un programador impaciente escribe `(dato as Date).toISOString()` y cuando llega un `string`, el servidor explota con `TypeError: dato.toISOString is not a function`.

> **Modelo mental:** Imagina una unión `string | number` como un pasillo con dos puertas posibles. El **narrowing** (*estrechamiento*) es el análisis de flujo de control que realiza TypeScript al leer tus `if`: cuando pasas la aduana `if (typeof x === "string")`, dentro de ese bloque `tsc` descarta `number` y sabe con certeza matemática que `x` es `string`. Cuando necesites validar objetos complejos (como una respuesta JSON de red), creas un guardia propio cuya firma dice **`function esUsuario(v: unknown): v is Usuario`** — si devuelve `true`, TypeScript estrecha `v` a `Usuario` automáticamente!

#### Cómo funciona

```mermaid
flowchart LR
  In["val: unknown o A | B"] -->|"typeof val === 'string'"| Str["Estrechado a string"]
  In -->|"'codigoError' in val"| Err["Estrechado a ErrorApi"]
  In -->|"esUsuario(val) (val is Usuario)"| Usr["Estrechado a Usuario en runtime y compilación"]
```

1. **Guardas nativas JS:** `typeof` para primitivos (`"string"`, `"number"`, `"boolean"`), `instanceof` para clases reales (`Date`, `Error`), `Array.isArray()` para arreglos y el operador **`"prop" in obj`** para distinguir dos formas de objeto sin propiedad discriminadora común.
2. **Type predicates (`param is Tipo`):** Funciones booleanas que inspeccionan propiedades reales en runtime y enseñan al compilador el tipo resultante cuando retornan `true`.
3. **Recuerda `typeof null === "object"`:** En JavaScript `typeof null` devuelve `"object"`, así que en tus *type guards* para objetos comprueba siempre `typeof v === "object" && v !== null`.

#### Glosario del tema
- **Narrowing (estrechamiento de tipos):** Proceso por el cual el compilador reduce una unión amplia (o `unknown`) a un tipo más específico basándose en comprobaciones de tiempo de ejecución (`if`, `switch`, `typeof`, `in`).
- **Type predicate (`x is Tipo`):** Tipo de retorno booleano especial de una función guardia que informa a TypeScript que, si la función devuelve `true`, el argumento `x` posee el tipo `Tipo`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m1` · Archivo/entorno `envios.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/typescript/m1` · Ejecución: `npx tsx envios.ts`.

Implementa narrowing combinado (`typeof`, `in`, `instanceof`) y un *type guard* real `esRespuestaApi` que valide JSON recibido como `unknown` sin ningún `as`:

```ts
interface RespuestaOk {
  ok: true;
  datos: string[];
}

interface RespuestaError {
  ok: false;
  mensajeError: string;
}

function esRespuestaOk(valor: unknown): valor is RespuestaOk {
  if (typeof valor !== "object" || valor === null) return false;
  const registro = valor as Record<string, unknown>;
  return (
    registro.ok === true &&
    Array.isArray(registro.datos) &&
    registro.datos.every((item) => typeof item === "string")
  );
}

function formatearEntrada(x: string | number | Date): string {
  if (typeof x === "string") return x.toUpperCase();
  if (typeof x === "number") return x.toFixed(2);
  return x.toISOString(); // Aquí TS ya sabe que x es Date!
}

function procesar(res: RespuestaOk | RespuestaError) {
  if ("datos" in res) {
    console.log("Items:", res.datos.join(", "));
  } else {
    console.log("Fallo:", res.mensajeError);
  }
}

const crudo: unknown = JSON.parse('{"ok":true,"datos":["uno","dos"]}');
if (esRespuestaOk(crudo)) {
  procesar(crudo);
}
console.log(formatearEntrada(42.5));
```

> **Salida esperada:** `esRespuestaOk(crudo)` valida realmente que `ok === true` y que `datos` sea un arreglo de strings en ejecución, estrechando `crudo` a `RespuestaOk` para imprimir `Items: uno, dos` y `42.50`.

> **Trampa común:** Escribir un *type predicate* perezoso que siempre devuelve `true` o solo comprueba `valor !== null`: TypeScript confía ciegamente en tu función `v is Tipo`, así que si tu validación booleana interna es superficial, dejarás pasar datos rotos al resto del programa.

> **Si algo falla:**
> - **El narrowing sobre una propiedad dentro de un callback (`lista.forEach(...)`) se perdió:** Si la variable era `let` o una propiedad de objeto mutable, TypeScript no garantiza que no cambie dentro de un callback asíncrono; guárdala primero en una constante local `const campo = obj.campo;` antes del `if`.

> **Dudas frecuentes:**
> - *¿Por qué en TypeScript 5.5 ya no siempre hace falta escribir `x is string` en `.filter(x => typeof x === "string")`?* Desde TypeScript 5.5, el compilador **infiere automáticamente type predicates** en funciones pequeñas simples como `.filter((x) => x !== undefined)`!

#### Ejercicio verificable 3
¿Qué sintaxis especial colocas como tipo de retorno en la firma de una función guardia `function esNumero(v: unknown): ...` para que TypeScript estreche `v` a `number` dentro del `if (esNumero(v))`?

**Respuesta esperada:** v is number
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Consolida interfaces, literales y narrowing en un archivo `envios.ts`:
1. Declara `type EstadoEnvio = "PENDIENTE" | "EN_RUTA" | "ENTREGADO"` y una `interface Envio` con `readonly id: string` y `nota?: string`.
2. Define un diccionario de etiquetas por estado validado con `satisfies Record<EstadoEnvio, string>`.
3. Implementa una función `esEnvioValido(v: unknown): v is Envio` que verifique tipos reales en runtime y compila todo con `tsc --noEmit` en modo `strict`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Módulo de contratos de usuario y pedidos tipado con interfaces readonly, literales, satisfies y narrowing seguro* en `~/labs/typescript/m1`. En el [Módulo 2: Genéricos y utilitarios](/curso/typescript/2) tomarás exactamente esta base para construir **Funciones tipadas, genéricos esenciales y tipos utilitarios**.
