# Módulo 2: Hooks esenciales

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Hooks esenciales**, comprobando su comportamiento con pruebas reproducibles.

**Servidor del módulo:** cada ejemplo se sirve con `npm run dev` dentro del proyecto `aurora-react` del módulo 0; abre `http://localhost:5173` para ver el resultado y ejecuta `npm test` para las pruebas (Vitest, configurado una sola vez en «Prepara las pruebas» del módulo 0). Si el puerto cambia, usa el que imprima la terminal.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **useEffect — dependencias y limpieza**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Hooks esenciales**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **Hooks esenciales**.

**Ficha conceptual (las 5 preguntas clave para Hooks esenciales):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: useEffect — dependencias y limpieza · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Sincronizar un componente (`PanelEnvios`) con un sistema externo (`fetch`, listeners de ventana) utilizando `useEffect` y su array de dependencias.
- Cancelar solicitudes en vuelo con `AbortController` dentro de la función de limpieza para evitar actualizaciones tras cambiar `zona` o desmontar el panel.
- Distinguir una cancelación esperada (`AbortError`) de un fallo real de red en el bloque `.catch()`.

**Problema real:** El operador cambia la zona de «Norte» a «Sur» o desmonta `PanelEnvios` mientras la petición anterior aún viaja por la red. Sin `controller.abort()` en la limpieza, la respuesta tardía termina resolviéndose, llama a `setEnvios` con datos obsoletos de «Norte» y sobrescribe la lista de «Sur» o genera trabajo sobre un componente ya desmontado.

**Modelo mental:** `useEffect` no es un «ciclo de vida» clásico, sino un mecanismo de sincronización con sistemas externos a React. Cada vez que una dependencia cambia, React ejecuta primero la función de limpieza del efecto anterior para deshacer la sincronización previa y luego corre el nuevo efecto con los valores actuales.

#### Conceptos clave
- **Array de dependencias:** Lista de valores reactivos (props, estado) que indica a React cuándo debe volver a ejecutar la limpieza y el cuerpo del efecto.
- **Función de limpieza (cleanup):** Función devuelta por `useEffect` que React invoca antes de re-ejecutar el efecto y al desmontar el componente para liberar suscripciones o cancelar peticiones.
- **AbortController:** API estándar del navegador que permite pasar una `signal` a `fetch` y abortar una solicitud HTTP en curso.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Componente monta"] -->|Primera vez| B["useEffect se ejecuta"]
    B -->|Sincroniza con|C["Sistema externo:<br/>fetch, evento, suscripción"]
    
    D["Dependencia cambia"] -->|zona cambió| B
    B -->|Primero| E["Función de limpieza<br/>controller.abort"]
    E -->|Luego| B
    
    F["Componente se desmonta"] -->|o| E
    
    style B fill:#fff3e0
    style E fill:#ff9800
    style C fill:#4caf50
```

1. **Sincronización al montar:** Tras el primer commit del componente, `useEffect` se ejecuta para conectar con el sistema externo (iniciar un `fetch` con `AbortController`, suscribir un listener de `window` o abrir un WebSocket).
2. **Limpieza antes de volver a sincronizar:** Cada vez que cambia una dependencia del array (como `zona`), React ejecuta **primero** la función de limpieza del efecto anterior (`controller.abort()` o `removeEventListener`) para cancelar el trabajo obsoleto y **después** corre el nuevo efecto con la nueva `zona`.
3. **Desconexión al desmontar:** Cuando el componente desaparece del árbol, React invoca una última vez la función de limpieza, evitando fugas de memoria y llamadas a `setState` con respuestas tardías.

#### Vista previa visual: Estado derivado en render (sin `useEffect` innecesario)

Filtrar una lista es una operación pura sobre el estado existente; no requiere un segundo `useState` ni un `useEffect`:

```preview
<style>
  input { width: 100%; padding: 6px 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: var(--fg); margin-bottom: 8px; }
  .pill { display: inline-block; margin: 3px; padding: 4px 10px; border-radius: 99px; background: var(--card); border: 1px solid var(--border); font-size: 12px; }
</style>
<input id="q" placeholder="Buscar hook o concepto (ej. useState, ref, memo)..." />
<div style="font-size:12px;margin-bottom:6px">Coincidencias derivadas en el mismo render: <strong id="cnt"></strong></div>
<div id="items"></div>
<script>
  const hooks = ['useState', 'useEffect', 'useRef', 'useMemo', 'useCallback', 'useReducer', 'useContext'];
  const q = document.getElementById('q'), cnt = document.getElementById('cnt'), items = document.getElementById('items');
  function render() {
    const visibles = hooks.filter(h => h.toLowerCase().includes(q.value.trim().toLowerCase()));
    cnt.textContent = visibles.length + ' de ' + hooks.length;
    items.innerHTML = visibles.map(h => `<span class="pill">${h}</span>`).join('');
  }
  q.oninput = render;
  render();
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
useEffect(() => {
  const handler = () => console.log(window.innerWidth);
  window.addEventListener('resize', handler);
  return () => window.removeEventListener('resize', handler); // limpieza al desmontar
}, []); // array vacío: solo se ejecuta al montar
```

```jsx
import { useEffect, useState } from 'react';

function PanelEnvios({ zona }) {
  const [envios, setEnvios] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/envios-${zona}.json`, { signal: controller.signal })
      .then(res => res.json())
      .then(setEnvios)
      .catch(error => {
        if (error.name !== 'AbortError') console.error(error); // la cancelación no es un fallo
      });
    return () => controller.abort();
  }, [zona]);

  return (
    <ul>
      {envios.map(envio => <li key={envio.id}>{envio.id} — {envio.direccion}</li>)}
    </ul>
  );
}

export default function App() {
  const [zona, setZona] = useState('norte');
  const [visible, setVisible] = useState(true);
  return (
    <main>
      <select value={zona} onChange={e => setZona(e.target.value)} aria-label="Zona">
        <option value="norte">Norte</option>
        <option value="sur">Sur</option>
      </select>
      <button onClick={() => setVisible(v => !v)}>{visible ? 'Desmontar' : 'Montar'} panel</button>
      {visible && <PanelEnvios zona={zona} />}
    </main>
  );
}
```

```json
[
  { "id": "RF-4471", "direccion": "Calle 170 # 8-20" },
  { "id": "RF-4472", "direccion": "Carrera 15 # 127-40" }
]
```

```json
[
  { "id": "RF-5101", "direccion": "Avenida 1 de Mayo # 30-12" }
]
```

```bash
npm run dev
```

> **Trampa común:** Omitir `zona` del array de dependencias (`[]` en lugar de `[zona]`) o suprimir la advertencia del linter: el efecto se ejecutará solo al montar y el panel nunca volverá a consultar cuando el usuario cambie el `<select>`.

#### Ejercicio verificable 1

En `PanelEnvios`, ¿en qué dos momentos exactos ejecuta React la función de limpieza `() => controller.abort()`?

**Respuesta esperada:** Primero, justo antes de volver a ejecutar el efecto cada vez que cambia la prop `zona`; segundo, cuando `PanelEnvios` se desmonta (por ejemplo, al pulsar «Desmontar panel»).

</details>

### Tema 2: Cuándo NO usar un Effect: estado derivado, eventos y reinicio con `key` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Reemplazar efectos redundantes que sincronizan datos derivables (`ListaConEfecto`) por cálculos directos en el render (`ListaDerivada`) para reducir commits.
- Mover acciones provocadas por interacción del usuario (`notificar(guia)`) desde `useEffect` hacia el manejador de eventos (`ConfirmarEnEvento`).
- Reiniciar el estado interno de un componente (`NotaEntrega`) al cambiar de entidad usando `key={guia}` en lugar de un `useEffect` que limpia el estado.

**Problema real:** `ConfirmarConEfecto` dispara `notificar(guia)` dentro de un `useEffect` cuando `confirmada` es `true`. Si el componente se monta con `confirmadaInicial={true}` (por ejemplo, al recargar una guía ya entregada), el efecto envía una notificación duplicada al servidor sin que nadie haya hecho clic en el botón.

**Modelo mental:** Solo necesitas `useEffect` para sincronizar con un sistema externo porque el componente apareció en pantalla. Si un valor se calcula desde props/estado, calcúlalo en el render; si una acción ocurre porque el usuario hizo clic, ejecútala en el manejador del evento; si quieres estado limpio para otra entidad, cambia su `key`.

#### Conceptos clave
- **Doble commit innecesario:** Ciclo extra en el que React renderiza primero con estado viejo, ejecuta un `useEffect` que llama a `setState`, y vuelve a renderizar y hacer commit con el dato derivado.
- **Lógica de eventos:** Código que responde a una interacción puntual del usuario y debe vivir en `onClick`/`onSubmit` en vez de reaccionar a cambios de estado.
- **Reinicio por `key`:** Patrón que fuerza a React a desmontar la instancia anterior de un componente y montar una nueva con estado inicial limpio al cambiar su `key`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
import { useEffect, useState } from 'react';

const filtrar = (envios, zona) =>
  zona === 'todas' ? envios : envios.filter((envio) => envio.zona === zona);

// ❌ Antipatrón: copia un dato derivado en estado y lo sincroniza con un efecto.
export function ListaConEfecto({ envios, zona }) {
  const [visibles, setVisibles] = useState([]);
  useEffect(() => {
    setVisibles(filtrar(envios, zona));
  }, [envios, zona]);
  return <ul>{visibles.map((envio) => <li key={envio.id}>{envio.id}</li>)}</ul>;
}

// ✅ Se calcula durante el render: un dato, una fuente.
export function ListaDerivada({ envios, zona }) {
  const visibles = filtrar(envios, zona);
  return <ul>{visibles.map((envio) => <li key={envio.id}>{envio.id}</li>)}</ul>;
}

// ❌ Antipatrón: reacciona a un estado para hacer algo que causó un clic.
export function ConfirmarConEfecto({ guia, confirmadaInicial = false, notificar }) {
  const [confirmada, setConfirmada] = useState(confirmadaInicial);
  useEffect(() => {
    if (confirmada) notificar(guia);
  }, [confirmada, guia, notificar]);
  return (
    <button onClick={() => setConfirmada(true)} disabled={confirmada}>
      Confirmar {guia}
    </button>
  );
}

// ✅ La acción vive en el manejador del evento que la provoca.
export function ConfirmarEnEvento({ guia, confirmadaInicial = false, notificar }) {
  const [confirmada, setConfirmada] = useState(confirmadaInicial);
  function confirmar() {
    setConfirmada(true);
    notificar(guia);
  }
  return (
    <button onClick={confirmar} disabled={confirmada}>
      Confirmar {guia}
    </button>
  );
}

export function NotaEntrega({ guia }) {
  const [nota, setNota] = useState('');
  return (
    <label>
      Nota para {guia}{' '}
      <input value={nota} onChange={(evento) => setNota(evento.target.value)} />
    </label>
  );
}
```

```jsx
import { Profiler, StrictMode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  ConfirmarConEfecto, ConfirmarEnEvento, ListaConEfecto, ListaDerivada, NotaEntrega,
} from './SinEfectos.jsx';

const ENVIOS = [
  { id: 'RF-4471', zona: 'norte' },
  { id: 'RF-5101', zona: 'sur' },
];

function contarCommits(Lista) {
  const commits = [];
  const ui = (zona) => (
    <Profiler id="lista" onRender={(id, fase) => commits.push(fase)}>
      <Lista envios={ENVIOS} zona={zona} />
    </Profiler>
  );
  const { rerender } = render(ui('todas'));
  commits.length = 0; // solo interesa el cambio de zona
  rerender(ui('sur'));
  return commits.length;
}

describe('estado derivado', () => {
  it('con efecto, cambiar la zona cuesta dos commits; derivado, uno', () => {
    expect(contarCommits(ListaConEfecto)).toBe(2);
    expect(contarCommits(ListaDerivada)).toBe(1);
  });
});
```

```bash
npm test
```

```jsx
describe('lógica de eventos', () => {
  it('el efecto notifica al montar con un estado ya confirmado, sin clic', () => {
    const notificar = vi.fn();
    render(<ConfirmarConEfecto guia="RF-4471" confirmadaInicial notificar={notificar} />);
    expect(notificar).toHaveBeenCalledTimes(1);
  });

  it('el manejador notifica una vez por clic, también en StrictMode', async () => {
    const notificar = vi.fn();
    render(<StrictMode><ConfirmarEnEvento guia="RF-4471" notificar={notificar} /></StrictMode>);
    expect(notificar).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar RF-4471' }));
    expect(notificar).toHaveBeenCalledTimes(1);
    expect(notificar).toHaveBeenCalledWith('RF-4471');
  });
});
```

```jsx
describe('reiniciar con key', () => {
  it('sin key, la nota de una guía aparece en la siguiente', async () => {
    const { rerender } = render(<NotaEntrega guia="RF-4471" />);
    await userEvent.type(screen.getByRole('textbox'), 'portería');
    rerender(<NotaEntrega guia="RF-5101" />);
    expect(screen.getByRole('textbox')).toHaveValue('portería');
  });

  it('con key={guia}, cada guía empieza con la nota vacía', async () => {
    const { rerender } = render(<NotaEntrega key="RF-4471" guia="RF-4471" />);
    await userEvent.type(screen.getByRole('textbox'), 'portería');
    rerender(<NotaEntrega key="RF-5101" guia="RF-5101" />);
    expect(screen.getByRole('textbox')).toHaveValue('');
  });
});
```

```jsx
import { useEffect, useState } from 'react';

export function TotalKilos({ envios }) {
  const [soloPendientes, setSoloPendientes] = useState(false);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const lista = soloPendientes ? envios.filter((e) => e.estado === 'pendiente') : envios;
    setTotal(lista.reduce((suma, e) => suma + e.kilos, 0));
  }, [envios, soloPendientes]);

  useEffect(() => {
    if (soloPendientes) console.log('filtro aplicado');
  }, [soloPendientes]);

  return (
    <>
      <button onClick={() => setSoloPendientes(true)}>Solo pendientes</button>
      <p>Total: {total} kg</p>
    </>
  );
}
```

> **Trampa común:** Escribir un `useEffect(() => setNota(''), [guia])` para limpiar un formulario al cambiar de guía: React renderiza primero la nueva guía con la nota vieja durante un frame y luego dispara un segundo render para vaciarla, en lugar de pasar `key={guia}` y reiniciar limpiamente en un solo render.

#### Ejercicio verificable 2

Observando el componente `TotalKilos` al final de la implementación, ¿cómo eliminarías sus dos `useEffect` sin cambiar su comportamiento observable?

**Respuesta esperada:** Calcular `const lista = soloPendientes ? envios.filter((e) => e.estado === 'pendiente') : envios` y `const total = lista.reduce((suma, e) => suma + e.kilos, 0)` directamente en el render (eliminando `useState(0)` y el primer efecto), y mover `console.log('filtro aplicado')` al manejador `onClick` del botón (eliminando el segundo efecto).

</details>

### Tema 3: useRef — valores mutables sin re-render · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Almacenar un valor mutable que sobrevive entre renders mediante `useRef` sin disparar re-renders al modificar `.current`.
- Elegir correctamente entre `useState` (cuando el cambio debe reflejarse en la UI) y `useRef` (para contadores internos, IDs de temporizadores o referencias a nodos DOM).
- Instrumentar `PanelEnvios` con `renderCount` para observar cuántas veces se renderiza al escribir en el filtro.

**Problema real:** Un desarrollador intenta contar renders guardando `const [renders, setRenders] = useState(0)` y llamando a `setRenders(r => r + 1)` en un efecto sin dependencias. Cada incremento dispara un nuevo render que vuelve a ejecutar el efecto, provocando un bucle infinito que congela la pestaña del navegador.

**Modelo mental:** `useRef(valorInicial)` devuelve un objeto plano `{ current: valorInicial }` cuya identidad permanece idéntica durante toda la vida del componente. Mutar `.current` es una operación normal de JavaScript fuera del radar de React: el valor persiste, pero React no programa ningún re-render.

#### Conceptos clave
- **Ref (`useRef`):** Contenedor mutable `{ current }` persistente entre renders cuyas modificaciones no notifican a React ni desencadenan actualizaciones visuales.
- **Referencia DOM:** Uso de `ref={miRef}` en un elemento JSX para acceder directamente a su nodo HTML subyacente (foco, scroll, medidas).
- **Bucle infinito de render:** Ciclo en el que un render o efecto sin condiciones de parada dispara otro `setState` indefinidamente.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["useState(0)"] -->|Modificar con setter| B["setCount(1)"]
    B -->|Dispara| C["Nuevo render"]
    
    D["useRef(0)"] -->|Modificar directamente| E["count.current = 1"]
    E -->|No dispara| F["Nada, persiste solo"]
    
    G["¿Cuándo cambio afecta la UI?"] 
    
    C -->|Sí| G
    F -->|No| G
    
    style B fill:#4caf50
    style E fill:#2196f3
```

1. **Estado visible con `useState`:** Llamar a `setCount(1)` informa a React de que la UI debe reflejar un nuevo dato, lo que programa un nuevo render y actualiza el DOM cuando corresponda.
2. **Caja mutable silenciosa con `useRef`:** Modificar `count.current = 1` cambia una propiedad de un objeto JavaScript persistente entre renders, pero no notifica a React ni dispara re-render alguno.
3. **Criterio de elección:** Si el cambio debe verse en pantalla usa `useState`; si solo necesitas conservar un dato auxiliar entre renders (ID de temporizador, contador de renders, referencia a un nodo DOM) sin redibujar la interfaz, usa `useRef`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
const renderCount = useRef(0);
renderCount.current++; // no causa re-render, a diferencia de useState
```

```jsx
import { useRef, useState } from 'react';

function PanelEnvios() {
  const [zona, setZona] = useState('');
  const renderCount = useRef(0);
  renderCount.current++; // mutar una ref no provoca un render nuevo
  console.log(`PanelEnvios se renderizó ${renderCount.current} veces`);

  return (
    <label>
      Filtrar por zona{' '}
      <input value={zona} onChange={e => setZona(e.target.value)} />
    </label>
  );
}

export default function App() {
  return <PanelEnvios />;
}
```

```bash
npm run dev
```

**Trampa común:** Mostrar `renderCount.current` directamente en el JSX esperando que la pantalla se actualice cuando `.current` cambia en un evento o temporizador: como mutar una ref no provoca re-render, la UI mostrará un valor desactualizado hasta que otro estado fuerce un render.

#### Ejercicio verificable 3

En `PanelEnvios`, si el usuario escribe cuatro caracteres (`n`, `o`, `r`, `t`) en el `<input>` de filtro, ¿por qué incrementar `renderCount.current++` no provoca un bucle infinito de renders?

**Respuesta esperada:** Porque modificar la propiedad `.current` de un objeto `useRef` no le notifica a React ningún cambio de estado, así que solo se ejecutan los renders causados por `setZona` en cada pulsación de tecla.

</details>

### Tema 4: useMemo y useCallback con criterio · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Medir el tiempo real de un cálculo en render (`console.time('ordenar')`) antes de introducir memoización.
- Diferenciar el propósito de `useMemo` (memorizar el resultado de un cálculo) frente a `useCallback` (memorizar la referencia de una función).
- Evaluar cuándo memoizar aporta un beneficio real (cálculo pesado o prop estable para un hijo envuelto en `React.memo`) y cuándo solo añade complejidad.

**Problema real:** Un equipo envuelve cada callback y cada `.filter()` de una lista de 50 elementos en `useCallback` y `useMemo` sin usar `React.memo` en los hijos. El código se vuelve más difícil de leer, consume memoria extra almacenando dependencias y closures en cada render, y el hijo sigue re-renderizándose igual porque el padre se renderiza.

**Modelo mental:** Memoizar no es gratis: React debe reservar memoria para guardar el valor previo y comparar cada dependencia con `Object.is` en cada render. Solo compensa cuando el cálculo es mediblemente lento o cuando preservar la identidad referencial evita trabajo costoso en un hijo con `React.memo` o en dependencias de un `useEffect`.

#### Conceptos clave
- **useMemo:** Hook que guarda el resultado devuelto por una función entre renders y solo la vuelve a ejecutar si cambia alguna de sus dependencias.
- **useCallback:** Hook equivalente a `useMemo(() => fn, deps)` que preserva la misma referencia de función entre renders mientras no cambien sus dependencias.
- **Identidad referencial:** Igualdad por referencia en memoria (`===`) entre objetos o funciones; sin memoización, cada render crea nuevas instancias.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Cálculo X se ejecuta"]
    
    B["¿Es costoso?"]
    B -->|No| C["Memoizar NO vale<br/>Overhead > Beneficio"]
    B -->|Sí| D["¿Un hijo lo usa?"]
    
    D -->|No| E["Memoizar NO vale<br/>¿Para qué?"]
    D -->|Sí| F["¿El hijo es memo?"]
    
    F -->|No| G["Memoizar NO vale<br/>El hijo se renderiza igual"]
    F -->|Sí| H["Memoizar SÍ vale<br/>Evita re-render del hijo"]
    
    style C fill:#ffebee
    style E fill:#ffebee
    style G fill:#ffebee
    style H fill:#e8f5e9
```

1. **Primer filtro — costo real del cálculo:** Si el cálculo es liviano (por ejemplo filtrar unas decenas de elementos), envolverlo en `useMemo` o `useCallback` añade memoria y comparación de dependencias que cuestan más que simplemente recalcularlo.
2. **Segundo filtro — consumo en un componente hijo:** Si el valor o callback costoso no se pasa como prop a un hijo ni sirve como dependencia de un efecto, memoizar su referencia no ahorra renders en el subárbol.
3. **Tercer filtro — hijo protegido con `React.memo`:** Aunque la prop mantenga la misma referencia, un hijo normal se re-renderiza igual cuando el padre cambia; solo cuando el hijo está envuelto en `React.memo` la memoización evita efectivamente ese re-render.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
const resultado = useMemo(() => calculoCostoso(datos), [datos]); // memoiza un VALOR
const manejarClick = useCallback(() => hacer(id), [id]);          // memoiza una FUNCIÓN
```

```jsx
import { useState } from 'react';

const envios = Array.from({ length: 100 }, (_, i) => ({
  id: `RF-${4400 + i}`,
  fechaEstimada: Date.UTC(2026, 10, 1 + (i * 7) % 28),
}));

function ListaOrdenada({ envios }) {
  console.time('ordenar');
  const ordenados = [...envios].sort((a, b) => a.fechaEstimada - b.fechaEstimada);
  console.timeEnd('ordenar');
  return (
    <ol>
      {ordenados.map(envio => <li key={envio.id}>{envio.id}</li>)}
    </ol>
  );
}

export default function App() {
  const [oscuro, setOscuro] = useState(false); // estado no relacionado con la lista
  return (
    <main style={{ background: oscuro ? '#222' : '#fff', color: oscuro ? '#eee' : '#111' }}>
      <button onClick={() => setOscuro(o => !o)}>Cambiar tema</button>
      <ListaOrdenada envios={envios} />
    </main>
  );
}
```

```bash
npm run dev
```

**Trampa común:** Pasar `useMemo` dentro de `ListaOrdenada` para evitar que se re-renderice al pulsar «Cambiar tema»: `useMemo` solo omite recalcular `ordenados`, pero `ListaOrdenada` se sigue ejecutando si no está envuelto en `React.memo` (y si `envios` fuera un array nuevo en cada render del padre, ni siquiera `React.memo` lo evitaría).

#### Ejercicio verificable 4

En el ejemplo de `ListaOrdenada`, al pulsar «Cambiar tema» en `App`, `console.timeEnd('ordenar')` se imprime aunque `envios` no cambió. ¿Cuándo tendría sentido envolver el `.sort()` en `useMemo`?

**Respuesta esperada:** Solo si al medir con un volumen real de datos el ordenamiento tarda un tiempo perceptible (por ejemplo, varios milisegundos que degradan la interacción) y `envios` mantiene su referencia estable entre renders; para 100 elementos (fracciones de milisegundo), el overhead de `useMemo` no justifica la complejidad.

</details>

### Tema 5: Reglas de los hooks, useReducer y useImperativeHandle · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Aplicar las reglas de los hooks (llamadas incondicionales en el nivel superior) entendiendo cómo React asocia cada hook por posición de llamada.
- Modelar transiciones explícitas de estado (`cargando`, `exito`, `error`) en `PanelEnvios` mediante una función `reducer` pura con `useReducer`.
- Comprender el papel de `useImperativeHandle` para exponer solo métodos controlados desde un componente hijo a través de una `ref`.

**Problema real:** En `PanelEnvios`, tres `useState` separados (`cargando`, `envios`, `error`) se actualizan en distintos manejadores y uno olvida poner `setError(null)` al reintentar. La pantalla acaba mostrando a la vez «Cargando…», un mensaje de error rojo y una lista de envíos antigua: una combinación de estado imposible.

**Modelo mental:** Internamente React guarda los hooks de cada componente en una lista enlazada indexada por orden de ejecución; por eso un `if` antes de un hook desalinea todos los siguientes. `useReducer` centraliza las transiciones en una función pura `(estado, accion) => nuevoEstado` que garantiza que cada transición produce una combinación válida.

#### Conceptos clave
- **Reglas de los hooks:** Restricción obligatoria de invocar hooks únicamente en el nivel superior de componentes React o custom hooks, nunca dentro de condicionales, bucles o funciones anidadas.
- **Reducer:** Función pura `(estadoActual, accion) => nuevoEstado` que describe todas las transiciones válidas de un estado complejo sin mutar el estado previo.
- **useImperativeHandle:** Hook que personaliza el valor expuesto en una `ref` al componente padre para limitar el acceso imperativo a una API mínima.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Reglas de los hooks"] --> B["Mismo orden siempre"]
    A --> C["Nivel superior del componente"]
    A --> D["NUNCA dentro de if/loop"]
    
    E["useReducer"] --> F["dispatch action"]
    F --> G["reducer puro"]
    G --> H["nuevo estado"]
    
    I["useImperativeHandle"] --> J["Expone SOLO API decidida"]
    I --> K["No toda la instancia"]
    
    style B fill:#e3f2fd
    style C fill:#e3f2fd
    style D fill:#ffebee
    style H fill:#e8f5e9
    style J fill:#e8f5e9
```

1. **Orden fijo por lista enlazada (Reglas de los hooks):** React identifica cada hook por la posición exacta en la que se llama en cada render; declararlos siempre en el nivel superior y nunca dentro de `if` o bucles evita que los estados internos se desalineen entre renders.
2. **Transiciones centralizadas con `useReducer`:** En lugar de coordinar varios `useState` dispersos que pueden quedar en estados imposibles, despachas una `action` con `dispatch` y el `reducer` puro calcula el nuevo estado completo en un único lugar.
3. **Superficie controlada con `useImperativeHandle`:** Cuando un padre necesita invocar una acción imperativa vía `ref`, `useImperativeHandle` expone únicamente los métodos que tú decides (como `enfocar()`) en vez de filtrar todo el nodo DOM o instancia interna.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
import { useReducer } from 'react';

const estadoInicial = { estado: 'cargando', envios: [], error: null };

function reducer(estado, accion) {
  switch (accion.type) {
    case 'cargando': return { estado: 'cargando', envios: [], error: null };
    case 'exito': return { estado: 'listo', envios: accion.envios, error: null };
    case 'error': return { estado: 'error', envios: [], error: accion.error };
    default: throw new Error(`Acción desconocida: ${accion.type}`);
  }
}

function PanelEnvios() {
  // useReducer, como todo Hook, se llama en el nivel superior de un componente.
  const [estado, dispatch] = useReducer(reducer, estadoInicial);

  return (
    <section>
      <p>Estado: {estado.estado}{estado.error && ` — ${estado.error}`}</p>
      <p>Envíos: {estado.envios.join(', ') || 'ninguno'}</p>
      <button onClick={() => dispatch({ type: 'cargando' })}>Cargar</button>
      <button onClick={() => dispatch({ type: 'exito', envios: ['RF-4471', 'RF-4472'] })}>Simular éxito</button>
      <button onClick={() => dispatch({ type: 'error', error: 'Sin conexión' })}>Simular error</button>
    </section>
  );
}

export default function App() {
  return <PanelEnvios />;
}
```

```bash
npm run dev
```

**Trampa común:** Mutar el objeto `estado` dentro del `reducer` (por ejemplo `estado.envios.push(...)` y `return estado`): React compara el estado nuevo y el anterior con `Object.is`, ve la misma referencia y descarta el re-render.

#### Ejercicio verificable 5

En el `reducer` de `PanelEnvios`, ¿qué garantía ofrece despachar `{ type: 'exito', envios: ['RF-4471', 'RF-4472'] }` después de haber estado en estado `'error'`?

**Respuesta esperada:** El reducer devuelve un nuevo objeto `{ estado: 'listo', envios: accion.envios, error: null }`, garantizando en una sola transición atómica que `error` se limpie a `null` y nunca coexistan un mensaje de error previo con una lista cargada con éxito.

</details>

### Tema 6: Error Boundaries — contener errores de render sin romper toda la app · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar un componente `ErrorBoundary` con `getDerivedStateFromError` y `componentDidCatch` para aislar fallos de renderizado.
- Mostrar una UI de recuperación localizada cuando un subárbol (`Mapa`) lanza una excepción sin desmontar el resto de la aplicación.
- Diferenciar qué errores atrapa un Error Boundary (fase de render y ciclo de vida) de los que requieren `try/catch` explícito (eventos y código asíncrono).

**Problema real:** En el panel de RutaFlow, un envío llega sin coordenadas (`coordenadas: null`) y `<Mapa />` lanza `TypeError: Cannot read properties of null (reading 'lat')` durante el render. Sin un Error Boundary rodeando el mapa, React desmonta todo el árbol de `App` y deja al operador frente a una pantalla completamente en blanco, ocultando también la lista de envíos que funcionaba bien.

**Modelo mental:** Cuando un componente lanza una excepción durante el render, React sube por el árbol buscando el ancestro `ErrorBoundary` más cercano, como un `try/catch` declarativo para el árbol de componentes. Al encontrarlo, sustituye únicamente ese subárbol por la UI de respaldo y conserva intacto todo lo demás.

#### Conceptos clave
- **Error Boundary:** Componente de clase que define `static getDerivedStateFromError` y/o `componentDidCatch` para capturar excepciones de render en sus descendientes.
- **UI de recuperación (fallback):** Interfaz alternativa segura que el boundary renderiza en lugar del subárbol roto para mantener operable el resto de la página.
- **Aislamiento de fallos:** Estrategia de colocar boundaries granulares alrededor de widgets independientes (mapa, notificaciones) para que el fallo de uno no derribe a los demás.

#### LA ANALOGÍA
Un **Error Boundary** es un componente (hoy en día, de clase, porque usa `componentDidCatch`/`getDerivedStateFromError`, o el envoltorio `react-error-boundary`) que captura errores lanzados durante el render de sus hijos y renderiza una UI alternativa. No captura errores de eventos ni de código async — solo errores de renderizado.

**Analogía:** es como los compartimentos estancos de un barco: si uno se inunda (un componente falla), el mamparo contiene el agua en esa sección y el barco sigue a flote, en vez de hundirse entero.

**Diagrama:**

```mermaid
graph TD
    A[App] --> B[Lista de envíos ✓]
    A --> C[ErrorBoundary]
    C --> D[Mapa 💥 lanza error]
    C -.captura.-> E[UI de recuperación: 'No se pudo cargar el mapa']
```

**Conceptos clave:** error de render vs error async, `getDerivedStateFromError`, UI de recuperación, aislamiento de fallos.
**Cuándo no usarlo:** no sirven para errores de manejadores de eventos (un `onClick`) ni de código async (un `fetch`): esos se atrapan con `try/catch` normal. El boundary es solo para errores que ocurren durante el renderizado.

**Transferencia al proyecto integrador «RutaFlow»:** envuelve el widget del mapa y el panel de notificaciones en boundaries separados, y demuestra que un fallo en uno no derriba al otro ni a la lista de envíos.

---
Como **siguiente** paso, lleva lo aprendido al próximo tema y conéctalo con el proyecto integrador del track.
**Errores comunes:** esperar que un Error Boundary atrape errores de un manejador de eventos o de un `fetch` asíncrono, cuando solo captura errores lanzados durante el render; envolver toda la app en un único boundary en vez de uno por sección, perdiendo el aislamiento que evita que un widget derribe a los demás.
**Fuente oficial:** [documentación de React](https://react.dev/reference/react).

#### CÓMO FUNCIONA

1. **Aislamiento de la excepción en el subárbol:** Cuando `<Mapa />` lanza un error durante el render (por ejemplo al leer `coordenadas.lat` sobre `null`), la excepción asciende por el árbol hasta encontrar el `<ErrorBoundary>` ancestro más cercano.
2. **Transición de estado en la frontera:** React invoca `static getDerivedStateFromError` en la clase `ErrorBoundary` para cambiar su estado a `haFallado: true` (y opcionalmente `componentDidCatch` para registrar telemetría).
3. **Resto de la aplicación intacto:** En el siguiente render, `ErrorBoundary` reemplaza solo la zona del mapa por la UI de recuperación (`'No se pudo cargar el mapa'`), mientras `<App />` y `Lista de envíos` permanecen completamente funcionales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
import { Component } from "react";

class ErrorBoundary extends Component {
  state = { haFallado: false };

  static getDerivedStateFromError() {
    return { haFallado: true };   // al fallar un hijo, cambia el estado
  }

  componentDidCatch(error, info) {
    console.error("Error capturado por el boundary:", error, info);
  }

  render() {
    if (this.state.haFallado) {
      return <p>No se pudo cargar el mapa. La lista de envíos sigue disponible.</p>;
    }
    return this.props.children;
  }
}

function Mapa({ coordenadas }) {
  // Error deliberado si las coordenadas son inválidas:
  return <div>Lat: {coordenadas.lat.toFixed(4)}</div>;
}

export default function App() {
  return (
    <>
      <h1>Panel de envíos</h1>
      <p>RF-4471 · en ruta</p>              {/* sigue visible aunque el mapa falle */}
      <ErrorBoundary>
        <Mapa coordenadas={null} />          {/* null -> lanza al leer .lat */}
      </ErrorBoundary>
    </>
  );
}
```

```bash
npm run dev
```

**Trampa común:** Esperar que un `ErrorBoundary` capture una excepción lanzada dentro de un manejador `onClick` o de una promesa rechazada en un `fetch`: esos errores ocurren fuera del render de React y deben manejarse con `try/catch` o `.catch()`.

#### Ejercicio verificable 6

En el ejemplo de `App`, `<Mapa coordenadas={null} />` lanza un `TypeError` al intentar leer `coordenadas.lat`. ¿Qué elementos permanecen visibles en pantalla gracias al `ErrorBoundary`?

**Respuesta esperada:** Siguen visibles `<h1>Panel de envíos</h1>`, `<p>RF-4471 · en ruta</p>` y el mensaje de recuperación `<p>No se pudo cargar el mapa. La lista de envíos sigue disponible.</p>` en lugar de desmontarse toda la aplicación.

</details>

### Tema 7: Efectos cancelables: impedir que una respuesta antigua sobrescriba la selección actual · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Reproducir una condición de carrera (race condition) entre dos solicitudes asíncronas con latencias distintas (`norte` 900 ms frente a `sur` 100 ms).
- Integrar `AbortController` y `signal` con el cleanup de `useEffect` para descartar el trabajo del render anterior cuando cambia `zona`.
- Ignorar `AbortError` en el manejo de errores para no mostrar falsos fallos al usuario cuando una petición se cancela intencionalmente.

**Problema real:** El usuario abre la pantalla en zona «Norte» (que tarda 900 ms) y enseguida cambia el selector a «Sur» (que tarda 100 ms). Sin cancelación, «Sur» llega primero y se pinta, pero 800 ms después llega la respuesta retrasada de «Norte» y sobrescribe la pantalla con «Envíos de norte» mientras el `<select>` sigue marcando «Sur».

**Modelo mental:** Cada cambio de `zona` inicia una operación asíncrona independiente cuyas respuestas pueden llegar en orden distinto al que salieron. Al cancelar el `AbortController` en la función de limpieza del efecto anterior, garantizas que solo la última solicitud activa pueda llegar a llamar a `setEstado`.

#### Conceptos clave
- **Condición de carrera (race condition):** Bug asíncrono en el que el resultado final depende del orden impredecible en que terminan dos operaciones concurrentes.
- **AbortSignal:** Objeto `controller.signal` que notifica mediante el evento `'abort'` a promesas o `fetch` que su resultado ya no es necesario.
- **AbortError:** Excepción `DOMException` con `name === 'AbortError'` que distingue una cancelación deliberada de un fallo real de red.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
npm create vite@8 carrera-react -- --template react
cd carrera-react
npm install
```

```jsx
import { useEffect, useState } from 'react';

function consultar(zona, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(`Envíos de ${zona}`), zona === 'norte' ? 900 : 100);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Cancelado', 'AbortError'));
    }, { once: true });
  });
}
export default function App() {
  const [zona, setZona] = useState('norte');
  const [estado, setEstado] = useState('Cargando');
  useEffect(() => {
    const controller = new AbortController();
    setEstado('Cargando');
    consultar(zona, controller.signal).then(setEstado).catch(error => {
      if (error.name !== 'AbortError') setEstado('No se pudo cargar');
    });
    return () => controller.abort(); // Retira el trabajo del render anterior.
  }, [zona]);
  return <main><h1>Consulta por zona</h1>
    <label htmlFor="zona">Zona</label>
    <select id="zona" value={zona} onChange={e => setZona(e.target.value)}>
      <option value="norte">Norte</option><option value="sur">Sur</option>
    </select><p role="status">{estado}</p></main>;
}
```

```bash
npm run dev
```

**Trampa común:** Tratar cualquier rechazo en `.catch()` como un error visible (`setEstado('No se pudo cargar')`) sin comprobar `error.name !== 'AbortError'`, lo que provoca un destello de mensaje de error cada vez que el usuario cambia de zona rápido.

#### Ejercicio verificable 7

En `App`, al iniciar con `zona = 'norte'` (900 ms) y cambiar inmediatamente a `'sur'` (100 ms), ¿qué ocurre exactamente con el `setTimeout` de `'norte'` y qué muestra `<p role="status">` al cumplirse 1 segundo?

**Respuesta esperada:** Al cambiar `zona` a `'sur'`, React ejecuta la limpieza del efecto anterior (`controller.abort()`), lo que dispara el listener `'abort'`, cancela el `clearTimeout(timer)` de `'norte'` y rechaza su promesa con `AbortError` (ignorado). A los 100 ms resuelve `'sur'` y al cumplirse 1 segundo el párrafo sigue mostrando «Envíos de sur».

</details>

### Tema 8: useLayoutEffect y useEffectEvent: medir antes de pintar y leer valores sin reconectar · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Medir dimensiones del DOM con `getBoundingClientRect()` y corregir la posición de `Tooltip` antes del pintado usando `useLayoutEffect`.
- Separar lógica no reactiva dentro de un efecto mediante `useEffectEvent` para leer el `tema` más reciente en `Seguimiento` sin reconectar la suscripción.
- Distinguir cuándo bloquear el pintado con `useLayoutEffect` está justificado y cuándo debe preferirse `useEffect`.

**Problema real:** Un `Tooltip` mide su ancho con `useEffect` y reposiciona `left` cuando se sale del borde derecho; como `useEffect` corre después del pintado, el usuario ve un parpadeo de un frame fuera de pantalla antes del salto. En paralelo, `Seguimiento` añade `tema` al array de dependencias de su `useEffect` y cada vez que el usuario cambia a modo oscuro se cierra y reabre la conexión en tiempo real del envío.

**Modelo mental:** El orden del commit en el navegador es: actualizar DOM → `useLayoutEffect` (síncrono, antes de pintar) → pintado del navegador → `useEffect` (asíncrono, después de pintar). Y `useEffectEvent` encapsula un callback que siempre ve las props y estado actuales sin convertirse en dependencia reactiva del efecto que lo llama.

#### Conceptos clave
- **useLayoutEffect:** Variante síncrona de `useEffect` que se ejecuta después de las mutaciones del DOM pero antes de que el navegador pinte los píxeles en pantalla.
- **useEffectEvent:** Hook (estable en React 19.2+) que extrae lógica tipo evento desde un efecto para leer valores reactivos frescos sin reiniciar el efecto cuando esos valores cambian.
- **Parpadeo visual (layout flicker):** Salto perceptible de posición o tamaño cuando un componente se pinta primero en una coordenada inicial y se corrige después del pintado.

#### LA ANALOGÍA
**Conceptos clave:** fase de layout, pintado, `useLayoutEffect`, `getBoundingClientRect`, evento de efecto, `useEffectEvent`, dependencias.

**Orden de un render:** React calcula el JSX, actualiza el DOM, ejecuta `useLayoutEffect`, el navegador **pinta** y después corre `useEffect`.

- Usa `useLayoutEffect` solo cuando necesitas **leer el DOM y corregir algo antes del pintado** (medidas, posiciones). Bloquea el pintado, así que debe ser rápido.
- Usa `useEffect` para todo lo demás: peticiones, suscripciones, registros.

**`useEffectEvent`** crea una función que siempre ve las props y el estado más recientes, pero **no es una dependencia** del efecto. Sirve para la parte de un efecto que es «reacción a un evento» y no debe reiniciarlo. Solo se llama desde dentro de efectos.

| Situación | Herramienta |
|---|---|
| medir y reposicionar sin parpadeo | `useLayoutEffect` |
| conectar a algo que depende de `codigo` | `useEffect` con `[codigo]` |
| leer `tema` al llegar un mensaje, sin reconectar | `useEffectEvent` |

**Analogía:** `useLayoutEffect` es acomodar los muebles con la puerta cerrada, antes de que entren los invitados. `useEffectEvent` es mirar el reloj de la pared cuando suena el timbre: no cambias de casa cada vez que el reloj avanza. La analogía falla en que acomodar muebles con la puerta cerrada hace esperar a los invitados: un `useLayoutEffect` lento congela la pantalla.

**Límite de uso:** no uses `useLayoutEffect` para peticiones ni trabajo pesado: retrasa el pintado. En SSR no corre en el servidor. No uses `useEffectEvent` para esconder dependencias que sí deberían reiniciar el efecto.

```mermaid
flowchart LR
    R["render: JSX"] --> D["actualiza el DOM"]
    D --> L["useLayoutEffect<br/>mide y corrige"]
    L --> P["el navegador pinta"]
    P --> E["useEffect<br/>conecta, pide datos"]
    E -. "usa" .-> V["useEffectEvent<br/>valores recientes"]
```

#### CÓMO FUNCIONA

1. **Sincronización antes de pintar (`useLayoutEffect`):** Tras ejecutar el render y mutar el DOM, React corre `useLayoutEffect` de forma **síncrona** antes de que el navegador pinte en pantalla; así puedes medir con `getBoundingClientRect()` y corregir la posición de un `Tooltip` sin que el usuario vea ningún parpadeo.
2. **Trabajo asíncrono después de pintar (`useEffect`):** Una vez el navegador pintó el frame, React ejecuta `useEffect` para tareas que no deben bloquear el pintado (peticiones de red, suscripciones o WebSockets).
3. **Lectura fresca sin reconectar (`useEffectEvent`):** Cuando ese `useEffect` necesita consultar un valor reactivo reciente (como el tema o un callback) sin incluirlo en el array de dependencias ni reiniciar la conexión cada vez que cambie, lo lee a través de `useEffectEvent`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
import { useLayoutEffect, useRef, useState } from 'react';

export default function Tooltip({ texto, x }) {
  const ref = useRef(null);
  const [izquierda, setIzquierda] = useState(x);

  useLayoutEffect(() => {
    const { width } = ref.current.getBoundingClientRect();
    // Si se sale por la derecha, lo corre antes de que el usuario lo vea.
    const maximo = window.innerWidth - width - 8;
    setIzquierda(Math.min(x, maximo));
  }, [x, texto]);

  return <div ref={ref} className="tooltip" style={{ position: 'fixed', left: izquierda, top: 40 }}>{texto}</div>;
}
```

```jsx
import { useEffect, useEffectEvent, useState } from 'react';

function conectar(codigo, alMensaje) {
  console.log(`conecta a ${codigo}`);
  const id = setInterval(() => alMensaje(`posición de ${codigo}`), 2000);
  return () => { clearInterval(id); console.log(`desconecta de ${codigo}`); };
}

export default function Seguimiento({ codigo, tema }) {
  const [ultimo, setUltimo] = useState('');

  // Lee el tema más reciente, pero NO hace que el efecto se reinicie.
  const alMensaje = useEffectEvent((mensaje) => {
    setUltimo(`${mensaje} (tema ${tema})`);
  });

  useEffect(() => conectar(codigo, alMensaje), [codigo]); // solo depende del envío

  return <p>{ultimo || 'esperando posición…'}</p>;
}
```

```bash
cd academia-react
npm install react@latest react-dom@latest
npm run dev
```

```text
Un tooltip con x cerca del borde derecho aparece directamente dentro de la pantalla, sin salto visible.
La consola muestra «conecta a ENV-42» una sola vez; al cambiar el tema no aparece «desconecta de ENV-42».
Al cambiar de envío aparece «desconecta de ENV-42» y luego «conecta a ENV-43».
```

**Trampa común:** Usar `useEffectEvent` para esconder dependencias que sí deberían reiniciar la sincronización (como ocultar `codigo` en `Seguimiento`), o invocar la función devuelta por `useEffectEvent` fuera de un efecto o pasársela por props a un componente hijo.

#### Ejercicio verificable 8

En `Seguimiento`, si cambias la prop `tema` de `'claro'` a `'oscuro'` mientras `codigo` sigue siendo `'ENV-42'`, ¿qué imprime la consola y qué texto aparecerá cuando llegue el siguiente intervalo de 2 segundos?

**Respuesta esperada:** La consola no imprime ni «desconecta» ni una nueva conexión porque el `useEffect` solo depende de `[codigo]`; al cumplirse el siguiente intervalo, `alMensaje` lee el `tema` actualizado y muestra `posición de ENV-42 (tema oscuro)`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **useEffect — dependencias y limpieza**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Hooks esenciales** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al actualizar estado con `items.push(x); setItems(items);` React no re-renderiza. Explica la regla de inmutabilidad por referencia.

#### Procedimiento recomendado antes de programar (Hooks esenciales)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Hooks esenciales** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Hooks esenciales** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Hooks esenciales** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Hooks esenciales** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Hooks esenciales** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Hooks esenciales** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/react/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/react/3).
