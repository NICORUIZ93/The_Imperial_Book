# Módulo 3: Objetos, prototipos y clases

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Objetos, prototipos y clases**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Prototype chain y Object.create**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Objetos, prototipos y clases**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
JavaScript es un lenguaje de **un solo hilo de ejecución** apoyado en un **Event Loop**, Call Stack, Web APIs y colas de microtareas (Promises) y macrotareas (`setTimeout`). Los objetos se enlazan por cadena de prototipos, las funciones forman clausuras (*closures*) sobre su ámbito léxico y nunca debes bloquear el hilo principal con cómputo síncrono pesado. En este módulo aplicas exactamente ese principio al trabajar con **Objetos, prototipos y clases**.

**Ficha conceptual (las 5 preguntas clave para Objetos, prototipos y clases):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Objetos, prototipos y clases** dentro de `javascript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Objetos, prototipos y clases** en proyectos de javascript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `javascript`. |
| **Por qué se aplica aquí** | Porque dominar **Objetos, prototipos y clases** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Objetos, prototipos y clases**. |


### Tema 1: Prototype chain y Object.create · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear objetos que delegan comportamiento mediante `Object.create` sin duplicar funciones en memoria.
- Recorrer y verificar la cadena de prototipos usando `Object.getPrototypeOf` y `Object.hasOwn`.
- Distinguir propiedades propias, propiedades heredadas y propiedades sombreadas (*shadowing*).

**Problema real:** Un algoritmo recorre propiedades de un objeto de configuración usando `for (const k in obj)` sin filtrar con `Object.hasOwn(obj, k)` y termina procesando métodos heredados del prototipo o colisionando con claves como `toString` o `constructor`.

**Modelo mental:** Cuando lees `guia.describir()`, el motor busca `'describir'` en las propiedades propias de `guia`; si no está, sigue el puntero oculto `[[Prototype]]` hacia `guiaProto`, luego a `Object.prototype`, hasta hallar la propiedad o llegar a `null` y devolver `undefined`. Escribir `guia.x = ...` siempre crea o modifica una propiedad propia en `guia`, sombreando cualquier propiedad homónima del prototipo.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    GUIA["guia (propiedades propias)"] --> PROTO["guiaProto (métodos compartidos)"] --> OBJECT["Object.prototype"] --> NULL["null"]
```

1. **Búsqueda en propiedades propias primero:** Al leer una propiedad o método sobre `guia`, el motor consulta primero las propiedades definidas directamente en `guia` (verificables con `Object.hasOwn`).
2. **Delegación por `[[Prototype]]`:** Si no la encuentra, sigue el enlace interno hacia `guiaProto` (creado por ejemplo con `Object.create(guiaProto)`) para reutilizar métodos compartidos sin duplicarlos por instancia.
3. **Fin de la cadena en `Object.prototype` → `null`:** Si tampoco existe allí, sube a `Object.prototype` y termina en `null` devolviendo `undefined`; por eso conviene filtrar con `Object.hasOwn` al iterar claves.

#### Conceptos clave
- **`[[Prototype]]`:** Enlace interno oculto que conecta un objeto con su objeto padre para delegar búsquedas de propiedades y métodos.
- **`Object.hasOwn(obj, clave)`:** Método moderno (ES2022) que comprueba si una propiedad pertenece directamente al objeto y no a su prototipo.
- **Shadowing (sombreado):** Definir una propiedad propia con el mismo nombre que una existente en el prototipo, ocultándola para esa instancia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-prototipos
cd ejemplo-prototipos
npm init -y
mkdir src
```

```javascript
const guiaProto = {
  describir() { // se comparte y usa la instancia receptora
    return `${this.numero}: ${this.estado}`;
  },
};

const guia = Object.create(guiaProto);
guia.numero = 'RF-40';
guia.estado = 'creado';

console.log(guia.describir());
console.log(Object.hasOwn(guia, 'describir'));
console.log(Object.getPrototypeOf(guia) === guiaProto);
```

```bash
node src/prototipos.js
```

> **Trampa común:** Usar `guia.hasOwnProperty('describir')` sobre objetos creados con `Object.create(null)`: esos objetos no heredan de `Object.prototype`, por lo que `hasOwnProperty` no existe y lanza `TypeError`; usa siempre `Object.hasOwn(guia, 'describir')`.

#### Ejercicio verificable 1

En `src/prototipos.js`, ¿qué imprimen `Object.hasOwn(guia, 'describir')` y `Object.hasOwn(guia, 'numero')` respectivamente, y qué ocurre si luego asignas `guia.describir = () => 'propia'`?

**Respuesta esperada:** Imprimen `false` y `true` porque `describir` vive en `guiaProto` mientras `numero` es propia de `guia`; si asignas `guia.describir = () => 'propia'`, sombreas el método del prototipo sin modificar `guiaProto` y `Object.hasOwn(guia, 'describir')` pasa a ser `true`.

</details>

### Tema 2: class, extends y super · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Definir clases ES6 con validaciones en `constructor`, métodos en prototipo y herencia con `extends`.
- Invocar `super(...)` en subclases antes de usar `this` y extender métodos del padre con `super.metodo()`.
- Evaluar cuándo conviene composición frente a jerarquías rígidas de herencia.

**Problema real:** Una subclase `EnvioExpress extends Envio` intenta leer o asignar `this.prioridad = prioridad` antes de llamar a `super(numero)` en el constructor y rompe en tiempo de ejecución con `ReferenceError: Must call super constructor in derived class before accessing 'this'`.

**Modelo mental:** En JavaScript, `class` es azúcar sintáctica sobre la herencia prototipal: los métodos de `EnvioExpress` se guardan en `EnvioExpress.prototype`, cuyo `[[Prototype]]` apunta a `Envio.prototype`. En constructores derivados, es el constructor padre (`super()`) quien reserva e inicializa el objeto `this` antes de que la subclase pueda tocarlo.

#### CÓMO FUNCIONA
```mermaid
classDiagram
    class Envio {
      +numero
      +describir()
    }
    class EnvioExpress {
      +prioridad
      +describir()
    }
    Envio <|-- EnvioExpress
```

1. **Herencia prototipal detrás de `extends`:** Declarar `class EnvioExpress extends Envio` enlaza `EnvioExpress.prototype` con `Envio.prototype`, heredando `numero` y `describir()` sin copiar código.
2. **Inicialización obligatoria con `super()`:** En el constructor de `EnvioExpress`, debes invocar `super(numero)` antes de leer o asignar `this.prioridad`, porque es la clase base `Envio` quien crea e inicializa la instancia `this`.
3. **Sobrescritura y reutilización:** `EnvioExpress` puede redefinir `describir()` invocando `super.describir()` para ampliar el comportamiento del padre manteniendo la misma interfaz pública.

#### Conceptos clave
- **`class`:** Sintaxis declarativa que define una función constructora (no invocable sin `new`) y coloca sus métodos en su `prototype`.
- **`super(...)`:** Llamada obligatoria al constructor de la clase padre en una subclase antes de acceder a `this`.
- **Composición:** Patrón de ensamblar objetos con capacidades independientes (ej. una estrategia de tarifa) en lugar de heredar múltiples niveles de clases.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-clases
cd ejemplo-clases
npm init -y
mkdir src
```

```javascript
class Envio {
  constructor(numero) {
    if (!numero) throw new TypeError('Número requerido');
    this.numero = numero;
  }
  describir() { return `Envío ${this.numero}`; }
}

class EnvioExpress extends Envio {
  constructor(numero, prioridad) {
    super(numero); // inicializa this mediante el constructor base
    this.prioridad = prioridad;
  }
  describir() { return `${super.describir()} · prioridad ${this.prioridad}`; }
}

console.log(new EnvioExpress('RF-41', 'alta').describir());
```

```bash
node src/clases.js
```

> **Trampa común:** Extraer un método de clase (`const fn = envio.describir; fn()`) y esperar que funcione: las clases se ejecutan siempre en modo estricto, así que `this` será `undefined` salvo que se pase ligado con `.bind()` o se defina como campo flecha si es necesario.

#### Ejercicio verificable 2

En `src/clases.js`, ¿qué devuelve `Object.getPrototypeOf(EnvioExpress.prototype) === Envio.prototype` y qué error lanza `new EnvioExpress('', 'alta')`?

**Respuesta esperada:** La comparación de prototipos devuelve `true`, y `new EnvioExpress('', 'alta')` lanza `TypeError: Número requerido` propagado desde `super('')` al constructor de `Envio`.

</details>

### Tema 3: Getters, setters y propiedades computadas · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Calcular estado derivado al instante mediante `get` evitando almacenar copias desincronizadas.
- Validar escrituras deliberadas con `set` sin provocar recursión infinita sobre la misma propiedad.
- Crear claves dinámicas de objeto mediante nombres de propiedad computados (`[clave]: valor`).

**Problema real:** Un formulario almacena tanto la lista `paquetes` como una propiedad separada `pesoTotal` que se actualiza manualmente; al editar o eliminar un paquete en otra ruta de código, `pesoTotal` queda desactualizado y muestra un total falso al usuario.

**Modelo mental:** Un *getter* (`get pesoTotal()`) y un *setter* (`set pesoTotal(v)`) se definen como descriptores de acceso en el prototipo de la clase: el consumidor los lee y asigna con sintaxis de propiedad normal (`manifiesto.pesoTotal`), pero el motor intercepta el acceso e invoca automáticamente la función correspondiente bajo demanda.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    INPUT["movimientos"] --> GETTER["get total: cálculo derivado"] --> VIEW["lectura como propiedad"]
    KEY["estado dinámico"] --> COMPUTED["{ [estado]: cantidad }"]
```

1. **Valores derivados siempre al día con `get`:** Definir `get total()` convierte un cálculo sobre `movimientos` en una propiedad de lectura; el consumidor lee `obj.total` sin paréntesis y el motor recalcula el valor al vuelo, evitando que un total almacenado aparte quede desincronizado.
2. **Validación opcional con `set`:** De forma simétrica, un `set` intercepta asignaciones para validar invariantes antes de guardar el dato.
3. **Claves dinámicas con propiedades computadas:** La sintaxis `{ [estado]: cantidad }` evalúa la expresión entre corchetes en tiempo de ejecución para nombrar dinámicamente la clave del objeto resultante.

#### Conceptos clave
- **Getter (`get`):** Método descriptor que se ejecuta al leer una propiedad para calcular un valor derivado bajo demanda.
- **Setter (`set`):** Método descriptor que intercepta una asignación (`obj.prop = x`) para validar o transformar el dato antes de guardarlo en un campo interno.
- **Propiedad computada:** Expresión entre corchetes `{ [expresion]: valor }` evaluada dinámicamente para nombrar la clave de un objeto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-propiedades
cd ejemplo-propiedades
npm init -y
mkdir src
```

```javascript
class Manifiesto {
  #paquetes = [];

  agregar(paquete) {
    if (!Number.isFinite(paquete.pesoKg) || paquete.pesoKg <= 0) {
      throw new TypeError('Peso positivo requerido');
    }
    this.#paquetes.push({ ...paquete });
  }

  get pesoTotal() { // se calcula al leer; no se almacena otra copia
    return this.#paquetes.reduce((total, paquete) => total + paquete.pesoKg, 0);
  }
}

const manifiesto = new Manifiesto();
manifiesto.agregar({ guia: 'RF-42', pesoKg: 2 });
manifiesto.agregar({ guia: 'RF-43', pesoKg: 1.5 });
console.log(manifiesto.pesoTotal);
```

```bash
node src/propiedades.js
```

**Trampa común:** Dentro de `set peso(valor)` escribir `this.peso = valor` en lugar de usar un campo respaldo privado (`this.#peso = valor`): esto vuelve a invocar el mismo *setter* en bucle hasta desbordar el *Call Stack*.

#### Ejercicio verificable 3

En `src/propiedades.js`, ¿por qué `manifiesto.pesoTotal` se lee sin paréntesis `()` y qué ocurre si intentas hacer `manifiesto.pesoTotal = 10` sin haber definido un `set pesoTotal`?

**Respuesta esperada:** Se lee sin paréntesis porque `get pesoTotal()` es un descriptor de acceso; intentar asignarle un valor sin *setter* en modo estricto (clases/ESM) lanza `TypeError: Cannot set property pesoTotal of #<Manifiesto> which has only a getter`.

</details>

### Tema 4: Encapsulación con campos privados (#campo) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Proteger invariantes de negocio mediante campos privados reales (`#campo`) en clases ES2022+.
- Distinguir la privacidad garantizada por el motor (`#campo`) de simples convenciones de nombre (`_campo`).
- Comprender los límites superficiales de `Object.freeze()` frente a objetos anidados mutables.

**Problema real:** Un módulo congela su configuración con `Object.freeze(config)` creyendo que es inmutable de forma profunda, pero un plugin muta `config.limites.porMinuto = 999` en tiempo de ejecución y desactiva el control de tasa sin lanzar ningún error.

**Modelo mental:** Los campos privados `#estado` no son propiedades comunes con nombre extraño; se almacenan en ranuras privadas (*PrivateElements*) asociadas exclusivamente al cuerpo léxico de la clase. Ningún código externo —ni `Object.keys`, ni `JSON.stringify`, ni un `Proxy` simple— puede leer o escribir `entrega.#estado`, lanzando un `SyntaxError` incluso antes de ejecutar si alguien intenta referenciar `#estado` desde fuera de la clase.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    CALLER["consumidor"] --> API["métodos públicos validados"] --> PRIVATE["#estado privado"]
    CALLER -. "acceso directo rechazado" .-> PRIVATE
```

1. **Frontera real mediante campos `#privados`:** A diferencia de una convención `_estado` o de `Object.freeze` (que solo es superficial), `#estado` vive en una ranura privada verificada léxicamente por el motor JavaScript.
2. **Interacción exclusivamente vía API pública:** El consumidor solo puede modificar el estado llamando a métodos públicos de la clase que validan las invariantes de negocio antes de escribir en `#estado`.
3. **Rechazo garantizado ante acceso externo:** Intentar leer o mutar `#estado` desde fuera de la clase produce un error de sintaxis, y el campo permanece invisible para `Object.keys` y `JSON.stringify`.

#### Conceptos clave
- **Campo privado (`#campo`):** Miembro de clase cuyo acceso está restringido léxicamente al interior de la propia declaración `class` por la especificación del lenguaje.
- **`Object.freeze(obj)`:** Método que impide agregar, borrar o reasignar propiedades propias de primer nivel de un objeto.
- **Invariante de estado:** Regla de negocio que siempre debe cumplirse (por ejemplo, solo confirmar una entrega si está en `'EN_RUTA'`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```javascript
const configuracion = Object.freeze({ reintentos: 3, limites: { porMinuto: 60 } });
configuracion.reintentos = 10; // ignorado en modo no estricto, TypeError en modo estricto
console.log(configuracion.reintentos); // 3: el nivel superior sí quedó protegido

configuracion.limites.porMinuto = 999; // el freeze es superficial: el objeto anidado no está congelado
console.log(configuracion.limites.porMinuto); // 999: la mutación anidada sí tuvo efecto
```

```bash
mkdir ejemplo-encapsulacion
cd ejemplo-encapsulacion
npm init -y
mkdir src
```

```javascript
class Entrega {
  #estado;

  constructor(estado = 'EN_RUTA') { this.#estado = estado; }
  get estado() { return this.#estado; }

  confirmar() {
    if (this.#estado !== 'EN_RUTA') {
      throw new Error(`No se puede confirmar desde ${this.#estado}`);
    }
    this.#estado = 'ENTREGADA';
  }
}

const entrega = new Entrega();
entrega.confirmar();
console.log(entrega.estado);
```

```bash
node src/encapsulacion.js
```

**Trampa común:** Intentar acceder dinámicamente a un campo privado con notación de corchetes (`this['#estado']`) o esperar que aparezca en `console.log(Object.keys(entrega))`: los campos `#` no forman parte de las propiedades con clave string del objeto.

#### Ejercicio verificable 4

En `src/encapsulacion.js`, ¿qué ocurre si llamas a `entrega.confirmar()` por segunda vez consecutiva y qué devuelve `Object.keys(entrega)`?

**Respuesta esperada:** La segunda llamada lanza `Error: No se puede confirmar desde ENTREGADA` porque `#estado` ya cambió a `'ENTREGADA'`; `Object.keys(entrega)` devuelve `[]` porque `#estado` es un campo privado no enumerable y `estado` es un getter en el prototipo.

</details>

### Tema 5: Symbol y objetos iterables propios · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear claves de propiedad garantizadas como únicas e invisibles para `Object.keys` y `JSON.stringify` usando `Symbol`.
- Implementar el protocolo *Iterable* (`[Symbol.iterator]`) manualmente o mediante funciones generadoras (`*`).
- Integrar estructuras personalizadas con `for...of`, operador *spread* (`[...]`) y desestructuración de arrays.

**Problema real:** Una librería de analítica adjunta metadatos internos en una propiedad `item._meta` directamente sobre los objetos del usuario; al serializar con `JSON.stringify(item)` o iterar con `Object.keys`, ese campo interno se filtra a la API y rompe contratos de validación en el backend.

**Modelo mental:** Un `Symbol()` crea una identidad primitiva única que nunca colisiona con claves string ni aparece en enumeraciones estándar (`for...in`, `Object.keys`, `JSON.stringify`). Los *well-known symbols* como `Symbol.iterator` actúan como contratos oficiales que el motor consulta cuando ejecutas `for...of` o `[...ruta]`, invocando el método para obtener un iterador con `.next() -> { value, done }`.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant F as for...of
    participant R as Ruta
    participant I as iterador
    F->>R: [Symbol.iterator]()
    R-->>F: iterador
    F->>I: next()
    I-->>F: value y done false
    F->>I: next()
    I-->>F: done true
```

1. **Inicio del protocolo con `[Symbol.iterator]()`:** Cuando un bucle `for...of` (o `[...ruta]`) recorre tu objeto `Ruta`, JavaScript invoca su método especial `[Symbol.iterator]()` para obtener un objeto iterador.
2. **Avance paso a paso con `next()`:** En cada vuelta, `for...of` llama a `iterador.next()`, que devuelve `{ value, done: false }` entregando el siguiente elemento sin exponer la estructura interna.
3. **Señal de cierre (`done: true`):** Cuando no quedan más elementos, `next()` retorna `{ value: undefined, done: true }` y el bucle termina limpiamente (un generador `function*` automatiza todo este protocolo).

#### Conceptos clave
- **`Symbol`:** Tipo primitivo único e inmutable utilizado para claves de propiedad libres de colisiones y protocolos internos del lenguaje.
- **Protocolo Iterable:** Contrato que cumple cualquier objeto con un método `[Symbol.iterator]()` que devuelve un objeto iterador.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir iterables && cd iterables
```

```javascript
// Una ruta de reparto que se puede recorrer con for...of, spread y desestructuración
class Ruta {
  #paradas = [];
  agregar(...paradas) {
    this.#paradas.push(...paradas);
    return this;
  }
  // Protocolo de iteración: un método con la clave Symbol.iterator que devuelve un iterador
  [Symbol.iterator]() {
    let i = 0;
    const paradas = this.#paradas;
    return {
      next() {
        return i < paradas.length
          ? { value: `${i + 1}. ${paradas[i++]}`, done: false }
          : { value: undefined, done: true };
      },
    };
  }
  // Un generador produce un iterador sin escribir next() a mano
  *pendientesDesde(indice) {
    for (let i = indice; i < this.#paradas.length; i++) yield this.#paradas[i];
  }
  get [Symbol.toStringTag]() {
    return 'Ruta';
  }
}

const ruta = new Ruta().agregar('Depósito', 'Chapinero', 'Usaquén', 'Suba');
for (const parada of ruta) console.log(parada);
console.log([...ruta].length, 'paradas');
const [origen, siguiente] = ruta;
console.log('Desestructurada:', origen, '|', siguiente);
console.log('Pendientes:', [...ruta.pendientesDesde(2)]);
console.log(Object.prototype.toString.call(ruta));

// Symbol: claves únicas que no chocan con otras propiedades
const ID_INTERNO = Symbol('idInterno');
const envio = { guia: 'G-1', [ID_INTERNO]: 98765 };
console.log(Object.keys(envio), JSON.stringify(envio), envio[ID_INTERNO]);
console.log(Symbol('a') === Symbol('a'), Symbol.for('a') === Symbol.for('a'));
```

```bash
node iterables.js
```

```text
1. Depósito
2. Chapinero
3. Usaquén
4. Suba
4 paradas
Desestructurada: 1. Depósito | 2. Chapinero
Pendientes: [ 'Usaquén', 'Suba' ]
[object Ruta]
[ 'guia' ] {"guia":"G-1"} 98765
false true
```

**Trampa común:** Reutilizar el mismo objeto iterador guardado en la instancia en lugar de crear uno nuevo con `let i = 0` dentro de cada llamada a `[Symbol.iterator]()`: el segundo `for...of` sobre la misma `Ruta` no recorrería ningún elemento porque `i` ya habría llegado al final.

#### Ejercicio verificable 5

En `iterables.js`, ¿por qué `Symbol('a') === Symbol('a')` imprime `false` mientras `Symbol.for('a') === Symbol.for('a')` imprime `true`, y por qué `JSON.stringify(envio)` omite `[ID_INTERNO]`?

**Respuesta esperada:** `Symbol('a')` crea cada vez un símbolo local distinto cuya cadena `'a'` es solo una descripción, mientras `Symbol.for('a')` registra y reutiliza el símbolo desde el registro global de símbolos; `JSON.stringify` ignora por especificación todas las propiedades cuya clave sea un `Symbol`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Prototype chain y Object.create**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Objetos, prototipos y clases** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al copiar un objeto anidado con `{ ...usuario }`, modificar `copia.direccion.ciudad` altera también al original. Explica por qué la copia superficial falla aquí.

#### Procedimiento recomendado antes de programar (Objetos, prototipos y clases)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Objetos, prototipos y clases** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Objetos, prototipos y clases** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Objetos, prototipos y clases** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Objetos, prototipos y clases** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Objetos, prototipos y clases** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Objetos, prototipos y clases** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/javascript/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/javascript/4).
