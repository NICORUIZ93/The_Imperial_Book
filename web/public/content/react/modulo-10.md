# Módulo 10: Performance en React

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Performance en React**, comprobando su comportamiento con pruebas reproducibles.

**Servidor del módulo:** cada ejemplo se sirve con `npm run dev` dentro del proyecto `aurora-react` del módulo 0; abre `http://localhost:5173` para ver el resultado y ejecuta `npm test` para las pruebas (Vitest, configurado una sola vez en «Prepara las pruebas» del módulo 0). Si el puerto cambia, usa el que imprima la terminal.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Medir antes de optimizar**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Performance en React**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **Performance en React**.

**Ficha conceptual (las 5 preguntas clave para Performance en React):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Performance en React** dentro de `react`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Performance en React** en proyectos de react. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `react`. |
| **Por qué se aplica aquí** | Porque dominar **Performance en React** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Performance en React**. |


### Tema 1: Medir antes de optimizar · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Grabar una interacción real en React DevTools Profiler al escribir en el filtro de `App` para observar qué componentes se re-renderizan.
- Distinguir en el gráfico de llamas si un componente se re-renderizó por cambio de props, cambio de estado o re-render heredado del padre (`EncabezadoPanel`).
- Justificar decisiones de optimización con evidencia medida antes de introducir memoización o complejidad adicional.

**Problema real:** Un equipo envolvió 30 componentes pequeños en `React.memo` y `useCallback` "por si acaso" para arreglar un lag al filtrar envíos; el lag siguió igual porque el cuello de botella real era un gráfico SVG no memoizado, y el código quedó más difícil de mantener con bugs de dependencias obsoletas.

**Modelo mental:** Cuando el estado de un componente padre (`App`) cambia, React vuelve a ejecutar el render de todo su subárbol por defecto para calcular el nuevo árbol virtual. Eso suele ser barato, pero el Profiler revela qué ramas se re-renderizan sin que sus props hayan cambiado y cuánto tiempo real consumen.

#### Conceptos clave
- **React DevTools Profiler:** Herramienta que graba cada commit de React durante una interacción, mostrando duración de render y la razón exacta de cada re-render ("Why did this render?").
- **Re-render heredado:** Ejecución de un componente hijo provocada únicamente porque su padre se volvió a renderizar, aunque las props recibidas por el hijo sean idénticas.
- **Commit:** Fase en la que React aplica al DOM real las diferencias calculadas durante la fase de render.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Aplicación se 'siente' lenta"]
    
    B["Opción 1: Adivinar<br/>SIN Profiler"]
    C["Asumo que X es lento<br/>Optimizo todo<br/>Uso React.memo por defecto"]
    D["Resultado:<br/>Más complejidad<br/>Mejor? Quién sabe..."]
    
    E["Opción 2: Medir<br/>CON Profiler"]
    F["Identifico exactamente<br/>qué se re-renderiza<br/>Optimizo solo eso"]
    G["Resultado:<br/>Mejora medible<br/>Código simple"]
    
    A -->|Riesgoso| B
    B -->|Acción| C
    C -->|Consecuencia| D
    
    A -->|Seguro| E
    E -->|Acción| F
    F -->|Consecuencia| G
    
    style D fill:#ffebee
    style G fill:#e8f5e9
```

1. **Costo oculto de adivinar sin datos:** Aplicar `React.memo` y `useCallback` a ciegas por toda la app complica el código y añade sobrecarga de comparación sin atacar necesariamente el verdadero cuello de botella.
2. **Diagnóstico con React Profiler:** Grabar la interacción lenta en el Profiler te muestra exactamente qué componentes se re-renderizaron, cuánto tardó cada uno y por qué ocurrió (estado propio, prop modificada o re-render heredado del padre).
3. **Optimización quirúrgica y verificable:** Con el culpable identificado optimizas únicamente ese subárbol y vuelves a grabar para confirmar con tiempos reales que la mejora existe mientras el resto del código permanece simple.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
Profiler graba una interacción → muestra QUÉ componentes se re-renderizaron y POR QUÉ
(props cambiadas / estado cambiado / re-render heredado del padre)
```

```jsx
import { useState } from 'react';

function EncabezadoPanel({ titulo }) {
  return <h1>{titulo}</h1>; // no lee el filtro
}

function ListaEnvios({ zona }) {
  return <p>Envíos de la zona «{zona || 'todas'}»</p>;
}

export default function App() {
  const [zona, setZona] = useState('');
  return (
    <main>
      <EncabezadoPanel titulo="Panel de envíos" />
      <label>
        Filtro de zona{' '}
        <input value={zona} onChange={e => setZona(e.target.value)} />
      </label>
      <ListaEnvios zona={zona} />
    </main>
  );
}
```

```text
1. Abre React DevTools > pestaña Profiler
2. Haz click en grabar (●)
3. Escribe una letra en el campo de filtro de zona
4. Detén la grabación
5. Inspecciona qué componentes aparecen resaltados y por qué
```

```bash
npm run dev
```

> **Trampa común:** Medir tiempos absolutos en modo desarrollo (`npm run dev` con `StrictMode` activo, que ejecuta renders dobles) y confundirlos con el rendimiento de producción, o no activar la opción *"Record why each component rendered while profiling"* en los ajustes del Profiler.

#### Ejercicio verificable 1

Al escribir la letra `n` en el `<input>` del código de `App`, ¿qué componentes se re-renderizan y cuál es el motivo que reporta el Profiler para `EncabezadoPanel`?

**Respuesta esperada:** Se re-renderizan `App`, `EncabezadoPanel` y `ListaEnvios`. Para `EncabezadoPanel`, el Profiler reporta que se re-renderizó porque su componente padre (`App`) se renderizó, a pesar de que su prop `titulo="Panel de envíos"` no cambió.

</details>

### Tema 2: React.memo con criterio · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Envolver `EncabezadoPanel` en `memo` para evitar su re-render heredado cuando el estado `zona` cambia en `App`.
- Explicar cómo funciona la comparación superficial (`Object.is`) de props que realiza `React.memo`.
- Evaluar cuándo `React.memo` aporta una ganancia real y cuándo una prop con nueva referencia en cada render anula su efecto.

**Problema real:** Un desarrollador aplicó `React.memo` a un componente costoso de mapa y le pasó `estilo={{ height: 400 }}` y `onSelect={() => seleccionar(id)}` creados en línea en cada render del padre. El componente siguió re-renderizándose en cada pulsación porque las referencias del objeto y la función cambiaban siempre.

**Modelo mental:** `React.memo` memoriza el último resultado renderizado de un componente y, antes de volver a ejecutarlo por un re-render del padre, compara cada prop anterior con la nueva mediante `Object.is`. Si todas las props son iguales por valor o referencia, React salta el render de esa rama completa.

#### Conceptos clave
- **`React.memo`:** Componente de orden superior que omite el re-render de un componente hijo cuando sus props no cambian según comparación superficial.
- **Comparación superficial (shallow comparison):** Comprobación de igualdad prop por prop con `Object.is`; para primitivos compara el valor (`"Panel de envíos"`), pero para objetos, arrays o funciones compara la referencia en memoria.
- **Inestabilidad referencial:** Situación en la que un literal de objeto, array o función se recrea en cada render del padre, provocando que `memo` detecte siempre un cambio de prop.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
const Fila = React.memo(function Fila({ item }) {
  return <li>{item.nombre}</li>;
}); // solo se re-renderiza si `item` cambia (comparación superficial)
```

```jsx
import { memo, useState } from 'react';

const EncabezadoPanel = memo(function EncabezadoPanel({ titulo }) {
  return <h1>{titulo}</h1>; // se salta el render si `titulo` no cambia
});

function ListaEnvios({ zona }) {
  return <p>Envíos de la zona «{zona || 'todas'}»</p>;
}

export default function App() {
  const [zona, setZona] = useState('');
  return (
    <main>
      <EncabezadoPanel titulo="Panel de envíos" />
      <label>
        Filtro de zona{' '}
        <input value={zona} onChange={e => setZona(e.target.value)} />
      </label>
      <ListaEnvios zona={zona} />
    </main>
  );
}
```

```bash
npm run dev
```

> **Trampa común:** Pasar un objeto literal nuevo (`<EncabezadoPanel config={{ titulo: 'Panel' }} />`) o una función en línea sin estabilizar a un componente envuelto en `memo`, lo que hace que `memo` pague el costo de comparar props y aun así se re-renderice siempre.

#### Ejercicio verificable 2

Si modificas `App` para pasar `<EncabezadoPanel titulo="Panel de envíos" opciones={{ compacto: true }} />` sin extraer `opciones` fuera del componente, ¿`EncabezadoPanel` envuelto en `memo` seguirá saltándose el render al escribir en el filtro?

**Respuesta esperada:** No. En cada re-render de `App` se crea un nuevo objeto `{ compacto: true }` con distinta referencia en memoria; `Object.is(prevProps.opciones, nextProps.opciones)` devuelve `false` y `EncabezadoPanel` vuelve a renderizarse.

</details>

### Tema 3: Virtualización de listas largas · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Renderizar una lista de 10,000 envíos en RutaFlow con `List` de `react-window` montando en el DOM únicamente las filas visibles en el viewport.
- Configurar `rowComponent`, `rowCount`, `rowHeight`, `rowProps` y aplicar la prop `style` en `FilaEnvio` para posicionar cada fila virtualizada.
- Distinguir cuándo un problema de rendimiento proviene de demasiados nodos en el DOM en lugar de re-renders innecesarios.

**Problema real:** Al cargar el historial trimestral de 10,000 envíos con un `.map()` directo, el navegador creaba decenas de miles de nodos DOM, congelando el hilo principal varios segundos en el montaje inicial y haciendo que el scroll cayera por debajo de 15 FPS incluso sin re-renders.

**Modelo mental:** La virtualización (windowing) mantiene un contenedor con la altura total simulada de toda la lista para que la barra de scroll sea fiel, pero solo monta y recicla las ~15 filas visibles dentro de la ventana de scroll más un pequeño margen (*overscan*). El costo en el DOM pasa de $O(n)$ a $O(1)$ respecto al total de elementos.

#### Conceptos clave
- **Virtualización (windowing):** Técnica que renderiza únicamente los elementos visibles dentro de un contenedor con scroll, desmontando o reciclando los que quedan fuera de la vista.
- **`rowHeight` y `style`:** Altura de cada fila y objeto de estilos absolutos calculado por `react-window` para ubicar cada elemento en su posición vertical exacta dentro del contenedor.
- **Overscan:** Pequeña cantidad de filas extra renderizadas justo arriba y abajo del área visible para evitar parpadeos en blanco al hacer scroll rápido.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
import { List } from 'react-window'; // react-window 2: `List` reemplaza a `FixedSizeList`
<List rowComponent={Fila} rowCount={10000} rowHeight={40} rowProps={{ datos }} style={{ height: 600 }} />
```

```jsx
import { List } from 'react-window';

const envios = Array.from({ length: 10_000 }, (_, i) => ({ guia: `RF-${String(i).padStart(5, '0')}` }));

function FilaEnvio({ index, style, envios }) {
  // `style` posiciona la fila; react-window solo monta las filas visibles.
  return <div style={style}>{envios[index].guia}</div>;
}

export default function App() {
  return (
    <List
      rowComponent={FilaEnvio}
      rowCount={envios.length}
      rowHeight={48}
      rowProps={{ envios }}
      style={{ height: 600 }}
    />
  );
}
```

```bash
npm install react-window
npm run dev
```

**Trampa común:** Olvidar aplicar `style={style}` en el elemento raíz de `FilaEnvio` (todas las filas se apilan una encima de otra o desaparecen al hacer scroll) o definir `FilaEnvio` dentro del cuerpo de `App`, causando que React desmonte y vuelva a montar todas las filas en cada render.

#### Ejercicio verificable 3

Con `style={{ height: 600 }}` y `rowHeight={48}` sobre 10,000 envíos, aproximadamente cuántas filas visibles caben en el viewport a la vez y qué ocurre si quitas `style={style}` del `<div>` en `FilaEnvio`?

**Respuesta esperada:** Caben alrededor de 13 filas visibles (`600 / 48 = 12.5`, más las filas de *overscan*). Si se quita `style={style}`, `react-window` no puede posicionar las filas en su desplazamiento vertical correcto y el listado se desalinea o se queda vacío al desplazarse hacia abajo.

</details>

### Tema 4: useTransition, useDeferredValue y Fiber · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Separar actualizaciones urgentes (el texto del `<input>`) de actualizaciones costosas no urgentes (filtrar 20,000 envíos) usando `useTransition` y `startTransition`.
- Mostrar retroalimentación visual durante una transición pendiente aprovechando la bandera `isPending`.
- Comprender cómo la arquitectura Fiber de React permite interrumpir un render en segundo plano cuando llega una nueva pulsación de tecla.

**Problema real:** Al escribir "norte" en el buscador de envíos, cada tecla bloqueaba el navegador 180 ms recalculando y renderizando la lista filtrada; las letras aparecían a trompicones en el `<input>` porque React procesaba el cambio del campo y el filtrado pesado con la misma prioridad síncrona.

**Modelo mental:** Gracias a Fiber, React divide el trabajo de render en unidades interrumpibles y asigna prioridades. Una actualización fuera de `startTransition` se ejecuta de inmediato para mantener el `<input>` fluido, mientras que la actualización dentro de `startTransition` corre en segundo plano y se descarta automáticamente si el usuario pulsa otra tecla antes de terminar.

#### Conceptos clave
- **React Fiber:** Motor de reconciliación interno de React que representa el árbol como una estructura de unidades de trabajo pausables, priorizables e interrumpibles.
- **`useTransition`:** Hook concurrente que devuelve `[isPending, startTransition]` para marcar una actualización de estado como no urgente y saber si está en curso.
- **`useDeferredValue`:** Hook complementario que recibe un valor (por ejemplo, una prop `texto`) y devuelve una versión diferida cuando no controlas directamente el `setState` que origina el cambio.

#### CÓMO FUNCIONA
```mermaid
graph LR
    A["Tecla presionada<br/>urgente"] -->|Prioridad 1| B["Actualizar input<br/>render inmediato"]
    C["Filtrar 10k items<br/>no urgente"] -->|Prioridad 2| D["useTransition<br/>puede esperar"]
    A -.->|Interrumpe| D
    B --> E["Input responde<br/>instantáneamente"]
    D --> F["Lista se actualiza<br/>en background"]
    
    G["Fiber: árbol interrumpible<br/>y priorizable"]
    G -.->|Posibilita| A
    G -.->|Posibilita| D
    
    style B fill:#4caf50
    style E fill:#4caf50
    style F fill:#ff9800
```

1. **Separación de prioridades gracias a Fiber:** La arquitectura Fiber de React divide el renderizado en unidades de trabajo interrumpibles, permitiendo distinguir actualizaciones urgentes de actualizaciones diferibles.
2. **Respuesta inmediata en el `<input>`:** Cada tecla actualiza el estado del campo con prioridad alta, manteniendo la escritura instantánea sin congelar el navegador.
3. **Trabajo pesado interrumpible con `useTransition`:** El filtrado de 10 000 elementos se envuelve en `startTransition` (prioridad baja) para ejecutarse en segundo plano; si llega una nueva tecla antes de terminar, Fiber interrumpe el filtrado obsoleto y prioriza la pulsación del usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
import { useState, useTransition } from 'react';

const envios = Array.from({ length: 20_000 }, (_, i) => `RF-${String(i).padStart(5, '0')} zona-${i % 2 ? 'norte' : 'sur'}`);

function filtrarEnvios(lista, texto) {
  return lista.filter(envio => envio.includes(texto)).slice(0, 200);
}

export default function App() {
  const [textoInput, setTextoInput] = useState('');
  const [enviosFiltrados, setEnviosFiltrados] = useState(() => filtrarEnvios(envios, ''));
  const [isPending, startTransition] = useTransition();

  function manejarCambioFiltro(texto) {
    setTextoInput(texto); // urgente: el input responde de inmediato
    startTransition(() => {
      setEnviosFiltrados(filtrarEnvios(envios, texto)); // no urgente: puede esperar
    });
  }

  return (
    <main>
      <input value={textoInput} onChange={e => manejarCambioFiltro(e.target.value)} aria-label="Filtro" />
      {isPending && <span> Actualizando…</span>}
      <ul style={{ opacity: isPending ? 0.6 : 1 }}>
        {enviosFiltrados.map(envio => <li key={envio}>{envio}</li>)}
      </ul>
    </main>
  );
}
```

```bash
npm run dev
```

**Trampa común:** Envolver `setTextoInput(texto)` dentro de `startTransition`: los campos controlados necesitan actualizaciones síncronas y urgentes; diferir el valor del propio `<input>` provoca pérdida de cursor o escritura retardada.

#### Ejercicio verificable 4

En `manejarCambioFiltro`, ¿por qué `setTextoInput(texto)` va fuera de `startTransition` mientras que `setEnviosFiltrados(...)` va dentro, y qué indica `isPending === true` en la interfaz?

**Respuesta esperada:** `setTextoInput(texto)` es urgente para que el carácter aparezca al instante en el campo controlado; `setEnviosFiltrados(...)` es no urgente para que React pueda interrumpirlo si llegan más teclas. Cuando `isPending` es `true`, React está renderizando la nueva lista en segundo plano y la UI muestra `"Actualizando…"` con opacidad `0.6` sobre los resultados previos sin congelar el teclado.

</details>

### Tema 5: Suspense y React.lazy: carga diferida de componentes y rutas · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Dividir el bundle de producción con `React.lazy(() => import('./PanelAnalitica.jsx'))` para descargar `PanelAnalitica` solo cuando el usuario solicita abrirlo.
- Combinar `<Suspense fallback={...}>` con un `ErrorBoundary` para manejar tanto el estado de descarga del chunk como un posible fallo de red.
- Verificar la separación en chunks reales mediante `npm run build` y probar la carga diferida con Testing Library.

**Problema real:** El módulo de analítica de RutaFlow importaba una librería pesada de gráficos al inicio de `App.jsx`; el 90 % de los operadores que solo consultaban la lista de envíos descargaban y parseaban cientos de kilobytes innecesarios en cada carga inicial.

**Modelo mental:** `import()` dinámico indica al bundler (Vite/Rolldown) un punto de corte (*code splitting*) que genera un archivo JS aparte. `React.lazy` convierte esa promesa de módulo en un componente que suspende su render hasta que el chunk termina de descargarse, momento en el que el `<Suspense>` más cercano muestra el `fallback` y un `ErrorBoundary` superior captura fallos si la red se cae.

#### Conceptos clave
- **Code splitting (división de código):** Separación del bundle principal en chunks más pequeños que el navegador descarga bajo demanda.
- **`React.lazy`:** Función que envuelve un `import()` dinámico que resuelve a un componente exportado por defecto (`export default`), permitiendo renderizarlo de forma diferida.
- **`<Suspense>`:** Frontera declarativa de React que muestra un `fallback` mientras alguno de sus descendientes está suspendido esperando código o datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
export default function PanelAnalitica() {
  return <div>Gráficos pesados aquí</div>;
}
```

```jsx
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { haFallado: false };

  static getDerivedStateFromError() {
    return { haFallado: true };
  }

  render() {
    return this.state.haFallado ? this.props.fallback : this.props.children;
  }
}
```

```jsx
import { lazy, Suspense, useState } from 'react';
import ErrorBoundary from './ErrorBoundary.jsx';

// El panel de analítica se separa en su propio chunk y se descarga bajo demanda.
const PanelAnalitica = lazy(() => import('./PanelAnalitica.jsx'));

export default function Analitica() {
  const [verAnalitica, setVerAnalitica] = useState(false);
  return (
    <>
      <h1>Panel de envíos</h1>
      <button onClick={() => setVerAnalitica(true)}>Abrir analítica</button>
      {verAnalitica && (
        <ErrorBoundary fallback={<p role="alert">No se pudo cargar la analítica. Recarga la página.</p>}>
          <Suspense fallback={<p role="status">Cargando analítica…</p>}>
            <PanelAnalitica />
          </Suspense>
        </ErrorBoundary>
      )}
    </>
  );
}
```

```jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import Analitica from './Analitica.jsx';

it('descarga el panel solo al pulsar el botón', async () => {
  render(<Analitica />);
  expect(screen.queryByText('Gráficos pesados aquí')).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Abrir analítica' }));
  expect(await screen.findByText('Gráficos pesados aquí')).toBeInTheDocument();
});
```

```bash
npm test
npm run build
```

```text
dist/assets/PanelAnalitica-Dnrl6zdc.js    0.14 kB │ gzip:  0.15 kB
dist/assets/index-C1lJPiOr.js           221.53 kB │ gzip: 69.39 kB
```

**Trampa común:** Declarar `const PanelAnalitica = lazy(() => import('./PanelAnalitica.jsx'))` dentro del cuerpo del componente `Analitica` en lugar de hacerlo a nivel de módulo: en cada re-render se crea una instancia nueva del componente lazy, desmontando y reseteando todo su estado interno.

#### Ejercicio verificable 5

En `Analitica.jsx`, ¿qué ocurriría si el usuario pulsa "Abrir analítica" sin conexión a internet y no hubieras envuelto `<Suspense>` dentro de `<ErrorBoundary>`?

**Respuesta esperada:** La promesa devuelta por `import('./PanelAnalitica.jsx')` se rechazaría, `Suspense` no captura errores (solo estados pendientes) y la excepción subiría sin control desmontando toda la aplicación en lugar de mostrar la alerta `"No se pudo cargar la analítica. Recarga la página."`.

</details>

### Tema 6: El hook use: leer una promesa con Suspense y un contexto de forma condicional · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Leer el resultado de una promesa directamente durante el render de `Detalle` usando el hook `use(promesaEnvio)` coordinado con `<Suspense>` y `ErrorBoundary`.
- Consumir un contexto de forma condicional después de un `return` temprano con `use(PreferenciasContext)`, algo que `useContext` no permite.
- Crear y almacenar la promesa en el componente padre (`useState` y manejadores de eventos) para evitar bucles infinitos de suspensión.

**Problema real:** Un desarrollador escribió `const envio = use(pedirEnvio('ENV-42'))` directamente dentro de `Detalle`. Cada vez que React intentaba renderizar `Detalle`, creaba una promesa nueva y pendiente, suspendía el componente y volvía a empezar indefinidamente sin resolver nunca.

**Modelo mental:** `use` es una API especial de React 19 que se integra con `Suspense` (si la promesa está pendiente) y `ErrorBoundary` (si la promesa se rechaza), y a diferencia de otros hooks puede llamarse dentro de `if` o después de un `return` temprano. Para que funcione, la promesa debe ser estable entre renders y crearse fuera del componente que la lee (en el padre, un evento o una caché).

#### Conceptos clave
- **API `use(recurso)`:** Primitiva de React 19 capaz de leer tanto promesas (suspendiendo el render) como contextos, incluso dentro de condicionales y bucles.
- **Promesa estable:** Instancia de `Promise` creada una sola vez (por ejemplo, en el inicializador de `useState` o en un `onClick`) para que React pueda rastrear su resolución entre renders.
- **`resetKeys`:** Prop de `react-error-boundary` que reinicia automáticamente el estado de error del boundary cuando cambia alguno de los valores indicados (aquí, una nueva `promesa`).

#### CÓMO FUNCIONA
```mermaid
flowchart TB
    P["Padre: crea la promesa una vez"] --> S["Suspense fallback: Cargando"]
    S --> D["DetalleEnvio: use(promesa)"]
    D -->|pendiente| S
    D -->|resuelta| V["muestra el envío"]
    D -->|rechazada| E["ErrorBoundary: mensaje"]
```

1. **Promesa estable creada fuera del render hijo:** El componente padre crea o recibe la promesa una sola vez (evitando recrearla en cada render) y la pasa a `DetalleEnvio`, envuelto por `<Suspense>` y `<ErrorBoundary>`.
2. **Suspensión automática mientras está pendiente:** Al ejecutar `use(promesa)`, si la promesa aún no se resolvió, React suspende `DetalleEnvio` y delega la vista al `fallback` de `<Suspense>`.
3. **Resolución o desvío a error:** Cuando la promesa se resuelve, React reanuda `DetalleEnvio` y muestra el envío; si se rechaza, el error se propaga al `<ErrorBoundary>` más cercano (y además `use(Context)` puede llamarse dentro de condicionales `if`, a diferencia de los hooks clásicos).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
import { createContext, Suspense, use, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

const PreferenciasContext = createContext({ mostrarRuta: false });

function pedirEnvio(codigo) {
  return new Promise((resolver, rechazar) => setTimeout(() => {
    if (codigo === 'ENV-404') rechazar(new Error('Envío no encontrado'));
    else resolver({ codigo, estado: 'EN_RUTA', ruta: ['Bodega', 'Calle 26'] });
  }, 800));
}

function Detalle({ promesaEnvio }) {
  const envio = use(promesaEnvio); // suspende hasta que llega
  if (envio.estado !== 'EN_RUTA') return <p>{envio.codigo}: {envio.estado}</p>;
  const { mostrarRuta } = use(PreferenciasContext); // contexto después de un return
  return <p>{envio.codigo} · {mostrarRuta ? envio.ruta.join(' → ') : 'en ruta'}</p>;
}

export default function DetalleEnvio() {
  // La promesa se crea en un evento del padre, no en el render del hijo.
  const [promesa, setPromesa] = useState(() => pedirEnvio('ENV-42'));
  return (
    <PreferenciasContext value={{ mostrarRuta: true }}>
      <button onClick={() => setPromesa(pedirEnvio('ENV-404'))}>Pedir envío inexistente</button>
      <ErrorBoundary fallback={<p role="alert">No se pudo cargar el envío</p>} resetKeys={[promesa]}>
        <Suspense fallback={<p>Cargando envío…</p>}>
          <Detalle promesaEnvio={promesa} />
        </Suspense>
      </ErrorBoundary>
    </PreferenciasContext>
  );
}
```

```bash
cd academia-react
npm install react-error-boundary
npm run dev
```

```text
Al cargar: «Cargando envío…» durante unos 800 ms y luego «ENV-42 · Bodega → Calle 26».
Al pulsar «Pedir envío inexistente»: «Cargando envío…» y luego «No se pudo cargar el envío».
```

**Trampa común:** Instanciar `pedirEnvio('ENV-42')` dentro del render de `Detalle` (generando una promesa distinta en cada intento y colgando la pantalla en el fallback de `Suspense`) u omitir `resetKeys={[promesa]}` en `ErrorBoundary`, dejando la pantalla atascada en el mensaje de error al pedir otro envío válido.

#### Ejercicio verificable 6

En el componente `Detalle`, ¿por qué `use(PreferenciasContext)` funciona correctamente después de `if (envio.estado !== 'EN_RUTA') return ...`, mientras que `useContext(PreferenciasContext)` en esa misma línea rompería las reglas de los hooks?

**Respuesta esperada:** Porque `use` está diseñado explícitamente en React 19 para poder invocarse de forma condicional o tras un `return` temprano, mientras que `useContext` (como `useState` o `useEffect`) depende de un orden de llamada idéntico en todos los renders.

</details>

### Tema 7: React Compiler y las reglas de React: memoización automática · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Configurar React Compiler en Vite 8 con `@rolldown/plugin-babel` y `reactCompilerPreset()` junto con `eslint-plugin-react-hooks` para validar las reglas de React.
- Escribir componentes puros e inmutables (`ListaEnvios` con `.filter().toSorted()`) para que el compilador memoize automáticamente cálculos y renders sin `useMemo` ni `React.memo` manuales.
- Comprobar en React DevTools la insignia `Memo ✨` y verificar con el Profiler que los re-renders innecesarios desaparecen.

**Problema real:** Un componente mutaba en sitio el array recibido por props (`envios.sort(...)` o `envios[0] = ...`) durante el render. Al activar React Compiler, el compilador detectó la violación de inmutabilidad y omitió la optimización del componente para no introducir bugs de datos desactualizados.

**Modelo mental:** React Compiler analiza tus componentes en tiempo de compilación y genera memoización granular automática para valores y JSX, pero solo puede hacerlo de forma segura cuando tu código respeta las Reglas de React (render puro, props y estado inmutables). Si detecta una mutación o efecto secundario en el render, el linter avisa y el compilador salta ese componente.

#### Conceptos clave
- **React Compiler:** Compilador oficial de React que transforma componentes y hooks en tiempo de build para aplicar memoización automática de grano fino.
- **Inmutabilidad en render:** Regla que prohíbe modificar objetos o arrays recibidos por props o estado; obliga a derivar copias nuevas (como `.toSorted()` en vez de `.sort()`).
- **Insignia `Memo ✨`:** Indicador en React DevTools > Components que confirma que el componente fue optimizado exitosamente por React Compiler.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    C["Código del componente"] --> L{"¿Cumple las reglas de React?"}
    L -->|sí| M["Compiler agrega memoización"]
    L -->|no| S["Compiler lo salta + aviso del linter"]
    M --> D["React DevTools: insignia Memo ✨"]
```

1. **Análisis estático de las Reglas de React:** En tiempo de compilación (conectado en Vite vía `@rolldown/plugin-babel` y `reactCompilerPreset`), React Compiler inspecciona cada componente buscando renders puros e inmutabilidad de props y estado.
2. **Memoización automática cuando el código es puro:** Si el componente cumple las reglas, el compilador inyecta memoización granular para valores y JSX sin que tengas que escribir `useMemo` ni `useCallback` a mano, mostrando la insignia `Memo ✨` en React DevTools.
3. **Omisión segura ante violaciones:** Si detecta una mutación ilegal (como `.sort()` directo sobre una prop), el linter avisa y el compilador omite optimizar ese componente para no introducir bugs por caché obsoleta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Con @vitejs/plugin-react 6 la antigua opción `react({ babel: { plugins: [...] } })`
  // se ignora sin aviso: el compilador se conecta con @rolldown/plugin-babel.
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
```

```js
import reactHooks from 'eslint-plugin-react-hooks';

export default [
  {
    files: ['src/**/*.{js,jsx}'],
    ...reactHooks.configs.flat.recommended, // incluye las reglas que usa el compilador
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  },
];
```

```jsx
export default function ListaEnvios({ envios, filtro }) {
  // ❌ Rompe la inmutabilidad: reemplaza un elemento del array que llegó por props.
  // envios[0] = { ...envios[0], codigo: envios[0].codigo.toUpperCase() };

  // ✅ Crea una copia. El compilador memoiza este cálculo sin useMemo.
  const visibles = envios
    .filter((e) => e.codigo.includes(filtro))
    .toSorted((a, b) => a.codigo.localeCompare(b.codigo));

  return <ul>{visibles.map((e) => <li key={e.codigo}>{e.codigo}</li>)}</ul>;
}
```

```bash
cd academia-react
npm install -D @rolldown/plugin-babel @babel/core babel-plugin-react-compiler eslint eslint-plugin-react-hooks@latest
npx eslint src
npm run dev
```

```text
npx eslint src termina sin errores.
En React DevTools > Components, ListaEnvios muestra la insignia «Memo ✨».
Al escribir en un campo que no afecta a la lista, el Profiler muestra que ListaEnvios no se volvió a renderizar.
```

**Trampa común:** Configurar el compilador dentro de `react({ babel: { plugins: [...] } })` en `@vitejs/plugin-react` 6 (donde esa opción se ignora en silencio sin mostrar error) o usar `.sort()` en lugar de `.toSorted()`, mutando la prop `envios` y provocando que el compilador desactive la memoización de `ListaEnvios`.

#### Ejercicio verificable 7

Si descomentas la línea `envios[0] = { ...envios[0], codigo: envios[0].codigo.toUpperCase() };` dentro de `ListaEnvios`, ¿qué reportan `npx eslint src` y React Compiler?

**Respuesta esperada:** `npx eslint src` reporta una violación de las reglas de React por mutar una prop durante el render, y React Compiler salta automáticamente la memoización de `ListaEnvios` (deja de aparecer la insignia `Memo ✨` en React DevTools) para evitar inconsistencias.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Medir antes de optimizar**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Performance en React** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `useEffect(() => { fetchData(userId); }, [])` omite `userId` del array de dependencias y al cambiar de usuario muestra datos viejos (*stale closure*). ¿Cómo lo corriges?

#### Procedimiento recomendado antes de programar (Performance en React)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Performance en React** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Performance en React** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Performance en React** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Performance en React** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En React, los componentes funcionales renderizan de forma pura a partir de `props` y estado (`useState`/`useReducer`), sincronizando efectos externos en `useEffect` con función de limpieza explícita.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Verifica en React Testing Library que el render inicial, eventos de usuario y limpieza al desmontar funcionen sin re-renders infinitos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Performance en React** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Performance en React** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/react/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/react/11).
