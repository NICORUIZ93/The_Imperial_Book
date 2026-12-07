# Módulo 1: Estado local y el ciclo de render

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Estado local y el ciclo de render**, comprobando su comportamiento con pruebas reproducibles.

**Servidor del módulo:** cada ejemplo se sirve con `npm run dev` dentro del proyecto `aurora-react` del módulo 0; abre `http://localhost:5173` para ver el resultado y ejecuta `npm test` para las pruebas (Vitest, configurado una sola vez en «Prepara las pruebas» del módulo 0). Si el puerto cambia, usa el que imprima la terminal.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **useState y actualizaciones funcionales**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Estado local y el ciclo de render**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **Estado local y el ciclo de render**.

**Ficha conceptual (las 5 preguntas clave para Estado local y el ciclo de render):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Estado local y el ciclo de render** dentro de `react`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Estado local y el ciclo de render** en proyectos de react. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `react`. |
| **Por qué se aplica aquí** | Porque dominar **Estado local y el ciclo de render** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Estado local y el ciclo de render**. |


### Tema 1: useState y actualizaciones funcionales · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Distinguir cuándo pasar un valor directo a `setState` frente a pasar una función actualizadora (`i => i + 1`).
- Evitar pérdidas de incrementos cuando un mismo manejador de eventos encola varias actualizaciones consecutivas sobre el mismo estado en `FormularioConfirmacion`.
- Explicar cómo React procesa la cola de actualizadores funcionales antes de calcular el siguiente render.

**Problema real:** Un botón de reintento en `FormularioConfirmacion` llama dos veces a `setIntentos(intentos + 1)` dentro del mismo manejador (por ejemplo, al combinar un intento automático y uno manual). Aunque el usuario espera que el contador suba en 2, solo sube en 1 porque ambas llamadas leen el mismo valor congelado de `intentos` del render actual.

**Modelo mental:** Cada llamada a `setState` no muta la variable de estado inmediatamente, sino que encola una actualización para el próximo render. Si pasas un valor (`intentos + 1`), reemplazas la cola con ese número calculado ahora; si pasas una función (`i => i + 1`), React la ejecuta en orden pasándole el resultado de la actualización anterior en la cola.

#### Conceptos clave
- **Actualización funcional:** Forma de invocar el setter de `useState` pasando un callback `(prev => next)` que recibe el último estado pendiente en la cola.
- **Cola de actualizaciones:** Lista interna en la que React acumula todas las llamadas a `setState` disparadas antes del siguiente ciclo de render.
- **Clausura de render (stale closure):** Captura del valor de una variable de estado perteneciente al render en que se creó el manejador, que no cambia aunque llames al setter dentro del mismo evento.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Inicio: intentos = 0<br/>Usuario hace click"]
    
    B["setIntentos intentos + 1<br/>setIntentos intentos + 1"]
    C["setIntentos i => i + 1<br/>setIntentos i => i + 1"]
    
    A -->|Forma estática| B
    A -->|Forma funcional| C
    
    B -->|Ambas leen<br/>el mismo 0| D["Resultado:<br/>intentos = 1<br/>ERROR"]
    C -->|Primera obtiene 0,<br/>Segunda obtiene 1| E["Resultado:<br/>intentos = 2<br/>CORRECTO"]
    
    style D fill:#ffebee
    style E fill:#e8f5e9
```

1. **Instantánea congelada en la forma estática:** Al hacer clic con `intentos = 0`, llamar dos veces a `setIntentos(intentos + 1)` evalúa `0 + 1` en ambas llamadas porque `intentos` no cambia dentro del mismo render; la cola recibe dos veces el valor `1` y el resultado final es `1`.
2. **Encadenamiento sobre el estado pendiente en la forma funcional:** Al pasar `setIntentos(i => i + 1)` dos veces, React encola dos funciones actualizadoras; al procesar la cola, la primera recibe `0` y devuelve `1`, y la segunda recibe ese `1` pendiente y devuelve `2`.
3. **Regla práctica:** Siempre que el nuevo valor dependa del valor anterior (contadores, toggles, listas), usa la forma funcional `prev => ...` para evitar sobrescrituras por estado obsoleto.

[Laboratorio visual interactivo: Simula setState estático vs funcional y bailout](/visuals/temas/react/ciclo-render-estado.html)

#### Vista previa visual: Actualización funcional `setCount(c => c + 1)` e Input Controlado

Compara pulsar **+3 con valor capturado** (se queda en `+1` por instantánea de render) frente a **+3 con actualización funcional** (`c => c + 1`):

```preview
<style>
  .row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 10px; }
  .num { font-size: 22px; font-weight: 800; color: var(--accent); min-width: 36px; text-align: center; }
  button { padding: 5px 10px; border-radius: 6px; border: 1px solid var(--border); background: var(--card); color: var(--fg); cursor: pointer; font-size: 12px; }
  input { padding: 6px 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: var(--fg); width: 200px; }
</style>
<div class="row">
  <span class="num" id="n">0</span>
  <button id="bug">+3 (instantánea: count + 1)</button>
  <button id="ok">+3 (funcional: c => c + 1)</button>
  <button id="rst">Reset</button>
</div>
<div class="row">
  <input id="inp" placeholder="Input controlado..." />
  <span style="font-size:13px">Vista en vivo: <strong id="mirror">(vacío)</strong></span>
</div>
<script>
  let count = 0;
  const n = document.getElementById('n');
  const paint = () => { n.textContent = count; };
  document.getElementById('bug').onclick = () => { const snap = count; count = snap + 1; count = snap + 1; count = snap + 1; paint(); };
  document.getElementById('ok').onclick = () => { [1,2,3].forEach(() => { count = count + 1; }); paint(); };
  document.getElementById('rst').onclick = () => { count = 0; paint(); };
  document.getElementById('inp').oninput = (e) => { document.getElementById('mirror').textContent = e.target.value || '(vacío)'; };
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar vas a construir un contador de "intentos de confirmación" en `FormularioConfirmacion` que se incremente correctamente cuando un mismo manejador lo actualiza dos veces. Prerrequisitos: Módulo 0 completo.

> **Trampa común:** Suponer que `setIntentos(intentos + 1)` modifica la variable `intentos` en la línea siguiente y leer `intentos` justo después para tomar decisiones o disparar otra actualización.

#### Ejercicio verificable 1

Si `intentos` vale `3` en el render actual y un manejador ejecuta `setIntentos(intentos + 1)` seguido de `setIntentos(i => i + 1)`, ¿cuál será el valor de `intentos` en el siguiente render?

**Respuesta esperada:** `5`. La primera llamada encola reemplazar el estado por `4` (`3 + 1`), y la segunda recibe ese `4` pendiente en la cola y devuelve `4 + 1 = 5`.

</details>

### Tema 2: Render frente a commit · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Diferenciar la fase de render (ejecución pura de la función del componente) de la fase de commit (aplicación de diferencias mínimas al DOM real).
- Verificar con trazas en consola y DevTools que una ejecución de `FormularioConfirmacion` no implica necesariamente mutaciones en el DOM.
- Comprender por qué React puede invocar la función de render más de una vez (por ejemplo en `StrictMode`) sin duplicar cambios en pantalla.

**Problema real:** Un desarrollador coloca una llamada a `analytics.track('vista')` directamente en el cuerpo de `FormularioConfirmacion` pensando que el componente solo se ejecuta cuando cambia lo que ve el usuario. En producción, cada re-render del padre o doble render de desarrollo dispara eventos duplicados aunque el DOM del formulario no haya cambiado ni un píxel.

**Modelo mental:** Renderizar en React es calcular una descripción en memoria del árbol de UI llamando a tu función; hacer commit es el paso posterior donde React aplica al DOM solo los parches estrictamente necesarios. Si el árbol calculado coincide con el anterior, el commit no toca el DOM.

#### Conceptos clave
- **Fase de render:** Ejecución de las funciones de los componentes para generar un nuevo árbol de elementos React en memoria; debe ser pura y sin efectos secundarios.
- **Fase de commit:** Momento en el que React sincroniza las diferencias detectadas durante la reconciliación con el DOM real del navegador.
- **Bailout de render:** Optimización interna por la cual React evita trabajo adicional cuando un cambio de estado devuelve exactamente el mismo valor (`Object.is`) o no produce cambios en el DOM.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Estado cambia:<br/>pin = '123456'"]
    
    B["FASE DE RENDER:<br/>Ejecuta función del componente<br/>Genera nuevo árbol de elementos"]
    C["console.log se ejecuta aquí<br/>(tal vez múltiples veces)"]
    
    D["Reconciliación:<br/>Compara árbol nuevo vs anterior<br/>¿Hay cambios reales?"]
    
    E["Cambios encontrados"]
    F["No hay cambios"]
    
    G["FASE DE COMMIT:<br/>Aplica cambios al DOM real<br/>El input se actualiza en pantalla"]
    H["NO aplica nada al DOM<br/>El input se ve igual<br/>(pero la función se ejecutó)"]
    
    A -->|1| B
    B -->|durante| C
    B -->|2| D
    D -->|Sí| E
    D -->|No| F
    E -->|3| G
    F -->|3| H
    
    style B fill:#fff3e0
    style G fill:#4caf50
    style H fill:#ffeb3b
```

1. **Fase de Render (cálculo puro en memoria):** Al cambiar `pin`, React invoca tu función componente (y ejecuta cualquier `console.log` dentro de ella, incluso dos veces bajo `<StrictMode>`) para construir un nuevo árbol de elementos en memoria.
2. **Reconciliación (comparación diferencial):** React contrasta el árbol recién calculado contra el árbol anterior para averiguar si realmente cambió algún atributo, texto o nodo.
3. **Fase de Commit (parche mínimo al DOM):** Solo si hubo diferencias reales, React entra en Commit y modifica únicamente los nodos DOM afectados; si el resultado es idéntico al anterior, el navegador no toca el DOM aunque la función se haya ejecutado.

#### REGLA PRÁCTICA
El render puede ejecutarse (y tu `console.log` puede correr, incluso varias veces) sin que haya ningún cambio visible en el DOM: el commit solo ocurre si la reconciliación encuentra una diferencia real entre el árbol nuevo y el anterior.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar vas a demostrar con un `console.log` dentro de `FormularioConfirmacion` que ejecutar la función del componente (render) no siempre produce un cambio visible en el DOM (commit). Prerrequisitos: Tema 1 de este módulo.

> **Trampa común:** Confundir «se ejecutó el `console.log` del componente» con «React destruyó y volvió a pintar todo el HTML en el navegador», lo que lleva a añadir optimizaciones prematuras innecesarias.

#### Ejercicio verificable 2

Si el componente padre de `FormularioConfirmacion` cambia un estado propio que no afecta a las props de `FormularioConfirmacion`, ¿se ejecuta el `console.log` dentro de `FormularioConfirmacion` y se modifica su `<input>` en el DOM?

**Respuesta esperada:** Sí se ejecuta el `console.log` (fase de render), porque por defecto React vuelve a renderizar los hijos cuando el padre se renderiza; sin embargo, no se modifica el `<input>` en el DOM (fase de commit sin cambios sobre ese nodo) porque la reconciliación detecta que su descripción es idéntica.

</details>

### Tema 3: Batching de actualizaciones · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Comprobar empíricamente que múltiples llamadas a `setState` dentro de un mismo manejador se agrupan en un único ciclo de render y commit.
- Entender cómo el batching automático de React 18+ abarca también callbacks asíncronos (`setTimeout`, `Promise`, eventos nativos).
- Evitar estados intermedios inconsistentes en pantalla al actualizar varias variables relacionadas (`enviando`, `intentos`, `error`) juntas.

**Problema real:** En `FormularioConfirmacion`, al pulsar Enviar se ejecutan `setEnviando(true)`, `setIntentos(i => i + 1)` y `setError(null)`. Sin batching, el usuario vería parpadeos intermedios con el botón cargando mientras aún aparece el mensaje de error anterior, además de pagar tres renders en lugar de uno.

**Modelo mental:** React actúa como un camarero que anota todo tu pedido antes de ir a la cocina: espera a que termine el manejador actual (o la microtarea asíncrona en React 18+) para procesar juntas todas las actualizaciones pendientes y producir un único render consistente.

#### Conceptos clave
- **Batching automático:** Agrupación de múltiples actualizaciones de estado en un solo re-render para mejorar el rendimiento y evitar estados visuales a medio actualizar.
- **Estado intermedio (tearing):** Situación en la que la UI mostraría una combinación inconsistente de dos variables de estado si una se renderizara antes que la otra.
- **flushSync:** Utilidad de escape de `react-dom` (rara vez necesaria) que fuerza a React a aplicar un `setState` de forma síncrona saltándose el batching.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["3 setState en el mismo manejador:<br/>setEnviando true<br/>setIntentos i => i + 1<br/>setError null"]
    
    B["SIN BATCHING:<br/>3 renders + 3 commits<br/>Ineficiente"]
    C["CON BATCHING:<br/>1 render + 1 commit<br/>Aplica el estado final"]
    
    A -->|Antes de React 18| B
    A -->|React 18+| C
    
    B -->|Resultado visual| D["console.log impreso 3 veces<br/>DOM actualizado 3 veces"]
    C -->|Resultado visual| E["console.log impreso 1 vez<br/>DOM actualizado 1 vez<br/>(pero refleja el estado final)"]
    
    style B fill:#ffebee
    style C fill:#e8f5e9
    style D fill:#ffcdd2
    style E fill:#c8e6c9
```

1. **Sin batching (modelo previo a React 18 fuera de eventos React):** Cada llamada (`setEnviando(true)`, `setIntentos(i => i + 1)`, `setError(null)`) dispararía su propio render y commit por separado, ejecutando el componente 3 veces y exponiendo estados intermedios inconsistentes en pantalla.
2. **Con batching automático (React 18+):** React espera a que termine el manejador (e incluso callbacks asíncronos como `fetch` o `setTimeout`) y agrupa las tres actualizaciones en una sola pasada.
3. **Efecto directo en rendimiento y coherencia:** El componente se ejecuta una única vez (`console.log` impreso 1 vez) y el DOM recibe un solo commit con el estado final combinado, sin necesidad de empaquetar estados independientes en un solo objeto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar vas a confirmar con un `console.log` que tres llamadas a `setState` dentro del mismo manejador de `FormularioConfirmacion` producen un único render, no tres. Prerrequisitos: Tema 2 de este módulo.

**Trampa común:** Agrupar artificialmente estados no relacionados en un único objeto grande por miedo a que llamar a tres setters separados cause tres renders; en React 18+ el batching automático ya los consolida en un solo render.

#### Ejercicio verificable 3

Dentro de un manejador `onClick` de `FormularioConfirmacion` llamas a `setEnviando(true)`, `setIntentos(i => i + 1)` y `setError(null)` en ese orden. ¿Cuántas veces se ejecuta el cuerpo de `FormularioConfirmacion` en producción?

**Respuesta esperada:** Una sola vez. React agrupa las tres llamadas mediante batching y realiza un único render con el estado final combinado (`enviando: true`, `intentos` incrementado y `error: null`).

</details>

### Tema 4: Componentes controlados · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Vincular el valor de un `<input>` al estado de React mediante `value` y `onChange` para convertirlo en un componente controlado.
- Validar, transformar o restringir la entrada del usuario en tiempo real (como limitar el campo de PIN en `FormularioConfirmacion`).
- Evitar la transición accidental de un input no controlado a controlado inicializando correctamente el estado.

**Problema real:** Un desarrollador inicializa `const [pin, setPin] = useState()` (sin cadena vacía) y lo pasa a `<input value={pin} onChange={...} />`. Al escribir la primera tecla, `pin` pasa de `undefined` a `'5'`, y React lanza una advertencia en consola porque el input cambió de no controlado a controlado a mitad de su vida útil.

**Modelo mental:** En un componente controlado, el `<input>` del DOM deja de ser el dueño de su propio texto: solo refleja el `value` que React le pasa en cada render, y cada pulsación notifica a `onChange` para que React decida si actualiza el estado y vuelve a renderizar el nuevo valor.

#### Conceptos clave
- **Componente controlado:** Elemento de formulario cuyo valor actual está gobernado por el estado de React mediante las props `value` (o `checked`) y `onChange`.
- **Componente no controlado:** Elemento de formulario cuyo valor lo gestiona internamente el DOM y se lee solo cuando se necesita (por ejemplo, con `FormData` o `useRef`).
- **Única fuente de verdad:** Principio por el cual un dato vive en un solo lugar (el estado de React) y la UI siempre deriva de él sin copias desincronizadas.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Usuario tipea '5' en el input"]
    
    B["onChange se dispara<br/>setPin 5"]
    
    C["React actualiza estado:<br/>pin = '5'"]
    
    D["Re-render del componente<br/>value={pin}"]
    
    E["Input muestra '5'<br/>sincronizado con estado"]
    
    F["React es la única<br/>fuente de verdad"]
    
    A -->|Evento del DOM| B
    B -->|Actualiza estado| C
    C -->|Genera nuevo render| D
    D -->|Lee el nuevo valor| E
    
    E -->|Siempre sincronizado| F
    
    style F fill:#e8f5e9
```

1. **Intercepción de cada tecla:** Cuando el usuario escribe `'5'`, el navegador dispara el evento `onChange` y tu manejador ejecuta `setPin('5')` en lugar de dejar que el `<input>` gobierne su propio valor.
2. **Actualización de estado y nuevo render:** React actualiza `pin` a `'5'`, vuelve a ejecutar el componente y entrega el nuevo `value={pin}` al elemento `<input>`.
3. **Fuente única de verdad:** El texto visible en pantalla siempre coincide con el estado de React (inicializado como cadena vacía `''` y nunca `undefined`); por eso, si pasas `value={pin}` sin actualizarlo en `onChange`, el campo queda congelado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar vas a convertir el campo de PIN de `FormularioConfirmacion` en un componente controlado, con `value` y `onChange` gobernados completamente por `useState`. Prerrequisitos: Tema 1 de este módulo.

**Trampa común:** Pasar `value={pin}` sin prop `onChange` (o sin llamar a `setPin` dentro de `onChange`), lo que deja el campo bloqueado e imposible de editar para el usuario.

#### Ejercicio verificable 4

Si en `FormularioConfirmacion` pasas `value={pin}` a un `<input>` y olvidas actualizar `pin` dentro de `onChange`, ¿qué sucede cuando el usuario escribe un dígito?

**Respuesta esperada:** El campo no muestra el dígito escrito y parece congelado, porque el `<input>` está controlado y React fuerza que su valor en el DOM siga siendo el `pin` actual del estado.

</details>

### Tema 5: Componentes puros y el estado como instantánea · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Mantener la fase de render pura evitando mutar variables externas (como `registro.push(paradas)`) durante la ejecución del componente.
- Demostrar con `Contador` que el estado de un render es una instantánea fija: incluso tras llamar a `setParadas`, `paradas` conserva su valor anterior dentro del mismo evento.
- Usar actualizadores funcionales (`p => p + 1`) cuando necesitas acumular múltiples cambios sobre la misma instantánea.

**Problema real:** Un componente hace `registro.push(paradas)` directamente en su cuerpo de render para llevar un historial. Con `<StrictMode>` activo en desarrollo, React ejecuta el render dos veces para detectar impurezas y cada cambio de estado duplica las entradas en `registro`, revelando un bug que también rompería el renderizado concurrente.

**Modelo mental:** Cada render de un componente es una fotografía inmutable con sus propias `props`, estado y manejadores de eventos. Llamar a `setParadas` solicita una nueva fotografía para el futuro, pero nunca reescribe las variables de la fotografía que se está ejecutando ahora.

#### Conceptos clave
- **Componente puro:** Función de componente que, dadas las mismas props y estado, siempre devuelve el mismo JSX sin modificar variables u objetos existentes antes del render.
- **Instantánea de estado (snapshot):** Valor inmutable que tiene cada variable de estado dentro de una ejecución concreta del render y de los manejadores creados en él.
- **StrictMode:** Envoltorio de desarrollo de React que invoca doblemente funciones puras (renders, inicializadores y actualizadores) para exponer efectos secundarios ocultos.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant E as clic
    participant R as Render con paradas = 0
    participant C as Cola de React
    E->>R: setParadas(paradas + 1) x3
    R->>C: pide 0+1, 0+1, 0+1
    C-->>R: nuevo render: paradas = 1
    E->>R: setParadas(p => p + 1) x3
    R->>C: pide p+1 tres veces
    C-->>R: nuevo render: paradas = 4
```

1. **Estado fijo dentro de cada fotografía de render:** Durante un render donde `paradas = 0`, ejecutar `setParadas(paradas + 1)` tres veces seguidas encola tres solicitudes idénticas de `0 + 1`; cuando React genera la siguiente instantánea, `paradas` solo sube a `1`.
2. **Acumulación correcta con actualizadores funcionales:** Al llamar `setParadas(p => p + 1)` tres veces desde el render donde `paradas = 1`, React encadena las tres funciones en la cola (`1 → 2 → 3 → 4`) y el siguiente render recibe `4`.
3. **Pureza del render:** Como un componente puede ejecutarse repetidas veces para calcular la instantánea (y el doble en `<StrictMode>`), nunca debe mutar variables externas como `registro.push(paradas)` durante el render.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
import { useState } from 'react';

const registro = []; // variable de fuera del componente

export default function Contador() {
  const [paradas, setParadas] = useState(0);
  // registro.push(paradas); // ❌ impuro: cambia algo externo durante el render

  function sumarMal() {
    setParadas(paradas + 1);
    setParadas(paradas + 1);
    setParadas(paradas + 1);
    console.log('dentro del evento, paradas sigue siendo', paradas);
  }

  function sumarBien() {
    setParadas((p) => p + 1);
    setParadas((p) => p + 1);
    setParadas((p) => p + 1);
  }

  return (
    <section>
      <p>Paradas: {paradas}</p>
      <button onClick={sumarMal}>Sumar 3 (mal)</button>
      <button onClick={sumarBien}>Sumar 3 (bien)</button>
      <button onClick={() => registro.push(paradas)}>Registrar</button> {/* ✅ en un evento sí */}
    </section>
  );
}
```

```bash
cd academia-react
npm install
npm run dev
# usa <Contador /> en src/App.jsx y abre http://localhost:5173
```

```text
Clic en «Sumar 3 (mal)» desde 0: la pantalla muestra «Paradas: 1» y la consola imprime «dentro del evento, paradas sigue siendo 0».
Clic en «Sumar 3 (bien)» después: la pantalla muestra «Paradas: 4».
```

**Trampa común:** Desactivar `<StrictMode>` al notar que una mutación en el render se ejecuta dos veces, en lugar de corregir la impureza moviendo el efecto secundario a un manejador de eventos o a un `useEffect`.

#### Ejercicio verificable 5

En `Contador.jsx`, cuando `paradas` vale `0` y el usuario hace clic en «Sumar 3 (mal)», ¿qué valor imprime `console.log('dentro del evento, paradas sigue siendo', paradas)` y qué muestra el `<p>` tras el re-render?

**Respuesta esperada:** La consola imprime `0`, porque `paradas` es una instantánea fija de ese render; tras el re-render, el `<p>` muestra `Paradas: 1`, porque las tres llamadas encolaron `0 + 1` en lugar de encadenar actualizadores funcionales.

</details>

### Tema 6: Compartir estado: levantar el estado al padre común · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Mover un estado privado (`zona`) desde un hijo (`FiltroZona`) al ancestro común más cercano (`PanelEnvios`) para coordinar múltiples hermanos (`Resumen` y `ListaEnvios`).
- Calcular datos derivados (`visibles`) directamente durante el render en lugar de duplicarlos en otro `useState`.
- Verificar con pruebas de React Testing Library que los hijos permanecen sincronizados y que dos instancias independientes de `PanelEnvios` conservan estados aislados.

**Problema real:** Un desarrollador mantiene `zona` en `PanelEnvios` pero en `Resumen` escribe `const [zonaCopia] = useState(zona)`. Al cambiar el `<select>` a «Norte», la lista se filtra correctamente a 2 envíos, pero `Resumen` se queda congelado mostrando «todas las zonas» porque `useState(zona)` solo lee la prop inicial en el primer montaje.

**Modelo mental:** En React los datos fluyen en una sola dirección: de padres a hijos por props, y las intenciones de cambio suben mediante callbacks (`onCambiarZona`). Cuando dos hermanos necesitan reflejar el mismo dato, ese dato debe vivir en su padre común y cualquier valor calculable a partir de él se deriva al vuelo en el render.

#### Conceptos clave
- **Levantar el estado (lifting state up):** Refactorización que traslada un `useState` al ancestro común más cercano de los componentes que necesitan leerlo o modificarlo.
- **Estado derivado:** Valor que puede calcularse de forma determinista a partir de props o estado existente durante el render (como `visibles` filtrado por `zona`), sin necesidad de almacenarlo en otro `useState`.
- **Aislamiento de instancias:** Propiedad de React por la cual cada montaje de `<PanelEnvios />` mantiene su propia copia independiente de estado local.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
import { useState } from 'react';

const ENVIOS = [
  { id: 'RF-4471', zona: 'norte' },
  { id: 'RF-4472', zona: 'norte' },
  { id: 'RF-5101', zona: 'sur' },
];

function FiltroZona() {
  const [zona, setZona] = useState('todas'); // privado: nadie más puede leerlo
  return (
    <label>
      Zona{' '}
      <select value={zona} onChange={(evento) => setZona(evento.target.value)}>
        <option value="todas">Todas</option>
        <option value="norte">Norte</option>
        <option value="sur">Sur</option>
      </select>
    </label>
  );
}

function ListaEnvios({ envios }) {
  return (
    <ul>
      {envios.map((envio) => (
        <li key={envio.id}>{envio.id}</li>
      ))}
    </ul>
  );
}

export default function PanelEnvios() {
  return (
    <section>
      <FiltroZona />
      <ListaEnvios envios={ENVIOS} />
    </section>
  );
}
```

```jsx
import { useState } from 'react';

const ENVIOS = [
  { id: 'RF-4471', zona: 'norte' },
  { id: 'RF-4472', zona: 'norte' },
  { id: 'RF-5101', zona: 'sur' },
];

function FiltroZona({ zona, onCambiarZona }) {
  return (
    <label>
      Zona{' '}
      <select value={zona} onChange={(evento) => onCambiarZona(evento.target.value)}>
        <option value="todas">Todas</option>
        <option value="norte">Norte</option>
        <option value="sur">Sur</option>
      </select>
    </label>
  );
}

function Resumen({ zona, total }) {
  const donde = zona === 'todas' ? 'todas las zonas' : `zona ${zona}`;
  return <p>Visibles: {total} · {donde}</p>;
}

function ListaEnvios({ envios }) {
  return (
    <ul>
      {envios.map((envio) => (
        <li key={envio.id}>{envio.id}</li>
      ))}
    </ul>
  );
}

export default function PanelEnvios() {
  const [zona, setZona] = useState('todas'); // vive en el padre común de los tres hijos
  const visibles = zona === 'todas' ? ENVIOS : ENVIOS.filter((envio) => envio.zona === zona); // se calcula, no se guarda
  return (
    <section>
      <FiltroZona zona={zona} onCambiarZona={setZona} />
      <Resumen zona={zona} total={visibles.length} />
      <ListaEnvios envios={visibles} />
    </section>
  );
}
```

```jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import PanelEnvios from './PanelEnvios.jsx';

it('cambiar la zona en FiltroZona actualiza la lista y el resumen', async () => {
  render(<PanelEnvios />);
  expect(screen.getAllByRole('listitem')).toHaveLength(3);
  expect(screen.getByText('Visibles: 3 · todas las zonas')).toBeInTheDocument();

  await userEvent.selectOptions(screen.getByLabelText('Zona'), 'norte');

  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.getByText('Visibles: 2 · zona norte')).toBeInTheDocument();
});
```

```bash
npm test
```

```jsx
function Resumen({ zona, total }) {
  const [zonaCopia] = useState(zona); // ❌ copia: solo lee la prop en el primer render
  const donde = zonaCopia === 'todas' ? 'todas las zonas' : `zona ${zonaCopia}`;
  return <p>Visibles: {total} · {donde}</p>;
}
```

```jsx
it('dos paneles no comparten la zona', async () => {
  render(<><PanelEnvios /><PanelEnvios /></>);
  const [primero] = screen.getAllByLabelText('Zona');
  await userEvent.selectOptions(primero, 'sur');
  expect(screen.getByText('Visibles: 1 · zona sur')).toBeInTheDocument();
  expect(screen.getByText('Visibles: 3 · todas las zonas')).toBeInTheDocument();
});
```

**Trampa común:** Copiar una prop recibida en un `useState` local dentro del hijo (`const [zonaCopia] = useState(zona)`): esa copia ignora futuros cambios de la prop y rompe la sincronización con el padre.

#### Ejercicio verificable 6

En el `PanelEnvios` refactorizado, ¿por qué `visibles` se calcula con `const visibles = zona === 'todas' ? ENVIOS : ENVIOS.filter(...)` en el cuerpo del componente en lugar de guardarse en otro `useState`?

**Respuesta esperada:** Porque `visibles` depende completamente de `zona` y `ENVIOS`; derivarlo durante el render evita duplicar la fuente de verdad, elimina el riesgo de que la lista y el filtro se desincronicen y ahorra un render extra.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **useState y actualizaciones funcionales**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Estado local y el ciclo de render** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `useEffect(() => { fetchData(userId); }, [])` omite `userId` del array de dependencias y al cambiar de usuario muestra datos viejos (*stale closure*). ¿Cómo lo corriges?

#### Procedimiento recomendado antes de programar (Estado local y el ciclo de render)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Estado local y el ciclo de render** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Estado local y el ciclo de render** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Estado local y el ciclo de render** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Estado local y el ciclo de render** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En React, los componentes funcionales renderizan de forma pura a partir de `props` y estado (`useState`/`useReducer`), sincronizando efectos externos en `useEffect` con función de limpieza explícita.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Verifica en React Testing Library que el render inicial, eventos de usuario y limpieza al desmontar funcionen sin re-renders infinitos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Estado local y el ciclo de render** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Estado local y el ciclo de render** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/react/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/react/2).
