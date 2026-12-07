# Módulo 4: Arrays y estructuras de datos funcionales

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Arrays y estructuras de datos funcionales**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **map, filter, reduce, find, some/every**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Arrays y estructuras de datos funcionales**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
JavaScript es un lenguaje de **un solo hilo de ejecución** apoyado en un **Event Loop**, Call Stack, Web APIs y colas de microtareas (Promises) y macrotareas (`setTimeout`). Los objetos se enlazan por cadena de prototipos, las funciones forman clausuras (*closures*) sobre su ámbito léxico y nunca debes bloquear el hilo principal con cómputo síncrono pesado. En este módulo aplicas exactamente ese principio al trabajar con **Arrays y estructuras de datos funcionales**.

**Ficha conceptual (las 5 preguntas clave para Arrays y estructuras de datos funcionales):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Arrays y estructuras de datos funcionales** dentro de `javascript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Arrays y estructuras de datos funcionales** en proyectos de javascript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `javascript`. |
| **Por qué se aplica aquí** | Porque dominar **Arrays y estructuras de datos funcionales** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Arrays y estructuras de datos funcionales**. |


### Tema 1: map, filter, reduce, find, some/every · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Seleccionar entre `map`, `filter`, `reduce`, `find`, `some` y `every` según la transformación o consulta requerida.
- Encadenar pipelines funcionales sobre arrays sin mutar los datos de origen.
- Evitar iteraciones completas innecesarias usando métodos con cortocircuito como `find` o `some`.

**Problema real:** Un listado en React utiliza `guias.sort(...)` o `guias.forEach(...)` mutando objetos en sitio antes de calcular un total derivado; la lista original queda alterada en un orden inesperado y los componentes que dependen de la referencia anterior dejan de detectar cambios.

**Modelo mental:** Los métodos declarativos de `Array.prototype` (`filter`, `map`, `reduce`) operan como etapas puras sobre una secuencia: `filter` selecciona subconjuntos manteniendo la estructura, `map` transforma 1 a 1 preservando la longitud, y `reduce` colapsa la colección en un único acumulador (número, objeto o nuevo array) sin modificar la entrada.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    RAW["guías recibidas"] --> FILTER["filter: solo EN_RUTA"] --> MAP["map: extraer peso"] --> REDUCE["reduce: sumar carga"]
```

1. **Selección sin mutar (`filter`):** A partir de las guías recibidas, `filter` genera un array nuevo conservando únicamente las que están en estado `'EN_RUTA'`, sin alterar el array original.
2. **Transformación 1 a 1 (`map`):** Sobre ese subconjunto filtrado, `map` extrae el peso numérico de cada guía manteniendo exactamente la misma longitud.
3. **Agregación final (`reduce`):** Por último, `reduce` recorre los pesos partiendo de un acumulador inicial (`0`) para sumarlos en un único valor de carga total, logrando un pipeline declarativo, puro y fácil de leer.

#### Conceptos clave
- **Transformación (`map`):** Operación pura que devuelve un array nuevo de igual longitud aplicando una función a cada elemento.
- **Reducción (`reduce`):** Operación que combina secuencialmente los elementos en un único valor acumulado a partir de un valor inicial explícito.
- **Cortocircuito (`find` / `some`):** Métodos que detienen el recorrido en cuanto hallan el primer elemento que cumple el predicado.

#### Vista previa visual: Pipeline funcional `filter` + `map` + `reduce` en vivo

```preview
<style>
  .panel { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 12px; }
  input { width: 100%; padding: 6px 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: var(--fg); margin-bottom: 8px; }
  ul { list-style: none; padding: 0; margin: 0 0 8px; }
  li { display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid var(--border); font-size: 13px; }
  .sum { font-weight: 700; color: var(--accent); }
</style>
<div class="panel">
  <input id="q" placeholder="Filtrar por ciudad o cliente (ej. Bogotá, Ana)..." />
  <ul id="lista"></ul>
  <div class="sum" id="sum"></div>
</div>
<script>
  const pedidos = [
    { cliente: 'Ana', ciudad: 'Bogotá', monto: 85 },
    { cliente: 'Luis', ciudad: 'Medellín', monto: 140 },
    { cliente: 'Sofía', ciudad: 'Bogotá', monto: 210 },
    { cliente: 'Mateo', ciudad: 'Cali', monto: 65 }
  ];
  const q = document.getElementById('q'), lista = document.getElementById('lista'), sum = document.getElementById('sum');
  function render() {
    const t = q.value.trim().toLowerCase();
    const filtrados = pedidos.filter(p => (p.cliente + ' ' + p.ciudad).toLowerCase().includes(t));
    lista.innerHTML = filtrados.map(p => `<li><span>${p.cliente} (${p.ciudad})</span><strong>$${p.monto}</strong></li>`).join('');
    const total = filtrados.reduce((acc, p) => acc + p.monto, 0);
    sum.textContent = `${filtrados.length} pedido(s) · Total: $${total}`;
  }
  q.oninput = render;
  render();
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-arrays
cd ejemplo-arrays
npm init -y
mkdir src
```

```javascript
const guias = [
  { codigo: 'RF-101', estado: 'EN_RUTA', pesoKg: 2 },
  { codigo: 'RF-102', estado: 'ENTREGADA', pesoKg: 1.5 },
  { codigo: 'RF-103', estado: 'EN_RUTA', pesoKg: 3 }
];

const activas = guias.filter(guia => guia.estado === 'EN_RUTA');
const pesos = activas.map(guia => guia.pesoKg);
const cargaTotal = pesos.reduce((total, peso) => total + peso, 0);
console.log({ activas: activas.length, pesos, cargaTotal });
```

> **Trampa común:** Omitir el valor inicial `0` en `.reduce((total, peso) => total + peso)`: si el array `pesos` está vacío (por ejemplo, ninguna guía está en ruta), `reduce` sin valor inicial lanza `TypeError: Reduce of empty array with no initial value`.

#### Ejercicio verificable 1

En el ejemplo de `guias`, ¿qué imprime `console.log({ activas: activas.length, pesos, cargaTotal })` y qué método usarías en lugar de `filter(...)[0]` para detenerte al encontrar la primera guía en ruta?

**Respuesta esperada:** Imprime `{ activas: 2, pesos: [ 2, 3 ], cargaTotal: 5 }`; para detener el recorrido en la primera coincidencia se usa `guias.find(guia => guia.estado === 'EN_RUTA')`.

</details>

### Tema 2: Set y Map frente a Array y Object · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Elegir entre `Array`, `Object`, `Set` y `Map` según requisitos de orden, unicidad y claves dinámicas.
- Eliminar duplicados y realizar operaciones de conjuntos (`difference`, `isDisjointFrom`) con `Set`.
- Evitar colisiones con propiedades heredadas del prototipo usando `Map` para diccionarios dinámicos.

**Problema real:** Un contador de eventos agrupados por nombre de ruta usa un objeto plano `const conteo = {}` sin `Object.create(null)`; al llegar una clave `'constructor'` o `'toString'` desde datos de usuario, `conteo[clave] + 1` concatena código fuente de función o rompe el servicio.

**Modelo mental:** `Array` optimiza secuencias indexadas; `Object` modela registros con esquema fijo; `Set` mantiene una colección única indexada por igualdad `SameValueZero` con búsqueda \(O(1)\); y `Map` implementa un diccionario clave-valor donde cualquier tipo (incluso objetos) puede ser clave, sin cadena prototipal que contamine las búsquedas y preservando orden de inserción.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    NEED{"¿Qué representa el dato?"}
    NEED -->|"secuencia y duplicados"| ARRAY["Array"]
    NEED -->|"registro de forma fija"| OBJECT["Object"]
    NEED -->|"valores únicos"| SET["Set"]
    NEED -->|"claves dinámicas"| MAP["Map"]
```

1. **Secuencias ordenadas y registros fijos (`Array` y `Object`):** Elige `Array` cuando importa el orden posicional y puede haber duplicados; elige `Object` cuando modelas una entidad con campos conocidos de antemano.
2. **Colecciones sin duplicados (`Set`):** Cuando solo necesitas garantizar unicidad y comprobar pertenencia rápida en O(1) con `.has()`, `Set` evita recorridos lineales y duplicados accidentales.
3. **Diccionarios con claves dinámicas (`Map`):** Cuando las claves vienen de datos externos o no son strings, `Map` evita colisiones con propiedades heredadas de `Object.prototype` (como `'constructor'` o `'toString'`) y expone `.size` directamente.

#### REGLA PRÁCTICA
Si necesitas orden y puedes repetir valores, usa Array; si la forma de los campos es fija y conocida de antemano, usa Object; si solo te importa "¿ya existe esto?" sin duplicados, usa Set; si las claves se generan en tiempo de ejecución (IDs, códigos), usa Map en vez de Object — un Object con claves dinámicas puede chocar con propiedades heredadas del prototipo, un Map no.

#### Conceptos clave
- **`Set`:** Estructura iterable de valores únicos sin duplicados con comprobación rápida mediante `.has(valor)`.
- **`Map`:** Diccionario ordenado de pares clave-valor que acepta claves de cualquier tipo y expone `.size`, `.get()` y `.set()`.
- **SameValueZero:** Algoritmo de comparación usado por `Set` y `Map` donde `NaN` es igual a `NaN` y `+0` es igual a `-0`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```javascript
const enRuta = new Set(['RF-101', 'RF-102', 'RF-103']);
const conIncidencia = new Set(['RF-102', 'RF-104']);
console.log([...enRuta.difference(conIncidencia)]); // ['RF-101', 'RF-103']
console.log(enRuta.isDisjointFrom(new Set(['RF-999']))); // true
```

```bash
mkdir ejemplo-set-map
cd ejemplo-set-map
npm init -y
mkdir src
```

```javascript
const escaneos = ['RF-101', 'RF-101', 'RF-102'];
const unicos = new Set(escaneos);
const porCodigo = new Map([
  ['RF-101', { estado: 'EN_RUTA' }],
  ['RF-102', { estado: 'ENTREGADA' }]
]);
console.log([...unicos], porCodigo.get('RF-101'), porCodigo.has('RF-999'));
```

> **Trampa común:** Intentar serializar un `Map` o `Set` directamente con `JSON.stringify(porCodigo)`: devuelve `"{}"` porque sus entradas internas no son propiedades enumerables del objeto; conviértelos antes con `Object.fromEntries(porCodigo)` o `[...unicos]`.

#### Ejercicio verificable 2

En el ejemplo de `Set` y `Map`, ¿qué devuelve `porCodigo.get('RF-999')` y qué ventaja tiene `enRuta.difference(conIncidencia)` frente a filtrar manualmente un array?

**Respuesta esperada:** `porCodigo.get('RF-999')` devuelve `undefined` (y `porCodigo.has('RF-999')` devuelve `false`); `enRuta.difference(conIncidencia)` opera nativamente con búsqueda \(O(1)\) por elemento sin duplicados y devuelve directamente un nuevo `Set` con `'RF-101'` y `'RF-103'`.

</details>

### Tema 3: Inmutabilidad y actualización de estructuras anidadas · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Actualizar propiedades en estructuras anidadas copiando únicamente la ruta modificada (*structural sharing*).
- Comparar referencias antes y después de una actualización inmutable para validar cambios en estado y UI.
- Reconocer cuándo normalizar estructuras profundas en tablas planas indexadas por ID.

**Problema real:** Un reducer o manejador de estado hace `const next = { ...state }; next.destino.ciudad = 'Medellín'`; aunque `next !== state`, `next.destino === state.destino`, por lo que `state.destino.ciudad` también cambió y los selectores memorizados muestran datos inconsistentes o ignoran la actualización.

**Modelo mental:** La inmutabilidad mediante *structural sharing* no clona todo el árbol desde cero: solo crea nuevos objetos a lo largo de la rama desde la raíz hasta la propiedad modificada, reutilizando las referencias intactas del resto del árbol para mantener comparaciones por referencia (`===`) rápidas y seguras.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    OLD["estado anterior"] --> COPY["copia de cada nivel modificado"] --> NEW["estado nuevo"]
    OLD -. "permanece intacto" .-> CHECK["comparación y auditoría"]
```

1. **Copia selectiva a lo largo de la ruta modificada:** Para actualizar una propiedad anidada sin mutar el estado anterior, creas copias nuevas únicamente en los niveles desde la raíz hasta el campo cambiado (*structural sharing*).
2. **Reutilización de ramas intactas:** Los subobjetos que no cambiaron conservan la misma referencia, evitando el costo de clonar profundamente toda la estructura.
3. **Trazabilidad y detección eficiente:** Como el estado anterior permanece intacto, comparar referencias (`anterior !== nuevo`) permite auditar cambios, implementar deshacer y avisar a la UI exactamente qué cambió.

#### Conceptos clave
- **Inmutabilidad:** Principio de no alterar un valor u objeto existente, generando en su lugar una nueva versión con los cambios aplicados.
- **Structural sharing:** Reutilización de subobjetos no modificados entre la versión anterior y la nueva al actualizar un árbol de datos.
- **Normalización:** Aplanar entidades anidadas en diccionarios por ID (`byId`) evitando duplicación y actualizaciones profundas costosas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-inmutabilidad
cd ejemplo-inmutabilidad
npm init -y
mkdir src
```

```javascript
const anterior = { codigo: 'RF-101', destino: { ciudad: 'Bogotá', pais: 'CO' } };
const siguiente = {
  ...anterior,
  destino: { ...anterior.destino, ciudad: 'Medellín' }
};
console.log(anterior.destino.ciudad, siguiente.destino.ciudad);
console.log(anterior.destino === siguiente.destino);
```

**Trampa común:** Usar `{ ...anterior, destino: { ciudad: 'Medellín' } }` olvidando hacer `...anterior.destino` dentro del subobjeto: eso borra silenciosamente la propiedad `pais: 'CO'` del nuevo objeto `siguiente.destino`.

#### Ejercicio verificable 3

Al ejecutar el código de `anterior` y `siguiente`, ¿qué imprime `anterior.destino.ciudad`, `siguiente.destino.ciudad` y `anterior.destino === siguiente.destino`?

**Respuesta esperada:** Imprime `'Bogotá'`, `'Medellín'` y `false`, demostrando que `anterior.destino` quedó intacto y `siguiente.destino` es una referencia distinta.

</details>

### Tema 4: Métodos inmutables modernos · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Ordenar, invertir, insertar y reemplazar elementos en arrays sin mutarlos usando métodos ES2023 (`toSorted`, `toReversed`, `toSpliced`, `with`).
- Sustituir el patrón manual `[...arr].sort(...)` por alternativas declarativas seguras por defecto.
- Verificar la compatibilidad del entorno de ejecución (Node 20+ y navegadores modernos) antes de desplegar estos métodos.

**Problema real:** Un componente ordena una prop `paradas.sort()` directamente durante el renderizado; `Array.prototype.sort()` muta el array original en sitio, desordenando la vista padre y causando errores difíciles de reproducir entre renderizados en `StrictMode`.

**Modelo mental:** Los métodos clásicos `sort()`, `reverse()` y `splice()` mutan el array receptor y devuelven la misma referencia alterada. Sus equivalentes modernos de cambio por copia (`toSorted()`, `toReversed()`, `toSpliced()`, `with()`) asignan siempre un nuevo `Array` con los elementos transformados dejando el receptor original intacto.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    ORIGINAL["array original"] --> TOSORTED["toSorted"] --> SORTED["copia ordenada"]
    ORIGINAL --> WITH["with"] --> REPLACED["copia con reemplazo"]
    ORIGINAL -. "sin cambios" .-> VERIFY["verificación"]
```

1. **Ordenamiento seguro con `toSorted()`:** A diferencia de `Array.prototype.sort()`, que reordena el array original en sitio, `toSorted()` devuelve una copia ordenada dejando intacta la referencia recibida.
2. **Reemplazo puntual con `with()`:** `arr.with(indice, valor)` (al igual que `toReversed()` y `toSpliced()`) construye una copia con el elemento sustituido sin tocar el original.
3. **Verificación de inmutabilidad:** El array original conserva exactamente su orden y contenido previo, previniendo bugs silenciosos al renderizar props o compartir estado entre vistas.

#### Conceptos clave
- **`toSorted()` / `toReversed()`:** Variantes inmutables de `sort()` y `reverse()` que devuelven un array nuevo sin modificar el original.
- **`toSpliced(inicio, borrar, ...items)`:** Variante inmutable de `splice()` que devuelve un array nuevo con inserciones o eliminaciones aplicadas.
- **`arr.with(indice, valor)`:** Método ES2023 que devuelve una copia del array reemplazando únicamente el elemento en `indice` (soporta índices negativos).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-metodos-inmutables
cd ejemplo-metodos-inmutables
npm init -y
mkdir src
```

```javascript
const paradas = ['Bogotá', 'Cali', 'Medellín'];
const ordenadas = paradas.toSorted();
const invertidas = paradas.toReversed();
const sinCali = paradas.toSpliced(1, 1);
const corregidas = paradas.with(1, 'Palmira');

console.log({ paradas, ordenadas, invertidas, sinCali, corregidas });
```

```bash
node src/copias.js
```

**Trampa común:** Asumir que `toSorted()` sin comparador ordena números de menor a mayor: al igual que `sort()`, sin función `(a, b) => a - b` convierte los elementos a texto y ordena `'10'` antes que `'2'`.

#### Ejercicio verificable 4

En `src/copias.js`, después de ejecutar `ordenadas`, `invertidas`, `sinCali` y `corregidas`, ¿qué contiene el array `paradas` y qué devuelve `paradas.with(-1, 'Envigado')`?

**Respuesta esperada:** `paradas` conserva intacto `['Bogotá', 'Cali', 'Medellín']`, y `paradas.with(-1, 'Envigado')` devuelve `['Bogotá', 'Cali', 'Envigado']` reemplazando el último elemento sin alterar `paradas`.

</details>

### Tema 5: WeakMap y WeakSet · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Asociar metadatos temporales a objetos mediante `WeakMap` y `WeakSet` sin impedir su recolección de basura.
- Explicar por qué `WeakMap` y `WeakSet` prohíben claves primitivas y carecen de `.size` o iteración.
- Evitar fugas de memoria (*memory leaks*) al cachéar resultados o marcar objetos efímeros del DOM o de negocio.

**Problema real:** Un módulo guarda un `Map` global `procesados.set(nodoDom, datos)` para asociar estado auxiliar a elementos dinámicos de una lista; cuando el usuario elimina filas del DOM, ese `Map` mantiene referencias fuertes a los nodos borrados e impide que el *Garbage Collector* libere la memoria jamás.

**Modelo mental:** Una referencia normal (`Map`, `Set`, array) mantiene vivo el objeto mientras la colección exista. En un `WeakMap` o `WeakSet`, la referencia hacia la clave es débil (*weak reference*): el *Garbage Collector* la ignora al contar accesibilidad, de modo que cuando ningún otro lugar del programa apunta al objeto clave, su entrada desaparece automáticamente. Como la recolección ocurre de manera no determinista, el motor prohíbe iterar o consultar `.size` para no exponer estados inconsistentes de memoria.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    OBJECT["objeto de vida corta"] --> APP["referencia de la aplicación"]
    OBJECT -. "clave débil" .-> WEAK["WeakMap: metadatos"]
    APP -->|"se elimina"| GC["elegible para recolección"]
    WEAK -. "no impide liberar" .-> GC
```

1. **Asociación de metadatos sin retención fuerte:** La aplicación mantiene vivo un objeto de vida corta (como un nodo DOM) mientras un `WeakMap` guarda metadatos asociados usando ese objeto como clave débil.
2. **Eliminación de la referencia principal:** Cuando la aplicación deja de referenciar el objeto (por ejemplo al eliminar la fila del DOM), la única referencia restante es la clave débil del `WeakMap`.
3. **Recolección automática sin fugas:** Como el *Garbage Collector* ignora las referencias débiles, el objeto y su entrada en el `WeakMap` se liberan automáticamente (razón por la cual `WeakMap` no es enumerable ni tiene `.size`).

#### Conceptos clave
- **Referencia débil:** Enlace que permite acceder a un objeto mientras esté vivo en el resto del programa, pero no evita que el *Garbage Collector* lo libere.
- **`WeakMap`:** Diccionario de claves estrictamente objeto (o `Symbol` no registrado) cuyos metadatos se liberan automáticamente al destruirse la clave.
- **No enumerable:** Propiedad de `WeakMap` y `WeakSet` que impide usar `for...of`, `.keys()` o `.size` porque su contenido depende del momento de recolección.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-weak
cd ejemplo-weak
npm init -y
mkdir src
```

```javascript
const diagnosticos = new WeakMap();
const guia = { codigo: 'RF-101' };
diagnosticos.set(guia, { revisado: true });
console.log(diagnosticos.get(guia));
console.log(diagnosticos.has(guia));
```

**Trampa común:** Intentar usar un string `'RF-101'` como clave en `diagnosticos.set('RF-101', true)` esperando cachear por ID de texto: `WeakMap` lanza inmediatamente `TypeError: Invalid value used as weak map key` porque los primitivos no tienen ciclo de vida de recolección por referencia.

#### Ejercicio verificable 5

¿Por qué `diagnosticos` no dispone de `diagnosticos.size` ni `[...diagnosticos]` y qué ocurre con la entrada `{ revisado: true }` si luego reasignamos `guia = null` (suponiendo `let guia`)?

**Respuesta esperada:** No expone `.size` ni iteración porque dependería de cuándo ejecute el *Garbage Collector*, introduciendo comportamiento no determinista; si ninguna otra referencia apunta al objeto `{ codigo: 'RF-101' }`, el recolector podrá liberar tanto el objeto como su entrada asociada `{ revisado: true }` en `diagnosticos`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **map, filter, reduce, find, some/every**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Arrays y estructuras de datos funcionales** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
En un validador alguien escribe `if (cantidad == false)` y acepta `'0'` como válido sin querer. ¿Por qué `==` provoca esa coerción y qué cambia con `===`?

#### Procedimiento recomendado antes de programar (Arrays y estructuras de datos funcionales)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Arrays y estructuras de datos funcionales** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Arrays y estructuras de datos funcionales** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Arrays y estructuras de datos funcionales** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Arrays y estructuras de datos funcionales** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Arrays y estructuras de datos funcionales** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Arrays y estructuras de datos funcionales** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/javascript/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/javascript/5).
