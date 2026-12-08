// Capítulo de JavaScript moderno del curso de Angular. Cada salida es la que dio Node v22.23.5 al ejecutar el código (8 dic 2026).
import { LiveCodeConfig } from './codigo-vivo-model';

export const JS_LET_CONST: LiveCodeConfig = {
  title: "let y const: guardar datos",
  steps: [
    { caption: "Línea 1: const guarda el nombre de la tienda. Línea 2: console.log lo muestra en la terminal.", files: [{ name: "ejemplo.js", code: "const tienda = 'Panadería La Espiga';\nconsole.log(tienda);" }], active: "ejemplo.js", highlight: [0, 1], output: { cmd: "node ejemplo.js", lines: ["Panadería La Espiga"] } },
    { caption: "Líneas 2 y 3: let cantidad empieza en 2 y se cambia a 3. La terminal muestra «… 3».", files: [{ name: "ejemplo.js", code: "const tienda = 'Panadería La Espiga';\nlet cantidad = 2;\ncantidad = 3;\nconsole.log(tienda, cantidad);" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["Panadería La Espiga 3"] } },
    { caption: "Línea 2: se intenta cambiar el const tienda. Node se detiene: TypeError: Assignment to constant variable.", files: [{ name: "ejemplo.js", code: "const tienda = 'Panadería La Espiga';\ntienda = 'Otra';\nconsole.log(tienda);" }], active: "ejemplo.js", highlight: [1], output: { cmd: "node ejemplo.js", lines: ["/curso/ejemplo.js:2", "tienda = 'Otra';", "       ^", "", "TypeError: Assignment to constant variable.", "    at Object.<anonymous> (/curso/ejemplo.js:2:8)", "", "Node.js v22.23.5"] } },
    { caption: "Arreglo: lo que cambia usa let (línea 2) y lo que no, const. Línea 3: cantidad + 1 suma a lo que había; sale 3.", files: [{ name: "ejemplo.js", code: "const tienda = 'Panadería La Espiga';\nlet cantidad = 2;\ncantidad = cantidad + 1;\nconsole.log(tienda, cantidad);" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["Panadería La Espiga 3"] } },
  ],
};

export const JS_TEMPLATE: LiveCodeConfig = {
  title: "Template literals: textos con datos adentro",
  steps: [
    { caption: "Línea 3: unir textos con + funciona, pero cada espacio hay que ponerlo a mano.", files: [{ name: "ejemplo.js", code: "const cliente = 'Ana';\nconst total = 5000;\nconsole.log('Hola ' + cliente + ', tu total es ' + total);" }], active: "ejemplo.js", highlight: [2], output: { cmd: "node ejemplo.js", lines: ["Hola Ana, tu total es 5000"] } },
    { caption: "Línea 3: el mismo mensaje con comillas invertidas; cada ${ } pone un dato dentro del texto. La salida no cambia.", files: [{ name: "ejemplo.js", code: "const cliente = 'Ana';\nconst total = 5000;\nconsole.log(`Hola ${cliente}, tu total es ${total}`);" }], active: "ejemplo.js", highlight: [2], output: { cmd: "node ejemplo.js", lines: ["Hola Ana, tu total es 5000"] } },
    { caption: "Líneas 3 y 4: se agrega envio y ${total + envio} hace la cuenta dentro del texto: 8000.", files: [{ name: "ejemplo.js", code: "const cliente = 'Ana';\nconst total = 5000;\nconst envio = 3000;\nconsole.log(`Hola ${cliente}, con envío pagas ${total + envio}`);" }], active: "ejemplo.js", highlight: [2, 3], output: { cmd: "node ejemplo.js", lines: ["Hola Ana, con envío pagas 8000"] } },
  ],
};

export const JS_ARROW: LiveCodeConfig = {
  title: "Funciones flecha (arrow functions)",
  steps: [
    { caption: "Forma clásica: function conIva(precio) { return … }. conIva(2500) da 2975.", files: [{ name: "ejemplo.js", code: "function conIva(precio) {\n  return precio * 1.19;\n}\nconsole.log(conIva(2500));" }], active: "ejemplo.js", highlight: [0, 1, 2], output: { cmd: "node ejemplo.js", lines: ["2975"] } },
    { caption: "Línea 1: la misma función como flecha, sin function, sin llaves y sin return. El resultado sigue en 2975.", files: [{ name: "ejemplo.js", code: "const conIva = (precio) => precio * 1.19;\nconsole.log(conIva(2500));" }], active: "ejemplo.js", highlight: [0], output: { cmd: "node ejemplo.js", lines: ["2975"] } },
    { caption: "Líneas 1 a 4: dos parámetros y varias líneas; ahora sí lleva llaves y return. total(2500, 2) da 5950.", files: [{ name: "ejemplo.js", code: "const total = (precio, cantidad) => {\n  const subtotal = precio * cantidad;\n  return subtotal * 1.19;\n};\nconsole.log(total(2500, 2));" }], active: "ejemplo.js", highlight: [0, 1, 2, 3], output: { cmd: "node ejemplo.js", lines: ["5950"] } },
    { caption: "Líneas 2 y 3: una flecha se pasa como dato a otra función. Angular lo hace así: cantidad.update(n => n + 1).", files: [{ name: "ejemplo.js", code: "const aplicar = (valor, cambio) => cambio(valor);\nconsole.log(aplicar(5, n => n + 1));\nconsole.log(aplicar(5, n => n * 10));" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["6", "50"] } },
  ],
};

export const JS_ARREGLOS: LiveCodeConfig = {
  title: "Arreglos: map, filter, find y reduce",
  steps: [
    { caption: "Línea 1: una lista de tres precios. length dice cuántos hay (3) y precios[0] lee el primero (la cuenta empieza en 0).", files: [{ name: "ejemplo.js", code: "const precios = [2500, 2200, 3000];\nconsole.log(precios.length);\nconsole.log(precios[0]);" }], active: "ejemplo.js", highlight: [0, 1, 2], output: { cmd: "node ejemplo.js", lines: ["3", "2500"] } },
    { caption: "Línea 2: map multiplica cada precio por 1.19 y arma una lista nueva, con IVA.", files: [{ name: "ejemplo.js", code: "const precios = [2500, 2200, 3000];\nconst conIva = precios.map(p => p * 1.19);\nconsole.log(conIva);" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["[ 2975, 2618, 3570 ]"] } },
    { caption: "Línea 2: filter deja los mayores de 2400 (una lista). Línea 3: find devuelve solo el primero que cumple.", files: [{ name: "ejemplo.js", code: "const precios = [2500, 2200, 3000];\nconsole.log(precios.filter(p => p > 2400));\nconsole.log(precios.find(p => p > 2400));" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["[ 2500, 3000 ]", "2500"] } },
    { caption: "Línea 2: reduce empieza en 0 y le suma cada precio: el total es 7700.", files: [{ name: "ejemplo.js", code: "const precios = [2500, 2200, 3000];\nconst total = precios.reduce((suma, p) => suma + p, 0);\nconsole.log(total);" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["7700"] } },
  ],
};

export const JS_DESTRUCTURING: LiveCodeConfig = {
  title: "Destructuring: sacar datos de un objeto o arreglo",
  steps: [
    { caption: "Línea 2: los datos de un objeto se leen con punto: producto.nombre y producto.precio.", files: [{ name: "ejemplo.js", code: "const producto = { nombre: 'Pan de bono', precio: 2500 };\nconsole.log(producto.nombre, producto.precio);" }], active: "ejemplo.js", highlight: [0, 1], output: { cmd: "node ejemplo.js", lines: ["Pan de bono 2500"] } },
    { caption: "Línea 2: { nombre, precio } = producto crea dos constantes en una línea. La salida es la misma.", files: [{ name: "ejemplo.js", code: "const producto = { nombre: 'Pan de bono', precio: 2500 };\nconst { nombre, precio } = producto;\nconsole.log(nombre, precio);" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["Pan de bono 2500"] } },
    { caption: "Línea 2: con un arreglo se usan corchetes y cuenta la posición: el primero y el segundo de la vitrina.", files: [{ name: "ejemplo.js", code: "const vitrina = ['Pan de bono', 'Almojábana', 'Mantecada'];\nconst [primero, segundo] = vitrina;\nconsole.log(primero, segundo);" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["Pan de bono Almojábana"] } },
    { caption: "Línea 2: también en los parámetros: etiqueta recibe el producto entero y toma solo nombre y precio.", files: [{ name: "ejemplo.js", code: "const producto = { nombre: 'Pan de bono', precio: 2500 };\nconst etiqueta = ({ nombre, precio }) => `${nombre}: ${precio}`;\nconsole.log(etiqueta(producto));" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["Pan de bono: 2500"] } },
  ],
};

export const JS_SPREAD: LiveCodeConfig = {
  title: "Spread y rest: los tres puntos (...)",
  steps: [
    { caption: "Línea 2: [...pedido, 'Mantecada'] copia la lista y agrega al final. El pedido original sigue con dos.", files: [{ name: "ejemplo.js", code: "const pedido = ['Pan de bono', 'Almojábana'];\nconst nuevo = [...pedido, 'Mantecada'];\nconsole.log(pedido);\nconsole.log(nuevo);" }], active: "ejemplo.js", highlight: [1, 2, 3], output: { cmd: "node ejemplo.js", lines: ["[ 'Pan de bono', 'Almojábana' ]", "[ 'Pan de bono', 'Almojábana', 'Mantecada' ]"] } },
    { caption: "Línea 2: con objetos, { ...producto, precio: 2700 } copia y cambia el precio. El original sigue en 2500.", files: [{ name: "ejemplo.js", code: "const producto = { nombre: 'Pan de bono', precio: 2500 };\nconst masCaro = { ...producto, precio: 2700 };\nconsole.log(producto);\nconsole.log(masCaro);" }], active: "ejemplo.js", highlight: [1, 2, 3], output: { cmd: "node ejemplo.js", lines: ["{ nombre: 'Pan de bono', precio: 2500 }", "{ nombre: 'Pan de bono', precio: 2700 }"] } },
    { caption: "Línea 1: rest junta en una lista todos los valores que lleguen. sumar acepta dos precios o tres.", files: [{ name: "ejemplo.js", code: "const sumar = (...precios) => precios.reduce((s, p) => s + p, 0);\nconsole.log(sumar(2500, 2200));\nconsole.log(sumar(2500, 2200, 3000));" }], active: "ejemplo.js", highlight: [0], output: { cmd: "node ejemplo.js", lines: ["4700", "7700"] } },
  ],
};

export const JS_OPTIONAL: LiveCodeConfig = {
  title: "Optional chaining (?.) y nullish coalescing (??)",
  steps: [
    { caption: "Línea 2: direccion es null y leer .ciudad adentro rompe el programa: TypeError.", files: [{ name: "ejemplo.js", code: "const pedido = { cliente: 'Ana', direccion: null };\nconsole.log(pedido.direccion.ciudad);" }], active: "ejemplo.js", highlight: [1], output: { cmd: "node ejemplo.js", lines: ["/curso/ejemplo.js:2", "console.log(pedido.direccion.ciudad);", "                             ^", "", "TypeError: Cannot read properties of null (reading 'ciudad')", "    at Object.<anonymous> (/curso/ejemplo.js:2:30)", "", "Node.js v22.23.5"] } },
    { caption: "Línea 2: con ?. antes de ciudad, como direccion es null, da undefined y el programa sigue.", files: [{ name: "ejemplo.js", code: "const pedido = { cliente: 'Ana', direccion: null };\nconsole.log(pedido.direccion?.ciudad);" }], active: "ejemplo.js", highlight: [1], output: { cmd: "node ejemplo.js", lines: ["undefined"] } },
    { caption: "Línea 2: ?? 'Recoge en la tienda' reemplaza el undefined por un texto de respaldo.", files: [{ name: "ejemplo.js", code: "const pedido = { cliente: 'Ana', direccion: null };\nconsole.log(pedido.direccion?.ciudad ?? 'Recoge en la tienda');" }], active: "ejemplo.js", highlight: [1], output: { cmd: "node ejemplo.js", lines: ["Recoge en la tienda"] } },
    { caption: "Un descuento de 0: || lo cambia por 10 porque trata el 0 como «nada»; ?? lo deja en 0, porque 0 sí es un valor.", files: [{ name: "ejemplo.js", code: "const descuento = 0;\nconsole.log(descuento || 10);\nconsole.log(descuento ?? 10);" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["10", "0"] } },
  ],
};

export const JS_MODULOS: LiveCodeConfig = {
  title: "Módulos ESM: import y export",
  steps: [
    { caption: "precios.js comparte IVA y conIva con export. main.js importa conIva y la usa: 2975.", files: [{ name: "package.json", code: "{ \"type\": \"module\" }" }, { name: "precios.js", code: "export const IVA = 0.19;\nexport const conIva = (precio) => precio * (1 + IVA);" }, { name: "main.js", code: "import { conIva } from './precios.js';\nconsole.log(conIva(2500));" }], active: "precios.js", output: { cmd: "node main.js", lines: ["2975"] } },
    { caption: "Línea 1 de main.js: ahora también importa IVA, separado por coma. La terminal muestra 0.19 y 2975.", files: [{ name: "package.json", code: "{ \"type\": \"module\" }" }, { name: "precios.js", code: "export const IVA = 0.19;\nexport const conIva = (precio) => precio * (1 + IVA);" }, { name: "main.js", code: "import { conIva, IVA } from './precios.js';\nconsole.log(IVA);\nconsole.log(conIva(2500));" }], active: "main.js", output: { cmd: "node main.js", lines: ["0.19", "2975"] } },
    { caption: "package.json: \"type\": \"module\" le dice a Node que estos archivos usan import y export. En Angular ya viene configurado.", files: [{ name: "package.json", code: "{ \"type\": \"module\" }" }, { name: "precios.js", code: "export const IVA = 0.19;\nexport const conIva = (precio) => precio * (1 + IVA);" }, { name: "main.js", code: "import { conIva, IVA } from './precios.js';\nconsole.log(IVA);\nconsole.log(conIva(2500));" }], active: "package.json", output: { cmd: "node main.js", lines: ["0.19", "2975"] } },
    { caption: "Línea 1: se importa conDescuento, que precios.js no exporta. Node se detiene antes de ejecutar: SyntaxError.", files: [{ name: "package.json", code: "{ \"type\": \"module\" }" }, { name: "precios.js", code: "export const IVA = 0.19;\nexport const conIva = (precio) => precio * (1 + IVA);" }, { name: "main.js", code: "import { conDescuento } from './precios.js';\nconsole.log(conDescuento(2500));" }], active: "main.js", output: { cmd: "node main.js", lines: ["/curso/main.js:1", "import { conDescuento } from './precios.js';", "         ^^^^^^^^^^^^", "SyntaxError: The requested module './precios.js' does not provide an export named 'conDescuento'", "    at ModuleJob._instantiate (node:internal/modules/esm/module_job:226:21)", "", "Node.js v22.23.5"] } },
  ],
};

export const JS_ASYNC: LiveCodeConfig = {
  title: "Promesas y async/await: esperar sin congelar",
  steps: [
    { caption: "pedirProductos devuelve una promesa que se cumple en 1 segundo. «Esto sale primero» aparece antes que la lista: el programa no se congela.", files: [{ name: "ejemplo.js", code: "const pedirProductos = () =>\n  new Promise((resolver) => setTimeout(() => resolver(['Pan de bono', 'Almojábana']), 1000));\n\nconsole.log('Pidiendo…');\npedirProductos().then((lista) => console.log(lista));\nconsole.log('Esto sale primero');" }], active: "ejemplo.js", highlight: [4, 5], output: { cmd: "node ejemplo.js", lines: ["Pidiendo…", "Esto sale primero", "[ 'Pan de bono', 'Almojábana' ]"] } },
    { caption: "Líneas 4 a 9: con async y await la función espera la lista antes de seguir. Ahora sale en orden.", files: [{ name: "ejemplo.js", code: "const pedirProductos = () =>\n  new Promise((resolver) => setTimeout(() => resolver(['Pan de bono', 'Almojábana']), 1000));\n\nconst main = async () => {\n  console.log('Pidiendo…');\n  const lista = await pedirProductos();\n  console.log(lista);\n};\nmain();" }], active: "ejemplo.js", highlight: [3, 4, 5, 6, 7, 8], output: { cmd: "node ejemplo.js", lines: ["Pidiendo…", "[ 'Pan de bono', 'Almojábana' ]"] } },
    { caption: "Línea 2: ahora la promesa se rechaza con el error «Sin conexión». try/catch lo atrapa y muestra «Falló: Sin conexión».", files: [{ name: "ejemplo.js", code: "const pedirProductos = () =>\n  new Promise((_, rechazar) => setTimeout(() => rechazar(new Error('Sin conexión')), 1000));\n\nconst main = async () => {\n  try {\n    const lista = await pedirProductos();\n    console.log(lista);\n  } catch (error) {\n    console.log('Falló:', error.message);\n  }\n};\nmain();" }], active: "ejemplo.js", highlight: [1, 4, 7, 8], output: { cmd: "node ejemplo.js", lines: ["Falló: Sin conexión"] } },
  ],
};
