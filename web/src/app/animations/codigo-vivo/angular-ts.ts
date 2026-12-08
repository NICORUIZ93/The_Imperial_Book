// Capítulo de TypeScript del curso de Angular. Cada salida es la real: Node v22.23.5 para ejecutar y TypeScript 6.0.3 (tsc) para revisar tipos (8 dic 2026).
import { LiveCodeConfig } from './codigo-vivo-model';

export const TS_TIPOS: LiveCodeConfig = {
  title: "Tipos básicos e inferencia",
  steps: [
    { caption: "TypeScript es JavaScript con tipos: después de : se dice qué guarda cada dato. Node ejecuta el archivo .ts directo.", files: [{ name: "ejemplo.ts", code: "const tienda: string = 'La Espiga';\nconst precio: number = 2500;\nconst abierta: boolean = true;\nconsole.log(tienda, precio, abierta);" }], active: "ejemplo.ts", highlight: [0, 1, 2], output: { cmd: "node ejemplo.ts", lines: ["La Espiga 2500 true"] } },
    { caption: "El tipo protege: guardar un texto donde va un número es un error. tsc lo encuentra antes de ejecutar.", files: [{ name: "ejemplo.ts", code: "let precio: number = 2500;\nprecio = 'gratis';" }], active: "ejemplo.ts", highlight: [1], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(2,1): error TS2322: Type 'string' is not assignable to type 'number'."] } },
    { caption: "Inferencia: si das el valor al crear, TypeScript deduce el tipo solo. Aquí sabe que precio es number sin escribirlo.", files: [{ name: "ejemplo.ts", code: "let precio = 2500;\nprecio = 'gratis';" }], active: "ejemplo.ts", highlight: [0], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(2,1): error TS2322: Type 'string' is not assignable to type 'number'."] } },
    { caption: "Un arreglo de un tipo: number[] es «lista de números».", files: [{ name: "ejemplo.ts", code: "const precios: number[] = [2500, 4200];\nprecios.push(3000);\nconsole.log(precios);" }], active: "ejemplo.ts", highlight: [0], output: { cmd: "node ejemplo.ts", lines: ["[ 2500, 4200, 3000 ]"] } },
  ],
};

export const TS_INTERFACE: LiveCodeConfig = {
  title: "interface y type: la forma de un objeto",
  steps: [
    { caption: "Una interface describe la forma de un objeto: qué datos tiene y de qué tipo.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  nombre: string;\n  precio: number;\n}\n\nconst pan: Producto = { nombre: 'Pan de bono', precio: 2500 };\nconsole.log(pan.nombre);" }], active: "ejemplo.ts", highlight: [0, 1, 2, 3, 5], output: { cmd: "node ejemplo.ts", lines: ["Pan de bono"] } },
    { caption: "Si falta un dato, tsc avisa: la forma no coincide.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  nombre: string;\n  precio: number;\n}\n\nconst pan: Producto = { nombre: 'Pan de bono' };" }], active: "ejemplo.ts", highlight: [5], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(6,7): error TS2741: Property 'precio' is missing in type '{ nombre: string; }' but required in type 'Producto'."] } },
    { caption: "Con ? un dato es opcional: puede estar o no.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  nombre: string;\n  precio: number;\n  descripcion?: string;\n}\n\nconst pan: Producto = { nombre: 'Pan de bono', precio: 2500 };\nconsole.log(pan.descripcion ?? 'Sin descripción');" }], active: "ejemplo.ts", highlight: [3, 7], output: { cmd: "node ejemplo.ts", lines: ["Sin descripción"] } },
    { caption: "type hace lo mismo con otra escritura, y además sirve para uniones (siguiente tema). En Angular se usan los dos.", files: [{ name: "ejemplo.ts", code: "type Producto = {\n  nombre: string;\n  precio: number;\n};\n\nconst pan: Producto = { nombre: 'Pan de bono', precio: 2500 };\nconsole.log(pan);" }], active: "ejemplo.ts", highlight: [0, 3], output: { cmd: "node ejemplo.ts", lines: ["{ nombre: 'Pan de bono', precio: 2500 }"] } },
  ],
};

export const TS_UNION: LiveCodeConfig = {
  title: "Tipos unión y tipos literales",
  steps: [
    { caption: "Un tipo unión acepta una cosa u otra: | se lee «o». Aquí el estado solo puede ser uno de tres textos.", files: [{ name: "ejemplo.ts", code: "type Estado = 'pendiente' | 'enviado' | 'entregado';\n\nlet estado: Estado = 'pendiente';\nestado = 'enviado';\nconsole.log(estado);" }], active: "ejemplo.ts", highlight: [0, 2, 3], output: { cmd: "node ejemplo.ts", lines: ["enviado"] } },
    { caption: "Un texto que no está en la lista es un error: así no se escribe mal un estado.", files: [{ name: "ejemplo.ts", code: "type Estado = 'pendiente' | 'enviado' | 'entregado';\n\nlet estado: Estado = 'pendiente';\nestado = 'enviadoo';" }], active: "ejemplo.ts", highlight: [3], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(4,1): error TS2820: Type '\"enviadoo\"' is not assignable to type 'Estado'. Did you mean '\"enviado\"'?"] } },
    { caption: "Un dato que puede no estar: string | null. Antes de usarlo se revisa con if, y TypeScript sabe que adentro ya no es null.", files: [{ name: "ejemplo.ts", code: "const saludar = (nombre: string | null) => {\n  if (nombre === null) return 'Hola, invitado';\n  return `Hola, ${nombre.toUpperCase()}`;\n};\nconsole.log(saludar(null));\nconsole.log(saludar('ana'));" }], active: "ejemplo.ts", highlight: [0, 1, 2], output: { cmd: "node ejemplo.ts", lines: ["Hola, invitado", "Hola, ANA"] } },
  ],
};

export const TS_CLASES: LiveCodeConfig = {
  title: "Clases: la forma de los componentes y servicios",
  steps: [
    { caption: "Una clase es un molde: define datos (propiedades) y acciones (métodos). new crea un objeto con ese molde.", files: [{ name: "ejemplo.ts", code: "class Carrito {\n  items: string[] = [];\n\n  agregar(item: string) {\n    this.items.push(item);\n  }\n}\n\nconst carrito = new Carrito();\ncarrito.agregar('Pan');\nconsole.log(carrito.items);" }], active: "ejemplo.ts", highlight: [0, 1, 3, 4, 5, 8, 9], output: { cmd: "node ejemplo.ts", lines: ["[ 'Pan' ]"] } },
    { caption: "this es «este objeto»: dentro de un método se usa para leer y cambiar sus propiedades.", files: [{ name: "ejemplo.ts", code: "class Carrito {\n  items: string[] = [];\n\n  agregar(item: string) {\n    this.items.push(item);\n  }\n\n  cantidad() {\n    return this.items.length;\n  }\n}\n\nconst carrito = new Carrito();\ncarrito.agregar('Pan');\ncarrito.agregar('Leche');\nconsole.log(carrito.cantidad());" }], active: "ejemplo.ts", highlight: [7, 8, 9], output: { cmd: "node ejemplo.ts", lines: ["2"] } },
    { caption: "private: solo la clase puede tocar ese dato. Desde afuera es un error. Así se protege el estado de un servicio.", files: [{ name: "ejemplo.ts", code: "class Carrito {\n  private items: string[] = [];\n}\n\nconst carrito = new Carrito();\ncarrito.items.push('Pan');" }], active: "ejemplo.ts", highlight: [1, 5], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(6,9): error TS2341: Property 'items' is private and only accessible within class 'Carrito'."] } },
    { caption: "readonly: se da una vez y no cambia. Angular lo usa en las propiedades que no deben reemplazarse.", files: [{ name: "ejemplo.ts", code: "class Tienda {\n  readonly nombre = 'La Espiga';\n}\n\nconst tienda = new Tienda();\ntienda.nombre = 'Otra';" }], active: "ejemplo.ts", highlight: [1, 5], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(6,8): error TS2540: Cannot assign to 'nombre' because it is a read-only property."] } },
  ],
};

export const TS_GENERICOS: LiveCodeConfig = {
  title: "Genéricos: un tipo que se elige al usar",
  steps: [
    { caption: "Esta función devuelve el primer elemento de una lista de números. Solo sirve para números.", files: [{ name: "ejemplo.ts", code: "const primero = (lista: number[]): number | undefined => lista[0];\nconsole.log(primero([2500, 4200]));" }], active: "ejemplo.ts", highlight: [0], output: { cmd: "node ejemplo.ts", lines: ["2500"] } },
    { caption: "Con un genérico <T>, la misma función sirve para cualquier tipo: T es «el tipo que tenga la lista».", files: [{ name: "ejemplo.ts", code: "const primero = <T>(lista: T[]): T | undefined => lista[0];\nconsole.log(primero([2500, 4200]));\nconsole.log(primero(['Pan', 'Leche']));" }], active: "ejemplo.ts", highlight: [0, 2], output: { cmd: "node ejemplo.ts", lines: ["2500", "Pan"] } },
    { caption: "TypeScript recuerda el tipo: el primero de una lista de textos es un texto, así que no deja guardarlo como número.", files: [{ name: "ejemplo.ts", code: "const primero = <T>(lista: T[]): T | undefined => lista[0];\nconst nombre: number | undefined = primero(['Pan', 'Leche']);" }], active: "ejemplo.ts", highlight: [1], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(2,7): error TS2322: Type 'string | undefined' is not assignable to type 'number | undefined'.", "  Type 'string' is not assignable to type 'number'."] } },
    { caption: "Angular usa genéricos todo el tiempo: signal<number[]>([]) es un signal que guarda una lista de números. Array<T> es otro ejemplo.", files: [{ name: "ejemplo.ts", code: "const precios: Array<number> = [2500, 4200];\nconst nombres: Array<string> = ['Pan', 'Leche'];\nconsole.log(precios.length + nombres.length);" }], active: "ejemplo.ts", highlight: [0, 1], output: { cmd: "node ejemplo.ts", lines: ["4"] } },
  ],
};

export const TS_UTILITARIOS: LiveCodeConfig = {
  title: "Tipos utilitarios: Partial, Pick, Omit y Record",
  steps: [
    { caption: "Partial<T> vuelve opcionales todos los datos. Sirve para enviar solo lo que cambió.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  id: number;\n  nombre: string;\n  precio: number;\n}\n\nconst cambio: Partial<Producto> = { precio: 2700 };\nconsole.log(cambio);" }], active: "ejemplo.ts", highlight: [6], output: { cmd: "node ejemplo.ts", lines: ["{ precio: 2700 }"] } },
    { caption: "Pick<T, ...> toma solo algunos datos; Omit<T, ...> quita algunos. Aquí, un producto nuevo todavía no tiene id.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  id: number;\n  nombre: string;\n  precio: number;\n}\n\nconst etiqueta: Pick<Producto, 'nombre'> = { nombre: 'Pan' };\nconst nuevo: Omit<Producto, 'id'> = { nombre: 'Leche', precio: 4200 };\nconsole.log(etiqueta, nuevo);" }], active: "ejemplo.ts", highlight: [6, 7], output: { cmd: "node ejemplo.ts", lines: ["{ nombre: 'Pan' } { nombre: 'Leche', precio: 4200 }"] } },
    { caption: "Record<K, V> es un objeto con claves de un tipo y valores de otro: aquí, el precio de cada producto por su nombre.", files: [{ name: "ejemplo.ts", code: "const precios: Record<string, number> = {\n  pan: 2500,\n  leche: 4200,\n};\nconsole.log(precios['leche']);" }], active: "ejemplo.ts", highlight: [0], output: { cmd: "node ejemplo.ts", lines: ["4200"] } },
    { caption: "Omit sí protege: poner id en un producto nuevo es un error.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  id: number;\n  nombre: string;\n  precio: number;\n}\n\nconst nuevo: Omit<Producto, 'id'> = { id: 1, nombre: 'Leche', precio: 4200 };" }], active: "ejemplo.ts", highlight: [6], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(7,39): error TS2353: Object literal may only specify known properties, and 'id' does not exist in type 'Omit<Producto, \"id\">'."] } },
  ],
};

export const TS_DECORADORES: LiveCodeConfig = {
  title: "Decoradores: la @ de @Component",
  steps: [
    { caption: "Un decorador es una función que se pone encima de una clase con @ y le agrega algo. Este escribe el nombre de la clase al cargarla.", files: [{ name: "ejemplo.ts", code: "function registrar(clase: Function, contexto: ClassDecoratorContext) {\n  console.log(`Registrada: ${String(contexto.name)}`);\n}\n\n@registrar\nclass Producto {}\n\n@registrar\nclass Carrito {}" }], active: "ejemplo.ts", highlight: [0, 1, 2, 4, 7], output: { cmd: "npx tsc --target es2022 ejemplo.ts && node ejemplo.js", lines: ["Registrada: Producto", "Registrada: Carrito"] } },
    { caption: "@Component es un decorador de Angular: le dice que esa clase es un componente y le pasa su selector y su HTML.", files: [{ name: "ejemplo.ts", code: "function componente(config: { selector: string }) {\n  return (clase: Function, contexto: ClassDecoratorContext) => {\n    console.log(`${String(contexto.name)} se usa como <${config.selector}>`);\n  };\n}\n\n@componente({ selector: 'app-saludo' })\nclass Saludo {}" }], active: "ejemplo.ts", highlight: [0, 6], output: { cmd: "npx tsc --target es2022 ejemplo.ts && node ejemplo.js", lines: ["Saludo se usa como <app-saludo>"] } },
  ],
};

export const TS_ASYNC: LiveCodeConfig = {
  title: "async/await con tipos: Promise<T>",
  steps: [
    { caption: "Una función async devuelve una Promise<T>: T es lo que va a llegar. Aquí, una lista de productos.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  nombre: string;\n  precio: number;\n}\n\nconst pedirProductos = async (): Promise<Producto[]> => {\n  return [{ nombre: 'Pan de bono', precio: 2500 }];\n};\n\nconst main = async () => {\n  const lista = await pedirProductos();\n  console.log(lista[0].nombre);\n};\nmain();" }], active: "ejemplo.ts", highlight: [5, 10, 11], output: { cmd: "node ejemplo.ts", lines: ["Pan de bono"] } },
    { caption: "Como el tipo se conoce, un dato mal escrito se descubre antes de ejecutar.", files: [{ name: "ejemplo.ts", code: "interface Producto {\n  nombre: string;\n  precio: number;\n}\n\nconst pedirProductos = async (): Promise<Producto[]> => {\n  return [{ nombre: 'Pan de bono', precio: 2500 }];\n};\n\nconst main = async () => {\n  const lista = await pedirProductos();\n  console.log(lista[0].nombr);\n};" }], active: "ejemplo.ts", highlight: [11], output: { cmd: "npx tsc --noEmit ejemplo.ts", lines: ["ejemplo.ts(12,24): error TS2551: Property 'nombr' does not exist on type 'Producto'. Did you mean 'nombre'?"] } },
  ],
};
