// Capítulo de JavaScript moderno del curso de Angular. Cada salida es la que dio Node v22.23.5 al ejecutar el código (8 dic 2026).
import { LiveCodeConfig } from './codigo-vivo-model';

export const JS_LET_CONST: LiveCodeConfig = {
  title: "let y const: guardar datos",
  steps: [
    { caption: "const guarda un valor que no va a cambiar. console.log lo muestra en la terminal; node ejemplo.js ejecuta el archivo.", files: [{ name: "ejemplo.js", code: "const tienda = 'Panadería La Espiga';\nconsole.log(tienda);" }], active: "ejemplo.js", highlight: [0, 1], output: { cmd: "node ejemplo.js", lines: ["Panadería La Espiga"] } },
    { caption: "let guarda un valor que sí puede cambiar: aquí la cantidad sube de 2 a 3.", files: [{ name: "ejemplo.js", code: "const tienda = 'Panadería La Espiga';\nlet cantidad = 2;\ncantidad = 3;\nconsole.log(tienda, cantidad);" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["Panadería La Espiga 3"] } },
    { caption: "Cambiar un const es un error. Node se detiene y dice cuál: «Assignment to constant variable» (asignación a una constante).", files: [{ name: "ejemplo.js", code: "const tienda = 'Panadería La Espiga';\ntienda = 'Otra';\nconsole.log(tienda);" }], active: "ejemplo.js", highlight: [1], output: { cmd: "node ejemplo.js", lines: ["/curso/ejemplo.js:2", "tienda = 'Otra';", "       ^", "", "TypeError: Assignment to constant variable.", "    at Object.<anonymous> (/curso/ejemplo.js:2:8)", "", "Node.js v22.23.5"] } },
    { caption: "La regla: usa const siempre, y let solo cuando el valor tenga que cambiar. var es la forma vieja: no la uses.", files: [{ name: "ejemplo.js", code: "const tienda = 'Panadería La Espiga';\nlet cantidad = 2;\ncantidad = cantidad + 1;\nconsole.log(tienda, cantidad);" }], active: "ejemplo.js", highlight: [0, 1, 2], output: { cmd: "node ejemplo.js", lines: ["Panadería La Espiga 3"] } },
  ],
};

export const JS_TEMPLATE: LiveCodeConfig = {
  title: "Template literals: textos con datos adentro",
  steps: [
    { caption: "Unir textos con + funciona, pero es fácil olvidar un espacio.", files: [{ name: "ejemplo.js", code: "const nombre = 'Ana';\nconst total = 5000;\nconsole.log('Hola ' + nombre + ', tu total es ' + total);" }], active: "ejemplo.js", highlight: [2], output: { cmd: "node ejemplo.js", lines: ["Hola Ana, tu total es 5000"] } },
    { caption: "Con comillas invertidas (`) el dato va dentro del texto con ${ }. Es un template literal.", files: [{ name: "ejemplo.js", code: "const nombre = 'Ana';\nconst total = 5000;\nconsole.log(`Hola ${nombre}, tu total es ${total}`);" }], active: "ejemplo.js", highlight: [2], output: { cmd: "node ejemplo.js", lines: ["Hola Ana, tu total es 5000"] } },
    { caption: "Dentro de ${ } cabe cualquier cuenta: aquí, el total con el envío.", files: [{ name: "ejemplo.js", code: "const nombre = 'Ana';\nconst total = 5000;\nconst envio = 3000;\nconsole.log(`Hola ${nombre}, con envío pagas ${total + envio}`);" }], active: "ejemplo.js", highlight: [2, 3], output: { cmd: "node ejemplo.js", lines: ["Hola Ana, con envío pagas 8000"] } },
  ],
};

export const JS_ARROW: LiveCodeConfig = {
  title: "Funciones flecha (arrow functions)",
  steps: [
    { caption: "Una función guarda unos pasos para usarlos muchas veces. Así se escribe la forma clásica.", files: [{ name: "ejemplo.js", code: "function conIva(precio) {\n  return precio * 1.19;\n}\nconsole.log(conIva(2500));" }], active: "ejemplo.js", highlight: [0, 1, 2], output: { cmd: "node ejemplo.js", lines: ["2975"] } },
    { caption: "La misma función como flecha: const, el nombre, (parámetros) => resultado. Si es una sola línea, no lleva return ni llaves.", files: [{ name: "ejemplo.js", code: "const conIva = (precio) => precio * 1.19;\nconsole.log(conIva(2500));" }], active: "ejemplo.js", highlight: [0], output: { cmd: "node ejemplo.js", lines: ["2975"] } },
    { caption: "Con varias líneas sí lleva llaves y return. Este ejemplo usa dos parámetros.", files: [{ name: "ejemplo.js", code: "const total = (precio, cantidad) => {\n  const subtotal = precio * cantidad;\n  return subtotal * 1.19;\n};\nconsole.log(total(2500, 2));" }], active: "ejemplo.js", highlight: [0, 1, 2, 3], output: { cmd: "node ejemplo.js", lines: ["5950"] } },
    { caption: "Las flechas se pasan como dato a otras funciones. Angular las usa todo el tiempo: count.update(n => n + 1).", files: [{ name: "ejemplo.js", code: "const aplicar = (valor, cambio) => cambio(valor);\nconsole.log(aplicar(5, n => n + 1));\nconsole.log(aplicar(5, n => n * 10));" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["6", "50"] } },
  ],
};

export const JS_ARREGLOS: LiveCodeConfig = {
  title: "Arreglos: map, filter, find y reduce",
  steps: [
    { caption: "Un arreglo es una lista. Se cuenta con length y se lee por posición, empezando en 0.", files: [{ name: "ejemplo.js", code: "const precios = [2500, 4200, 3000];\nconsole.log(precios.length);\nconsole.log(precios[0]);" }], active: "ejemplo.js", highlight: [0, 1, 2], output: { cmd: "node ejemplo.js", lines: ["3", "2500"] } },
    { caption: "map crea una lista nueva cambiando cada elemento: aquí, cada precio con IVA.", files: [{ name: "ejemplo.js", code: "const precios = [2500, 4200, 3000];\nconst conIva = precios.map(p => p * 1.19);\nconsole.log(conIva);" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["[ 2975, 4998, 3570 ]"] } },
    { caption: "filter deja solo los que cumplen la condición; find devuelve el primero que la cumple.", files: [{ name: "ejemplo.js", code: "const precios = [2500, 4200, 3000];\nconsole.log(precios.filter(p => p > 2800));\nconsole.log(precios.find(p => p > 2800));" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["[ 4200, 3000 ]", "4200"] } },
    { caption: "reduce junta todo en un solo valor: aquí, la suma. Empieza en 0 y va sumando cada precio.", files: [{ name: "ejemplo.js", code: "const precios = [2500, 4200, 3000];\nconst total = precios.reduce((suma, p) => suma + p, 0);\nconsole.log(total);" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["9700"] } },
  ],
};

export const JS_DESTRUCTURING: LiveCodeConfig = {
  title: "Destructuring: sacar datos de un objeto o arreglo",
  steps: [
    { caption: "Un objeto agrupa datos con nombre. Se leen con punto: producto.nombre.", files: [{ name: "ejemplo.js", code: "const producto = { nombre: 'Pan de bono', precio: 2500 };\nconsole.log(producto.nombre, producto.precio);" }], active: "ejemplo.js", highlight: [0, 1], output: { cmd: "node ejemplo.js", lines: ["Pan de bono 2500"] } },
    { caption: "Destructuring saca varios datos en una línea: { nombre, precio } crea dos constantes con esos valores.", files: [{ name: "ejemplo.js", code: "const producto = { nombre: 'Pan de bono', precio: 2500 };\nconst { nombre, precio } = producto;\nconsole.log(nombre, precio);" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["Pan de bono 2500"] } },
    { caption: "En un arreglo se sacan por posición, con corchetes.", files: [{ name: "ejemplo.js", code: "const colores = ['rojo', 'verde', 'azul'];\nconst [primero, segundo] = colores;\nconsole.log(primero, segundo);" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["rojo verde"] } },
    { caption: "También en los parámetros de una función: recibe el objeto y toma solo lo que necesita.", files: [{ name: "ejemplo.js", code: "const producto = { nombre: 'Pan de bono', precio: 2500 };\nconst etiqueta = ({ nombre, precio }) => `${nombre}: ${precio}`;\nconsole.log(etiqueta(producto));" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["Pan de bono: 2500"] } },
  ],
};

export const JS_SPREAD: LiveCodeConfig = {
  title: "Spread y rest: los tres puntos (...)",
  steps: [
    { caption: "Spread (...) copia los elementos de un arreglo dentro de otro nuevo. La lista original no cambia.", files: [{ name: "ejemplo.js", code: "const lista = ['pan', 'leche'];\nconst nueva = [...lista, 'huevos'];\nconsole.log(lista);\nconsole.log(nueva);" }], active: "ejemplo.js", highlight: [1, 2, 3], output: { cmd: "node ejemplo.js", lines: ["[ 'pan', 'leche' ]", "[ 'pan', 'leche', 'huevos' ]"] } },
    { caption: "Con objetos copia todos los datos y deja cambiar algunos. Así se actualizan los signals de Angular: con una copia, sin tocar el original.", files: [{ name: "ejemplo.js", code: "const producto = { nombre: 'Pan de bono', precio: 2500 };\nconst caro = { ...producto, precio: 2700 };\nconsole.log(producto);\nconsole.log(caro);" }], active: "ejemplo.js", highlight: [1, 2, 3], output: { cmd: "node ejemplo.js", lines: ["{ nombre: 'Pan de bono', precio: 2500 }", "{ nombre: 'Pan de bono', precio: 2700 }"] } },
    { caption: "Rest es lo contrario: en los parámetros, ...numeros recibe todos los valores como un arreglo.", files: [{ name: "ejemplo.js", code: "const sumar = (...numeros) => numeros.reduce((s, n) => s + n, 0);\nconsole.log(sumar(1, 2));\nconsole.log(sumar(1, 2, 3, 4));" }], active: "ejemplo.js", highlight: [0], output: { cmd: "node ejemplo.js", lines: ["3", "10"] } },
  ],
};

export const JS_OPTIONAL: LiveCodeConfig = {
  title: "Optional chaining (?.) y nullish coalescing (??)",
  steps: [
    { caption: "Leer un dato dentro de algo que no existe rompe el programa: perfil es null.", files: [{ name: "ejemplo.js", code: "const usuario = { nombre: 'Ana', perfil: null };\nconsole.log(usuario.perfil.ciudad);" }], active: "ejemplo.js", highlight: [1], output: { cmd: "node ejemplo.js", lines: ["/curso/ejemplo.js:2", "console.log(usuario.perfil.ciudad);", "                           ^", "", "TypeError: Cannot read properties of null (reading 'ciudad')", "    at Object.<anonymous> (/curso/ejemplo.js:2:28)", "", "Node.js v22.23.5"] } },
    { caption: "?. (optional chaining) pregunta primero: si perfil no existe, da undefined en vez de romperse.", files: [{ name: "ejemplo.js", code: "const usuario = { nombre: 'Ana', perfil: null };\nconsole.log(usuario.perfil?.ciudad);" }], active: "ejemplo.js", highlight: [1], output: { cmd: "node ejemplo.js", lines: ["undefined"] } },
    { caption: "?? (nullish coalescing) da un valor de respaldo cuando lo de la izquierda es null o undefined.", files: [{ name: "ejemplo.js", code: "const usuario = { nombre: 'Ana', perfil: null };\nconsole.log(usuario.perfil?.ciudad ?? 'Sin ciudad');" }], active: "ejemplo.js", highlight: [1], output: { cmd: "node ejemplo.js", lines: ["Sin ciudad"] } },
    { caption: "La diferencia con ||: || cambia también el 0 y el texto vacío; ?? solo cambia null y undefined.", files: [{ name: "ejemplo.js", code: "const descuento = 0;\nconsole.log(descuento || 10);\nconsole.log(descuento ?? 10);" }], active: "ejemplo.js", highlight: [1, 2], output: { cmd: "node ejemplo.js", lines: ["10", "0"] } },
  ],
};

export const JS_MODULOS: LiveCodeConfig = {
  title: "Módulos ESM: import y export",
  steps: [
    { caption: "Un módulo es un archivo que comparte lo que quiere con export. Este exporta una constante y una función.", files: [{ name: "package.json", code: "{ \"type\": \"module\" }" }, { name: "precios.js", code: "export const IVA = 0.19;\nexport const conIva = (precio) => precio * (1 + IVA);" }, { name: "main.js", code: "import { conIva } from './precios.js';\nconsole.log(conIva(2500));" }], active: "precios.js", output: { cmd: "node main.js", lines: ["2975"] } },
    { caption: "Otro archivo lo trae con import { … } from y la ruta. Angular funciona así: cada componente importa lo que usa.", files: [{ name: "package.json", code: "{ \"type\": \"module\" }" }, { name: "precios.js", code: "export const IVA = 0.19;\nexport const conIva = (precio) => precio * (1 + IVA);" }, { name: "main.js", code: "import { conIva, IVA } from './precios.js';\nconsole.log(IVA);\nconsole.log(conIva(2500));" }], active: "main.js", output: { cmd: "node main.js", lines: ["0.19", "2975"] } },
    { caption: "En Node, \"type\": \"module\" en package.json dice que los archivos usan import y export. En Angular ya viene listo.", files: [{ name: "package.json", code: "{ \"type\": \"module\" }" }, { name: "precios.js", code: "export const IVA = 0.19;\nexport const conIva = (precio) => precio * (1 + IVA);" }, { name: "main.js", code: "import { conIva, IVA } from './precios.js';\nconsole.log(IVA);\nconsole.log(conIva(2500));" }], active: "package.json", output: { cmd: "node main.js", lines: ["0.19", "2975"] } },
    { caption: "Si importas algo que el otro archivo no exporta, Node se detiene antes de ejecutar y dice qué falta.", files: [{ name: "package.json", code: "{ \"type\": \"module\" }" }, { name: "precios.js", code: "export const IVA = 0.19;\nexport const conIva = (precio) => precio * (1 + IVA);" }, { name: "main.js", code: "import { conDescuento } from './precios.js';\nconsole.log(conDescuento(2500));" }], active: "main.js", output: { cmd: "node main.js", lines: ["/curso/main.js:1", "import { conDescuento } from './precios.js';", "         ^^^^^^^^^^^^", "SyntaxError: The requested module './precios.js' does not provide an export named 'conDescuento'", "    at ModuleJob._instantiate (node:internal/modules/esm/module_job:226:21)", "", "Node.js v22.23.5"] } },
  ],
};

export const JS_ASYNC: LiveCodeConfig = {
  title: "Promesas y async/await: esperar sin congelar",
  steps: [
    { caption: "Pedir datos a un servidor tarda. Una Promesa es «te aviso cuando termine». Aquí se simula un pedido que tarda 1 segundo.", files: [{ name: "ejemplo.js", code: "const pedirProductos = () =>\n  new Promise((resolver) => setTimeout(() => resolver(['Pan', 'Leche']), 1000));\n\nconsole.log('Pidiendo…');\npedirProductos().then((lista) => console.log(lista));\nconsole.log('Esto sale primero');" }], active: "ejemplo.js", highlight: [4, 5], output: { cmd: "node ejemplo.js", lines: ["Pidiendo…", "Esto sale primero", "[ 'Pan', 'Leche' ]"] } },
    { caption: "async y await hacen lo mismo pero se leen de arriba hacia abajo: await espera la respuesta antes de seguir.", files: [{ name: "ejemplo.js", code: "const pedirProductos = () =>\n  new Promise((resolver) => setTimeout(() => resolver(['Pan', 'Leche']), 1000));\n\nconst main = async () => {\n  console.log('Pidiendo…');\n  const lista = await pedirProductos();\n  console.log(lista);\n};\nmain();" }], active: "ejemplo.js", highlight: [3, 4, 5, 6, 7, 8], output: { cmd: "node ejemplo.js", lines: ["Pidiendo…", "[ 'Pan', 'Leche' ]"] } },
    { caption: "Si el pedido falla, la Promesa se rechaza. Con try y catch se atrapa el error y el programa sigue.", files: [{ name: "ejemplo.js", code: "const pedirProductos = () =>\n  new Promise((_, rechazar) => setTimeout(() => rechazar(new Error('Sin conexión')), 1000));\n\nconst main = async () => {\n  try {\n    const lista = await pedirProductos();\n    console.log(lista);\n  } catch (error) {\n    console.log('Falló:', error.message);\n  }\n};\nmain();" }], active: "ejemplo.js", highlight: [4, 7, 8], output: { cmd: "node ejemplo.js", lines: ["Falló: Sin conexión"] } },
  ],
};
