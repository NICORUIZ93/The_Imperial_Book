# Módulo 2: Genéricos avanzados, tipos utilitarios y modelado de dominio

> Diseña sistemas de tipos que hacen imposibles los estados inválidos en tiempo de compilación, transforman contratos sin duplicar interfaces y mantienen la inferencia automática en librerías y aplicaciones reales.

## Aprende construyendo

### Tema 1: Genéricos con restricciones, `keyof` y tipos indexados · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- restringir parámetros genéricos con `extends keyof T` para garantizar accesos seguros a propiedades;
- derivar tipos mediante `typeof` y lookup types (`T[K]`) sin repetir definiciones;
- preservar tipos literales usando `as const` y `satisfies`.

> **Problema real:** copias manualmente interfaces de `Usuario`, `UsuarioPreview` y `UsuarioKeys` en cinco archivos; cuando alguien renombra `correo` a `email`, dos helpers siguen leyendo `obj["correo"]` en runtime y fallan en silencio retornando `undefined`.

> **Modelo mental:** `keyof T` construye automáticamente el conjunto exacto de llaves válidas de `T`, y `T[K]` funciona como una consulta de tabla a nivel de tipos: si `K` existe en `T`, TypeScript conoce exactamente el tipo devuelto sin `any` ni casts.

#### Cómo funciona

```mermaid
flowchart LR
  Obj["Objeto / Schema (value)"] -->|"typeof"| Type["Tipo inferido T"]
  Type -->|"keyof T"| Keys["Unión de llaves válidas K"]
  Type --> Lookup["Acceso tipado T[K]"]
  Keys --> Lookup
```

Cuando combinas `satisfies` con `as const`, validas que un objeto de configuración cumpla una forma mínima sin ensanchar sus valores literales a `string` o `number` genéricos.

#### Glosario del tema
- **`keyof T`:** operador de tipo que produce la unión literal de todas las llaves públicas de `T`.
- **Indexed Access Type (`T[K]`):** consulta el tipo exacto de la propiedad `K` dentro de `T`.
- **`satisfies`:** operador de TS 4.9+ que comprueba compatibilidad contra un tipo contrato conservando la inferencia más específica de la expresión original.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Implementa un extractor de columnas completamente tipado y una tabla de rutas verificada con `satisfies`:

```ts
type RutaConfig = Record<string, { path: string; publica: boolean }>;

const RUTAS = {
  inicio: { path: '/', publica: true },
  panel: { path: '/app', publica: false },
} as const satisfies RutaConfig;

function obtenerValor<T extends object, K extends keyof T>(entidad: T, clave: K): T[K] {
  return entidad[clave];
}

const rutaPanel = obtenerValor(RUTAS, 'panel'); // { readonly path: '/app'; readonly publica: false }
console.log(rutaPanel.path);
```

> **Trampa común:** anotar `const RUTAS: RutaConfig = ...` en lugar de usar `satisfies`. Anotar con `RutaConfig` borra los nombres de llave (`'inicio' | 'panel'`) y convierte `RUTAS.noExiste` en un acceso permitido a nivel de tipos.

#### Ejercicio verificable 1
¿Qué operador permite comprobar que una constante cumple una interfaz o récord sin perder los tipos literales específicos de sus propiedades?

**Respuesta esperada:** satisfies
</details>

### Tema 2: Uniones discriminadas, tipos nominales (branded) y exhaustividad · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- modelar máquinas de estado y respuestas con uniones discriminadas (`discriminated unions`);
- garantizar compilación fallida ante casos olvidados usando verificación exhaustiva (`never`);
- distinguir identificadores primitivos compatibles estructuralmente usando *branded types*.

> **Problema real:** una función `transferir(origenId: string, destinoId: string, centavos: number)` recibe accidentalmente `(usuarioId, cuentaId, dolares)` porque todos son `string` o `number`; el compilador no protesta y se debita la cuenta equivocada.

> **Modelo mental:** TypeScript usa tipado estructural (*duck typing*), no nominal. Un *branded type* añade una etiqueta fantasma únicamente en tiempo de compilación (`string & { readonly __brand: 'CuentaId' }`) para que dos `string` con distinta semántica jamás puedan intercambiarse sin pasar por su constructor validado.

#### Cómo funciona

```mermaid
flowchart LR
  Raw["string crudo de API"] -->|"validar y etiquetar"| Brand["CuentaId (branded)"]
  State["Estado = Cargando | Listo | Error"] -->|"switch (state.tipo)"| Exhaustive["assertNever(state)"]
```

En una unión discriminada, cada variante comparte un literal discriminante (`tipo` o `kind`), evitando propiedades opcionales ambiguas como `data?: T; error?: E` donde ambas podrían ser `undefined` o coexistir a la vez.

#### Glosario del tema
- **Unión discriminada:** unión de objetos que comparten una propiedad literal única que permite *narrowing* exacto en `switch` o `if`.
- **Branded type:** tipo primitivo intersección con un marcador fantasma `unique symbol` o propiedad privada de compilación para simular tipado nominal con costo cero en runtime.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Combina branded IDs con una máquina de estados de pago exhaustiva:

```ts
declare const BRAND: unique symbol;
type Brand<T, Name extends string> = T & { readonly [BRAND]: Name };

type CuentaId = Brand<string, 'CuentaId'>;
const crearCuentaId = (raw: string): CuentaId => {
  if (!/^acc_[a-z0-9]+$/.test(raw)) throw new Error('CuentaId inválido');
  return raw as CuentaId;
};

type EstadoPago =
  | { estado: 'pendiente'; cuenta: CuentaId }
  | { estado: 'confirmado'; cuenta: CuentaId; recibo: string }
  | { estado: 'fallido'; motivo: string };

function assertNever(x: never): never {
  throw new Error(`Estado inesperado: ${JSON.stringify(x)}`);
}

function resumirPago(pago: EstadoPago): string {
  switch (pago.estado) {
    case 'pendiente':
      return `Esperando confirmación de ${pago.cuenta}`;
    case 'confirmado':
      return `Recibo ${pago.recibo}`;
    case 'fallido':
      return `Error: ${pago.motivo}`;
    default:
      return assertNever(pago);
  }
}
```

> **Trampa común:** usar `?:` en un solo objeto grande (`{ cargando: boolean; datos?: T; error?: string }`) en vez de una unión discriminada. Ese diseño habilita `2^3 = 8` combinaciones, la mayoría imposibles en dominio real.

#### Ejercicio verificable 2
¿Qué tipo de TypeScript recibe el parámetro de la función auxiliar `assertNever` en el bloque `default` de un `switch` para garantizar en compilación que no falte ningún caso de la unión?

**Respuesta esperada:** never
</details>

### Tema 3: Tipos mapeados, condicionales, `infer` y Template Literals · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- transformar todas las propiedades de un objeto con *mapped types* y modificadores (`readonly`, `-?`);
- extraer tipos internos de funciones o promesas mediante `T extends ... ? infer U : never`;
- generar nombres de eventos o rutas de API de manera tipada con *template literal types*.

> **Problema real:** necesitas un sistema de eventos donde emitir `'usuario:creado'` exija exactamente `{ id: string }` y escuchar `'pedido:pagado'` infiera `{ total: number }`, sin mantener un catálogo manual separado para nombres y payloads.

> **Modelo mental:** los tipos condicionales son `if/else` que operan sobre tipos, `infer` declara una variable local que captura lo que había en esa posición, y los *mapped types* son bucles `for...in` que recorren cada llave de un tipo objeto para producir otro nuevo.

#### Cómo funciona

```mermaid
flowchart LR
  Mapa["MapaEventos { created: Payload }"] -->|"Template Literal"| Ev["'onCreated' | 'onUpdated'"]
  Cond["T extends Promise&lt;infer U&gt;"] -->|"Unwrap"| Inner["Tipo U extraído"]
```

La biblioteca estándar (`Partial<T>`, `Required<T>`, `Pick<T, K>`, `ReturnType<F>`) está escrita exactamente con estas tres primitivas.

#### Glosario del tema
- **Mapped type:** tipo `{ [K in keyof T]: ... }` que transforma cada propiedad de un objeto existente.
- **`infer`:** palabra clave utilizable dentro de la cláusula `extends` de un tipo condicional para capturar y nombrar un subtipo inferido.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Crea un transformador de getters tipados con Template Literals y un extractor recursivo de promesas:

```ts
type DeepAwaited<T> = T extends PromiseLike<infer U> ? DeepAwaited<U> : T;

type Getters<T extends object> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

interface Config {
  puerto: number;
  host: string;
}

type ConfigGetters = Getters<Config>;
// Resultado: { getPuerto: () => number; getHost: () => string }

type ResultadoReal = DeepAwaited<Promise<Promise<Config>>>; // Config
```

> **Trampa común:** aplicar tipos condicionales sobre un parámetro de unión sin recordar que `T extends U ? X : Y` se distribuye miembro por miembro cuando `T` es un parámetro genérico desnudo. Si quieres evitar la distribución, envuelve ambos lados en tuplas `[T] extends [U]`.

#### Ejercicio verificable 3
Dentro de un tipo condicional `T extends (...args: any[]) => infer R ? R : never`, ¿qué obtiene `infer R`?

**Respuesta esperada:** El tipo de retorno de la función|retorno de la función
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Implementa en un archivo `dominio.ts` compilado con `tsc --noEmit --strict`:
- Dos *branded types* incompatibles entre sí (`ClienteId` y `FacturaId`);
- Una unión discriminada de al menos 3 estados verificada con `assertNever`;
- Un tipo mapeado que convierta cada campo de una entidad en funciones validadoras `(val: T[K]) => boolean`.
