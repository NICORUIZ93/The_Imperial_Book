# Módulo 9: Testing en React

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Testing en React**, comprobando su comportamiento con pruebas reproducibles.

**Servidor del módulo:** en este módulo trabajas sobre todo con `npm test`, dentro del proyecto `aurora-react` del módulo 0, que ya tiene Vitest, Testing Library, `user-event`, jsdom y `toBeInTheDocument` configurados («Prepara las pruebas» del módulo 0). Cada tema te da el componente y su prueba completos.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Queries por rol, no por clase CSS**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Testing en React**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **Testing en React**.

**Ficha conceptual (las 5 preguntas clave para Testing en React):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: Queries por rol, no por clase CSS · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Consultar elementos interactivos de `DetalleEnvio` mediante `screen.getByRole` y su nombre accesible en lugar de depender de clases CSS como `.btn-primary`.
- Simular interacciones reales del usuario con `userEvent.click` y verificar cambios visibles en el DOM con `toBeInTheDocument`.
- Detectar problemas de accesibilidad (botones construidos con `<div>` o sin texto accesible) automáticamente desde tus pruebas unitarias.

**Problema real:** Un equipo refactorizó los estilos de RutaFlow migrando `.btn-primary` a clases utilitarias; la pantalla seguía funcionando perfecto para los operadores, pero 40 tests basados en `querySelector('.btn-primary')` fallaron en CI mientras otro test con un `<div onClick>` roto para teclado pasaba en verde.

**Modelo mental:** Testing Library trata el árbol renderizado igual que un usuario y un lector de pantalla: si una prueba encuentra un control por su rol ARIA y su nombre visible (`getByRole('button', { name: /confirmar entrega/i })`), valida al mismo tiempo la funcionalidad y la semántica accesible, desacoplándose de detalles internos de implementación o CSS.

#### Conceptos clave
- **Rol accesible (ARIA role):** Categoría semántica que expone el navegador a tecnologías de asistencia (por ejemplo, `button`, `heading`, `textbox`), derivada de etiquetas HTML nativas o atributos `role`.
- **Nombre accesible (`name`):** Texto visible, `aria-label` o `<label>` asociado que identifica un elemento para el usuario y permite distinguirlo en `getByRole`.
- **`userEvent`:** Utilidad de Testing Library que despacha la secuencia realista de eventos del navegador (foco, puntero, teclado y clic), a diferencia de `fireEvent` que solo dispara un evento aislado.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Test: ¿Funciona el botón?"]
    
    B["Enfoque tradicional:<br/>getByClassName"]
    C["Busca: .btn-primary<br/>si el CSS cambia<br/>el test falla"]
    
    D["Testing Library:<br/>getByRole + name"]
    E["Busca: button + 'Confirmar'<br/>Independiente del CSS<br/>Refleja lo que ve el usuario"]
    
    A -->|Frágil| B
    B -->|Problema| C
    
    A -->|Robusto| D
    D -->|Ventaja| E
    
    style C fill:#ffebee
    style E fill:#e8f5e9
```

1. **Fragilidad de los selectores de implementación:** Buscar un elemento con `getByClassName('.btn-primary')` acopla la prueba a nombres CSS internos; basta renombrar o migrar estilos para que el test falle aunque el botón siga funcionando perfecto.
2. **Consulta centrada en el usuario (`getByRole`):** Testing Library localiza el control mediante `screen.getByRole('button', { name: /confirmar/i })`, usando exactamente el mismo rol ARIA y nombre accesible que perciben los usuarios y lectores de pantalla.
3. **Doble garantía por prueba:** Así la prueba sobrevive a refactors de CSS y, al mismo tiempo, detecta de inmediato regresiones de accesibilidad (como convertir un `<button>` en un `<div>` sin rol).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
render(<Formulario />);
const boton = screen.getByRole('button', { name: /enviar/i }); // como lo "vería" un usuario/lector de pantalla
await userEvent.click(boton);
expect(screen.getByText(/enviado con éxito/i)).toBeInTheDocument();
```

```jsx
import { useState } from 'react';

export default function DetalleEnvio({ envio }) {
  const [confirmada, setConfirmada] = useState(false);
  return (
    <section>
      <h2>Envío {envio.id}</h2>
      <button className="btn-primary" onClick={() => setConfirmada(true)}>Confirmar entrega</button>
      {confirmada && <p>Entrega confirmada</p>}
    </section>
  );
}
```

```jsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import DetalleEnvio from './DetalleEnvio.jsx'

const envioDePrueba = { id: 'RF-4471' }

it('confirma la entrega buscando el botón por su rol', async () => {
  render(<DetalleEnvio envio={envioDePrueba} />)
  const boton = screen.getByRole('button', { name: /confirmar entrega/i })
  await userEvent.click(boton)
  expect(screen.getByText(/entrega confirmada/i)).toBeInTheDocument()
})
```

```bash
npm test
```

> **Trampa común:** Usar `getByTestId` o `container.querySelector('.btn-primary')` como primera opción, u olvidar `await` delante de `userEvent.click(boton)`: sin `await`, la aserción corre antes de que React procese el clic y actualice el estado `confirmada`.

#### Ejercicio verificable 1

En `DetalleEnvio`, si alguien cambia `<button className="btn-primary" onClick={() => setConfirmada(true)}>Confirmar entrega</button>` por `<div className="btn-primary" onClick={() => setConfirmada(true)}>Confirmar entrega</div>`, ¿qué sucede al ejecutar el test actual con `npm test` y por qué es deseable?

**Respuesta esperada:** El test falla en `screen.getByRole('button', { name: /confirmar entrega/i })` porque un `<div>` no tiene rol `button`. Esto es deseable: el test detecta una regresión real de accesibilidad (el control dejó de ser enfocable y activable por teclado) en lugar de pasar en falso por conservar la clase `.btn-primary`.

</details>

### Tema 2: Mock Service Worker (MSW) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Interceptar peticiones `fetch` reales a `/api/envios/:id/confirmar` en Node/jsdom mediante `setupServer` y `http.post` de MSW v3.
- Limpiar manejadores sobreescritos entre pruebas con `afterEach(() => server.resetHandlers())` y detectar llamadas no contempladas con `onUnhandledFrame: 'error'`.
- Esperar actualizaciones asíncronas del DOM tras una respuesta HTTP usando `await screen.findByText`.

**Problema real:** Un test de `DetalleEnvio` reemplazaba `global.fetch = vi.fn(...)` devolviendo `{ estado: 'entregado' }` directamente, sin simular `respuesta.ok` ni el método HTTP `POST`. El test pasaba siempre, pero en producción el componente fallaba con un `405 Method Not Allowed` porque el código hacía `GET` en lugar de `POST`.

**Modelo mental:** MSW no sustituye la función `fetch` dentro de tu código ni acopla el test a una librería HTTP; intercepta la petición real en la capa de red de Node, permitiendo que el componente ejecute exactamente el mismo flujo (`fetch`, comprobación de `respuesta.ok`, `respuesta.json()` y manejo de errores) que correrá en producción.

#### Conceptos clave
- **Handler de MSW (`http.post` / `http.get`):** Definición declarativa de una ruta y método HTTP que devuelve una `HttpResponse` simulada cuando el componente realiza esa petición.
- **Ciclo de vida del servidor (`listen` / `resetHandlers` / `close`):** Hooks de Vitest (`beforeAll`, `afterEach`, `afterAll`) que garantizan que los mocks de red estén activos, aislados por test y cerrados al terminar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
const server = setupServer(
  http.get('/api/usuarios', () => HttpResponse.json([{ id: 1, nombre: 'Ana' }]))
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

```bash
npm install -D msw@3
```

```jsx
import { useState } from 'react';

export default function DetalleEnvio({ envio }) {
  const [mensaje, setMensaje] = useState('');

  async function confirmarEntrega() {
    try {
      const respuesta = await fetch(`/api/envios/${envio.id}/confirmar`, { method: 'POST' });
      if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
      const { estado } = await respuesta.json();
      setMensaje(`Entrega confirmada: ${estado}`);
    } catch {
      setMensaje('No pudimos confirmar la entrega. Intenta de nuevo.');
    }
  }

  return (
    <section>
      <h2>Envío {envio.id}</h2>
      <button onClick={confirmarEntrega}>Confirmar entrega</button>
      {mensaje && <p role="status">{mensaje}</p>}
    </section>
  );
}
```

```jsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, expect, it } from 'vitest'
import DetalleEnvio from './DetalleEnvio.jsx'

const server = setupServer(
  http.post('/api/envios/:id/confirmar', () => HttpResponse.json({ estado: 'entregado' }))
)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

it('muestra la confirmación que responde el servidor', async () => {
  render(<DetalleEnvio envio={{ id: 'RF-4471' }} />)
  await userEvent.click(screen.getByRole('button', { name: /confirmar entrega/i }))
  expect(await screen.findByText('Entrega confirmada: entregado')).toBeInTheDocument()
})
```

```bash
npm test
```

> **Trampa común:** Usar `screen.getByText('Entrega confirmada: entregado')` (síncrono) justo después del clic o sobrescribir un handler con `server.use(...)` para probar un error 500 sin tener `server.resetHandlers()` en `afterEach`, contaminando los tests siguientes.

#### Ejercicio verificable 2

¿Cómo probarías el bloque `catch` de `DetalleEnvio` (cuando el backend devuelve HTTP 500) en un segundo `it(...)` sin afectar al primer test?

**Respuesta esperada:** Dentro de ese test se llama `server.use(http.post('/api/envios/:id/confirmar', () => new HttpResponse(null, { status: 500 })))`, se hace clic en el botón y se verifica `expect(await screen.findByRole('status')).toHaveTextContent('No pudimos confirmar la entrega. Intenta de nuevo.')`. Al finalizar el test, `afterEach(() => server.resetHandlers())` restaura el handler exitoso original.

</details>

### Tema 3: Testing de hooks personalizados · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Invocar y verificar un hook personalizado (`useFiltroZona`) de forma aislada con `renderHook` sin montar un componente de interfaz ficticio.
- Envolver actualizaciones de estado en `act(...)` para asegurar que React y el store de Zustand apliquen los cambios antes de leer `result.current`.
- Comprobar lógica propia de transformación dentro del hook (como recortar espacios y convertir la zona a minúsculas) de manera determinista.

**Problema real:** Un test de `useFiltroZona` leía `const { zona, setZona } = result.current` al inicio, llamaba `setZona('NORTE')` sin `act` y comprobaba `expect(zona).toBe('norte')`. La aserción fallaba porque `zona` era una constante primitiva capturada del render inicial y nunca se actualizó tras el re-render del hook.

**Modelo mental:** Los hooks solo pueden ejecutarse dentro del ciclo de render de un componente React; `renderHook` crea un componente anfitrión invisible y actualiza `result.current` en cada re-render. Al envolver cada mutación en `act(...)`, obligas a React a vaciar la cola de actualizaciones y efectos antes de evaluar las expectativas.

#### Conceptos clave
- **`renderHook`:** Utilidad de `@testing-library/react` que monta un componente contenedor interno para ejecutar un hook y expone `{ result, rerender, unmount }`.
- **`result.current`:** Referencia mutable que apunta siempre al valor devuelto por el último render completado del hook; debe consultarse tras cada `act`, no desestructurarse de antemano.
- **`act(...)`:** Envoltorio que sincroniza las actualizaciones de estado y efectos de React durante una prueba para evitar aserciones sobre estados intermedios o advertencias en consola.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A[renderHook invoca el hook] --> B[result.current expone el valor actual]
    B --> C{Interacción cambia estado?}
    C -->|Sí| D[act envuelve la actualización]
    D --> E[React procesa el update + efectos]
    E --> B
    C -->|No| F[Assert sobre result.current]
```

1. **Montaje en un componente anfitrión invisible:** `renderHook(() => useContador())` invoca tu hook dentro del ciclo real de React y coloca su valor de retorno en `result.current`.
2. **Actualizaciones sincronizadas con `act(...)`:** Cuando necesitas disparar una acción que cambia estado (como `result.current.incrementar()`), la envuelves en `act(...)` para que React ejecute el re-render y los efectos pendientes antes de continuar.
3. **Lectura fresca de `result.current`:** Tras `act(...)`, `result.current` apunta al nuevo objeto retornado por el hook (nunca desestructures primitivas al principio del test), permitiéndote afirmar el nuevo estado con precisión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
const { result } = renderHook(() => useContador());
act(() => result.current.incrementar());
expect(result.current.valor).toBe(1);
```

```bash
npm test -- useFiltroZona
```

```js
import { create } from 'zustand';

const useFiltroStore = create((set) => ({
  zona: 'todas',
  setZona: (zona) => set({ zona }),
}));

export function useFiltroZona() {
  const zona = useFiltroStore(state => state.zona);
  const guardarZona = useFiltroStore(state => state.setZona);
  // Lógica propia del hook: normaliza antes de guardar.
  const setZona = (nuevaZona) => guardarZona(nuevaZona.trim().toLowerCase());
  return { zona, setZona };
}
```

```jsx
import { act, renderHook } from '@testing-library/react'
import { expect, it } from 'vitest'
import { useFiltroZona } from './useFiltroZona.js'

it('normaliza la zona a minúsculas', () => {
  const { result } = renderHook(() => useFiltroZona())
  act(() => result.current.setZona('NORTE'))
  expect(result.current.zona).toBe('norte')
})
```

```bash
npm test
```

**Trampa común:** Olvidar que un store global de Zustand (`useFiltroStore`) conserva su estado entre tests del mismo archivo: si un test deja `zona` en `'norte'`, el siguiente test no arrancará en `'todas'` a menos que se reinicie el store en `beforeEach`.

#### Ejercicio verificable 3

Si llamas `act(() => result.current.setZona('  Sur  '))` en `useFiltroZona`, ¿qué valor tendrá `result.current.zona` y qué pasaría si hubieras guardado `const { zona } = result.current` antes del `act`?

**Respuesta esperada:** `result.current.zona` será `'sur'` porque `setZona` aplica `.trim().toLowerCase()` antes de llamar a `guardarZona`. Si se hubiera desestructurado `const { zona } = result.current` antes del `act`, la variable `zona` seguiría valiendo `'todas'` (la cadena capturada del primer render) y la aserción fallaría aunque el store sí se haya actualizado.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Queries por rol, no por clase CSS**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Testing en React** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al renderizar una lista editable con `key={index}`, al insertar un elemento al inicio los inputs conservan el texto de la fila anterior. ¿Por qué `key` debe ser un ID estable del dominio?

#### Procedimiento recomendado antes de programar (Testing en React)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Testing en React** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Testing en React** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Testing en React** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Testing en React** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Testing en React** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Testing en React** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/react/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/react/10).
