# Módulo 3: Modelado de dominio: uniones discriminadas y branded types

> **Tu punto de partida real:** Ya dominas genéricos y tipos utilitarios. Ahora elevas el diseño de software: utilizas el sistema de tipos para **hacer imposibles los estados inválidos** en tiempo de compilación mediante uniones discriminadas, exhaustividad con `assertNever` e identificadores nominales (*branded types*).

> **De dónde venimos:** En el [Módulo 2: Genéricos y utilitarios](/curso/typescript/2) cerraste *Biblioteca de utilidades genéricas y DTOs derivados con Omit/Pick/Partial/Record sin duplicación*. Ahora abres `~/labs/typescript/m3` dentro del proyecto **Migración a TypeScript** para dar el siguiente paso lógico: **Modelado de dominio: uniones discriminadas y branded types**.

## Aprende construyendo

### Tema 1: Uniones discriminadas para hacer imposibles los estados inválidos · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- detectar diseños frágiles llenos de booleanos y propiedades opcionales (`loading`, `error?`, `data?`);
- modelar máquinas de estado limpias usando **uniones discriminadas** (*discriminated unions* / *tagged unions*);
- aprovechar el narrowing automático de TypeScript dentro de bloques `if` o `switch` sobre el campo discriminador.

> **Antes de seguir:** Si tu modelo permite representar en memoria un estado absurdo como `{ cargando: true, exito: true, error: "Falló", datos: null }`, tarde o temprano algún código acabará produciendo ese estado imposible.

> **Problema real:** Modelas un pago o petición con una única `interface EstadoPago { estado: string; txId?: string; motivoError?: string }`. En cada pantalla tienes que poner `estado.txId!` o `estado.txId ?? ""` porque TypeScript no sabe que cuando `estado === "aprobado"`, `txId` existe **siempre** sin falta!

> **Modelo mental:** En lugar de construir una sola caja enorme llena de bolsillos opcionales vacíos, crea **una caja distinta y exacta para cada estado posible**, todas etiquetadas con un mismo campo literal compartido llamado **discriminador** (por ejemplo `estado` o `tipo`). Al consultar `if (pago.estado === "aprobado")`, TypeScript abre la caja correcta y **garantiza** que `pago.txId` es `string` obligatorio y que `motivoError` ni siquiera existe en esa rama!

#### Cómo funciona

```mermaid
flowchart LR
  Union["type EstadoPago = Pendiente | Aprobado | Rechazado"] -->|"switch (p.estado)"| P["'pendiente' -> sin txId ni motivo"]
  Union -->|"switch (p.estado)"| A["'aprobado' -> txId: string obligatorio"]
  Union -->|"switch (p.estado)"| R["'rechazado' -> motivo: string obligatorio"]
```

1. **Propiedad discriminadora común:** Cada miembro de la unión comparte la misma clave literal (como `tipo: "exito"` vs `tipo: "error"` o `estado: "pendiente"`).
2. **Cero propiedades imposibles:** Cada variante declara únicamente los datos que tienen sentido en ese estado exacto.
3. **Narrowing sin casts:** Un simple `switch (evento.tipo)` o `if (res.ok)` entrega automáticamente todos los campos específicos de esa variante con seguridad total.

#### Glosario del tema
- **Unión discriminada (Discriminated union):** Unión de tipos objeto que comparten una propiedad literal común (*discriminant*) que permite a TypeScript distinguir de forma inequívoca qué variante está activa en cada rama.
- **Invariante de dominio:** Regla que siempre debe cumplirse en datos válidos (por ejemplo, un pago rechazado siempre tiene motivo y nunca tiene recibo emitido).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m3` · Archivo/entorno `src/index.ts` · Estado previo: arrancas limpio en `~/labs/typescript/m3` tras completar la preparación inicial del capítulo · Ejecución: `npx tsx src/index.ts`.

Refactoriza un modelo frágil con campos opcionales hacia una unión discriminada limpia de estado de carga/pago y comprueba el narrowing automático:

```ts
type EstadoCarga<T> =
  | { estado: "inactivo" }
  | { estado: "cargando" }
  | { estado: "exito"; datos: T }
  | { estado: "error"; mensaje: string; reintentable: boolean };

function renderizarUsuarios(estado: EstadoCarga<string[]>): string {
  switch (estado.estado) {
    case "inactivo":
      return "Pulsa cargar para comenzar";
    case "cargando":
      return "Cargando lista...";
    case "exito":
      // Aquí estado.datos es string[] obligatorio (ni undefined ni null)
      return `Usuarios (${estado.datos.length}): ${estado.datos.join(", ")}`;
    case "error":
      // Aquí estado.mensaje y estado.reintentable existen con certeza
      return `Error: ${estado.mensaje} (reintentar=${estado.reintentable})`;
  }
}

console.log(renderizarUsuarios({ estado: "exito", datos: ["Ana", "Marco"] }));
console.log(renderizarUsuarios({ estado: "error", mensaje: "Timeout", reintentable: true }));
```

> **Salida esperada:** Imprime `Usuarios (2): Ana, Marco` y `Error: Timeout (reintentar=true)`, sin un solo operador `!`, `?.` ni cast `as` en toda la función.

> **Trampa común:** Desestructurar antes del `switch` (`const { estado, datos } = res;`) en versiones antiguas o romper el enlace entre discriminador y payload: mantén el acceso sobre `res.estado` y `res.datos` (TypeScript 4.6+ soporta también desestructuración directa en `const { estado, datos }`, aunque `switch (res.estado)` es siempre cristalino).

> **Si algo falla:**
> - **Olvidaste una propiedad literal única en dos miembros de la unión:** Si dos variantes tienen `estado: "error"`, TypeScript no podrá separarlas al evaluar `"error"`; asegúrate de que cada variante tenga un valor discriminador distinto (o un segundo discriminador).

> **Dudas frecuentes:**
> - *¿Las uniones discriminadas añaden costo en memoria en JavaScript?* Cero: son objetos JSON planos normales (`{ estado: "cargando" }`), ideales incluso para enviar directo por HTTP o guardar en estado de React/Angular.

#### Ejercicio verificable 1
En una unión discriminada `type Respuesta = { ok: true; valor: number } | { ok: false; error: string }`, ¿qué propiedad actúa como discriminador para que TypeScript distinga ambas variantes?

**Respuesta esperada:** ok
</details>

### Tema 2: Exhaustividad garantizada en compilación con `assertNever` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir una función auxiliar **`assertNever(x: never): never`** reutilizable en todo proyecto;
- proteger bloques `switch` e `if/else` sobre uniones discriminadas para que **fallen al compilar** si agregas una nueva variante en el futuro;
- entender por qué el tipo **`never`** representa el conjunto vacío en TypeScript.

> **Antes de seguir:** Crear una unión discriminada hermosa no te protege al 100 % si dentro de tu `switch` pones `default: return "desconocido"` o no pones nada: cuando mañana agregues un quinto estado `"reembolsado"`, el código compilará en silencio y caerá en el `default`.

> **Problema real:** Un equipo añade un nuevo tipo de evento `"suscripcion_pausada"` a la unión `EventoFacturacion`. Tres archivos tenían un `switch (evento.tipo)` sin retorno tipado o con un `default: break;`, compilando sin advertencias y dejando silenciosamente sin procesar las suscripciones pausadas en producción.

> **Modelo mental:** Cuando cubres **todas** las ramas de una unión en un `switch`, en el bloque `default:` ya no queda ninguna variante posible: el tipo de la variable se reduce al conjunto vacío **`never`**. Si colocas **`return assertNever(evento)`** en ese `default:`, el compilador verifica que `evento` realmente sea `never`. El día que agregues un caso nuevo al tipo unión y olvides cubrirlo en el `switch`, `evento` llega al `default` con ese tipo nuevo, que **no** es asignable a `never` — ¡y TypeScript rompe la compilación exactamente en cada archivo que olvidaste actualizar!

#### Cómo funciona

```mermaid
flowchart LR
  Switch["switch (ev.tipo)"] -->|"Todos los casos cubiertos"| Never["En default: ev tiene tipo never -> assertNever(ev) compila OK"]
  Switch -->|"Agregas caso nuevo sin cubrir"| NotNever["En default: ev tiene tipo NuevoCaso -> Error en tsc!"]
```

1. **Helper estándar `assertNever`:** `function assertNever(valor: never): never { throw new Error(\`Caso no manejado: \${JSON.stringify(valor)}\`); }` actúa tanto en compilación (exige tipo `never`) como en runtime si llegaran datos corruptos desde fuera.
2. **Alternativa con tipo de retorno explícito:** A veces poner `: string` en el retorno de la función también avisa si falta un `return`, pero cuando un `switch` solo ejecuta efectos secundarios (sin `return`), **`assertNever` en el `default`** sigue protegiéndote igualmente!
3. **Uso con `satisfies never`:** También puedes escribir `default: { const _check: never = ev; return _check; }`, aunque `assertNever(ev)` es más expresivo y da un error claro si llegara a ejecutarse.

#### Glosario del tema
- **Tipo `never`:** Tipo inferior (*bottom type*) de TypeScript que representa la ausencia imposible de valores; ninguna expresión normal puede asignarse a `never`.
- **Chequeo exhaustivo (`assertNever`):** Patrón que pasa el valor residual del bloque `default` a una función que espera `never` para forzar un error de compilación ante variantes no cubiertas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m3` · Archivo/entorno `src/index.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/typescript/m3` · Ejecución: `npx tsx src/index.ts`.

Implementa `assertNever` y comprueba cómo protege tanto funciones con valor de retorno como manejadores imperativos de eventos:

```ts
function assertNever(valor: never): never {
  throw new Error(`Variante inesperada no manejada: ${JSON.stringify(valor)}`);
}

type AccionCarrito =
  | { tipo: "agregar"; sku: string; cantidad: number }
  | { tipo: "vaciar" }
  | { tipo: "aplicar_cupon"; codigo: string };

function aplicarAccion(totalItems: number, accion: AccionCarrito): number {
  switch (accion.tipo) {
    case "agregar":
      return totalItems + accion.cantidad;
    case "vaciar":
      return 0;
    case "aplicar_cupon":
      return totalItems;
    default:
      return assertNever(accion);
  }
}

console.log(aplicarAccion(2, { tipo: "agregar", sku: "A1", cantidad: 3 }));
console.log(aplicarAccion(5, { tipo: "vaciar" }));
```

> **Salida esperada:** Compila con `strict: true` e imprime `5` y `0`. Si añadieras `| { tipo: "eliminar"; sku: string }` a `AccionCarrito` sin escribir su `case "eliminar":`, `tsc` marcaría inmediatamente error en `assertNever(accion)` indicando que `{ tipo: "eliminar"; sku: string }` no es asignable a `never`.

> **Trampa común:** Escribir `default: return assertNever(accion as never)` para silenciar el error del compilador: poner `as never` anula por completo la utilidad del chequeo exhaustivo! Jamás pongas `as never` en la llamada a `assertNever`.

> **Si algo falla:**
> - **El compilador dice `Argument of type '...' is not assignable to parameter of type 'never'`:** ¡Funcionó exactamente como debía! Lee qué variante te indica el mensaje de error y agrégale su `case` correspondiente.

> **Dudas frecuentes:**
> - *¿Funciona `assertNever` si también hay casos repetidos o ramas `if / else if`?* Sí: en una cadena `if (x.tipo === "a") ... else if (x.tipo === "b") ... else { assertNever(x); }`, el último `else` reduce exactamente igual a `never`.

#### Ejercicio verificable 2
Si añades un nuevo miembro a una unión discriminada y usas `default: return assertNever(evento)` dentro de tu `switch`, ¿qué sucede al ejecutar `tsc --noEmit` antes de agregar el `case` nuevo?

**Respuesta esperada:** Falla la compilación porque el nuevo miembro no es asignable a never
</details>

### Tema 3: Branded types (nominales) y `as const` para evitar mezclar IDs · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- entender el punto débil del tipado estructural cuando dos conceptos distintos comparten el tipo `string` (como `UsuarioId` y `FacturaId`);
- implementar **branded types** (*opaque / nominal types*) mediante propiedades fantasma con `unique symbol` o marca literal sin costo en runtime;
- usar **`as const`** y listas constantes para derivar uniones literales automáticamente desde un solo arreglo fuente.

> **Antes de seguir:** En TypeScript si escribes `type ClienteId = string; type FacturaId = string;`, para el compilador ambos son **idénticos**. Si llamas `asignarFactura(facturaId, clienteId)` con los dos argumentos invertidos al revés, compila feliz y corrompes datos reales en la base!

> **Problema real:** Tienes funciones con varios IDs o unidades (`transferir(origenId, destinoId, centavos)` o `conectar(puerto, timeoutMs)`). Al ser todos `string` o `number` simples, intercambiar dos argumentos por descuido pasa todas las comprobaciones de `tsc`.

> **Modelo mental:** Como TypeScript es estructural, añadimos una **marca fantasma invisible en compilación** (*brand*) usando una intersección con una propiedad única (`string & { readonly __brand: "ClienteId" }`). En JavaScript real, ese valor sigue siendo un simple `string` plano sin objetos extra ni sobrecarga en memoria; pero en TypeScript, `ClienteId` y `FacturaId` ahora llevan etiquetas incompatibles y solo pueden fabricarse pasando por sus funciones constructoras/validadoras!

#### Cómo funciona

```mermaid
flowchart LR
  Raw["'usr_123' (string normal)"] -->|"crearUsuarioId('usr_123')"| BrandU["UsuarioId (string & brand Usuario)"]
  Raw2["'fac_999' (string normal)"] -->|"crearFacturaId('fac_999')"| BrandF["FacturaId (string & brand Factura)"]
  Fn["buscarFactura(id: FacturaId)"] -->|"Pasas UsuarioId por error"| Err["Rechazado por tsc al instante"]
```

1. **Cero costo en runtime:** Una función constructora `function aUsuarioId(id: string): UsuarioId { return id as UsuarioId; }` (idealmente validando formato como prefijo `usr_` o UUID) devuelve exactamente el mismo `string` en JS.
2. **Mayor seguridad con `unique symbol`:** Usar `declare const usuarioBrand: unique symbol; type UsuarioId = string & { readonly [usuarioBrand]: true }` evita incluso que alguien invente una propiedad `__brand` manual accidentalmente, y ni siquiera aparece en el autocompletado de propiedades del string!
3. **`as const` como fuente única:** `const ROLES = ["admin", "editor", "lector"] as const; type Rol = (typeof ROLES)[number];` mantiene alineados tu arreglo runtime (para iterar o validar) y tu tipo unión estático sin repetir nada.

#### Glosario del tema
- **Branded type (tipo marcado/nominal):** Intersección entre un tipo primitivo y una marca de tipo fantasma en tiempo de compilación para distinguir conceptos incompatibles (como `UsuarioId` vs `PedidoId`) con cero costo en runtime.
- **`(typeof ARR)[number]`:** Patrón de TypeScript que extrae la unión literal de todos los elementos de una tupla constante declarada con `as const`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m3` · Archivo/entorno `pagos-dominio.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/typescript/m3` · Ejecución: `npx tsx pagos-dominio.ts`.

Implementa dos *branded types* incompatibles usando `unique symbol` con constructores que validan formato en runtime, y deriva una unión desde un arreglo `as const`:

```ts
declare const clienteSym: unique symbol;
declare const facturaSym: unique symbol;

type ClienteId = string & { readonly [clienteSym]: true };
type FacturaId = string & { readonly [facturaSym]: true };

function parsearClienteId(valor: string): ClienteId {
  if (!valor.startsWith("cli_")) throw new Error(`ClienteId inválido: ${valor}`);
  return valor as ClienteId;
}

function parsearFacturaId(valor: string): FacturaId {
  if (!valor.startsWith("fac_")) throw new Error(`FacturaId inválido: ${valor}`);
  return valor as FacturaId;
}

function emitirRecibo(cliente: ClienteId, factura: FacturaId) {
  console.log(`Recibo emitido: cliente=${cliente}, factura=${factura}`);
}

const MONEDAS = ["USD", "EUR", "MXN"] as const;
type Moneda = (typeof MONEDAS)[number]; // "USD" | "EUR" | "MXN"

const cId = parsearClienteId("cli_101");
const fId = parsearFacturaId("fac_509");
const divisa: Moneda = "EUR";
emitirRecibo(cId, fId);
console.log("Divisa:", divisa);
// emitirRecibo(fId, cId); // Error: FacturaId no es asignable a ClienteId!
```

> **Salida esperada:** Imprime `Recibo emitido: cliente=cli_101, factura=fac_509` y `Divisa: EUR`. Además, intercambiar `fId` y `cId` en la llamada falla inmediatamente al compilar, y pasar `"123"` crudo sin validar también falla.

> **Trampa común:** Exportar atajos inseguros `valor as ClienteId` esparcidos por todo el código: concentra el único `as ClienteId` dentro de la función validadora (`parsearClienteId` o un parser Zod `.brand()`), para tener garantía real tanto en compilación como en ejecución.

> **Si algo falla:**
> - **`unique symbol` da error si lo pones sobre `let` en lugar de `const` o fuera del nivel de módulo:** `declare const miSym: unique symbol;` debe declararse con `const` a nivel superior del módulo (o `static readonly` en clase).

> **Dudas frecuentes:**
> - *¿Un `ClienteId` branded sigue pudiendo usarse donde esperan un `string` normal (como `console.log`, `startsWith`, template strings)?* ¡Sí! Porque es un subtipo de `string` (`string & { ... }`), así que conserva todos los métodos de lectura de `string` pero impide aceptar cualquier `string` suelto donde esperan específicamente un `ClienteId`.

#### Ejercicio verificable 3
Si tienes `const ESTADOS = ["abierto", "cerrado"] as const;`, ¿qué expresión de tipo de TypeScript extrae automáticamente la unión `"abierto" | "cerrado"` directamente desde ese arreglo?

**Respuesta esperada:** (typeof ESTADOS)[number]|typeof ESTADOS[number]
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu modelado de dominio imposible de corromper en `pagos-dominio.ts`:
1. Crea `UsuarioId` y `PagoId` como *branded types* validados por sus funciones `crearUsuarioId` / `crearPagoId`.
2. Modela `EstadoPago` como unión discriminada con variantes `"pendiente"`, `"completado"` (con `pagadoEn: Date`) y `"fallido"` (con `codigoError: string`).
3. Escribe `describirPago(p: EstadoPago): string` cubriendo todos los casos y protegiendo el bloque `default` con `assertNever(p)`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Módulo de dominio con máquina de estados exhaustiva mediante assertNever e identificadores branded* en `~/labs/typescript/m3`. En el [Módulo 4: Result y asincronía](/curso/typescript/4) tomarás exactamente esta base para construir **Asincronía tipada, patrón Result<T, E> y cancelación**.
