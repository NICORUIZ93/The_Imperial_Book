# Módulo 4: Context API y composición

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Context API y composición**, comprobando su comportamiento con pruebas reproducibles.

**Servidor del módulo:** cada ejemplo se sirve con `npm run dev` dentro del proyecto `aurora-react` del módulo 0; abre `http://localhost:5173` para ver el resultado y ejecuta `npm test` para las pruebas (Vitest, configurado una sola vez en «Prepara las pruebas» del módulo 0). Si el puerto cambia, usa el que imprima la terminal.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **createContext y useContext**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Context API y composición**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **Context API y composición**.

**Ficha conceptual (las 5 preguntas clave para Context API y composición):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Context API y composición** dentro de `react`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Context API y composición** en proyectos de react. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `react`. |
| **Por qué se aplica aquí** | Porque dominar **Context API y composición** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Context API y composición**. |


### Tema 1: createContext y useContext · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear un contexto (`SesionContext`) con `createContext` y exponer su valor mediante un `Provider` para compartir el operador autenticado.
- Consumir el valor del contexto en componentes profundos (`BarraSuperior`) con `useContext` sin pasar props a través de niveles intermedios (`PanelEnvios`).
- Identificar cuándo eliminar prop drilling con Context mejora la mantenibilidad del árbol de componentes.

**Problema real:** En RutaFlow, `operador` debe llegar desde `App` hasta `NombreOperador`, pasando por cuatro componentes intermedios (`Layout`, `PanelEnvios`, `BarraSuperior`, `MenuUsuario`) que no lo necesitan. Cada cambio en la firma de `operador` obliga a editar todos los niveles intermedios y acopla componentes que deberían ser independientes.

**Modelo mental:** Un Context es un canal de difusión descendente en el árbol de React: un `Provider` publica un valor y cualquier descendiente que invoque `useContext(SesionContext)` busca hacia arriba el `Provider` más cercano y se suscribe automáticamente a sus cambios, saltándose los componentes intermedios.

#### Conceptos clave
- **Prop drilling:** Práctica de pasar una prop manualmente a través de múltiples componentes intermedios que solo la reenvían sin usarla.
- **Provider:** Componente asociado a un contexto que inyecta `value` a todo su subárbol y notifica a los consumidores cuando esa referencia cambia.
- **useContext:** Hook que suscribe un componente al valor del `Provider` más cercano en el árbol (o al valor por defecto de `createContext` si no hay `Provider` encima).

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["App<br/>operador = Ana"]
    
    B["SIN Context:<br/>Prop Drilling"]
    C["CON Context:<br/>useContext"]
    
    A -->|Debe pasar| B
    A -->|Encierra con Provider| C
    
    B -->|App| D["PanelEnvios<br/>recibe operador"]
    D -->|reenvía| E["BarraSuperior<br/>recibe operador"]
    E -->|reenvía| F["NombreOperador<br/>usa operador"]
    
    C -->|BarraSuperior<br/>useContext| G["Lee operador<br/>sin props"]
    C -->|NombreOperador<br/>useContext| H["Lee operador<br/>sin props"]
    
    style B fill:#ffebee
    style C fill:#e8f5e9
    style G fill:#4caf50
    style H fill:#4caf50
```

1. **Desgaste del *prop drilling*:** Sin Context, pasar `operador` desde `App` hasta `NombreOperador` obliga a declararlo y reenviarlo por `PanelEnvios` y `BarraSuperior`, acoplando componentes intermedios que no usan ese dato.
2. **Difusión desde un `Provider`:** Al crear el canal con `createContext` y envolver el subárbol con `<Provider value={...}>`, el valor queda disponible para toda la rama descendente.
3. **Consumo directo con `useContext`:** Tanto `BarraSuperior` como `NombreOperador` leen `operador` directamente mediante `useContext`, suscribiéndose automáticamente a sus cambios sin ensuciar las props de los componentes intermedios.

#### Vista previa visual: Context API (Tema compartido sin *prop drilling*)

```preview
<style>
  .shell { padding: 12px; border-radius: 10px; border: 1px solid var(--border); transition: all .2s; }
  .shell.alt { background: #1e1b4b; color: #eef2ff; border-color: #6366f1; }
  .nested { margin-top: 10px; padding: 10px; border-radius: 8px; border: 1px dashed currentColor; font-size: 12px; }
  button { padding: 5px 10px; border-radius: 6px; border: 0; background: var(--accent); color: #fff; cursor: pointer; font-weight: 600; }
</style>
<div class="shell" id="provider">
  <button id="toggle">Alternar ThemeContext</button>
  <div class="nested">Nivel 1 (Layout) → <div class="nested">Nivel 2 (Sidebar) → <div class="nested">Nivel 3 (Consumer lee: <strong id="val">estándar</strong> sin props intermedias)</div></div></div>
</div>
<script>
  let alt = false;
  document.getElementById('toggle').onclick = () => {
    alt = !alt;
    document.getElementById('provider').classList.toggle('alt', alt);
    document.getElementById('val').textContent = alt ? 'índigo alto contraste' : 'estándar';
  };
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
const ThemeContext = createContext({ tema: 'claro', setTema: () => {} });

function App() {
  const [tema, setTema] = useState('claro');
  return (
    <ThemeContext.Provider value={{ tema, setTema }}>
      <Pagina />
    </ThemeContext.Provider>
  );
}

function BotonToggle() {
  const { tema, setTema } = useContext(ThemeContext); // sin pasar props por cada nivel intermedio
  return <button onClick={() => setTema(t => t === 'claro' ? 'oscuro' : 'claro')}>{tema}</button>;
}
```

```jsx
import { createContext, useContext, useState } from 'react';

const SesionContext = createContext(null);

export default function App() {
  const [operador, setOperador] = useState({ nombre: 'Ana', zona: 'norte' });
  return (
    <SesionContext.Provider value={{ operador, setOperador }}>
      <PanelEnvios />
    </SesionContext.Provider>
  );
}

// Componente intermedio: no recibe ni reenvía `operador`.
function PanelEnvios() {
  return (
    <section>
      <BarraSuperior />
      <p>Lista de envíos…</p>
    </section>
  );
}

function BarraSuperior() {
  const { operador } = useContext(SesionContext); // sin pasar props por cada nivel intermedio
  return <span>Operador: {operador.nombre}</span>;
}
```

```bash
npm run dev
```

> **Trampa común:** Renderizar `BarraSuperior` fuera de `<SesionContext.Provider>` cuando el valor por defecto es `null` y desestructurar `const { operador } = useContext(SesionContext)`, lo que lanza `TypeError: Cannot destructure property 'operador' of 'null'`. Conviene envolver `useContext` en un custom hook que lance un error descriptivo si falta el Provider.

#### Ejercicio verificable 1

En el ejemplo de `SesionContext`, si renderizas `<BarraSuperior />` en una prueba unitaria sin envolverlo en `<SesionContext.Provider>`, ¿qué valor devuelve `useContext(SesionContext)` y qué ocurre en esa línea?

**Respuesta esperada:** Devuelve `null` (el valor por defecto pasado a `createContext(null)`), y al intentar desestructurar `{ operador }` de `null` se lanza un `TypeError` en tiempo de render.

</details>

### Tema 2: Cuándo Context es suficiente y cuándo no · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Medir el impacto en re-renders cuando un `Provider` mezcla estado de baja frecuencia (`operador`) con estado de alta frecuencia (`filtroBusqueda`).
- Explicar por qué todos los consumidores de un Context se re-renderizan cuando cambia el objeto `value`, aunque solo lean una propiedad que no cambió.
- Decidir cuándo separar contextos o mover un estado fuera de Context para mantener fluida la interfaz.

**Problema real:** Un desarrollador agrega `filtroBusqueda` al mismo `SesionContext` donde vive `operador`. Cada vez que el usuario teclea una letra en `CampoBusqueda`, se crea un nuevo objeto `value={{ operador, filtroBusqueda, setFiltroBusqueda }}` y se re-renderizan `BarraSuperior` y todos los demás consumidores de sesión, degradando el rendimiento al escribir.

**Modelo mental:** Context no tiene suscripción selectiva por campo: React compara el `value` del `Provider` con `Object.is` y fuerza el re-render de **cada** componente que llamó a `useContext` sobre ese contexto, sin importar qué propiedad desestructuró. Por eso Context funciona muy bien para datos globales poco cambiantes y mal para estados de alta frecuencia compartidos en un mismo objeto.

#### Conceptos clave
- **Consumidor de contexto:** Todo componente que invoca `useContext(MiContext)` y queda suscrito a cualquier cambio de referencia en el `value` del `Provider`.
- **Re-render en cascada:** Propagación de renders a múltiples componentes no relacionados que consumen un mismo contexto sobrecargado.
- **Separación de contextos:** Técnica de dividir un contexto monolítico en contextos más pequeños según su frecuencia de cambio (por ejemplo, sesión por un lado y filtros o estado local por otro).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
Context apropiado: tema, idioma, usuario autenticado (cambia poco, se lee en muchos lugares)
Context problemático: valor de un input en cada tecla (cambia mucho, re-renderiza TODOS los consumidores)
```

```jsx
import { createContext, useContext, useState } from 'react';

const SesionContext = createContext(null);

export default function App() {
  const [operador] = useState({ nombre: 'Ana', zona: 'norte' });
  const [filtroBusqueda, setFiltroBusqueda] = useState('');
  // Mal: mezclar un valor de cambio frecuente dentro de un Context de cambio infrecuente
  return (
    <SesionContext.Provider value={{ operador, filtroBusqueda, setFiltroBusqueda }}>
      <BarraSuperior />
      <CampoBusqueda />
    </SesionContext.Provider>
  );
}

function BarraSuperior() {
  const { operador } = useContext(SesionContext);
  console.log('render de BarraSuperior');
  return <p>Operador: {operador.nombre}</p>;
}

function CampoBusqueda() {
  const { filtroBusqueda, setFiltroBusqueda } = useContext(SesionContext);
  return (
    <label>
      Buscar envío{' '}
      <input value={filtroBusqueda} onChange={e => setFiltroBusqueda(e.target.value)} />
    </label>
  );
}
```

```bash
npm run dev
```

> **Trampa común:** Pensar que envolver `BarraSuperior` en `React.memo` evita que se re-renderice cuando cambia `filtroBusqueda` en `SesionContext`: `React.memo` solo omite renders por props iguales, nunca bloquea actualizaciones provenientes de un `useContext` al que el componente está suscrito.

#### Ejercicio verificable 2

En el ejemplo de `App`, `BarraSuperior` solo desestructura `{ operador }` de `SesionContext` y `operador` nunca cambia. Al escribir 5 letras en `CampoBusqueda`, ¿se imprime `'render de BarraSuperior'` 5 veces y por qué?

**Respuesta esperada:** Sí, se imprime 5 veces: cada tecla llama a `setFiltroBusqueda`, re-renderiza `App` con un nuevo objeto `value={{ operador, filtroBusqueda, setFiltroBusqueda }}`, y `useContext` re-renderiza a todos los consumidores de `SesionContext` sin distinguir qué propiedad leen.

</details>

### Tema 3: Componentes compuestos, render props y hooks personalizados · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Construir un componente compuesto (`Pestanias` y `Pestanias.Panel`) que coordine su estado interno (`activa`) mediante un Context privado.
- Ofrecer una API declarativa y flexible para quien consume el componente sin exponerle props de configuración rígidas ni gestión manual de estado.
- Distinguir cuándo elegir componentes compuestos, render props o hooks personalizados para compartir lógica de UI.

**Problema real:** Un componente `<Pestanias tabs={[{ titulo, contenido }]} />` basado en un array rígido de props crece con decenas de opciones (`renderHeader`, `iconos`, `extraClass`) en cuanto cada pantalla necesita insertar un botón o un badge distinto entre las pestañas, volviéndose imposible de mantener.

**Modelo mental:** En el patrón de componentes compuestos, el componente padre (`Pestanias`) posee el estado y un Context interno, mientras los subcomponentes (`Pestanias.Panel`) se comunican implícitamente con él a través de ese Context. Quien usa el componente controla libremente el JSX y el orden, y la coordinación ocurre bajo el capó.

#### Conceptos clave
- **Componente compuesto (Compound Component):** Conjunto de componentes diseñados para trabajar juntos compartiendo estado implícito vía Context (como `<Pestanias>` y `<Pestanias.Panel>`).
- **Render prop:** Patrón en el que un componente recibe una función como prop (o `children`) para delegar cómo renderizar ciertos datos calculados internamente.
- **Custom hook:** Función cuyo nombre comienza por `use` que encapsula y reutiliza lógica con estado o efectos entre distintos componentes sin acoplar su marcado.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Pestanias<br/>Context privado<br/>estado interno: activa"]
    B["Pestanias.Panel 1<br/>índice: 0<br/>consuma Context"]
    C["Pestanias.Panel 2<br/>índice: 1<br/>consuma Context"]
    D["Panel activo renderiza"]
    
    A -->|Provee| B
    A -->|Provee| C
    B -->|Si activa==0| D
    C -->|Si activa==1| D
    
    E["Usuario no gestiona estado"]
    E -.->|Usa| A
    
    style A fill:#e3f2fd
    style D fill:#e8f5e9
```

1. **Estado encapsulado en el contenedor padre:** `Pestanias` mantiene `useState(0)` (`activa`) y publica `{ activa, setActiva }` a través de `PestaniasContext.Provider`, ocultando esa fontanería a quien consume el componente.
2. **Comunicación implícita con subcomponentes:** Cada `<Pestanias.Panel indice={...}>` lee el Context privado para saber si su índice coincide con `activa` y decidir si renderiza su contenido o dispara `setActiva`.
3. **Composición declarativa sin props rígidas:** Quien usa `<Pestanias>` no gestiona el estado ni arma arrays de configuración; simplemente compone los paneles en JSX con libertad total de estructura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
import { createContext, useContext, useState } from 'react';

const PestaniasContext = createContext(null);

function Pestanias({ children }) {
  const [activa, setActiva] = useState(0);
  return <PestaniasContext.Provider value={{ activa, setActiva }}>{children}</PestaniasContext.Provider>;
}

Pestanias.Panel = function Panel({ indice, titulo, children }) {
  const { activa, setActiva } = useContext(PestaniasContext);
  return (
    <>
      <button onClick={() => setActiva(indice)}>{titulo}</button>
      {activa === indice && <div>{children}</div>}
    </>
  );
};

export default function App() {
  return (
    <Pestanias>
      <Pestanias.Panel indice={0} titulo="Envíos activos">RF-4471 · en ruta</Pestanias.Panel>
      <Pestanias.Panel indice={1} titulo="Historial">RF-4410 · entregado</Pestanias.Panel>
    </Pestanias>
  );
}
```

```bash
npm run dev
```

**Trampa común:** Usar `Pestanias.Panel` fuera de `<Pestanias>` sin validar el contexto: conviene añadir una comprobación `if (!ctx) throw new Error('Pestanias.Panel debe usarse dentro de <Pestanias>')` para dar un fallo claro en desarrollo.

#### Ejercicio verificable 3

En `Pestanias`, ¿qué pasaría si en `App` montaras dos grupos `<Pestanias>` independientes en la misma página y cambiaras a la pestaña «Historial» en el primero?

**Respuesta esperada:** Solo cambiaría el primer grupo `<Pestanias>`, porque cada instancia de `<Pestanias>` crea su propio `useState(0)` y su propio `<PestaniasContext.Provider>`, aislando el estado activo de cada conjunto de pestañas.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **createContext y useContext**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Context API y composición** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `useEffect(() => { fetchData(userId); }, [])` omite `userId` del array de dependencias y al cambiar de usuario muestra datos viejos (*stale closure*). ¿Cómo lo corriges?

#### Procedimiento recomendado antes de programar (Context API y composición)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Context API y composición** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Context API y composición** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Context API y composición** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Context API y composición** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En React, los componentes funcionales renderizan de forma pura a partir de `props` y estado (`useState`/`useReducer`), sincronizando efectos externos en `useEffect` con función de limpieza explícita.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Verifica en React Testing Library que el render inicial, eventos de usuario y limpieza al desmontar funcionen sin re-renders infinitos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Context API y composición** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Context API y composición** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/react/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/react/5).
