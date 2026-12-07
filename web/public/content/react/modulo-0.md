# Módulo 0: JSX, componentes y props

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **react** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **JSX, componentes y props**, comprobando su comportamiento con pruebas reproducibles.

## Antes de comenzar (sin requisitos ocultos)

- Instala **Node.js LTS**, **Git**, **VS Code** y un navegador moderno (Chrome, Firefox o Edge). No necesitas instalar React de forma global.
- Conviene conocer variables, funciones, arrays (`map`/`filter`) y módulos básicos de JavaScript.
- En la Capa 2 del Tema 1 crearemos juntos tu proyecto Vite + React + Vitest dentro de `~/labs/react/aurora-react` para que `npm run dev` y `npm test` funcionen desde el primer minuto.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **JSX es azúcar sintáctica sobre createElement**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **JSX, componentes y props**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **JSX, componentes y props**.

**Ficha conceptual (las 5 preguntas clave para JSX, componentes y props):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **JSX, componentes y props** dentro de `react`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **JSX, componentes y props** en proyectos de react. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `react`. |
| **Por qué se aplica aquí** | Porque dominar **JSX, componentes y props** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **JSX, componentes y props**. |


### Tema 1: JSX es azúcar sintáctica sobre createElement · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Explicar cómo JSX se compila a llamadas de `React.createElement` que producen objetos descriptores de elementos.
- Crear un componente funcional (`DeliveryCard`) que reciba `props` desestructuradas y renderice marcado semántico.
- Verificar el renderizado de un componente con React Testing Library y Vitest comprobando roles y textos en el DOM.

**Problema real:** Un desarrollador escribe un componente en minúscula (`function deliveryCard()`) y lo invoca como `<deliveryCard guia="RF-4471" />`. React no arroja error de sintaxis, pero trata la etiqueta como un elemento HTML nativo desconocido y nunca ejecuta la función del componente, dejando la tarjeta vacía en pantalla.

**Modelo mental:** JSX no es HTML ni un motor de plantillas; es azúcar sintáctica que el compilador traduce a llamadas `React.createElement(type, props, ...children)`. Esas llamadas solo construyen objetos planos en memoria que describen la UI deseada; React luego reconcilia esos objetos con el DOM real.

#### Conceptos clave
- **Elemento React:** Objeto plano inmutable (`{ type, props, key }`) devuelto por `createElement` que describe qué debe aparecer en pantalla, sin ser todavía un nodo DOM.
- **Prop:** Dato de entrada de solo lectura que un componente padre pasa a un hijo como atributo JSX y que llega agrupado en el primer parámetro del componente.
- **Compilación JSX:** Transformación en tiempo de compilación (Babel/Vite) que convierte etiquetas JSX en llamadas a funciones JavaScript válidas antes de llegar al navegador.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["JSX: &lt;Boton texto='Enviar' onClick={...} /&gt;"] -->|Babel/Compilador| B["React.createElement<br/>Boton,<br/>props,<br/>children"]
    B -->|Runtime| C["Objeto de descripción<br/>{type, props, key, ref}"]
    C -->|Render| D["Elemento DOM real<br/>&lt;button&gt;...&lt;/button&gt;"]
    
    style A fill:#e1f5ff
    style B fill:#fff3e0
    style C fill:#f3e5f5
    style D fill:#e8f5e9
```

1. **Traducción en compilación:** JSX (`<Boton texto='Enviar' onClick={...} />`) no es HTML; Babel o el compilador de Vite lo transforma en una llamada JavaScript `React.createElement(Boton, props, children)` (o `jsx(...)` con el runtime automático).
2. **Construcción del elemento en memoria:** Al ejecutarse en runtime, esa llamada no crea nodos HTML aún: devuelve un objeto plano liviano `{ type, props, key, ref }` que describe qué debería verse; por eso un nombre en minúscula se trata como etiqueta HTML y no como función componente.
3. **Materialización en el DOM:** React reconcilia ese árbol de descripciones y solo entonces crea o actualiza el elemento `<button>` real en el navegador.

[Laboratorio visual interactivo: Cola de estado (valor vs función) y Render vs Commit](/visuals/temas/react/ciclo-render-estado.html)

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Node.js 22 LTS, npm y Vite** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id OpenJS.NodeJS.LTS Git.Git` |
| **macOS** (Terminal + Homebrew) | `brew install node git` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y nodejs npm git` |

**Verificación rápida en tu terminal:**
```bash
node -v && npm -v
```

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Maquetación CSS (Box Model, Flexbox y CSS Grid)](/visuals/temas/frontend/maquetacion-css-lab.html)

#### Maquetación profesional y buenas prácticas en React
- **Composición visual limpia:** separa componentes de *layout* (Stack, Grid, Container con `box-sizing: border-box` y `gap`) de los componentes con lógica de estado.
- **Accesibilidad y semántica:** evita `<div>` clicables (usa `<button type="button">`), vincula mensajes de error con `aria-describedby` y valida navegación completa por teclado.

#### Vista previa visual: Composición de componentes y props (`DeliveryCard`)

Observa cómo un mismo componente reutilizable recibe distintas `props` (`guia`, `destino`, `urgente`) y compone la UI sin duplicar HTML:

```preview
<style>
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; }
  .card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 12px; }
  .top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
  .badge { font-size: 11px; padding: 2px 7px; border-radius: 99px; color: #fff; font-weight: 600; }
</style>
<div class="grid" id="root"></div>
<script>
  function DeliveryCard({ guia, destino, urgente }) {
    return `<article class="card">
      <div class="top"><strong>${guia}</strong><span class="badge" style="background:${urgente ? '#dc2626' : '#2563eb'}">${urgente ? 'Urgente' : 'Estándar'}</span></div>
      <p style="margin:0;font-size:12px;opacity:.85">Destino: ${destino}</p>
    </article>`;
  }
  const envios = [
    { id: 1, guia: 'RF-4471', destino: 'Bogotá Norte', urgente: true },
    { id: 2, guia: 'RF-4472', destino: 'Medellín Centro', urgente: false },
    { id: 3, guia: 'RF-4473', destino: 'Cali Sur', urgente: false }
  ];
  document.getElementById('root').innerHTML = envios.map(DeliveryCard).join('');
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

#### Paso 0 — Crea tu proyecto React + Vitest en tu carpeta viva (solo la primera vez)

```bash
mkdir -p ~/labs/react && cd ~/labs/react
npm create vite@latest aurora-react -- --template react
cd aurora-react
npm install
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
npm pkg set scripts.test="vitest run"
```

Configura `vite.config.js` y `src/setupTests.js` una sola vez para que `npm test` funcione en todos los módulos:

```js
// vite.config.js
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom', setupFiles: './src/setupTests.js' },
});
```

```js
// src/setupTests.js
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
afterEach(cleanup);
```

**Verificación:** Ejecuta `npm run dev` para abrir la app en tu navegador y `npm test` para comprobar que Vitest responde en verde dentro de `~/labs/react/aurora-react`.

```jsx
function Boton({ texto, onClick }) {
  return <button onClick={onClick}>{texto}</button>;
}
// Se transforma en:
// React.createElement('button', { onClick }, texto)
```

```jsx
export default function DeliveryCard({ guia, direccion }) {
  return (
    <article className="delivery-card">
      <h2>Guía {guia}</h2>
      <p>{direccion}</p>
    </article>
  )
}
```

```jsx
import DeliveryCard from './components/DeliveryCard.jsx'

const envios = [
  { id: 'RF-4471', direccion: 'Calle 10 # 5-20' },
  { id: 'RF-4472', direccion: 'Carrera 7 # 45-10' },
]

export default function App() {
  return (
    <main>
      <h1>Envíos de hoy</h1>
      {envios.map((envio) => (
        <DeliveryCard key={envio.id} guia={envio.id} direccion={envio.direccion} />
      ))}
    </main>
  )
}
```

```jsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import DeliveryCard from './DeliveryCard.jsx'

describe('DeliveryCard', () => {
  it('muestra la guía y la dirección recibidas por props', () => {
    render(<DeliveryCard guia="RF-4471" direccion="Calle 10 # 5-20" />)
    expect(screen.getByRole('heading', { name: 'Guía RF-4471' })).toBeInTheDocument()
    expect(screen.getByText('Calle 10 # 5-20')).toBeInTheDocument()
  })
})
```

```bash
npm test
npm run dev
```

> **Trampa común:** Usar `class` en lugar de `className` o intentar devolver dos elementos hermanos sin envolverlos (por ejemplo `<h2>` y `<p>` sueltos), lo que produce un error de compilación porque `createElement` solo puede devolver una raíz por expresión.

#### Ejercicio verificable 1

En el ejemplo de `DeliveryCard`, ¿qué devolvería `React.createElement` si olvidaras la mayúscula inicial y escribieras `<deliveryCard guia="RF-4471" direccion="Calle 10 # 5-20" />`?

**Respuesta esperada:** El compilador pasaría el string `'deliveryCard'` como primer argumento de `React.createElement('deliveryCard', ...)` en lugar de la referencia a la función `DeliveryCard`, por lo que React crearía un nodo HTML desconocido `<deliverycard>` sin ejecutar el componente ni renderizar el `<h2>` ni el `<p>`.

</details>

### Tema 2: Listas con key estable · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Renderizar colecciones dinámicas de componentes (`EnvioCard`) con `.map()` asignando un identificador único y estable en `key`.
- Diagnosticar por qué usar el índice del array como `key` corrompe el estado local de nodos DOM como `<input>` al reordenar o eliminar elementos.
- Comprobar en vivo con `ListaEnvios` cómo una `key={envio.id}` preserva la nota escrita por el operador cuando un envío cambia de posición.

**Problema real:** En un panel de despachos, el operador escribe una nota en el `<input>` del envío `RF-4471` y luego hace clic en «Mover el último al principio». Si la lista usa `key={indice}`, la nota se queda pegada visualmente al nuevo primer envío (`RF-4473`) porque React reutiliza el mismo nodo `<input>` de la posición 0 en vez de mover el de `RF-4471`.

**Modelo mental:** Durante la reconciliación de una lista, React empareja cada elemento del árbol anterior con el nuevo usando su `key`, no su contenido. Si la `key` deriva de la identidad del dato (`envio.id`), React sabe que el nodo se desplazó y mueve su instancia DOM y su estado junto con él.

#### Conceptos clave
- **Key:** Identificador único entre hermanos que permite al reconciliador rastrear qué elementos de una lista se insertaron, movieron o eliminaron entre renders.
- **Reconciliación de listas:** Algoritmo mediante el cual React compara el array de elementos del render anterior con el nuevo para minimizar mutaciones en el DOM.
- **Estado no controlado del DOM:** Valores que guarda directamente el navegador en el nodo HTML (como el texto de un `<input>` sin `value`), que se conservan mientras React reutilice la misma instancia de nodo.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Array inicial:<br/>envio1, envio2, envio3"] -->|Reordenar| B["Array después:<br/>envio3, envio1, envio2"]
    
    C["Con key=índice:<br/>React piensa que<br/>posición 0 cambió<br/>de contenido"]
    D["Con key=id:<br/>React sabe que<br/>cada envío se movió<br/>pero sigue siendo<br/>el mismo envío"]
    
    A -.->|ERROR| C
    A -.->|CORRECTO| D
    
    C -->|Resultado| E["Estado de envio1<br/>se pierde o mezcla"]
    D -->|Resultado| F["Estado de envio1<br/>se mantiene<br/>donde se mueva"]
    
    style C fill:#ffebee
    style D fill:#e8f5e9
    style E fill:#ffcdd2
    style F fill:#c8e6c9
```

1. **Emparejamiento por `key` durante la reconciliación:** Cuando el array se reordena de `[envio1, envio2, envio3]` a `[envio3, envio1, envio2]`, React compara el árbol anterior y el nuevo buscando coincidencias por `key`, no inspeccionando el contenido interno.
2. **Por qué falla `key={índice}`:** Como las posiciones `0`, `1` y `2` siguen existiendo con las mismas keys numéricas, React cree que el primer elemento sigue siendo el mismo nodo y solo cambia sus props, dejando pegado el estado local de `envio1` (como texto escrito en un `<input>`) sobre `envio3`.
3. **Por qué funciona `key={envio.id}`:** Al ligar la `key` al identificador estable del dato, React detecta que `envio1` se movió de posición y desplaza su instancia junto con todo su estado intacto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
{tareas.map(tarea => <li key={tarea.id}>{tarea.titulo}</li>)}
// key={tarea.id}: estable sin importar el orden
// key={indice}: riesgoso si la lista se reordena o filtra
```

```jsx
import { useState } from 'react';

const enviosIniciales = [
  { id: 'RF-4471', direccion: 'Calle 10 # 5-20' },
  { id: 'RF-4472', direccion: 'Carrera 7 # 45-10' },
  { id: 'RF-4473', direccion: 'Avenida 68 # 13-50' },
];

function EnvioCard({ envio }) {
  return (
    <li>
      {envio.id} — {envio.direccion}{' '}
      <input aria-label={`Nota de ${envio.id}`} placeholder="Nota del operador" />
    </li>
  );
}

function ListaEnvios({ envios }) {
  return (
    <ul>
      {envios.map(envio => <EnvioCard key={envio.id} envio={envio} />)}
    </ul>
  );
}

export default function App() {
  // useState se estudia en el módulo 1; aquí solo guarda el orden de la lista.
  const [envios, setEnvios] = useState(enviosIniciales);
  const moverUltimoAlPrincipio = () => setEnvios([envios.at(-1), ...envios.slice(0, -1)]);

  return (
    <main>
      <button onClick={moverUltimoAlPrincipio}>Mover el último al principio</button>
      <ListaEnvios envios={envios} />
    </main>
  );
}
```

```bash
npm run dev
```

> **Trampa común:** Generar la `key` dentro del render con `Math.random()` o `crypto.randomUUID()`: en cada render todas las claves cambian, forzando a React a desmontar y volver a montar todos los nodos de la lista, perdiendo foco y estado en cada actualización.

#### Ejercicio verificable 2

En `ListaEnvios`, si escribes «Entregar en portería» en la nota de `RF-4471` y pulsas «Mover el último al principio», ¿qué ocurre con esa nota al usar `key={envio.id}` frente a usar `key={index}`?

**Respuesta esperada:** Con `key={envio.id}`, la nota «Entregar en portería» se desplaza a la segunda fila junto con `RF-4471`. Con `key={index}`, la nota permanece en la primera fila y queda asociada erróneamente a `RF-4473`.

</details>

### Tema 3: Composición sobre herencia, y Fragments · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Diseñar contenedores reutilizables (`Tarjeta`) que deleguen su contenido interno mediante la prop `children` en lugar de usar herencia de clases.
- Agrupar elementos hermanos sin añadir nodos `<div>` innecesarios al DOM utilizando Fragments (`<>...</>`).
- Componer componentes especializados (`EnvioCard`) combinando un envoltorio genérico con contenido específico del dominio.

**Problema real:** Un equipo crea una tabla de envíos donde un componente `ColumnasEnvio` devuelve `<div><td>...</td><td>...</td></div>` porque JSX exige un único padre. El `<div>` extra dentro de `<tr>` produce HTML inválido, rompe el layout de columnas y genera advertencias de hidratación en consola.

**Modelo mental:** En React los componentes se especializan componiendo piezas como cajas encajables: el componente padre pasa JSX arbitrario a través de `props.children` y el contenedor decide dónde renderizarlo. Un Fragment (`<>...</>`) actúa como un agrupador lógico en el árbol de React que desaparece al llegar al DOM real.

#### Conceptos clave
- **Prop `children`:** Prop especial que contiene todo lo que se coloca entre las etiquetas de apertura y cierre de un componente JSX.
- **Composición:** Patrón de diseño en el que componentes complejos se construyen combinando componentes más simples y agnósticos de su contenido.
- **Fragment (`<>...</>`):** Contenedor sin representación en el DOM que permite devolver múltiples elementos hermanos desde un componente sin contaminar el HTML resultante.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Herencia<br/>TarjetaEspecial extends Tarjeta<br/>duplica lógica, rígido"]
    B["Composición<br/>Tarjeta renderiza children<br/>reutilizable para cualquier contenido"]
    
    A -->|Problema| C["Cambiar Tarjeta base<br/>afecta todas las subclases"]
    B -->|Ventaja| D["Tarjeta es agnóstica<br/>el contenido es independiente"]
    
    B -->|Uso 1| E["&lt;Tarjeta&gt;<br/>  &lt;p&gt;Envío&lt;/p&gt;<br/>&lt;/Tarjeta&gt;"]
    B -->|Uso 2| F["&lt;Tarjeta&gt;<br/>  &lt;p&gt;Conductor&lt;/p&gt;<br/>&lt;/Tarjeta&gt;"]
    B -->|Uso 3| G["&lt;Tarjeta&gt;<br/>  &lt;p&gt;Entrega&lt;/p&gt;<br/>&lt;/Tarjeta&gt;"]
    
    style C fill:#ffebee
    style D fill:#e8f5e9
    style E fill:#e3f2fd
    style F fill:#e3f2fd
    style G fill:#e3f2fd
```

1. **Rigidez de la herencia (`extends`):** Crear subclases como `TarjetaEspecial extends Tarjeta` acopla los detalles internos del padre a cada variante; cualquier ajuste en la clase base puede romper subclases inesperadas y duplica lógica.
2. **Flexibilidad mediante `props.children`:** Con composición, `<Tarjeta>` es un contenedor agnóstico que solo define el marco visual y renderiza `{children}` en su interior, recibiendo sin cambios un `<p>Envío</p>`, `<p>Conductor</p>` o `<p>Entrega</p>`.
3. **Agrupación limpia con Fragments:** Cuando el contenido que pasas necesita devolver varios nodos hermanos (como varios `<td>` dentro de un `<tr>`), envolverlos en `<>...</>` cumple la regla de raíz única de JSX sin inyectar un `<div>` extra que rompa el HTML.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
function Tarjeta({ children }) {
  return <div className="tarjeta">{children}</div>;
}

<Tarjeta><Avatar /><Nombre texto="Ana" /></Tarjeta>
// Composición: Tarjeta no sabe qué contenido recibirá, solo lo envuelve
```

```jsx
function Tarjeta({ children }) {
  return <div className="tarjeta">{children}</div>;
}

function EnvioCard({ envio }) {
  return (
    <Tarjeta>
      <>
        <p>{envio.guia}</p>
        <p>{envio.direccion}</p>
      </>
    </Tarjeta>
  );
}

export default function App() {
  return <EnvioCard envio={{ guia: 'RF-4471', direccion: 'Calle 10 # 5-20' }} />;
}
```

```bash
npm run dev
```

**Trampa común:** Usar la sintaxis abreviada `<>...</>` cuando necesitas pasar una `key` dentro de un `.map()`. La forma corta no acepta atributos; en ese caso debes importar `Fragment` de `'react'` y escribir `<Fragment key={envio.id}>...</Fragment>`.

#### Ejercicio verificable 3

Al inspeccionar el DOM generado por `EnvioCard` en el ejemplo de este tema, ¿cuántos elementos `<div>` aparecen dentro de `<div className="tarjeta">`?

**Respuesta esperada:** Ninguno (`0`). El Fragment `<>...</>` agrupa los dos `<p>` para satisfacer la regla de raíz única de JSX, pero no crea ningún nodo en el DOM, de modo que `<div className="tarjeta">` contiene directamente los dos `<p>`.

</details>

### Tema 4: Renderizado condicional y estilos · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Renderizar elementos opcionales como `<Spinner />` usando evaluación en cortocircuito (`&&`) cuando solo existe una rama visible.
- Elegir el operador ternario (`condicion ? A : B`) cuando existen dos representaciones alternativas excluyentes en la interfaz.
- Evitar la filtración accidental de valores falsy numéricos (como `0`) al escribir expresiones condicionales en JSX.

**Problema real:** Un desarrollador escribe `{envios.length && <ListaEnvios envios={envios} />}` para ocultar la lista cuando está vacía. Cuando `envios` tiene 0 elementos, JavaScript evalúa `0 && ...` como `0` y React renderiza literalmente el dígito `0` en la interfaz en lugar de no mostrar nada.

**Modelo mental:** Dentro de llaves `{...}`, JSX acepta cualquier expresión de JavaScript. React ignora `false`, `null`, `undefined` y `true`, pero sí renderiza números (incluido `0`) y cadenas no vacías. Por eso el lado izquierdo de `&&` debe ser siempre un booleano explícito.

#### Conceptos clave
- **Cortocircuito lógico (`&&`):** Operador que devuelve el segundo operando solo si el primero es truthy; útil en JSX para renderizar «esto o nada» siempre que la condición sea estrictamente booleana.
- **Operador ternario (`? :`):** Expresión condicional de dos ramas que garantiza elegir exactamente uno de dos bloques JSX según una condición.
- **Renderizado condicional:** Técnica de incluir o sustituir nodos del árbol JSX en función de las props o el estado actuales durante la fase de render.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Estado: cargando"] -->|true| B["Mostrar Spinner"]
    A -->|false| C["Spinner no renderiza"]
    
    D["Estado: envio"] -->|envio existe| E["Mostrar Perfil del envío"]
    D -->|envio es null| F["Mostrar mensaje 'Sin datos'"]
    
    B -.->|"&&"| G["Cortocircuito:<br/>algo o nada"]
    E -.->|"ternario"| H["Dos alternativas<br/>reales de contenido"]
    F -.->|"ternario"| H
    
    style B fill:#4caf50
    style C fill:#9e9e9e
    style E fill:#4caf50
    style F fill:#ff9800
    style G fill:#e3f2fd
    style H fill:#e3f2fd
```

1. **Presencia o ausencia con `&&`:** Cuando `cargando` es `true`, `{cargando && <Spinner />}` evalúa y renderiza `<Spinner />`; cuando es `false`, el cortocircuito devuelve `false` y React no pinta nada (asegúrate de que el lado izquierdo sea estrictamente booleano para no imprimir un `0` accidental).
2. **Elección entre dos vistas con el ternario `? :`:** Cuando existe una alternativa explícita para ambos casos —`envio` presente muestra el perfil y `envio === null` muestra `'Sin datos'`—, el operador ternario garantiza que siempre se renderice exactamente una de las dos ramas.
3. **Expresiones evaluadas en cada render:** Ambos operadores viven dentro de llaves `{...}` de JSX y se recalculan en cada renderizado según el estado vigente, manteniendo la vista sincronizada sin manipular el DOM imperativamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
function Spinner() {
  return <p role="status">Cargando envío…</p>;
}

function EnvioCard({ envio, cargando }) {
  return (
    <div className="tarjeta">
      {cargando && <Spinner />}
      {envio ? <p>{envio.direccion}</p> : <p>Sin datos todavía</p>}
    </div>
  );
}

export default function App() {
  return (
    <>
      <EnvioCard envio={null} cargando={true} />
      <EnvioCard envio={{ id: 1, direccion: 'Calle Principal 123' }} cargando={false} />
    </>
  );
}
```

```bash
npm run dev
```

**Trampa común:** Evaluar directamente una longitud numérica o un contador con `&&` (como `{pendientes && <Badge />}` cuando `pendientes` es `0`). Convierte siempre la condición a booleano explícito (`{pendientes > 0 && <Badge />}`) para evitar que se pinte un `0` suelto en el DOM.

#### Ejercicio verificable 4

En `App`, se renderizan `<EnvioCard envio={null} cargando={true} />` y `<EnvioCard envio={{ id: 1, direccion: 'Calle Principal 123' }} cargando={false} />`. ¿Qué elementos `<p>` aparecen en el DOM para la primera tarjeta y cuáles para la segunda?

**Respuesta esperada:** La primera tarjeta renderiza dos `<p>`: `<p role="status">Cargando envío…</p>` (por `cargando && <Spinner />`) y `<p>Sin datos todavía</p>` (por la rama falsa del ternario). La segunda tarjeta renderiza un único `<p>`: `<p>Calle Principal 123</p>`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **JSX es azúcar sintáctica sobre createElement**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **JSX, componentes y props** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al renderizar una lista editable con `key={index}`, al insertar un elemento al inicio los inputs conservan el texto de la fila anterior. ¿Por qué `key` debe ser un ID estable del dominio?

#### Procedimiento recomendado antes de programar (JSX, componentes y props)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **JSX, componentes y props** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **JSX, componentes y props** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **JSX, componentes y props** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **JSX, componentes y props** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En React, los componentes funcionales renderizan de forma pura a partir de `props` y estado (`useState`/`useReducer`), sincronizando efectos externos en `useEffect` con función de limpieza explícita.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Verifica en React Testing Library que el render inicial, eventos de usuario y limpieza al desmontar funcionen sin re-renders infinitos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **JSX, componentes y props** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **JSX, componentes y props** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/react/1).
