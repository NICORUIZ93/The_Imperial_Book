# Módulo 0: TypeScript esencial para devs de JavaScript

> **Requisitos de este curso:** [JavaScript](/curso/javascript). Lo que esos cursos enseñan aquí se usa sin volver a explicarlo; si algo no te suena, vuelve a su capítulo antes de seguir.

## Aprende construyendo

### Tema 1: Tipos básicos, interfaces y type aliases · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Modelar entidades y comandos de entrada en TypeScript usando union types literales e `interface`.
- Ejecutar el verificador de tipos `tsc --noEmit` para detectar errores de contrato en tiempo de compilación sin emitir archivos JavaScript.

> **Problema real:** Un desarrollador escribió `"ENTREGADA "` con un espacio o `"CANCELADA"` en una función JavaScript y el error solo explotó en producción al consultar el panel de tracking; con un union type de TypeScript el compilador rechaza el valor inválido en el editor.

> **Modelo mental:** Separar el comando de entrada (`CrearGuia`) de la entidad resultante (`Guia`) impide que quien crea una guía falsifique campos administrados por el sistema como `estado` o `creadaEn`, mientras el compilador valida la forma exacta en cada llamada.

#### Glosario del tema
- **`interface` / `type`**: Mecanismos de TypeScript para describir contratos de objetos, uniones y alias en tiempo de compilación (se borran al transpilar a JS).
- **Literal union type**: Tipo restringido a un conjunto cerrado de valores exactos (`"CREADA" | "EN_RUTA" | "ENTREGADA"`).
- **`tsc --noEmit`**: Modo del compilador de TypeScript que verifica tipos en todo el proyecto sin escribir archivos `.js` en disco.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
npm install --save-dev typescript
npx tsc --init
```

```bash
mkdir ejemplo-typescript-basico
cd ejemplo-typescript-basico
npm init -y
npm install -D typescript
mkdir src
```

```ts
export type EstadoGuia = "CREADA" | "EN_RUTA" | "ENTREGADA";

export interface CrearGuia {
  numero: string;
  pesoKg: number;
  notas?: string; // Solo este dato puede estar ausente durante creación.
}

export interface Guia extends CrearGuia {
  estado: EstadoGuia;
  creadaEn: Date;
}

export function crearGuia(entrada: CrearGuia): Guia {
  return {
    ...entrada,
    estado: "CREADA",
    creadaEn: new Date(),
  };
}
```

```bash
npx tsc --noEmit
```

</details>

### Tema 2: Narrowing y union types · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Modelar eventos heterogéneos mediante uniones discriminadas con un campo literal común (`tipo`).
- Usar `switch` combinado con `assertNever(evento)` para forzar exhaustividad en tiempo de compilación y evitar conversiones inseguras (`as`).

> **Problema real:** Se añadió un nuevo estado `INCIDENCIA_REPORTADA` en el backend, pero el `switch` que construía las notificaciones olvidó añadir ese `case` y devolvió `undefined`; el usuario recibió un mensaje en blanco sin ninguna alerta previa en build.

> **Modelo mental:** Una unión discriminada etiqueta cada variante con una propiedad discriminante literal (`tipo`); al agotar todos los casos en un `switch`, el tipo restante se reduce a `never`, de modo que `assertNever` convierte cualquier caso olvidado en un error inmediato de compilación.

#### Glosario del tema
- **Discriminated union**: Unión de objetos que comparten una propiedad literal (`tipo` o `kind`) que permite a TypeScript distinguir qué campos existen en cada variante.
- **Type narrowing**: Reducción automática del tipo de una variable dentro de una rama `if` o `switch` al inspeccionar su discriminante o usar un type guard.
- **Exhaustiveness check (`never`)**: Patrón que asigna el caso `default` a una función que espera `never`, provocando error de compilación si aparece una nueva variante sin manejar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir ejemplo-unions-ts
cd ejemplo-unions-ts
npm init -y
npm install -D typescript
mkdir src
```

```ts
type EventoGuia =
  | { tipo: "UBICACION_ACTUALIZADA"; latitud: number; longitud: number }
  | { tipo: "ENTREGA_CONFIRMADA"; receptor: string };

function assertNever(valor: never): never {
  throw new Error(`Evento no manejado: ${JSON.stringify(valor)}`);
}

export function describirEvento(evento: EventoGuia): string {
  switch (evento.tipo) {
    case "UBICACION_ACTUALIZADA":
      // El discriminante reduce evento y habilita coordenadas con seguridad.
      return `Posición ${evento.latitud}, ${evento.longitud}`;
    case "ENTREGA_CONFIRMADA":
      return `Recibió ${evento.receptor}`;
    default:
      return assertNever(evento);
  }
}
```

```bash
npx tsc --noEmit
```

</details>

### Tema 3: tsconfig esencial y modo strict · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Configurar `tsconfig.json` con `"strict": true` y `"noUncheckedIndexedAccess": true` para eliminar `any` implícitos y accesos inseguros por índice.
- Implementar una función de validación en runtime que convierta datos `unknown` provenientes de JSON externo en entidades confiables del dominio.

> **Problema real:** Un servicio tipaba el cuerpo JSON de una petición con `const body = req.body as Guia`; cuando un cliente envió `pesoKg: "10"` como string y omitió `creadaEn`, TypeScript compiló sin quejas y el cálculo aritmético produjo `NaN` en la base de datos.

> **Modelo mental:** Los tipos de TypeScript desaparecen al compilar a JavaScript; `strict` blinda el interior de tu aplicación, pero toda frontera externa (HTTP, archivos, variables de entorno) debe entrar como `unknown` y pasar por un parser de runtime antes de convertirse en un tipo del dominio.

> **Conceptos clave:** `strict`, `noImplicitAny`, `noUncheckedIndexedAccess`, límites de TypeScript en runtime.

#### LA ANALOGÍA

`tsconfig.json` configura el comportamiento del compilador de TypeScript para un proyecto, y la opción más importante de todas es `"strict": true`, que activa simultáneamente un conjunto completo de verificaciones más rigurosas (incluyendo `noImplicitAny`, `strictNullChecks`, y varias otras), en vez de tener que activarlas manualmente una por una. Adoptar `strict` desde el inicio de un proyecto nuevo es la práctica ampliamente recomendada por la comunidad de TypeScript, porque migrar un proyecto grande existente hacia el modo estricto después de haberlo desarrollado sin él suele revelar una cantidad considerable de errores de tipo previamente ocultos, un esfuerzo de corrección que crece proporcionalmente con el tamaño acumulado del proyecto.

`noImplicitAny`, incluida dentro de `strict`, exige que cada parámetro y variable tenga un tipo explícito o inferible; sin esta opción, TypeScript permitiría silenciosamente que una variable sin anotación de tipo explícita se trate implícitamente como `any` (el tipo que desactiva completamente la verificación de tipos, aceptando cualquier valor y cualquier operación sobre él sin ninguna comprobación), socavando silenciosamente gran parte del valor real que TypeScript ofrece. `strictNullChecks`, otra verificación clave incluida en `strict`, obliga a manejar explícitamente los casos donde un valor podría ser `null` o `undefined`, en vez de asumir implícitamente (y con frecuencia incorrectamente) que un valor siempre está presente, una fuente extremadamente común de errores en tiempo de ejecución en JavaScript puro sin esta protección adicional del compilador.

`noUncheckedIndexedAccess`, una opción adicional recomendada más allá del propio `strict`, hace que acceder a un array o a un objeto mediante un índice (`array[i]`) devuelva un tipo que incluye explícitamente `undefined` en su unión, reflejando con precisión la realidad de que ese índice específico podría estar fuera de rango, en vez de asumir optimistamente (y de forma potencialmente incorrecta) que el acceso siempre produce un valor válido del tipo esperado del array.

Es fundamental entender un límite real e importante de TypeScript, incluso en su configuración más estricta posible: todas estas verificaciones ocurren exclusivamente en tiempo de compilación, sobre el código fuente tal como está escrito; TypeScript no tiene ninguna forma de verificar en tiempo de ejecución que datos provenientes de una fuente externa (como la respuesta JSON de una API, vista en el Módulo 6) realmente cumplen la forma declarada por una `interface`. Si una API cambia su formato de respuesta sin que el código TypeScript se actualice para reflejarlo, TypeScript confiará ciegamente en la anotación de tipo declarada (`interface Usuario`), sin verificar en absoluto que los datos reales recibidos en tiempo de ejecución realmente tengan esa forma exacta, un desajuste que solo una biblioteca de validación en tiempo de ejecución (como Zod) puede detectar de forma efectiva, verificando explícitamente la forma real de los datos externos en el momento en que se reciben, más allá de lo que TypeScript puede garantizar únicamente en tiempo de compilación.

**Analogía:** el modo `strict` de TypeScript es como un inspector de calidad extremadamente meticuloso que revisa cada pieza de un producto antes de que salga de la fábrica (tiempo de compilación); pero ese inspector nunca puede garantizar que un proveedor externo de materia prima (una API externa) siga entregando exactamente la especificación acordada en cada envío futuro, sin un control de calidad adicional específico verificando cada envío real a su llegada.

**¿Por qué es importante?** El modo estricto maximiza las garantías que TypeScript puede ofrecer en tiempo de compilación, pero entender que esas garantías no se extienden a datos externos verificados únicamente en tiempo de ejecución es esencial para diseñar aplicaciones robustas frente a APIs externas que puedan cambiar o comportarse de forma inesperada.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    SOURCE["Código fuente"] --> TSC["TypeScript strict"] --> JS["JavaScript"]
    API["JSON externo"] --> VALIDATE["validación runtime"] --> DOMAIN["Guia confiable"]
```

Dos fronteras distintas protegen la integridad de los datos: sobre el código fuente interno, `tsc` con `"strict": true` (`noImplicitAny`, `strictNullChecks`) y `"noUncheckedIndexedAccess": true` atrapa nulos e índices fuera de rango antes de compilar a JavaScript, donde los tipos desaparecen. En paralelo, todo JSON externo de una API carece de garantías estáticas y debe cruzar una **validación runtime** antes de convertirse en una `Guia` confiable, evitando que un `as Guia` cuele strings o campos faltantes que generen `NaN`.

#### Glosario del tema
- **`strict: true`**: Bandera maestra de `tsconfig.json` que activa `strictNullChecks`, `noImplicitAny`, `strictFunctionTypes` y otras comprobaciones esenciales.
- **`noUncheckedIndexedAccess`**: Opción que incluye `| undefined` al indexar arrays o diccionarios (`arr[0]`), obligando a comprobar existencia antes de operar.
- **`unknown` + Type Guard (`valor is T`)**: Tipo seguro para datos no verificados que obliga a validar su forma en runtime antes de permitir acceder a sus propiedades.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir ejemplo-strict-ts
cd ejemplo-strict-ts
npm init -y
npm install -D typescript
mkdir src
```

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true
  },
  "include": ["src"]
}
```

```ts
import type { Guia, EstadoGuia } from "../dominio/guia";

const estados: readonly string[] = ["CREADA", "EN_RUTA", "ENTREGADA"];

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null;
}

function esEstado(valor: unknown): valor is EstadoGuia {
  return typeof valor === "string" && estados.includes(valor);
}

export function parsearGuia(valor: unknown): Guia {
  if (!esRegistro(valor)) {
    throw new TypeError("La guía debe ser un objeto");
  }
  if (
    typeof valor.numero !== "string" ||
    typeof valor.pesoKg !== "number" ||
    !esEstado(valor.estado) ||
    typeof valor.creadaEn !== "string" ||
    Number.isNaN(Date.parse(valor.creadaEn)) ||
    (valor.notas !== undefined && typeof valor.notas !== "string")
  ) {
    throw new TypeError("La guía externa no cumple el contrato");
  }

  // Se construye una entidad nueva solo después de validar todos sus campos.
  return {
    numero: valor.numero,
    pesoKg: valor.pesoKg,
    estado: valor.estado,
    creadaEn: new Date(valor.creadaEn),
    ...(valor.notas === undefined ? {} : { notas: valor.notas }),
  };
}
```

```bash
npx tsc
npm test -- src/api/parsear-guia.test.ts
```

> **Trampa común:** Usar `JSON.parse(texto) as Guia` o desactivar `strictNullChecks` para "ir más rápido"; eso silencia al compilador en los puntos exactos donde los datos externos o ausentes causan `TypeError` en producción.

#### Ejercicio verificable 3
Si activas `"noUncheckedIndexedAccess": true` en `tsconfig.json` y tienes `const codigos: string[] = ["RF-1"]; const primero = codigos[0];`, ¿qué tipo infiere TypeScript para `primero` y qué ocurre si llamas `primero.toLowerCase()` directamente?

**Respuesta esperada:** Infiere `string | undefined`, por lo que `primero.toLowerCase()` falla en compilación (`'primero' is possibly 'undefined'`) hasta que compruebes que no es `undefined`.

</details>

### Tema 4: Generics · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Diseñar interfaces y clases genéricas (`Repositorio<T, Id>`) que mantengan acoplado el tipo de cada entidad con el de su identificador.
- Aplicar inferencia de tipos y restricciones con `extends` únicamente cuando la implementación necesite leer propiedades concretas de `T`.

> **Problema real:** Un repositorio genérico usaba `Record<string, any>` para reutilizarse entre `Guia` y `Usuario`; alguien pasó un `Usuario` al método de guardar guías y el fallo de esquema no saltó hasta que el registro corrupto rompió el serializador.

> **Modelo mental:** Los genéricos (`<T, Id>`) son parámetros de tipo que viajan en la firma: fijan una relación consistente entre entrada y salida en cada instancia (`RepositorioMemoria<Guia, string>`) sin duplicar código ni perder seguridad estática con `any`.

#### Glosario del tema
- **Parámetro de tipo (`<T, Id>`)**: Marcador simbólico en una interfaz, clase o función que se sustituye por un tipo concreto en el punto de uso.
- **Restricción genérica (`T extends { id: string }`)**: Condición que exige que el tipo concreto pasado a `T` cumpla una forma mínima requerida por el algoritmo.
- **Inferencia de tipo**: Capacidad del compilador para deducir los argumentos `<T>` automáticamente a partir de los valores pasados en la llamada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir ejemplo-generics-ts
cd ejemplo-generics-ts
npm init -y
npm install -D typescript
mkdir src
```

```ts
export interface Repositorio<T, Id> {
  obtener(id: Id): Promise<T | undefined>;
  guardar(id: Id, entidad: T): Promise<void>;
}

export class RepositorioMemoria<T, Id> implements Repositorio<T, Id> {
  private readonly datos = new Map<Id, T>();

  async obtener(id: Id): Promise<T | undefined> {
    return this.datos.get(id);
  }

  async guardar(id: Id, entidad: T): Promise<void> {
    // El mismo T usado al crear el repositorio controla cada escritura.
    this.datos.set(id, entidad);
  }
}
```

```bash
npx tsc --noEmit
```

</details>

### Tema 5: Decoradores estándar de TypeScript 5 · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Escribir decoradores estándar de clase, método y campo de TypeScript 5 utilizando el objeto de contexto de la propuesta TC39.
- Diferenciar los decoradores estándar de TypeScript 5 de la sintaxis heredada que requiere `"experimentalDecorators": true`.

> **Problema real:** Al copiar un ejemplo antiguo de NestJS/TypeORM con firma `(target, propertyKey, descriptor)` dentro de un proyecto TypeScript 5 moderno sin `experimentalDecorators`, el compilador arrojó errores de aridad crípticos porque el segundo parámetro en TS 5 es un `ClassMethodDecoratorContext`.

> **Modelo mental:** Un decorador estándar de TS 5 es una función de orden superior que recibe la unidad decorada y un objeto `context` (`name`, `kind`, `addInitializer`), devolviendo opcionalmente un reemplazo o inicializador para aspectos transversales como logging o validación.

#### LA ANALOGÍA
Un **decorador** es una función que recibe la clase, el método o el campo que decora y un **objeto de contexto** (`ClassMethodDecoratorContext`, `ClassFieldDecoratorContext`…) con su nombre y tipo. Un decorador de método puede devolver una función que reemplaza al método; uno de campo puede devolver un inicializador que transforma el valor inicial; uno de clase puede registrar o reemplazar la clase. TypeScript 5 implementa la **propuesta estándar de TC39**. Los frameworks que usan `"experimentalDecorators": true` siguen la versión antigua, con otra firma y metadatos de reflexión: no se mezclan.

**Analogía:** un decorador es un sello que se estampa en un documento: el documento es el mismo, pero el sello agrega una regla ("revisado", "registrar en el archivo").

**Diagrama:**

```mermaid
flowchart LR
    S["@servicio"] --> CL[clase Cotizador]
    P["@positivo"] --> CA[campo precioKilo]
    R["@registrar"] --> ME[método cotizar]
    ME --> L[log de cada llamada]
```

**¿Por qué es importante?** porque entender los decoradores te permite leer Angular, NestJS o TypeORM sin magia y escribir los tuyos sin depender de la API experimental.
**Fuente oficial:** [TypeScript 5.0: Decorators](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html#decorators), [TC39: Decorators proposal](https://github.com/tc39/proposal-decorators).
**Conceptos clave:** decorador de clase, método y campo, objeto de contexto, inicializador, propuesta TC39, `experimentalDecorators`.
**Cuándo no usarlo:** no uses decoradores para lógica de negocio central: esconden comportamiento. Úsalos para preocupaciones transversales como registro, validación o registro de servicios.

**Transferencia al proyecto integrador «Seguimiento público accesible»:** registra con un decorador cada consulta al API de seguimiento y su tiempo de respuesta.
Como **siguiente** paso, aplica lo aprendido en el proyecto integrador del track y compara el resultado con lo que esperabas.
**Errores comunes:** activar `experimentalDecorators` y mezclar su firma antigua con la sintaxis estándar de TypeScript 5, produciendo errores de tipos confusos; esperar que un decorador de campo como `@positivo` se valide al compilar, cuando en realidad se ejecuta recién al crear cada instancia.

#### Glosario del tema
- **Decorador TC39 (TS 5)**: Sintaxis estándar de metaprogramación que recibe `(valor, context)` sin requerir banderas experimentales ni `reflect-metadata`.
- **Decorator Context (`ClassMethodDecoratorContext`)**: Objeto proporcionado por el runtime con metadatos de la declaración decorada (`name`, `kind`, `static`, `private`, `addInitializer`).
- **Preocupación transversal (cross-cutting concern)**: Comportamiento ortogonal al dominio (logging, métricas, validación inicial) encapsulado fuera del cuerpo del método.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ts-decoradores && cd ts-decoradores
npm init -y && npm install -D typescript@5
mkdir src
```

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "nodenext",
    "strict": true,
    "outDir": "dist",
    "rootDir": "src"
  }
}
```

```typescript
// Decoradores estándar de TypeScript 5 (propuesta TC39), sin experimentalDecorators

// Decorador de método: mide y registra cada llamada
function registrar<This, Args extends unknown[], R>(
  metodo: (this: This, ...args: Args) => R,
  contexto: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => R>,
) {
  const nombre = String(contexto.name);
  return function (this: This, ...args: Args): R {
    const resultado = metodo.call(this, ...args);
    console.log(`[log] ${nombre}(${args.join(', ')}) -> ${resultado}`);
    return resultado;
  };
}

// Decorador de campo: valida el valor inicial
function positivo(_valor: undefined, contexto: ClassFieldDecoratorContext) {
  return (inicial: number) => {
    if (inicial <= 0) throw new RangeError(`${String(contexto.name)} debe ser positivo`);
    return inicial;
  };
}

// Decorador de clase: registra la clase en un catálogo de servicios
const catalogo: string[] = [];
function servicio(clase: Function, contexto: ClassDecoratorContext) {
  catalogo.push(String(contexto.name));
}

@servicio
class Cotizador {
  @positivo precioKilo = 1200;

  @registrar
  cotizar(ciudad: string, kilos: number): number {
    return (ciudad === 'Bogotá' ? 5000 : 9000) + kilos * this.precioKilo;
  }
}

const cotizador = new Cotizador();
cotizador.cotizar('Bogotá', 2);
cotizador.cotizar('Cali', 1);
console.log('Servicios registrados:', catalogo);
```

```bash
npx tsc && node dist/decoradores.js
```

```text
[log] cotizar(Bogotá, 2) -> 7400
[log] cotizar(Cali, 1) -> 10200
Servicios registrados: [ 'Cotizador' ]
```

> **Trampa común:** Asumir que un decorador de campo (`@positivo`) valida valores estáticamente en tiempo de compilación, o perder el `this` original al retornar una arrow function en lugar de `function (this: This, ...args)` en un decorador de método.

#### Ejercicio verificable 5
En el decorador `@registrar`, ¿por qué el wrapper devuelto usa `function (this: This, ...args: Args)` y `metodo.call(this, ...args)` en vez de una función flecha `(...args) => metodo(...args)`?

**Respuesta esperada:** Porque las funciones flecha no tienen `this` dinámico; al invocar `cotizador.cotizar(...)`, `metodo` necesita conservar la instancia `cotizador` como `this` para poder leer `this.precioKilo` dentro de su cuerpo.

</details>

### Tema 6: TypeScript avanzado: sobrecargas, tipos mapeados, condicionales y satisfies · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Declarar sobrecargas de funciones (`overloads`) que estrechan el tipo de retorno según el tipo del argumento de entrada.
- Derivar tipos de manera segura con `Omit`, `Pick`, tipos mapeados, tipos condicionales, template literal types y el operador `satisfies`.

> **Problema real:** Un equipo anotó un mapa de tarifas como `const tarifas: Record<string, number> = { Bogotá: 5000, Medellín: 7000 }`; el compilador ensanchó las claves a `string` genérico y permitió escribir `tarifas.Bogota` (sin tilde) sin dar error, devolviendo `undefined` en runtime y cobrando `NaN`.

> **Modelo mental:** En lugar de duplicar interfaces manualmente o ensanchar tipos con anotaciones `: Record<string, number>`, deriva vistas desde una fuente única de verdad (`Pick`, `Omit`, tipos mapeados) y valida diccionarios con `satisfies` para comprobar su forma conservando sus literales exactos.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    E[Envio] --> O[Omit costoInterno: EnvioPublico]
    E --> F[Formulario de Pick guia y kilos]
    E --> S[SoloTexto: guia y destino]
    T[tarifas satisfies Record] --> K[keyof: Bogotá o Medellín]
```

1. Desde una única interfaz `Envio` se derivan vistas sin duplicar contratos: `Omit` excluye `costoInterno` (`EnvioPublico`), `Pick` construye el `Formulario` de `guia` y `kilos`, y el tipo condicional `SoloTexto` conserva solo propiedades `string`.
2. En paralelo, `tarifas` aplica `satisfies Record<string, number>` para comprobar que todos sus valores sean numéricos sin ensanchar sus claves a `string`.
3. Como resultado, `keyof typeof tarifas` preserva los literales `'Bogotá' | 'Medellín'`, atrapando en compilación claves mal escritas que en runtime devolverían `undefined`.

#### Glosario del tema
- **`satisfies`**: Operador que verifica que una expresión cumple un tipo contrato sin ensanchar ni perder el tipo literal inferido de sus propiedades.
- **Mapped / Conditional types**: Construcciones que transforman o filtran propiedades de un tipo existente (`{ [K in keyof T as ...]: ... }`).
- **Template literal type**: Tipo construido por interpolación de literales (`al${Capitalize<Evento>}`) para generar nombres de eventos o rutas tipadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ts-avanzado && cd ts-avanzado
npm init -y && npm install -D typescript@5
mkdir src
```

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "nodenext",
    "strict": true,
    "outDir": "dist",
    "rootDir": "src"
  }
}
```

```typescript
// 1) Sobrecargas: varias firmas públicas, una implementación
function buscar(guia: string): string;
function buscar(guias: string[]): string[];
function buscar(entrada: string | string[]): string | string[] {
  const estado = (g: string) => `${g}: en ruta`;
  return Array.isArray(entrada) ? entrada.map(estado) : estado(entrada);
}
const uno: string = buscar('BO-1');            // el tipo de retorno depende de la firma usada
const varios: string[] = buscar(['BO-2', 'BO-3']);

// 2) Tipos mapeados: derivar tipos de otros en lugar de copiarlos
interface Envio { guia: string; kilos: number; destino: string; costoInterno: number }
type EnvioPublico = Omit<Envio, 'costoInterno'>;
type Formulario<T> = { [K in keyof T]: { valor: T[K]; error?: string } };
const formulario: Formulario<Pick<Envio, 'guia' | 'kilos'>> = {
  guia: { valor: 'BO-4' },
  kilos: { valor: 0, error: 'debe ser positivo' },
};

// 3) Tipos condicionales y de plantilla
type Evento = 'creado' | 'despachado' | 'entregado';
type Manejador = `al${Capitalize<Evento>}`;            // 'alCreado' | 'alDespachado' | 'alEntregado'
type SoloTexto<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] };
const textos: SoloTexto<Envio> = { guia: 'BO-5', destino: 'Cali' };

// 4) satisfies: valida la forma sin perder el tipo literal más preciso
const tarifas = {
  Bogotá: 5000,
  Medellín: 7000,
} satisfies Record<string, number>;
type CiudadConTarifa = keyof typeof tarifas;           // 'Bogotá' | 'Medellín', no string
const ciudad: CiudadConTarifa = 'Medellín';

const publico: EnvioPublico = { guia: 'BO-6', kilos: 2, destino: 'Bogotá' };
const manejadores: Record<Manejador, () => string> = {
  alCreado: () => 'notificar a bodega',
  alDespachado: () => 'notificar al cliente',
  alEntregado: () => 'cerrar la guía',
};
console.log(uno, varios);
console.log(formulario.kilos.error, Object.keys(textos), tarifas[ciudad]);
console.log(Object.keys(publico), manejadores.alEntregado());
```

```bash
npx tsc && node dist/tipos-avanzados.js
```

```text
BO-1: en ruta [ 'BO-2: en ruta', 'BO-3: en ruta' ]
debe ser positivo [ 'guia', 'destino' ] 7000
[ 'guia', 'kilos', 'destino' ] cerrar la guía
```

> **Trampa común:** Olvidar que la firma de implementación de una función sobrecargada (`function buscar(entrada: string | string[])`) no es visible para quien llama a la función, o usar `: Record<string, number>` en lugar de `satisfies Record<string, number>` perdiendo el autocompletado de claves reales.

#### Ejercicio verificable 6
En el ejemplo de `tarifas`, si cambias `satisfies Record<string, number>` por una anotación explícita `const tarifas: Record<string, number> = { Bogotá: 5000, Medellín: 7000 }`, ¿qué le ocurre al tipo `CiudadConTarifa = keyof typeof tarifas` y a la línea `const ciudad: CiudadConTarifa = 'Cali'`?

**Respuesta esperada:** `keyof typeof tarifas` se ensancha a `string | number` (o `string`) en vez de `'Bogotá' | 'Medellín'`, por lo que `const ciudad: CiudadConTarifa = 'Cali'` dejaría de fallar en compilación aunque `'Cali'` no exista en `tarifas`.

</details>

#### Comprueba lo construido

Ejecuta el chequeo estricto de compilación y corre los ejemplos con soporte nativo de tipos en **Node.js 24 LTS** (o con `npx tsx`) para comprobar cero errores de tipos antes de pasar al módulo siguiente:

```bash
npx tsc --noEmit --strict src/*.ts
node --test dist/**/*.test.js
```

Verifica que se cumplen estos cuatro puntos:
1. El archivo `tsconfig.json` tiene `"strict": true` y `"noUncheckedIndexedAccess": true` sin usar `any` ni `@ts-ignore`.
2. Tus union types discriminados fallan en compilación si falta manejar algún caso en `switch` (prueba añadiendo un caso temporal).
3. Los genéricos restringidos con `extends` rechazan objetos sin la propiedad requerida.
4. Al pasar `satisfies` sobre un diccionario de rutas o permisos se preservan las claves literales exactas en el autocompletado.
