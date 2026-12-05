# Módulo 0: De JavaScript a TypeScript: `tsc`, tipos básicos y `tsconfig` estricto

> **Tu punto de partida real:** Vienes de JavaScript básico (variables, funciones y objetos) sin experiencia previa en TypeScript. Aquí entiendes qué problema resuelve el compilador `tsc`, qué desaparece al generar JavaScript, cómo distinguir `any` de `unknown` y cómo activar el modo `strict` desde el día uno.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Migración a TypeScript**. Crea tu espacio de trabajo con `mkdir -p ~/labs/typescript/m0 && cd ~/labs/typescript/m0` (herramientas base: TypeScript, tsc, tsconfig); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: Qué resuelve TypeScript y cómo compila `tsc` sin tocar el runtime · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar la relación exacta entre **TypeScript (`.ts`)** y **JavaScript (`.js`)** al compilar;
- instalar `typescript` en un proyecto local y ejecutar **`tsc`** y **`tsc --noEmit`**;
- entender por qué los tipos se **borran** al transpilar (*type erasure*) y no validan datos externos en ejecución.

> **Antes de seguir:** Los navegadores y Node.js (sin flags recientes de strip-types) ejecutan **JavaScript**, no tipos de TypeScript. TypeScript es un superconjunto de JavaScript que revisa tus contratos **antes de ejecutar el programa** y luego borra las anotaciones de tipos para emitir `.js` limpio.

> **Problema real:** En JavaScript escribes `precio.toFixd(2)` o pasas un string `"100"` a una función que sumaba `total + 10` (obteniendo `"10010"`), y no descubres el fallo hasta que un cliente hace clic en producción.

> **Modelo mental:** Imagina a **`tsc`** como un revisor técnico en la puerta de fábrica antes de sacar el coche a la carretera. Mientras escribes en tu editor, `tsc` comprueba cada llamada, propiedad y retorno; si todo cuadra, **quita los andamios de tipos** (porque el motor JS no los necesita) y entrega JavaScript puro listo para correr. Usar **`tsc --noEmit`** corre solo la revisión sin generar archivos `.js` (ideal cuando otro bundler como Vite o esbuild genera el JavaScript).

#### Cómo funciona

```mermaid
flowchart LR
  TS["Código fuente: app.ts (con : string, : number)"] -->|"npx tsc"| Check{"Verificador de tipos tsc"}
  Check -->|"Error de tipo"| Fail["Bloquea compilación con línea exacta"]
  Check -->|"Sin errores"| JS["Salida: dist/app.js (JS limpio sin tipos)"]
```

1. **Superconjunto real:** Todo archivo JavaScript válido es sintácticamente punto de partida válido para TypeScript; el compilador detecta discrepancias antes de correr una línea.
2. **Borrado de tipos (*type erasure*):** Al compilar a `app.js`, desaparecen las anotaciones `: string`, `interface` y `type`, dejando exactamente tu lógica JavaScript sin sobrecarga en ejecución.
3. **`tsc --noEmit` en flujos modernos:** Cuando usas herramientas rápidas como Vite, Vitest o Node moderno (`--experimental-strip-types`), ellas quitan tipos rápido pero no verifican errores; correr `tsc --noEmit` en CI asegura el chequeo completo.

#### Glosario del tema
- **`tsc` (TypeScript Compiler):** Compilador oficial que verifica estáticamente los tipos del proyecto y emite archivos `.js` y declaraciones `.d.ts`.
- **Type erasure (borrado de tipos):** Eliminación completa de toda sintaxis exclusiva de tipos de TypeScript al generar JavaScript ejecutable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m0` · Archivo/entorno `app.js` · Estado previo: arrancas limpio en `~/labs/typescript/m0` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p /tmp/lab-ts-m0 && cd /tmp/lab-ts-m0`.

Crea un proyecto mínimo en `/tmp/lab-ts-m0`, instala TypeScript (o usa `npx tsc`), compila un archivo `.ts` y observa el `.js` generado sin anotaciones de tipo:

```bash
mkdir -p /tmp/lab-ts-m0 && cd /tmp/lab-ts-m0
cat << 'EOF' > saludo.ts
function calcularTotal(precio: number, cantidad: number): number {
  return precio * cantidad;
}

const mensaje: string = `Total: ${calcularTotal(15, 3)}`;
console.log(mensaje);
EOF
npx tsc saludo.ts --target ES2022
cat saludo.js
node saludo.js
rm -rf /tmp/lab-ts-m0
```

> **Salida esperada:** `cat saludo.js` muestra JavaScript puro sin `: number` ni `: string`, y `node saludo.js` imprime `Total: 45`.

> **Trampa común:** Pensar que porque pusiste `(respuesta: Usuario)` en un `fetch`, TypeScript comprobará en ejecución si el servidor devolvió realmente un objeto `Usuario` válido; como los tipos se borran al compilar a `.js`, el código compilado jamás valida datos externos en runtime por sí solo (para eso usarás *type guards* en Módulo 1 y Zod en Módulo 6).

> **Si algo falla:**
> - **`npx tsc` intenta descargar paquetes sin conexión:** En proyectos existentes usa `./node_modules/.bin/tsc` dentro de una carpeta donde ya instalaste `npm install -D typescript`.
> - **`Cannot redeclare block-scoped variable` entre dos archivos abiertos sin `export`:** Un archivo `.ts` sin `import` ni `export` se trata como script global; añade `export {}` o usa módulos ES normales.

> **Dudas frecuentes:**
> - *¿Puedo ejecutar `.ts` directo en Node.js moderno?* Sí: Node 22.6+ soporta `--experimental-strip-types` (y Node 23.6+ lo trae activado por defecto para sintaxis borrable), aunque `tsc --noEmit` sigue siendo indispensable para validar errores de tipos.

#### Ejercicio verificable 1
¿Qué bandera pasas a `tsc` cuando únicamente quieres verificar que no existen errores de tipos en todo el proyecto **sin** escribir archivos `.js` en disco?

**Respuesta esperada:** --noEmit|tsc --noEmit
</details>

### Tema 2: Tipos primitivos, arrays, tuplas, inferencia y `any` vs `unknown` · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- anotar tipos primitivos (`string`, `number`, `boolean`), arrays (`string[]`), tuplas (`[string, number]`) y tipos explícitos `null`/`undefined`;
- aprovechar la **inferencia automática** sin redundancias innecesarias (`const x = 10` en lugar de `const x: number = 10`);
- explicar por qué **`any`** apaga por completo TypeScript y por qué debes preferir **`unknown`** para valores de origen incierto.

> **Antes de seguir:** Escribir `: string` en cada constante obvia vuelve pesado tu código. En TypeScript la regla práctica es: **confía en la inferencia para variables locales**, y **anota explícitamente los parámetros de funciones** (y su retorno en APIs públicas).

> **Problema real:** Un desarrollador marca una entrada de datos con `data: any` para "quitar rápido un error rojo". A partir de ahí el editor deja de avisar errores de tipeo (`data.nombree.toUpperCase()`), y todo el archivo pierde la protección de TypeScript en cascada.

> **Modelo mental:** **`any`** es un pase libre que apaga el detector de metales: le dices a TypeScript *"confía ciegamente, deja pasar cualquier cosa sin revisar nada"*. **`unknown`** es su opuesto seguro: representa un paquete cerrado del que todavía no conocemos su tipo. TypeScript acepta guardar cualquier valor en `unknown`, pero **prohíbe llamar métodos o leer propiedades sobre él** hasta que demuestres qué es realmente mediante una comprobación (`typeof`, `Array.isArray`, etc.).

#### Cómo funciona

```mermaid
flowchart LR
  Any["x: any"] -->|"x.cualquierCosa()"| Danger["Compila sin aviso -> Explota en runtime"]
  Unk["x: unknown"] -->|"x.toUpperCase()"| Stop["Bloqueado por tsc"]
  Unk -->|"if (typeof x === 'string')"| Safe["x.toUpperCase() seguro"]
```

1. **Tipos base y colecciones:** `string`, `number`, `boolean`, `bigint`, `symbol`, arrays como `number[]` (o `Array<number>`), y **tuplas** de longitud fija como `[number, number]` para coordenadas o pares clave-valor.
2. **Inferencia inteligente:** `const activo = true` ya tiene tipo `boolean` (de hecho, literal `true` si es `const`); no hace falta repetir `: boolean`.
3. **Uso disciplinado de `unknown`:** Cada vez que recibas `JSON.parse(...)` o `catch (err)` donde no conoces la forma exacta, trabaja con `unknown` y valida antes de usar.

#### Glosario del tema
- **`any` vs `unknown`:** Ambos aceptan recibir cualquier valor; `any` desactiva toda comprobación posterior del compilador, mientras `unknown` exige comprobar o estrechar el tipo antes de operar con él.
- **Tupla:** Array de longitud fija donde cada posición tiene un tipo específico (por ejemplo `type Coordenada = [lat: number, lng: number]`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m0` · Archivo/entorno `tipos-basicos.ts` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/typescript/m0` · Ejecución: `npx tsx tipos-basicos.ts`.

Escribe un ejemplo comprobando inferencia, tuplas etiquetadas y el contraste real entre `any` y `unknown` validado con `tsc --noEmit`:

```ts
// tipos-basicos.ts
const nombre = "Floci"; // Inferido automáticamente como "Floci" / string
const etiquetas: string[] = ["ts", "strict"];
const punto: [lat: number, lng: number] = [40.4168, -3.7038];

function leerTextoSeguro(entrada: unknown): string {
  if (typeof entrada === "string") {
    return entrada.trim().toUpperCase();
  }
  return "NO_ES_TEXTO";
}

console.log(nombre, etiquetas.length, punto[0]);
console.log(leerTextoSeguro("  hola "));
console.log(leerTextoSeguro(12345));
```

> **Salida esperada:** Si intentaras llamar `entrada.trim()` fuera del `if (typeof entrada === "string")`, `tsc` rechazaría compilar con `'entrada' is of type 'unknown'`. Al compilar y ejecutar en Node imprime `Floci 2 40.4168`, `HOLA` y `NO_ES_TEXTO`.

> **Trampa común:** Usar `String`, `Number` o `Boolean` con **mayúscula inicial** en tus anotaciones: en TypeScript esos son tipos objeto envoltorio de JavaScript; usa siempre **`string`**, **`number`** y **`boolean`** en minúsculas.

> **Si algo falla:**
> - **Declaraste un array vacío `const items = []` y TypeScript se queja de `never[]` o `any[]`:** Anota siempre arrays vacíos explícitamente: `const items: string[] = []`.
> - **`tsc` marca error en una tupla al acceder `punto[2]`:** La tupla solo tiene 2 posiciones (`0` y `1`), por lo que el índice `2` es inválido en compilación.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre `undefined` y `null` en TypeScript?* Igual que en JS: `undefined` indica ausencia no inicializada (y parámetros opcionales `edad?: number`), mientras `null` indica ausencia explícita intencional. Bajo modo estricto ambos son tipos separados que no se mezclan con `string` ni `number` salvo que uses una unión (`string | null`).

#### Ejercicio verificable 2
Si necesitas recibir un valor cuyo tipo todavía no conoces (por ejemplo, el resultado crudo de `JSON.parse`) y quieres que TypeScript te **obligue** a comprobar su tipo antes de usarlo, ¿qué tipo debes elegir: `any` o `unknown`?

**Respuesta esperada:** unknown
</details>

### Tema 3: Configurar `tsconfig.json` en modo `strict` (`noImplicitAny` y `strictNullChecks`) · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- generar un `tsconfig.json` limpio con `npx tsc --init` e interpretar sus opciones clave;
- explicar qué bugs reales atrapan **`strict: true`**, **`noImplicitAny`** y **`strictNullChecks`**;
- activar protecciones modernas adicionales como **`noUncheckedIndexedAccess`** y **`exactOptionalPropertyTypes`**.

> **Antes de seguir:** TypeScript sin `"strict": true` da una falsa sensación de seguridad: deja pasar `null` y `undefined` por todas partes y convierte parámetros sin anotar en `any` invisibles. Activa siempre `"strict": true` desde el primer día en todo proyecto nuevo.

> **Problema real:** Escribes `function buscar(id) { return usuarios.find(u => u.id === id).nombre; }`. Sin `strict`, TypeScript acepta silenciosamente que `id` sea `any` y que `.find(...)` pueda devolver `undefined`, provocando `Cannot read properties of undefined (reading 'nombre')` en producción.

> **Modelo mental:** **`"strict": true`** enciende de una sola vez el paquete completo de cinturones de seguridad de TypeScript. Entre los más valiosos: **`noImplicitAny`** prohíbe parámetros huérfanos sin tipo (obliga a decir qué recibe la función); y **`strictNullChecks`** saca a `null` y `undefined` de todos los tipos normales (`Array.find` pasa a devolver `Usuario | undefined` en vez de mentir que siempre devuelve `Usuario`). Si además sumas **`noUncheckedIndexedAccess: true`**, leer `arr[0]` o `diccionario[clave]` pasa a incluir `| undefined` obligándote a verificar que realmente exista ese elemento!

#### Cómo funciona

```mermaid
flowchart LR
  Cfg["tsconfig.json: strict: true"] --> NIA["noImplicitAny: prohíbe parámetros sin tipo"]
  Cfg --> SNC["strictNullChecks: null/undefined explícitos en uniones"]
  Extra["noUncheckedIndexedAccess: true"] --> SafeArr["lista[0] es T | undefined (evita crashes)"]
```

1. **Paraguas `"strict": true`:** Activa automáticamente `noImplicitAny`, `strictNullChecks`, `strictFunctionTypes`, `strictBindCallApply`, `strictPropertyInitialization` y `useUnknownInCatchVariables`.
2. **Impacto inmediato de `strictNullChecks`:** Toda búsqueda que puede fallar (`Map.get`, `Array.find`, propiedades opcionales) fuerza a tu código a contemplar el caso `undefined` antes de acceder a propiedades internas.
3. **Migración gradual de proyectos `.js`:** Puedes añadir `"allowJs": true` para convivir temporalmente con archivos antiguos mientras escribes todo código nuevo en `.ts` estricto.

#### Glosario del tema
- **`noImplicitAny`:** Regla del compilador que marca error cuando TypeScript no logra inferir un tipo (por ejemplo en parámetros de función) y tendría que recurrir silenciosamente a `any`.
- **`strictNullChecks`:** Regla estricta que impide asignar `null` o `undefined` a variables tipadas como `string`, `number` u objetos salvo que se declaren explícitamente en unión (`string | undefined`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Migración a TypeScript** · Carpeta `~/labs/typescript/m0` · Archivo/entorno `tsconfig.json` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/typescript/m0` · Ejecución: `mkdir -p /tmp/lab-ts-strict/src && cd /tmp/lab-ts-strict`.

Crea una configuración `tsconfig.json` estricta moderna y verifica en vivo cómo `strictNullChecks` y `noImplicitAny` protegen un buscador en memoria:

```bash
mkdir -p /tmp/lab-ts-strict/src && cd /tmp/lab-ts-strict
cat << 'EOF' > tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
EOF
cat << 'EOF' > src/index.ts
interface Usuario {
  id: number;
  nombre: string;
}

const usuarios: Usuario[] = [
  { id: 1, nombre: "Ana" },
  { id: 2, nombre: "Luis" },
];

function nombreUsuario(lista: Usuario[], idBuscado: number): string {
  const encontrado = lista.find((u) => u.id === idBuscado);
  if (!encontrado) {
    return "No encontrado";
  }
  return encontrado.nombre;
}

console.log(nombreUsuario(usuarios, 1));
console.log(nombreUsuario(usuarios, 99));
EOF
npx tsc
node dist/index.js
rm -rf /tmp/lab-ts-strict
```

> **Salida esperada:** `npx tsc` compila sin errores generando `dist/index.js`, y Node imprime `Ana` y `No encontrado`. Si quitaras el `if (!encontrado)`, `tsc` bloquearía la compilación señalando `'encontrado' is possibly 'undefined'`.

> **Trampa común:** Desactivar `"strict": false` o comentar `"strictNullChecks": false` en proyectos heredados y olvidarse para siempre: si migras un proyecto grande, mantén `"strict": true` en un `tsconfig` para código nuevo o activa `noImplicitAny` primero y corrige archivo por archivo.

> **Si algo falla:**
> - **`Parameter 'u' implicitly has an 'any' type`:** Ocurre cuando defines funciones sueltas sin anotar parámetros (`function sumar(a, b)`). Añade los tipos explícitos (`a: number, b: number`).
> - **Propiedad de clase `nombre: string;` falla en constructor (`Property has no initializer`):** Inicialízala en el constructor o en línea; evita el operador `!` (`nombre!: string`) salvo cuando un framework garantice la inyección.

> **Dudas frecuentes:**
> - *¿Qué hace `"skipLibCheck": true`?* Acelera mucho la compilación evitando volver a revisar los archivos `.d.ts` internos de `node_modules/`, manteniendo intacta la revisión estricta sobre todo tu propio código fuente.

#### Ejercicio verificable 3
Dentro de `tsconfig.json`, ¿qué opción del modo estricto hace que `lista.find(...)` devuelva `Usuario | undefined` obligándote a comprobar que no sea `undefined` antes de leer `.nombre`?

**Respuesta esperada:** strictNullChecks
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu transición de JavaScript a TypeScript estricto:
1. Crea un proyecto con `tsconfig.json` activando `"strict": true` y `"noUncheckedIndexedAccess": true`.
2. Escribe una función que reciba `entrada: unknown` y la convierta con seguridad en un número válido o devuelva `null`.
3. Ejecuta `tsc --noEmit` y verifica que compila con cero errores y sin ningún `any` implícito ni explícito.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Proyecto TypeScript inicial configurado con strict: true, noImplicitAny y ejecución limpia en Node* en `~/labs/typescript/m0`. En el [Módulo 1: Uniones, narrowing e interfaces](/curso/typescript/1) tomarás exactamente esta base para construir **Uniones, literales, narrowing e interfaces**.
