# Módulo 2: Scope, closures y el modelo de ejecución

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Scope, closures y el modelo de ejecución**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Scope léxico y closures**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Scope, closures y el modelo de ejecución**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
JavaScript es un lenguaje de **un solo hilo de ejecución** apoyado en un **Event Loop**, Call Stack, Web APIs y colas de microtareas (Promises) y macrotareas (`setTimeout`). Los objetos se enlazan por cadena de prototipos, las funciones forman clausuras (*closures*) sobre su ámbito léxico y nunca debes bloquear el hilo principal con cómputo síncrono pesado. En este módulo aplicas exactamente ese principio al trabajar con **Scope, closures y el modelo de ejecución**.

**Ficha conceptual (las 5 preguntas clave para Scope, closures y el modelo de ejecución):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Scope, closures y el modelo de ejecución** dentro de `javascript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Scope, closures y el modelo de ejecución** en proyectos de javascript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `javascript`. |
| **Por qué se aplica aquí** | Porque dominar **Scope, closures y el modelo de ejecución** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Scope, closures y el modelo de ejecución**. |


### Tema 1: Scope léxico y closures · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear estado privado encapsulado mediante *closures* sin exponer mutaciones externas.
- Explicar qué conserva en memoria una función retornada después de finalizar su función creadora.
- Prevenir fugas de estado compartido entre instancias o *closures* obsoletos (*stale*).

**Problema real:** Un temporizador o manejador de evento en un panel de seguimiento captura una variable primitiva copiada al inicio (`const guiaActual = envio.guia`) y, tras cambiar de envío seleccionado, sigue enviando peticiones con el identificador antiguo por un *closure stale*.

**Modelo mental:** Cuando una función interna se crea dentro de una función externa, guarda una referencia interna (`[[Environment]]`) al entorno léxico del padre. Aunque el *call stack* elimine el marco de ejecución de la función externa al hacer `return`, el *Garbage Collector* mantiene vivo ese entorno mientras la función interna siga siendo alcanzable.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    FACTORY["crearContador()"] --> ENV1["entorno privado A"] --> API1["incrementar / valor"]
    FACTORY --> ENV2["entorno privado B"] --> API2["incrementar / valor"]
```

1. **Creación de entornos privados independientes:** Cada invocación de `crearContador()` reserva un entorno léxico nuevo en el *heap* (`entorno privado A` y `entorno privado B`), con su propia variable interna de conteo.
2. **Retención por *closure*:** Aunque `crearContador()` ya haya retornado y salido del *Call Stack*, las funciones expuestas (`incrementar`, `valor`) conservan su referencia `[[Environment]]` hacia el entorno en el que nacieron.
3. **Encapsulación sin colisiones:** Llamar `API1.incrementar()` solo altera el entorno A sin tocar B, y ningún código externo puede corromper el estado privado directamente.

#### Conceptos clave
- **Scope léxico:** Regla por la cual la visibilidad de las variables queda determinada por la ubicación física en el código fuente, no por dónde se invoca la función.
- **Closure (clausura):** Combinación de una función y el entorno léxico donde fue declarada, que le permite recordar variables externas tras finalizar su padre.
- **Estado encapsulado:** Datos inaccesibles directamente desde fuera que solo pueden leerse o modificarse a través de los métodos expuestos por el *closure*.

#### Vista previa visual: Closure con estado privado (`createCounter`)

Cada contador encierra su propia variable `valor` privada dentro del *scope* léxico; nadie desde fuera puede corromperla directamente:

```preview
<style>
  .wrap { display: flex; gap: 12px; flex-wrap: wrap; }
  .box { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 12px; min-width: 150px; }
  .num { font-size: 22px; font-weight: 800; color: var(--accent); margin: 6px 0; }
  button { margin-right: 4px; padding: 4px 10px; border-radius: 5px; border: 1px solid var(--border); background: var(--bg); color: var(--fg); cursor: pointer; }
</style>
<div class="wrap" id="app"></div>
<script>
  function createCounter(inicial = 0) {
    let valor = inicial; // Privado por closure
    return { inc: () => ++valor, dec: () => --valor, read: () => valor };
  }
  function montar(titulo, inicial) {
    const c = createCounter(inicial);
    const el = document.createElement('div');
    el.className = 'box';
    el.innerHTML = `<strong>${titulo}</strong><div class="num">${c.read()}</div><button data-a="inc">+1</button><button data-a="dec">−1</button>`;
    const num = el.querySelector('.num');
    el.onclick = (e) => {
      if (e.target.dataset.a === 'inc') num.textContent = c.inc();
      if (e.target.dataset.a === 'dec') num.textContent = c.dec();
    };
    document.getElementById('app').appendChild(el);
  }
  montar('Bodega Norte', 5);
  montar('Bodega Sur', 12);
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-closures
cd ejemplo-closures
npm init -y
mkdir src
```

```javascript
function crearSeguimiento(guia) {
  const eventos = []; // permanece accesible para las funciones retornadas
  return {
    registrar: (estado) => eventos.push({ estado, orden: eventos.length + 1 }),
    resumen: () => ({ guia, eventos: eventos.map((evento) => ({ ...evento })) }),
  };
}

const seguimiento = crearSeguimiento('RF-10');
seguimiento.registrar('creado');
seguimiento.registrar('asignado');
console.log(seguimiento.resumen());
```

```bash
node src/closures.js
```

> **Trampa común:** Devolver directamente el array interno (`resumen: () => ({ guia, eventos })`) permite que código externo haga `resumen().eventos.push(...)` y corrompa el estado privado; devolver una copia con `.map(...)` protege la invariante.

#### Ejercicio verificable 1

Si creas un segundo seguimiento `const otro = crearSeguimiento('RF-99')` sin llamar a `otro.registrar(...)`, ¿cuántos eventos tendrá `otro.resumen().eventos` y por qué no ve los de `'RF-10'`?

**Respuesta esperada:** Tendrá `0` eventos porque cada invocación a `crearSeguimiento` crea un entorno léxico independiente con su propio array `eventos` privado.

</details>

### Tema 2: Hoisting y Temporal Dead Zone · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Predecir el comportamiento al acceder a declaraciones `function`, `var`, `let` y `const` antes de su línea de inicialización.
- Explicar qué es la *Temporal Dead Zone* (TDZ) y por qué protege frente a lecturas prematuras.
- Ordenar dependencias de arranque de un módulo sin depender de efectos implícitos del *hoisting*.

**Problema real:** Dos funciones declaradas con `const` se llaman mutuamente durante la inicialización del módulo; una se invoca antes de que la línea de asignación de la segunda se ejecute y detiene la carga de la aplicación con `ReferenceError: Cannot access '...' before initialization`.

**Modelo mental:** Todo contexto de ejecución se ejecuta en dos fases: primero la fase de creación registra los identificadores en el entorno léxico (inicializando `var` en `undefined`, registrando `function` completas, y dejando `let`/`const` sin inicializar en la TDZ); luego la fase de ejecución evalúa línea por línea y asigna los valores reales.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    ENTER["entrar al bloque"] --> TDZ["binding existe, acceso bloqueado"]
    TDZ --> DECL["ejecutar let / const"] --> READY["valor accesible"]
```

1. **Entrada al bloque y nacimiento en TDZ:** Al entrar a un bloque `{ ... }`, la fase de creación registra los identificadores `let` y `const` en el entorno léxico, pero los deja sin inicializar dentro de la *Temporal Dead Zone* (TDZ).
2. **Bloqueo de lecturas prematuras:** Cualquier intento de leer o asignar ese identificador antes de alcanzar su línea de declaración lanza de inmediato `ReferenceError: Cannot access '...' before initialization`.
3. **Inicialización en tiempo de ejecución:** Solo cuando la ejecución evalúa la línea `let`/`const`, el *binding* sale de la TDZ, recibe su valor y queda accesible para el resto del bloque.

#### Conceptos clave
- **Hoisting:** Registro anticipado de declaraciones en el entorno léxico durante la fase de creación antes de ejecutar el código línea a línea.
- **Temporal Dead Zone (TDZ):** Intervalo desde el inicio del bloque hasta la evaluación de la declaración `let`/`const`, durante el cual cualquier lectura o escritura lanza `ReferenceError`.
- **Initialization (inicialización):** Momento exacto en fase de ejecución en que un binding pasa de estar en TDZ a contener su valor asignado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-hoisting
cd ejemplo-hoisting
npm init -y
mkdir src
```

```javascript
const crearRepositorio = () => ({ nombre: 'entregas-en-memoria' });

iniciar(); // la function declaration completa está disponible antes de su línea

function iniciar() {
  const repositorio = crearRepositorio();
  console.log(repositorio.nombre);
}
```

```bash
node src/hoisting.js
```

> **Trampa común:** Mover `const crearRepositorio = ...` debajo de `iniciar()` confiando en que el *hoisting* elevará `iniciar()` y todo lo que usa: aunque `iniciar()` sí se eleva, cuando `iniciar()` intente leer `crearRepositorio` antes de su línea `const`, seguirá en TDZ y lanzará `ReferenceError`.

#### Ejercicio verificable 2

En `src/hoisting.js`, si reemplazas `const crearRepositorio = () => ...` por `var crearRepositorio = () => ...` y lo mueves después de `iniciar()`, ¿qué error distinto aparece al ejecutar `iniciar()`?

**Respuesta esperada:** Aparece `TypeError: crearRepositorio is not a function` (no `ReferenceError`), porque `var crearRepositorio` se eleva inicializada en `undefined` antes de ejecutarse la asignación.

</details>

### Tema 3: Call stack y contexto de ejecución · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Leer e interpretar un *stack trace* de arriba hacia abajo para localizar el origen exacto de un fallo.
- Reconstruir el orden LIFO en que el *Call Stack* apila y desapila marcos de ejecución.
- Identificar y corregir recursiones infinitas que provocan `RangeError: Maximum call stack size exceeded`.

**Problema real:** Una función recursiva que normaliza categorías anidadas recibe un objeto con una referencia circular o sin caso base para nodos vacíos; el *Call Stack* se llena sin liberar marcos y bloquea la pestaña hasta lanzar `Maximum call stack size exceeded`.

**Modelo mental:** El motor JavaScript es de un solo hilo de ejecución con una única pila de llamadas (*Call Stack*): cada invocación empuja un marco nuevo (*stack frame*) arriba del todo, y cada `return` o excepción no capturada lo desapila en orden estricto LIFO (*Last In, First Out*).

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant M as main
    participant F3 as factorial(3)
    participant F2 as factorial(2)
    participant F1 as factorial(1)
    M->>F3: llamar
    F3->>F2: llamar
    F2->>F1: llamar
    F1-->>F2: 1
    F2-->>F3: 2
    F3-->>M: 6
```

1. **Apilamiento progresivo (LIFO):** `main` llama a `factorial(3)`, que empuja su *stack frame* y llama a `factorial(2)`, que a su vez empuja otro marco para `factorial(1)`; cada marco conserva sus propios argumentos y punto de retorno.
2. **Desapilamiento desde el caso base:** Al alcanzar `factorial(1)`, devuelve `1` y su marco se libera; `factorial(2)` multiplica `2 * 1` y devuelve `2`; finalmente `factorial(3)` calcula `3 * 2` y entrega `6` a `main`.
3. **Límite físico de la pila:** Si falta el caso base o hay una referencia circular sin corte, los marcos se acumulan sin desapilarse hasta lanzar `RangeError: Maximum call stack size exceeded`.

#### Conceptos clave
- **Call Stack:** Pila única LIFO donde el motor registra qué función está ejecutándose actualmente y a dónde debe regresar al terminar.
- **Stack frame:** Registro en la pila que contiene la función activa, sus argumentos, variables locales y la dirección de retorno.
- **Stack trace:** Listado impreso de los marcos activos en la pila en el instante en que se lanza un `Error`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-call-stack
cd ejemplo-call-stack
npm init -y
mkdir src
```

```javascript
function validarDestino(envio) {
  if (!envio.destino) throw new Error(`Destino ausente en ${envio.guia}`);
}
function procesarGuia(envio) { validarDestino(envio); }
function procesarLote(envios) { envios.forEach(procesarGuia); }

procesarLote([{ guia: 'RF-20', destino: '' }]);
```

```bash
node src/pila.js
```

**Trampa común:** Envolver una función asíncrona con `try/catch` síncrono esperando capturar errores ocurridos dentro de un `setTimeout`: cuando el callback del timer corre, el marco original de `try/catch` ya salió del *Call Stack*.

#### Ejercicio verificable 3

Al ejecutar `node src/pila.js`, ¿en qué orden exacto aparecen `validarDestino`, `procesarGuia` y `procesarLote` dentro del stack trace?

**Respuesta esperada:** De arriba hacia abajo (desde la función más interna que falló hacia quien la llamó): primero `validarDestino`, debajo `procesarGuia` y debajo `procesarLote`.

</details>

### Tema 4: this según el modo de invocación · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Determinar el valor de `this` según el sitio de llamada (*call-site*) y no según dónde se definió la función.
- Preservar el receptor correcto al pasar un método como *callback* usando `.bind()` o funciones flecha.
- Explicar por qué una *arrow function* nunca cambia su `this` aunque se use `.call()`, `.apply()` o `.bind()`.

**Problema real:** Un componente o servicio pasa `boton.addEventListener('click', centro.describir)` directamente; al hacer clic, `this` dentro de `describir` apunta al elemento `<button>` (o a `undefined` en modo estricto si se extrae a una variable suelta) en vez de a `centro`, mostrando `undefined: ...` en pantalla.

**Modelo mental:** Para funciones normales (`function`), `this` es un parámetro implícito dinámico que se enlaza en el instante de la invocación según el objeto antes del punto (`obj.fn()` -> `obj`; `fn()` suelta -> `undefined` en modo estricto). Para *arrow functions*, `this` no existe como enlace propio y se resuelve léxicamente hacia el scope padre igual que cualquier variable.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    FN["misma función normal"] --> METHOD["obj.metodo(): this = obj"]
    FN --> LOOSE["invocación suelta: this = undefined"]
    FN --> BOUND["bind(obj): this fijado"]
    ARROW2["arrow"] --> LEXICAL["this heredado léxicamente"]
```

1. **Enlace dinámico en funciones normales según el *call-site*:** Al invocar `obj.metodo()`, `this` apunta al objeto antes del punto (`obj`); si extraes la misma función y la llamas suelta (`fn()`), en modo estricto `this` vale `undefined`.
2. **Fijación explícita con `.bind(obj)`:** `fn.bind(obj)` devuelve una nueva función cuyo `this` queda atado permanentemente a `obj`, útil al pasar un método como callback de un listener.
3. **Enlace léxico en *arrow functions*:** Una función flecha ignora cómo se invoca; hereda de forma permanente el `this` del ámbito circundante donde fue declarada.

#### Conceptos clave
- **Call-site:** Expresión exacta donde se invoca una función, determinante para el enlace de `this` en funciones regulares.
- **`.bind(receptor)`:** Método que devuelve una nueva función con `this` permanentemente fijado al objeto indicado.
- **this léxico:** Comportamiento de las *arrow functions* que toman el `this` del ámbito circundante donde fueron creadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-this
cd ejemplo-this
npm init -y
mkdir src
```

```javascript
const centro = {
  nombre: 'Bogotá',
  describir(guia) { // this depende del receptor de la llamada
    return `${this.nombre}: ${guia}`;
  },
};

console.log(centro.describir('RF-21'));
const describirBogota = centro.describir.bind(centro);
console.log(describirBogota('RF-22'));
```

```bash
node src/this.js
```

**Trampa común:** Definir métodos de un objeto literal con *arrow functions* (`describir: (guia) => `${this.nombre}: ${guia}``): la flecha captura el `this` del módulo (`undefined`), no del objeto `centro`, haciendo que `this.nombre` falle siempre.

#### Ejercicio verificable 4

Si en `src/this.js` escribes `const suelta = centro.describir; suelta('RF-23');` en un módulo ESM (modo estricto automático), ¿qué resultado o error produce?

**Respuesta esperada:** Lanza `TypeError: Cannot read properties of undefined (reading 'nombre')` porque al invocarse sin receptor (`suelta(...)`) en modo estricto, `this` vale `undefined`.

</details>

### Tema 5: Module pattern y factory functions · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Construir *factory functions* con estado privado protegido por *closures* y copias defensivas.
- Comparar el coste de memoria y ergonomía entre *factory functions* (métodos por instancia) y clases (métodos en prototipo).
- Inyectar dependencias (como `generarId`) en una fábrica para facilitar pruebas deterministas.

**Problema real:** Un servicio exporta un objeto literal singleton con estado mutable compartido entre todas las pruebas unitarias; cuando un test inserta datos, contamina los tests siguientes porque no existe una fábrica que aísle cada instancia en su propio entorno privado.

**Modelo mental:** Una *factory function* combina un *closure* (donde viven las estructuras internas como `guias = new Map()`) con un objeto público devuelto que expone únicamente operaciones válidas. Al depender solo de funciones y objetos planos, no requiere `new` ni sufre pérdida de `this` si los métodos usan el closure directamente.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    FACTORY2["factory"] --> CLOSURE["estado por closure"] --> OBJECT["objeto público"]
    CLASS["class"] --> PROTO["métodos en prototype"] --> INSTANCE["instancia con new"]
```

1. **Fábricas con *closure* (`factory`):** Una *factory function* guarda el estado privado (por ejemplo un `Map` interno) dentro de un closure y devuelve un objeto literal con los métodos públicos; no usa `new` ni `this`, facilita inyectar dependencias y aísla cada instancia en pruebas.
2. **Clases sobre prototipos (`class`):** Una `class` instanciada con `new` almacena los métodos una sola vez en `prototype` y los comparte entre todas las instancias, ahorrando memoria cuando creas miles de objetos.
3. **Criterio de elección:** Usa fábricas para servicios, repositorios con estado encapsulado o inyección sencilla, y `class` cuando necesites jerarquías de instancias numerosas que compartan métodos vía prototipo.

#### Conceptos clave
- **Factory function:** Función regular que crea y retorna un objeto nuevo sin usar el operador `new`.
- **Inyección de dependencias:** Pasar colaboradores externos (como `generarId`) como parámetros de la fábrica en lugar de fijarlos internamente.
- **Copia defensiva:** Devolver `{ ...guia }` al guardar y al leer para impedir que el código consumidor mute la referencia interna almacenada en el `Map`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-factory
cd ejemplo-factory
npm init -y
mkdir src
```

```javascript
export function crearRepositorioGuias(generarId) {
  const guias = new Map(); // privado para cada invocación
  return {
    guardar(datos) {
      const guia = { ...datos, id: generarId() };
      guias.set(guia.id, guia);
      return { ...guia };
    },
    buscar(id) {
      const guia = guias.get(id);
      return guia ? { ...guia } : null;
    },
    listar: () => [...guias.values()].map((guia) => ({ ...guia })),
  };
}

let secuencia = 0;
const repo = crearRepositorioGuias(() => `RF-${++secuencia}`);
console.log(repo.guardar({ estado: 'creado' }));
console.log(repo.listar());
```

```bash
node src/repositorio.js
```

**Trampa común:** Crear miles de instancias de un objeto de datos pequeño mediante una *factory* que genera 10 métodos nuevos por instancia cuando una `class` compartiría esos 10 métodos en un único `prototype`.

#### Ejercicio verificable 5

En `src/repositorio.js`, si haces `const g = repo.guardar({ estado: 'creado' }); g.estado = 'alterado';` y luego llamas a `repo.buscar(g.id)`, ¿qué valor tendrá `estado` en el repositorio y por qué?

**Respuesta esperada:** Seguirá siendo `'creado'` porque tanto `guardar` como `buscar` devuelven copias superficiales `{ ...guia }`, aislando el objeto almacenado dentro del `Map` privado.

</details>

### Tema 6: Execution Context, Scope Chain y Lexical Environment · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Distinguir entre *Execution Context* (estado dinámico de una llamada), *Lexical Environment* (estructura estática de scopes) y *Call Stack*.
- Trazar cómo sube la *Scope Chain* hasta el ámbito global cuando una variable no existe localmente.
- Comprobar con `console.trace` que el origen de la llamada (*Call Stack*) es independiente del lugar donde se resolvieron las variables (*Scope Chain*).

**Problema real:** Al depurar un callback ejecutado desde un módulo de utilidades distinto, un desarrollador asume que la función leerá variables declaradas en el archivo invocador (`ejecutarDesdeOtroLugar`) y se sorprende con un `ReferenceError` o un valor distinto.

**Modelo mental:** El *Call Stack* responde a "¿quién llamó a quién?" (orden dinámico en tiempo de ejecución), mientras la *Scope Chain* responde a "¿dónde se escribió cada función?" (cadena estática de `outer` environments enlazada al definir la función). Cada *Execution Context* posee su propio *Lexical Environment* y una referencia a su entorno léxico externo.

#### CÓMO FUNCIONA
```mermaid
flowchart BT
    INNER["entorno de función interna"] --> OUTER["entorno de función externa"] --> GLOBAL2["entorno global"]
    STACK["call stack: orden dinámico"] -. "estructura distinta" .-> INNER
```

1. **Cadena estática de ámbitos (*Scope Chain*):** Cuando el motor busca un identificador dentro de la función interna, revisa primero su *Lexical Environment* local; si no está, sigue el puntero `outer` hacia el entorno de la función externa donde fue **escrita**, y luego hacia el entorno global.
2. **Orden dinámico en el *Call Stack*:** El *Call Stack* registra quién invocó a quién en tiempo de ejecución, una estructura completamente distinta a la *Scope Chain*.
3. **Consecuencia al pasar callbacks:** Aunque un callback se ejecute desde otro módulo o utilidad, siempre resuelve sus variables siguiendo su *Scope Chain* léxica original, nunca las variables locales del invocador.

#### Conceptos clave
- **Execution Context:** Estructura interna creada por el motor para evaluar un módulo o invocación de función; gestiona su entorno léxico, `this` y punto de ejecución.
- **Lexical Environment:** Par compuesto por un *Environment Record* (bindings locales) y una referencia al entorno léxico padre (`outer`).
- **Scope Chain:** Cadena de búsqueda ascendente desde el entorno léxico actual hacia sus ancestros externos hasta encontrar el identificador o llegar a `null`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-contextos
cd ejemplo-contextos
npm init -y
mkdir src
```

```javascript
const aplicacion = 'App';

function crearProcesador(centro) {
  const prefijo = `${aplicacion}:${centro}`;
  return function procesar(guia) {
    const mensaje = `${prefijo}:${guia}`;
    console.trace(mensaje); // muestra quién llamó, no cambia el scope
    return mensaje;
  };
}

const procesarBogota = crearProcesador('BOG');
function ejecutarDesdeOtroLugar(fn) { return fn('RF-30'); }
console.log(ejecutarDesdeOtroLugar(procesarBogota));
```

```bash
node src/contextos.js
```

**Trampa común:** Confundir *Scope Chain* con *Prototype Chain*: la *Scope Chain* resuelve identificadores libres (`prefijo`, `aplicacion`) buscando en entornos léxicos padres; la *Prototype Chain* resuelve propiedades de objetos (`obj.toString`) buscando en `[[Prototype]]`.

#### Ejercicio verificable 6

En `src/contextos.js`, si declaras `const prefijo = 'OTRO'` dentro de `ejecutarDesdeOtroLugar`, ¿cambia el resultado de `ejecutarDesdeOtroLugar(procesarBogota)`? ¿Por qué?

**Respuesta esperada:** No cambia (sigue devolviendo `'App:BOG:RF-30'`), porque la *Scope Chain* de `procesar` apunta al entorno léxico de `crearProcesador` donde nació, no al entorno de `ejecutarDesdeOtroLugar` desde donde fue invocada.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Scope léxico y closures**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Scope, closures y el modelo de ejecución** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una función `async` llama `datos = fetch('/api/user')` olvidando `await` y luego lee `datos.json()`. ¿Qué objeto recibe `datos` en realidad?

#### Procedimiento recomendado antes de programar (Scope, closures y el modelo de ejecución)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Scope, closures y el modelo de ejecución** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Scope, closures y el modelo de ejecución** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Scope, closures y el modelo de ejecución** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Scope, closures y el modelo de ejecución** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Scope, closures y el modelo de ejecución** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Scope, closures y el modelo de ejecución** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/javascript/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/javascript/3).
