// Capítulo de TypeScript del curso de Angular. Cada salida es la real: Node v22.23.5 para ejecutar y TypeScript 6.0.3 (tsc) para revisar tipos (8 dic 2026).
import { LiveCodeConfig } from './codigo-vivo-model';

export const TS_TIPOS: LiveCodeConfig = {
  title: "Tipos básicos e inferencia",
  steps: [
    { caption: "Cada dato lleva su tipo después de los dos puntos: string (texto), number (número) y boolean (sí o no). node ejemplo.ts lo ejecuta.", files: [{ name: "ejemplo.ts", code: "const tienda: string = 'La Espiga';\nconst precio: number = 2500;\nconst abierta: boolean = true;\nconsole.log(tienda, precio, abierta);" }], active: "ejemplo.ts", highlight: [0, 1, 2], output: { cmd: "node ejemplo.ts", lines: ["La Espiga 2500 true"] } },
    { caption: "Línea 2: se guarda el texto 'gratis' en precio, que es number. npx tsc --noEmit revisa los tipos y marca el error TS2322.", files: [{ name: "ejemplo.ts", code: "let precio: number = 2500;\nprecio = 'gratis';" }], active: "ejemplo.ts", highlight: [1], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(2,1): error TS2322: Type 'string' is not assignable to type 'number'."] } },
    { caption: "Línea 1: se quita «: number». Por inferencia TypeScript deduce number del 2500, y el error sigue igual.", files: [{ name: "ejemplo.ts", code: "let precio = 2500;\nprecio = 'gratis';" }], active: "ejemplo.ts", highlight: [0], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(2,1): error TS2322: Type 'string' is not assignable to type 'number'."] } },
    { caption: "Línea 1: number[] es una lista de números. Línea 2: push agrega 3000 al final.", files: [{ name: "ejemplo.ts", code: "const precios: number[] = [2500, 2200];\nprecios.push(3000);\nconsole.log(precios);" }], active: "ejemplo.ts", highlight: [0], output: { cmd: "node ejemplo.ts", lines: ["[ 2500, 2200, 3000 ]"] } },
  ],
};

export const TS_INTERFACE: LiveCodeConfig = {
  title: "interface y type: la forma de un objeto",
  steps: [
    { caption: "Líneas 1 a 4: la interface Producto dice qué datos tiene un producto y de qué tipo. pan cumple esa forma.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  nombre: string;\n  precio: number;\n}\n\nconst pan: Producto = { nombre: 'Pan de bono', precio: 2500 };\nconsole.log(pan.nombre);" }], active: "ejemplo.ts", highlight: [0, 1, 2, 3, 5], output: { cmd: "node ejemplo.ts", lines: ["Pan de bono"] } },
    { caption: "Línea 6: a pan le falta precio. tsc avisa con TS2741: la forma no coincide.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  nombre: string;\n  precio: number;\n}\n\nconst pan: Producto = { nombre: 'Pan de bono' };" }], active: "ejemplo.ts", highlight: [5], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(6,7): error TS2741: Property 'precio' is missing in type '{ nombre: string; }' but required in type 'Producto'."] } },
    { caption: "Línea 4: con ? el dato descripcion es opcional. pan no lo trae y no hay error; ?? muestra el respaldo.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  nombre: string;\n  precio: number;\n  descripcion?: string;\n}\n\nconst pan: Producto = { nombre: 'Pan de bono', precio: 2500 };\nconsole.log(pan.descripcion ?? 'Sin descripción');" }], active: "ejemplo.ts", highlight: [3, 7], output: { cmd: "node ejemplo.ts", lines: ["Sin descripción"] } },
    { caption: "Líneas 1 a 4: la misma forma escrita con type. Funciona igual; type además sirve para uniones (tema 3).", files: [{ name: "ejemplo.ts", code: "type Producto = {\n  nombre: string;\n  precio: number;\n};\n\nconst pan: Producto = { nombre: 'Pan de bono', precio: 2500 };\nconsole.log(pan);" }], active: "ejemplo.ts", highlight: [0, 3], output: { cmd: "node ejemplo.ts", lines: ["{ nombre: 'Pan de bono', precio: 2500 }"] } },
  ],
};

export const TS_UNION: LiveCodeConfig = {
  title: "Tipos unión y tipos literales",
  steps: [
    { caption: "Línea 1: Estado solo acepta uno de tres textos; | se lee «o». Línea 4: horneando está en la lista.", files: [{ name: "ejemplo.ts", code: "type Estado = 'pendiente' | 'horneando' | 'listo';\n\nlet estado: Estado = 'pendiente';\nestado = 'horneando';\nconsole.log(estado);" }], active: "ejemplo.ts", highlight: [0, 2, 3], output: { cmd: "node ejemplo.ts", lines: ["horneando"] } },
    { caption: "Línea 4: 'orneando' no está en la lista. tsc marca el error TS2322.", files: [{ name: "ejemplo.ts", code: "type Estado = 'pendiente' | 'horneando' | 'listo';\n\nlet estado: Estado = 'pendiente';\nestado = 'orneando';" }], active: "ejemplo.ts", highlight: [3], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(4,1): error TS2820: Type '\"orneando\"' is not assignable to type 'Estado'. Did you mean '\"horneando\"'?"] } },
    { caption: "string | null: el cliente puede no venir. La línea 2 revisa null; después, TypeScript sabe que es texto y deja usar toUpperCase.", files: [{ name: "ejemplo.ts", code: "const saludar = (nombre: string | null) => {\n  if (nombre === null) return 'Hola, invitado';\n  return `Hola, ${nombre.toUpperCase()}`;\n};\nconsole.log(saludar(null));\nconsole.log(saludar('ana'));" }], active: "ejemplo.ts", highlight: [0, 1, 2], output: { cmd: "node ejemplo.ts", lines: ["Hola, invitado", "Hola, ANA"] } },
  ],
};

export const TS_CLASES: LiveCodeConfig = {
  title: "Clases: la forma de los componentes y servicios",
  steps: [
    { caption: "La clase Carrito tiene una propiedad (items) y un método (agregar). new Carrito() crea un carrito y agregar le pone un pan.", files: [{ name: "ejemplo.ts", code: "class Carrito {\n  items: string[] = [];\n\n  agregar(item: string) {\n    this.items.push(item);\n  }\n}\n\nconst carrito = new Carrito();\ncarrito.agregar('Pan de bono');\nconsole.log(carrito.items);" }], active: "ejemplo.ts", highlight: [0, 1, 3, 4, 5, 8, 9], output: { cmd: "node ejemplo.ts", lines: ["[ 'Pan de bono' ]"] } },
    { caption: "Líneas 8 a 10: nuevo método cantidad(). this.items es la lista de este carrito; con dos productos da 2.", files: [{ name: "ejemplo.ts", code: "class Carrito {\n  items: string[] = [];\n\n  agregar(item: string) {\n    this.items.push(item);\n  }\n\n  cantidad() {\n    return this.items.length;\n  }\n}\n\nconst carrito = new Carrito();\ncarrito.agregar('Pan de bono');\ncarrito.agregar('Almojábana');\nconsole.log(carrito.cantidad());" }], active: "ejemplo.ts", highlight: [7, 8, 9], output: { cmd: "node ejemplo.ts", lines: ["2"] } },
    { caption: "Línea 2: items ahora es private. Línea 6: tocarlo desde afuera de la clase es el error TS2341.", files: [{ name: "ejemplo.ts", code: "class Carrito {\n  private items: string[] = [];\n}\n\nconst carrito = new Carrito();\ncarrito.items.push('Pan de bono');" }], active: "ejemplo.ts", highlight: [1, 5], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(6,9): error TS2341: Property 'items' is private and only accessible within class 'Carrito'."] } },
    { caption: "Línea 2: readonly, el nombre se da una vez. Línea 6: cambiarlo es el error TS2540.", files: [{ name: "ejemplo.ts", code: "class Tienda {\n  readonly nombre = 'La Espiga';\n}\n\nconst tienda = new Tienda();\ntienda.nombre = 'Otra';" }], active: "ejemplo.ts", highlight: [1, 5], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(6,8): error TS2540: Cannot assign to 'nombre' because it is a read-only property."] } },
  ],
};

export const TS_GENERICOS: LiveCodeConfig = {
  title: "Genéricos: un tipo que se elige al usar",
  steps: [
    { caption: "primero recibe una lista de números y devuelve el primero: 2500. Así escrita solo sirve para números.", files: [{ name: "ejemplo.ts", code: "const primero = (lista: number[]): number | undefined => lista[0];\nconsole.log(primero([2500, 2200]));" }], active: "ejemplo.ts", highlight: [0], output: { cmd: "node ejemplo.ts", lines: ["2500"] } },
    { caption: "Línea 1: con <T>, la misma función sirve para cualquier lista. Línea 3: con textos devuelve 'Pan de bono'.", files: [{ name: "ejemplo.ts", code: "const primero = <T>(lista: T[]): T | undefined => lista[0];\nconsole.log(primero([2500, 2200]));\nconsole.log(primero(['Pan de bono', 'Almojábana']));" }], active: "ejemplo.ts", highlight: [0, 2], output: { cmd: "node ejemplo.ts", lines: ["2500", "Pan de bono"] } },
    { caption: "Línea 2: el primero de una lista de textos es un texto; guardarlo en un number es el error TS2322.", files: [{ name: "ejemplo.ts", code: "const primero = <T>(lista: T[]): T | undefined => lista[0];\nconst nombre: number | undefined = primero(['Pan de bono', 'Almojábana']);" }], active: "ejemplo.ts", highlight: [1], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(2,7): error TS2322: Type 'string | undefined' is not assignable to type 'number | undefined'.", "  Type 'string' is not assignable to type 'number'."] } },
    { caption: "Array<number> es lo mismo que number[], escrito como genérico. Angular escribe así signal<number[]>([]).", files: [{ name: "ejemplo.ts", code: "const precios: Array<number> = [2500, 2200];\nconst nombres: Array<string> = ['Pan de bono', 'Almojábana'];\nconsole.log(precios.length + nombres.length);" }], active: "ejemplo.ts", highlight: [0, 1], output: { cmd: "node ejemplo.ts", lines: ["4"] } },
  ],
};

export const TS_UTILITARIOS: LiveCodeConfig = {
  title: "Tipos utilitarios: Partial, Pick, Omit y Record",
  steps: [
    { caption: "Línea 7: Partial<Producto> vuelve opcionales todos los datos; cambio trae solo el precio y no hay error.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  id: number;\n  nombre: string;\n  precio: number;\n}\n\nconst cambio: Partial<Producto> = { precio: 2700 };\nconsole.log(cambio);" }], active: "ejemplo.ts", highlight: [6], output: { cmd: "node ejemplo.ts", lines: ["{ precio: 2700 }"] } },
    { caption: "Línea 7: Pick toma solo nombre. Línea 8: Omit quita el id, porque un producto nuevo todavía no lo tiene.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  id: number;\n  nombre: string;\n  precio: number;\n}\n\nconst etiqueta: Pick<Producto, 'nombre'> = { nombre: 'Pan de bono' };\nconst nuevo: Omit<Producto, 'id'> = { nombre: 'Almojábana', precio: 2200 };\nconsole.log(etiqueta, nuevo);" }], active: "ejemplo.ts", highlight: [6, 7], output: { cmd: "node ejemplo.ts", lines: ["{ nombre: 'Pan de bono' } { nombre: 'Almojábana', precio: 2200 }"] } },
    { caption: "Record<string, number>: cada clave es un texto y cada valor un número. precios['almojabana'] da 2200.", files: [{ name: "ejemplo.ts", code: "const precios: Record<string, number> = {\n  pandebono: 2500,\n  almojabana: 2200,\n};\nconsole.log(precios['almojabana']);" }], active: "ejemplo.ts", highlight: [0], output: { cmd: "node ejemplo.ts", lines: ["2200"] } },
    { caption: "Línea 7: con Omit<Producto, 'id'>, escribir id es el error TS2353: ese dato no existe en el tipo.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  id: number;\n  nombre: string;\n  precio: number;\n}\n\nconst nuevo: Omit<Producto, 'id'> = { id: 1, nombre: 'Almojábana', precio: 2200 };" }], active: "ejemplo.ts", highlight: [6], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(7,39): error TS2353: Object literal may only specify known properties, and 'id' does not exist in type 'Omit<Producto, \"id\">'."] } },
  ],
};

export const TS_DECORADORES: LiveCodeConfig = {
  title: "Decoradores: la @ de @Component",
  steps: [
    { caption: "@registrar encima de una clase ejecuta la función registrar con esa clase. Al cargar el archivo sale una línea por cada clase.", files: [{ name: "ejemplo.ts", code: "function registrar(clase: Function, contexto: ClassDecoratorContext) {\n  console.log(`Registrada: ${String(contexto.name)}`);\n}\n\n@registrar\nclass Producto {}\n\n@registrar\nclass Carrito {}" }], active: "ejemplo.ts", highlight: [0, 1, 2, 4, 7], output: { cmd: "npx tsc --target es2022 ejemplo.ts && node ejemplo.js", lines: ["Registrada: Producto", "Registrada: Carrito"] } },
    { caption: "Línea 7: un decorador con configuración. componente({ selector }) devuelve el decorador; así funciona @Component de Angular.", files: [{ name: "ejemplo.ts", code: "function componente(config: { selector: string }) {\n  return (clase: Function, contexto: ClassDecoratorContext) => {\n    console.log(`${String(contexto.name)} se usa como <${config.selector}>`);\n  };\n}\n\n@componente({ selector: 'app-saludo' })\nclass Saludo {}" }], active: "ejemplo.ts", highlight: [0, 6], output: { cmd: "npx tsc --target es2022 ejemplo.ts && node ejemplo.js", lines: ["Saludo se usa como <app-saludo>"] } },
  ],
};

export const TS_ASYNC: LiveCodeConfig = {
  title: "async/await con tipos: Promise<T>",
  steps: [
    { caption: "Línea 6: Promise<Producto[]> promete una lista de productos. Con await llega la lista y se muestra el nombre del primero.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  nombre: string;\n  precio: number;\n}\n\nconst pedirProductos = async (): Promise<Producto[]> => {\n  return [{ nombre: 'Pan de bono', precio: 2500 }];\n};\n\nconst main = async () => {\n  const lista = await pedirProductos();\n  console.log(lista[0].nombre);\n};\nmain();" }], active: "ejemplo.ts", highlight: [5, 10, 11], output: { cmd: "node ejemplo.ts", lines: ["Pan de bono"] } },
    { caption: "Línea 12: nombr está mal escrito. Como el tipo se conoce, tsc lo encuentra antes de ejecutar: TS2551.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  nombre: string;\n  precio: number;\n}\n\nconst pedirProductos = async (): Promise<Producto[]> => {\n  return [{ nombre: 'Pan de bono', precio: 2500 }];\n};\n\nconst main = async () => {\n  const lista = await pedirProductos();\n  console.log(lista[0].nombr);\n};" }], active: "ejemplo.ts", highlight: [11], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(12,24): error TS2551: Property 'nombr' does not exist on type 'Producto'. Did you mean 'nombre'?"] } },
  ],
};
