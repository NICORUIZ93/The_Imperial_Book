# Módulo 5: El DOM y eventos del navegador

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **El DOM y eventos del navegador**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Selección y manipulación del DOM**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **El DOM y eventos del navegador**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
JavaScript es un lenguaje de **un solo hilo de ejecución** apoyado en un **Event Loop**, Call Stack, Web APIs y colas de microtareas (Promises) y macrotareas (`setTimeout`). Los objetos se enlazan por cadena de prototipos, las funciones forman clausuras (*closures*) sobre su ámbito léxico y nunca debes bloquear el hilo principal con cómputo síncrono pesado. En este módulo aplicas exactamente ese principio al trabajar con **El DOM y eventos del navegador**.

**Ficha conceptual (las 5 preguntas clave para El DOM y eventos del navegador):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: Selección y manipulación del DOM · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Seleccionar nodos del DOM con `querySelector`, validar su existencia y construir listas dinámicas usando `DocumentFragment` para agrupar inserciones.
- Renderizar datos externos de forma segura con `textContent` en lugar de `innerHTML`, neutralizando payloads de inyección HTML/XSS.
- Reemplazar el contenido de un contenedor en una sola operación con `replaceChildren()` sin duplicar elementos en re-renderizados.

**Problema real:** Una lista de entregas construida concatenando cadenas en `innerHTML` ejecuta un ataque XSS cuando el número de guía contiene `<img src=x onerror=alert(1)>`, y además provoca múltiples recálculos de layout al insertar cada `<li>` uno por uno directamente en el documento vivo.

**Modelo mental:** El DOM es un árbol vivo conectado al motor de renderizado del navegador: cada mutación directa puede disparar cálculos de estilo y layout (*reflow*); construir los nodos dentro de un `DocumentFragment` desconectado y volcarlos de una sola vez con `replaceChildren()` reduce el trabajo del navegador, mientras que `textContent` asigna nodos de texto puros sin invocar al parser HTML.

#### Conceptos clave
- **DocumentFragment:** Contenedor ligero en memoria fuera del árbol activo del documento que permite ensamblar múltiples nodos antes de insertarlos en una única operación.
- **`textContent`:** Propiedad que lee o escribe texto plano en un nodo sin interpretar etiquetas HTML, previniendo inyección de scripts.
- **`replaceChildren()`:** Método del DOM que elimina los hijos existentes de un contenedor e inserta los nuevos nodos en una sola llamada atómica.

#### Vista previa visual: Manipulación del DOM y Delegación de Eventos

Un único `addEventListener` en el `<ul>` padre controla todos los elementos, incluso los que se agregan dinámicamente:

```preview
<style>
  .row { display: flex; gap: 6px; margin-bottom: 10px; }
  input { flex: 1; padding: 6px 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: var(--fg); }
  button { padding: 6px 12px; border-radius: 6px; border: 0; background: var(--accent); color: #fff; cursor: pointer; font-weight: 600; }
  ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; }
  li { display: flex; justify-content: space-between; align-items: center; padding: 7px 10px; background: var(--card); border: 1px solid var(--border); border-radius: 6px; cursor: pointer; }
  li.done span { text-decoration: line-through; opacity: .6; }
  .del { background: transparent; color: #ef4444; border: 1px solid #ef4444; padding: 2px 7px; font-size: 11px; }
</style>
<form id="f" class="row">
  <input id="txt" placeholder="Nueva tarea de despacho..." required />
  <button type="submit">Agregar</button>
</form>
<ul id="ul">
  <li><span>Verificar guía RF-101</span><button type="button" class="del">✕</button></li>
  <li><span>Empacar pedido urgente</span><button type="button" class="del">✕</button></li>
</ul>
<script>
  const f = document.getElementById('f'), txt = document.getElementById('txt'), ul = document.getElementById('ul');
  f.onsubmit = (e) => {
    e.preventDefault();
    const li = document.createElement('li');
    li.innerHTML = '<span></span><button type="button" class="del">✕</button>';
    li.querySelector('span').textContent = txt.value.trim();
    ul.appendChild(li);
    txt.value = '';
  };
  ul.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    if (e.target.classList.contains('del')) li.remove();
    else li.classList.toggle('done');
  });
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-dom
cd ejemplo-dom
npm init -y
npm install --save-dev vite
npm pkg set type=module scripts.dev="vite"
mkdir -p src/ui
touch index.html
```

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Entregas</title>
  </head>
  <body>
    <ul id="guias" aria-live="polite"></ul>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

```js
export function renderGuias(lista, guias) {
  // El fragmento permanece fuera del documento hasta estar completo.
  const fragmento = document.createDocumentFragment();

  for (const guia of guias) {
    const elemento = document.createElement("li");
    elemento.dataset.numero = guia.numero;

    const numero = document.createElement("strong");
    // textContent trata cualquier valor externo como texto, no como HTML.
    numero.textContent = guia.numero;
    elemento.append(numero, ` — ${guia.estado}`);
    fragmento.append(elemento);
  }

  // replaceChildren evita duplicar filas al volver a renderizar.
  lista.replaceChildren(fragmento);
}
```

```js
import { renderGuias } from "./ui/render-guias.js";

const guias = [
  { numero: "RF-101", estado: "CREADA" },
  { numero: "RF-102", estado: "EN_RUTA" },
  { numero: "<img src=x onerror=alert(1)>", estado: "REVISAR" },
];

const lista = document.querySelector("#guias");
if (!lista) throw new Error("No existe #guias en index.html");
renderGuias(lista, guias);
```

```bash
npm run dev
```

> **Trampa común:** Usar `innerHTML` para insertar datos que provienen de una API o de un usuario confiando en que "solo serán códigos alfanuméricos"; en cuanto llega un valor como `<img src=x onerror=alert(1)>`, el navegador parsea la etiqueta y ejecuta JavaScript arbitrario.

#### Ejercicio verificable 1

En el ejemplo de `src/main.js`, la tercera guía tiene `numero: "<img src=x onerror=alert(1)>"`. ¿Qué se muestra en pantalla al ejecutar `renderGuias(lista, guias)` y por qué no se dispara `alert(1)`?

**Respuesta esperada:** Se muestra literalmente el texto `<img src=x onerror=alert(1)> — REVISAR` dentro del `<li>` y no se ejecuta ningún script, porque `numero.textContent = guia.numero` inserta caracteres literales sin pasar por el parser HTML del navegador.

</details>

### Tema 2: Delegación de eventos · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Delegar clics de múltiples botones dinámicos a un único listener en el contenedor padre aprovechando el burbujeo (*event bubbling*).
- Localizar con seguridad el botón accionado y su fila contenedora mediante `event.target.closest(...)` comprobando pertenencia con `lista.contains(boton)`.
- Devolver una función de limpieza (`removeEventListener`) para evitar listeners huérfanos al desmontar la vista.

**Problema real:** Una tabla de entregas registra un `addEventListener("click")` individual en cada botón al renderizar; cuando se añaden nuevas filas con `insertAdjacentHTML` los nuevos botones no responden, y al re-renderizar la lista quedan decenas de listeners retenidos en memoria.

**Modelo mental:** Cuando el usuario hace clic en un elemento (o en un `<span>`/icono dentro de un botón), el evento nace en `event.target` y sube por sus ancestros hasta `document` (*bubbling*); un único listener en el `<ul>` intercepta todos los clics —incluso de filas creadas después— y usa `closest()` para encontrar el ancestro interactivo exacto.

#### Conceptos clave
- **Event bubbling (burbujeo):** Fase de propagación en la que un evento DOM asciende desde el nodo origen (`event.target`) hacia sus ancestros hasta la raíz.
- **Delegación de eventos:** Patrón que adjunta un solo listener a un contenedor padre estable para gestionar eventos de múltiples hijos presentes y futuros.
- **`Element.closest(selector)`:** Método que recorre el propio elemento y sus ancestros hacia arriba devolviendo la primera coincidencia con el selector CSS o `null`.

#### CÓMO FUNCIONA
```mermaid
flowchart BT
    BUTTON["botón dentro de una guía"] --> LI["li[data-numero]"] --> LIST["ul: único listener"]
```

1. **Burbujeo desde el elemento pulsado (*bubbling*):** Al hacer clic en un botón dentro de una fila de guía, el evento nace en ese botón (`event.target`) y asciende hacia `li[data-numero]` y luego hasta el `<ul>` padre.
2. **Un único listener en el contenedor `<ul>`:** En vez de registrar cientos de `addEventListener` por cada botón, el listener en `<ul>` intercepta todos los clics y verifica con `event.target.closest('button')` si provienen de un botón válido y con `closest('li[data-numero]')` a qué guía pertenecen.
3. **Menos memoria y soporte automático para filas dinámicas:** Cualquier fila nueva añadida después al `<ul>` funciona inmediatamente sin registrar listeners extra y sin acumular fugas al re-renderizar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-eventos-dom
cd ejemplo-eventos-dom
npm init -y
mkdir src
touch index.html
```

```js
export function delegarAcciones(lista, alSeleccionar) {
  const manejarClick = (event) => {
    // closest tolera que el clic ocurra en un icono dentro del botón.
    const boton = event.target.closest("button[data-action]");
    if (!boton || !lista.contains(boton)) return;

    const fila = boton.closest("li[data-numero]");
    if (!fila) return;

    alSeleccionar({ accion: boton.dataset.action, numero: fila.dataset.numero });
  };

  lista.addEventListener("click", manejarClick);
  // Devolver cleanup permite desmontar la vista sin dejar listeners vivos.
  return () => lista.removeEventListener("click", manejarClick);
}
```

```js
import { delegarAcciones } from "./ui/eventos-guias.js";

const dejarDeEscuchar = delegarAcciones(lista, ({ accion, numero }) => {
  console.log(`ACCIÓN ${accion} PARA ${numero}`);
});

// La fila añadida después queda cubierta por el listener del contenedor.
lista.insertAdjacentHTML(
  "beforeend",
  '<li data-numero="RF-103"><button data-action="entregar">Entregar RF-103</button></li>',
);
```

```bash
npm run dev
```

> **Trampa común:** Comparar `event.target.matches("button[data-action]")` en lugar de usar `event.target.closest("button[data-action]")`; si el botón contiene un `<span>` o un icono SVG interno, el clic sobre el icono hace que `event.target` sea el icono y la acción se ignora silenciosamente.

#### Ejercicio verificable 2

En `delegarAcciones`, ¿para qué sirve la comprobación `!lista.contains(boton)` después de `event.target.closest("button[data-action]")`?

**Respuesta esperada:** Garantiza que el botón encontrado esté realmente dentro de la lista que administra ese listener y no en un ancestro exterior (en caso de que `lista` estuviera anidada dentro de otro botón o componente con `data-action`).

</details>

### Tema 3: Formularios y validación nativa · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Declarar restricciones de entrada con HTML nativo (`required`, `pattern`, `type="number"`, `min`, `step`) y asociar ayuda contextual con `aria-describedby`.
- Personalizar los mensajes de error con la Constraint Validation API (`setCustomValidity`, `reportValidity`) sin bloquear permanentemente el campo.
- Extraer valores tipados con `FormData` y justificar por qué la validación en cliente mejora la UX pero nunca sustituye la validación en el servidor.

**Problema real:** Un formulario define `setCustomValidity("Formato inválido")` al detectar un error, pero olvida limpiarlo en el evento `input`; aunque el usuario corrija el código a `RF-200`, el navegador sigue bloqueando el envío como si el campo continuara inválido.

**Modelo mental:** Cada control de formulario mantiene un estado interno `ValidityState` evaluado por el navegador; llamar a `setCustomValidity(mensaje)` marca `customError = true` hasta que se restablezca con cadena vacía `""`, y `new FormData(formulario)` captura en un mapa todos los controles con atributo `name` como strings (que deben convertirse explícitamente, como `Number(...)` para valores numéricos).

#### Conceptos clave
- **Constraint Validation API:** Interfaz nativa del navegador (`reportValidity`, `setCustomValidity`, `ValidityState`) para validar formularios y mostrar mensajes accesibles.
- **`FormData`:** Estructura que recopila los pares clave-valor de un `<form>` a partir del atributo `name` de cada control.
- **Validación en doble frontera:** Principio de seguridad donde el cliente valida para dar retroalimentación inmediata y el servidor vuelve a validar porque el cliente siempre es manipulable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```html
<form id="nueva-guia">
  <label for="numero">Número de guía</label>
  <input id="numero" name="numero" required pattern="RF-[0-9]+"
         aria-describedby="ayuda-numero" />
  <small id="ayuda-numero">Ejemplo: RF-200</small>
  <label for="peso">Peso en kg</label>
  <input id="peso" name="peso" type="number" min="0.1" step="0.1" required />
  <button>Crear entrega</button>
</form>
```

```bash
mkdir ejemplo-formularios
cd ejemplo-formularios
npm init -y
mkdir src
touch index.html
```

```js
export function prepararFormulario(formulario, alCrear) {
  const numero = formulario.elements.namedItem("numero");

  numero.addEventListener("invalid", () => {
    // El mensaje ofrece formato y ejemplo, no solamente dice “inválido”.
    numero.setCustomValidity("Usa RF- seguido de números, por ejemplo RF-200");
  });
  numero.addEventListener("input", () => numero.setCustomValidity(""));

  formulario.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!formulario.reportValidity()) return;
    const datos = new FormData(formulario);
    alCrear({ numero: datos.get("numero"), pesoKg: Number(datos.get("peso")) });
    formulario.reset();
  });
}
```

```bash
npm run dev
```

**Trampa común:** Olvidar el atributo `name` en un `<input>` y luego intentar leerlo con `new FormData(formulario).get("peso")`: `FormData` ignora cualquier campo sin `name` y devuelve `null`, provocando que `Number(null)` se convierta silenciosamente en `0`.

#### Ejercicio verificable 3

¿Qué ocurre si eliminas la línea `numero.addEventListener("input", () => numero.setCustomValidity(""));` en `prepararFormulario` y el usuario envía primero un código vacío y luego escribe `RF-200`?

**Respuesta esperada:** El formulario nunca permitirá el envío aunque `RF-200` cumpla `pattern="RF-[0-9]+"`, porque el mensaje personalizado asignado en el evento `invalid` mantiene el campo marcado como inválido hasta que se limpie explícitamente con `setCustomValidity("")`.

</details>

### Tema 4: Formularios accesibles: validar, anunciar y conservar la entrada · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar validación personalizada con `novalidate` y `event.preventDefault()` que conserve intacto el texto escrito por el usuario cuando ocurre un error.
- Comunicar estados de validación a tecnologías de asistencia mediante `aria-invalid`, `aria-describedby` y una región viva `role="status"`.
- Devolver el foco al campo erróneo (`input.focus()`) para que la corrección con teclado sea inmediata.

**Problema real:** Al enviar un formulario con un código mal escrito, la página se recarga o limpia el campo borrando lo que el usuario tecleó, y el mensaje de error aparece solo en color rojo sin anunciarse a lectores de pantalla ni mover el foco al control que requiere corrección.

**Modelo mental:** Desactivar los globos nativos con `novalidate` transfiere al código la responsabilidad completa de accesibilidad: `preventDefault()` conserva el estado del DOM y del input, `aria-invalid="true"` marca semánticamente el error en el árbol de accesibilidad, `role="status"` anuncia cambios de `textContent` sin interrumpir abruptamente al usuario y `focus()` sitúa el cursor donde debe corregirse.

#### Conceptos clave
- **`role="status"`:** Región viva implícita (`aria-live="polite"`) que hace que los lectores de pantalla anuncien actualizaciones de texto cuando terminan de hablar.
- **`aria-invalid`:** Atributo ARIA que indica a las tecnologías de asistencia que el valor actual de un campo no supera la validación.
- **`novalidate`:** Atributo de `<form>` que desactiva las burbujas de validación nativas del navegador para controlar la presentación y el anuncio de errores con JavaScript.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir formulario-accesible
cd formulario-accesible
```

```html
<!doctype html>
<html lang="es">
<meta charset="utf-8">
<title>Validar código</title>
<form id="consulta" novalidate>
  <label for="codigo">Código de envío</label>
  <input id="codigo" aria-describedby="ayuda estado" required>
  <p id="ayuda">Usa ENV- seguido de dígitos, por ejemplo ENV-42.</p>
  <button>Comprobar formato</button>
  <p id="estado" role="status"></p>
</form>
<script type="module" src="formulario.js"></script>
</html>
```

```javascript
const form = document.querySelector('#consulta');
const input = document.querySelector('#codigo');
const status = document.querySelector('#estado');
form.addEventListener('submit', event => {
  event.preventDefault(); // Conserva la página y el texto recibido.
  const code = input.value.trim();
  const valid = /^ENV-\d+$/.test(code);
  input.setAttribute('aria-invalid', String(!valid));
  status.textContent = valid
    ? `Formato válido: ${code}. Aún no se consultó una entrega.`
    : 'Corrige el código: debe empezar por ENV- y terminar en dígitos.';
  if (!valid) input.focus();
});
```

```bash
npx --yes http-server -p 8000 -c-1
```

Abre `http://localhost:8000`. `-c-1` desactiva la caché para que cada recarga traiga tus cambios.

**Trampa común:** Insertar dinámicamente el elemento `<p role="status">` en el mismo instante en que se asigna su texto de error; muchos lectores de pantalla solo anuncian cambios en regiones vivas que ya existían en el DOM antes de actualizar su `textContent`.

#### Ejercicio verificable 4

En `formulario.js`, si el usuario escribe `"  ENV-42  "` con espacios al principio y al final y pulsa "Comprobar formato", ¿qué valor toma `aria-invalid` en `#codigo` y por qué?

**Respuesta esperada:** Toma `"false"` (válido), porque `input.value.trim()` elimina los espacios extremos antes de evaluar `/^ENV-\d+$/`, permitiendo tolerar espacios accidentales al pegar el código sin rechazar al usuario.

</details>

### Tema 5: Web APIs — localStorage e IntersectionObserver · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Persistir preferencias no sensibles en `localStorage` con serialización JSON y recuperación segura frente a datos corruptos o versiones antiguas.
- Implementar carga paginada bajo demanda con `IntersectionObserver`, `rootMargin` y un bloqueo de reentrada (`cargando`) sin usar listeners de `scroll`.
- Desconectar el observador (`disconnect()`) cuando ya no quedan páginas o al desmontar el componente.

**Problema real:** Una aplicación falla con pantalla en blanco al arrancar porque un despliegue anterior guardó un texto plano en `localStorage` que hace fallar `JSON.parse()`, mientras que un scroll infinito basado en el evento `scroll` dispara decenas de peticiones duplicadas por segundo al llegar al final de la lista.

**Modelo mental:** `localStorage` es un almacenamiento síncrono clave-valor de strings que debe tratarse como entrada no confiable (protegida con `try/catch` y lista blanca de valores); `IntersectionObserver` delega el cálculo de intersección al motor de composición del navegador y entrega notificaciones asíncronas solo cuando el sentinela cruza el margen configurado (`rootMargin`), evitando lecturas costosas de geometría en el hilo principal.

#### Conceptos clave
- **`localStorage`:** Almacenamiento persistente por origen en el navegador que guarda pares clave-valor como strings entre recargas y sesiones.
- **`IntersectionObserver`:** Web API asíncrona que notifica cuando un elemento observado entra o sale del viewport o de un contenedor raíz con un margen opcional (`rootMargin`).
- **Sentinela:** Elemento vacío colocado al final de una lista para detectar de forma económica cuándo el usuario se acerca al final y solicitar la siguiente página.

#### LA ANALOGÍA
**Conceptos clave:** persistencia simple del lado del cliente, observación eficiente de visibilidad.

`localStorage` proporciona una forma simple de persistir datos como strings en el navegador del usuario, sobreviviendo entre recargas de página e incluso entre sesiones completas del navegador (a diferencia de `sessionStorage`, que se limpia al cerrar la pestaña), útil para casos como recordar preferencias del usuario o guardar un borrador de formulario sin necesidad de un servidor. Es importante recordar que `localStorage` solo almacena strings: guardar objetos requiere serializarlos explícitamente con `JSON.stringify()` antes de guardar, y deserializarlos con `JSON.parse()` al leer, y que su capacidad es limitada (típicamente unos pocos megabytes según el navegador), inapropiado para almacenar volúmenes grandes de datos.

`IntersectionObserver` es una API moderna y eficiente para detectar cuándo un elemento entra o sale del viewport visible (o de cualquier otro elemento contenedor especificado), reemplazando el patrón anterior, mucho menos eficiente, de escuchar el evento `scroll` y calcular manualmente en cada disparo si un elemento específico está visible (una operación costosa si se ejecuta en cada uno de los muchos eventos de scroll que ocurren durante un desplazamiento continuo del usuario). En vez de eso, `IntersectionObserver` notifica de forma asíncrona y eficiente, gestionada internamente por el navegador, exactamente cuándo ocurre un cambio real de intersección, sin necesidad de recalcular constantemente en cada pequeño movimiento de scroll.

El caso de uso más común de `IntersectionObserver` es el scroll infinito: colocar un elemento "sentinela" invisible al final de una lista de resultados, y observar cuándo ese sentinela se vuelve visible en el viewport (indicando que el usuario se ha desplazado hasta cerca del final de la lista actual), disparando en ese momento la carga de más resultados adicionales, típicamente mediante una petición a una API (Módulo 6). Otro uso frecuente es implementar "lazy loading" de imágenes: cargar la imagen real de un elemento solo cuando ese elemento se acerca a entrar en el viewport visible, en vez de cargar todas las imágenes de la página completa desde el inicio, mejorando el tiempo de carga inicial percibido.

Ambas APIs —`localStorage` e `IntersectionObserver`— ilustran un principio recurrente en el diseño de APIs modernas del navegador: preferir mecanismos declarativos y eficientes gestionados internamente por el navegador (observadores) sobre patrones imperativos que requieren que el propio JavaScript de la aplicación recalcule constantemente el estado relevante en respuesta a eventos de alta frecuencia como el scroll.

**Analogía:** `localStorage` es como una libreta personal que cada visitante deja guardada en su propia casillero al salir de un edificio, disponible de nuevo exactamente donde la dejó en su próxima visita; `IntersectionObserver` es como un sensor de movimiento inteligente que notifica automáticamente cuando algo entra en un área específica, en vez de requerir que alguien revise constantemente y de forma manual esa área cada fracción de segundo.

**¿Por qué es importante?** `IntersectionObserver` es sustancialmente más eficiente que escuchar `scroll` manualmente para detectar visibilidad, y `localStorage` es la forma más simple de persistencia del lado del cliente sin requerir un backend, ambas ampliamente usadas en interfaces web reales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-web-apis
cd ejemplo-web-apis
npm init -y
mkdir src
touch index.html
```

```js
const CLAVE = "app:filtro";

export function prepararPreferencias(select) {
  try {
    // JSON.parse puede fallar si otra versión escribió un valor incompatible.
    const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? "null");
    if (["TODAS", "CREADA", "EN_RUTA"].includes(guardado)) select.value = guardado;
  } catch (error) {
    console.warn("Preferencia dañada; se usará TODAS", error);
    localStorage.removeItem(CLAVE);
    select.value = "TODAS";
  }

  select.addEventListener("change", () => {
    localStorage.setItem(CLAVE, JSON.stringify(select.value));
  });
}

export function observarSiguientePagina(sentinela, cargarPagina) {
  let cargando = false;
  const observador = new IntersectionObserver(async ([entrada]) => {
    if (!entrada.isIntersecting || cargando) return;
    cargando = true;
    try {
      const hayMas = await cargarPagina();
      if (!hayMas) observador.disconnect();
    } finally {
      cargando = false;
    }
  }, { rootMargin: "200px" });
  observador.observe(sentinela);
  return () => observador.disconnect();
}
```

```bash
npm run dev
```

**Trampa común:** Omitir la bandera de guardia (`cargando`) dentro del callback de `IntersectionObserver` o no restablecerla en `finally`: si el sentinela permanece visible mientras la petición sigue pendiente, o si `cargarPagina()` rechaza con error, se disparan cargas duplicadas o el scroll infinito queda bloqueado para siempre.

#### Ejercicio verificable 5

En `prepararPreferencias(select)`, ¿qué ocurre si alguien edita manualmente en DevTools la clave `app:filtro` en `localStorage` y guarda el valor `"{mal-json"` antes de recargar la página?

**Respuesta esperada:** `JSON.parse` lanza un `SyntaxError` capturado por el `catch`, se registra una advertencia en consola, se elimina la clave corrupta con `localStorage.removeItem(CLAVE)` y el selector se restablece de forma segura a `"TODAS"`.

</details>

### Tema 6: ResizeObserver y MutationObserver · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Adaptar el layout de un componente según su ancho real usando `ResizeObserver` y variables CSS (`--columnas`) en lugar de escuchar el evento global `window.resize`.
- Detectar inserciones de nodos externos con `MutationObserver` acotando estrictamente la observación a `{ childList: true }`.
- Devolver una función `destruir()` que desconecte ambos observadores al retirar la vista.

**Problema real:** Un panel lateral colapsable cambia el ancho del tablero de entregas sin redimensionar la ventana del navegador, dejando las columnas apretadas porque el código escuchaba `window.resize`; simultáneamente, un `MutationObserver` mal configurado con `{ subtree: true, attributes: true }` provoca bucles infinitos al reaccionar a sus propios cambios de atributos.

**Modelo mental:** `ResizeObserver` observa la caja de contenido de un nodo concreto y entrega su `contentRect` en cada cambio real de tamaño, independientemente de qué lo causó; `MutationObserver` acumula en microtasks los `MutationRecord` producidos por cambios en el árbol DOM, por lo que limitar sus opciones al mínimo necesario (`childList: true`) evita trabajo superfluo y ciclos de retroalimentación.

#### Conceptos clave
- **`ResizeObserver`:** API del navegador que notifica cambios de dimensiones de elementos específicos a partir de `entry.contentRect`.
- **`MutationObserver`:** API asíncrona que observa cambios estructurales (hijos, atributos o texto) en un nodo del DOM.
- **Desconexión (`disconnect()`):** Método que detiene todas las observaciones activas y libera las referencias retenidas por el observer.

#### LA ANALOGÍA
**Conceptos clave:** observación de cambios de tamaño y de cambios en el árbol del DOM.

`ResizeObserver` notifica de forma eficiente cuándo el tamaño de un elemento observado cambia, ya sea por una acción directa del usuario (redimensionar la ventana del navegador) o indirectamente por cambios de layout provocados por otro contenido de la página (como una imagen que termina de cargar y empuja el tamaño de un contenedor adyacente). Antes de esta API, detectar cambios de tamaño de un elemento específico (no de toda la ventana) requería trucos indirectos y menos confiables, como escuchar el evento `resize` global de la ventana y recalcular manualmente el tamaño de cada elemento de interés, un enfoque que además no capturaba cambios de tamaño provocados por causas distintas al redimensionamiento de la ventana completa.

`MutationObserver` notifica cuándo el árbol del DOM cambia dentro de un elemento observado: adición o eliminación de nodos hijos, cambios de atributos, o cambios de texto, según qué tipos de mutación se configuren explícitamente al crear el observador. Este mecanismo es útil para reaccionar a cambios en el DOM provocados por código externo sobre el que no se tiene control directo (por ejemplo, una biblioteca de terceros que inserta contenido dinámicamente en un contenedor específico), permitiendo ejecutar lógica propia en respuesta a esos cambios sin necesidad de modificar el código de esa biblioteca externa directamente.

Ambos observadores comparten un patrón de diseño común con `IntersectionObserver` (Tema 4): en vez de sondear activamente el estado (verificar repetidamente y de forma manual si algo cambió, un patrón costoso e ineficiente conocido como "polling"), se registra un callback una única vez, y el navegador se encarga internamente de notificar de forma eficiente y asíncrona exactamente cuándo ocurre el cambio relevante, sin desperdiciar ciclos de procesamiento en verificaciones innecesarias cuando nada ha cambiado realmente.

Es importante desconectar estos observadores explícitamente (`observer.disconnect()`) cuando el elemento que observan se elimina de la página o cuando la lógica que depende de ellos ya no es necesaria, para evitar que el observador siga consumiendo recursos innecesariamente de forma indefinida, un descuido de limpieza que, aunque no cause errores visibles inmediatos, puede acumular overhead innecesario en aplicaciones de larga duración con muchos componentes creándose y destruyéndose dinámicamente.

**Analogía:** `ResizeObserver` es como un sastre que automáticamente te notifica en cuanto detecta que tu talla cambió, sin que tengas que medirte constantemente tú mismo; `MutationObserver` es como una cámara de seguridad que notifica automáticamente cualquier cambio específico en una habitación vigilada (algo que entra, sale, o se mueve), sin necesidad de revisar manualmente la habitación cada cierto tiempo para comprobar si algo cambió.

**¿Por qué es importante?** Estos observadores permiten reaccionar eficientemente a cambios de tamaño o de estructura del DOM sin recurrir a sondeo costoso e ineficiente, un patrón de diseño consistente y recomendado en las Web APIs modernas del navegador.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-observers
cd ejemplo-observers
npm init -y
mkdir src
touch index.html
```

```js
export function observarPanel(panel, lista) {
  const tamanos = new ResizeObserver(([entrada]) => {
    // El ancho del componente decide su layout, no el ancho de la ventana.
    const columnas = entrada.contentRect.width >= 720 ? 3 : 1;
    lista.style.setProperty("--columnas", columnas);
    console.log("COLUMNAS", columnas);
  });

  const mutaciones = new MutationObserver((registros) => {
    const agregados = registros.reduce((total, registro) => total + registro.addedNodes.length, 0);
    console.log("NODOS EXTERNOS", agregados);
  });

  tamanos.observe(panel);
  // Observamos solo hijos directos; no atributos ni todo el subárbol.
  mutaciones.observe(lista, { childList: true });

  return function destruir() {
    tamanos.disconnect();
    mutaciones.disconnect();
  };
}
```

```bash
npm run dev
```

**Trampa común:** Activar `{ subtree: true, attributes: true, childList: true }` por defecto en `MutationObserver` cuando solo necesitas detectar hijos directos: cada cambio de clase o estilo en cualquier descendiente dispara el callback, degradando la fluidez de la página.

#### Ejercicio verificable 6

En `observarPanel(panel, lista)`, si otro script cambia un atributo `class` de un `<li>` existente dentro de `lista` sin añadir ni quitar nodos, ¿se ejecutará el callback de `mutaciones`? ¿Por qué?

**Respuesta esperada:** No se ejecutará, porque `mutaciones.observe(lista, { childList: true })` únicamente observa adiciones y eliminaciones de hijos directos de `lista`, ignorando cambios de atributos y mutaciones en descendientes más profundos.

</details>

### Tema 7: requestAnimationFrame y requestIdleCallback · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Animar transformaciones en JavaScript sincronizadas con el repintado mediante `requestAnimationFrame` y cálculo de progreso basado en `timestamp`.
- Respetar la preferencia del sistema `prefers-reduced-motion: reduce` y devolver una función de cancelación con `cancelAnimationFrame`.
- Planificar tareas no urgentes con `requestIdleCallback` incorporando un fallback seguro para navegadores que no lo implementan (como Safari).

**Problema real:** Una barra de progreso animada incrementando `x += 4` en cada frame corre al doble de velocidad en monitores de 120 Hz que en pantallas de 60 Hz, ignora a usuarios sensibles al movimiento y falla con `TypeError` en Safari al invocar `requestIdleCallback` sin comprobar soporte.

**Modelo mental:** El navegador ejecuta `requestAnimationFrame` justo antes de la fase de estilo, layout y pintado de cada frame entregando un `DOMHighResTimeStamp` monótono: derivar el progreso de `(timestamp - inicio) / duracionMs` desacopla la duración real de la tasa de refresco; por su parte, `requestIdleCallback` aprovecha el tiempo sobrante al final del frame para tareas diferibles sin competir con la interacción del usuario.

#### Conceptos clave
- **`requestAnimationFrame` (rAF):** API que agenda un callback justo antes del próximo repintado del navegador, recibiendo un `timestamp` de alta precisión.
- **`requestIdleCallback`:** API que programa trabajo de baja prioridad en ventanas ociosas del hilo principal, con opción de `timeout` máximo.
- **`prefers-reduced-motion`:** Media query del sistema operativo que indica que el usuario prefiere reducir o eliminar animaciones continuas.

#### LA ANALOGÍA
**Conceptos clave:** sincronización con el ciclo de renderizado, trabajo de baja prioridad en tiempo ocioso.

`requestAnimationFrame(callback)` programa la ejecución de `callback` justo antes de que el navegador realice el siguiente repintado visual de la página, típicamente sincronizado con la frecuencia de actualización de la pantalla del usuario (comúnmente 60 veces por segundo). Esto lo hace la herramienta correcta para cualquier animación programada directamente en JavaScript (en vez de usar animaciones CSS, que suelen ser preferibles cuando son suficientes para el efecto deseado): usar `setTimeout` con un intervalo fijo para animaciones produce resultados visualmente inconsistentes, porque no está sincronizado con el ciclo real de repintado del navegador y puede disparar la actualización en momentos que no coinciden con cuándo el navegador realmente va a repintar la pantalla, mientras que `requestAnimationFrame` garantiza que cada actualización de la animación ocurra exactamente en sincronía con un repintado real, evitando tanto actualizaciones desperdiciadas (que ocurren pero nunca se muestran porque el navegador aún no repintó) como saltos visuales perceptibles.

`requestIdleCallback(callback)` programa la ejecución de `callback` durante un período de tiempo en que el navegador está genuinamente ocioso (sin trabajo urgente pendiente de renderizado o de respuesta a interacción del usuario), siendo apropiado para trabajo de baja prioridad que puede posponerse sin afectar la experiencia percibida por el usuario, como el registro de analíticas no urgentes, pre-cálculos especulativos que podrían no llegar a necesitarse, o limpieza de datos en segundo plano. El callback recibe un objeto con información sobre cuánto tiempo restante de ociosidad está disponible, permitiendo que el propio código decida ceder el control de vuelta al navegador antes de que ese tiempo se agote, en vez de monopolizar el hilo principal con trabajo prolongado que podría retrasar una interacción urgente del usuario que llegue en medio de esa ejecución.

Elegir entre estos dos mecanismos según la naturaleza del trabajo —visualmente crítico y sincronizado con el repintado (`requestAnimationFrame`) frente a genuinamente prescindible y de baja prioridad (`requestIdleCallback`)— es importante para no congestionar innecesariamente el hilo principal de JavaScript con trabajo que compite por los mismos recursos que la interactividad y la fluidez visual que el usuario percibe directamente, una consideración de rendimiento particularmente relevante en aplicaciones con animaciones complejas o con volúmenes grandes de procesamiento de datos en segundo plano.

Ambas APIs, junto con los observadores del Tema 6, forman parte de un conjunto más amplio de herramientas del navegador diseñadas específicamente para que el código de la aplicación pueda cooperar de forma eficiente con el ciclo de renderizado y con la disponibilidad real de recursos del navegador, en vez de competir ciegamente por el hilo único de JavaScript sin ninguna consideración de prioridad o de sincronización con el repintado visual real.

**Analogía:** `requestAnimationFrame` es como sincronizar cada paso de un bailarín exactamente con el compás de la música (el ciclo de repintado del navegador), garantizando que cada movimiento se vea fluido y en el momento correcto; `requestIdleCallback` es como aprovechar los momentos de pausa genuina entre tareas urgentes de un equipo de trabajo para adelantar tareas de baja prioridad que pueden esperar, sin interrumpir nunca el trabajo urgente cuando este llega.

**¿Por qué es importante?** Usar la API correcta según la naturaleza del trabajo —animaciones sincronizadas frente a trabajo de baja prioridad diferible— evita competir innecesariamente por recursos del hilo principal con la interactividad y fluidez visual que el usuario percibe directamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-animacion
cd ejemplo-animacion
npm init -y
mkdir src
touch index.html
```

```js
export function animarMarcador(elemento, destinoPx, duracionMs = 800) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    elemento.style.transform = `translateX(${destinoPx}px)`;
    return () => {};
  }

  let id;
  let inicio;
  function frame(timestamp) {
    inicio ??= timestamp;
    // El progreso depende del tiempo; una pantalla lenta no cambia la duración.
    const progreso = Math.min((timestamp - inicio) / duracionMs, 1);
    elemento.style.transform = `translateX(${destinoPx * progreso}px)`;
    if (progreso < 1) id = requestAnimationFrame(frame);
  }
  id = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(id);
}

export function cuandoHayaTiempo(tarea) {
  // Safari puede no ofrecer requestIdleCallback; el fallback conserva funcionalidad.
  if ("requestIdleCallback" in window) return requestIdleCallback(tarea, { timeout: 2000 });
  return setTimeout(() => tarea({ timeRemaining: () => 0 }), 0);
}
```

```bash
npm run dev
```

**Trampa común:** Animar propiedades de geometría como `left` o `width` dentro de `requestAnimationFrame` en vez de `transform`, o calcular el avance sumando píxeles fijos por frame; lo primero fuerza recalcular layout en cada frame y lo segundo hace que la duración varíe según los Hz de la pantalla.

#### Ejercicio verificable 7

En `animarMarcador(elemento, destinoPx, duracionMs = 800)`, ¿qué sucede si el usuario tiene activada la preferencia de movimiento reducido en su sistema operativo?

**Respuesta esperada:** La comprobación `matchMedia("(prefers-reduced-motion: reduce)").matches` devuelve `true`, coloca inmediatamente el marcador en su posición final `translateX(${destinoPx}px)` sin iniciar ningún bucle `requestAnimationFrame` y retorna una función de cancelación vacía `() => {}`.

</details>

#### Comprueba lo construido

Levanta el servidor de desarrollo y verifica en el panel **Performance** que la planificación con `requestAnimationFrame` o tareas troceadas mantiene los frames bajo 16 ms sin bloquear la escritura ni los clics del usuario:

```bash
npm run dev
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Selección y manipulación del DOM**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **El DOM y eventos del navegador** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucle `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 10)` imprime `3, 3, 3`. ¿Qué cambia si reemplazas `var` por `let` y por qué?

#### Procedimiento recomendado antes de programar (El DOM y eventos del navegador)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **El DOM y eventos del navegador** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **El DOM y eventos del navegador** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **El DOM y eventos del navegador** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **El DOM y eventos del navegador** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **El DOM y eventos del navegador** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **El DOM y eventos del navegador** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/javascript/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/javascript/6).
