# Módulo 11: Server Components y Next.js

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Server Components y Next.js**, comprobando su comportamiento con pruebas reproducibles.

**Servidor del módulo:** todo este módulo trabaja en el proyecto Next.js `app` que creas en el Tema 1 (Server Components, `"use client"`, streaming y Server Actions necesitan un framework con soporte de React Server Components; un proyecto Vite sin esa integración no los ejecuta). Arráncalo con `npm run dev` y abre `http://localhost:3000`; la comprobación se hace en el navegador y con `npm run build`.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Server Components por defecto**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Server Components y Next.js**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **Server Components y Next.js**.

**Ficha conceptual (las 5 preguntas clave para Server Components y Next.js):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Server Components y Next.js** dentro de `react`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Server Components y Next.js** en proyectos de react. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `react`. |
| **Por qué se aplica aquí** | Porque dominar **Server Components y Next.js** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Server Components y Next.js**. |


### Tema 1: Server Components por defecto · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear un proyecto Next.js con App Router y reconocer que todo componente es un Server Component por defecto salvo que incluya `"use client"`.
- Escribir un Server Component `async` (`PaginaTareas`) que consulta datos directamente en el servidor sin enviar lógica ni dependencias de base de datos al bundle del navegador.
- Distinguir qué responsabilidades pertenecen al servidor (lectura de datos, secretos, acceso a BD) y cuáles requieren ejecución en cliente.

**Problema real:** En una SPA clásica, una página de listado descargaba el bundle JS, montaba el componente, disparaba un `useEffect` hacia una ruta API y recién entonces consultaba la base de datos, sumando latencia de red en cascada y enviando librerías pesadas de formateo al navegador sin necesidad.

**Modelo mental:** Un Server Component se ejecuta exclusivamente en el servidor y envía al cliente solo el resultado serializado del árbol React (payload RSC), nunca su código JavaScript ni sus importaciones. Por eso puede ser `async` y acceder directo a `db.tarea.findMany()` con cero kilobytes extra en el cliente.

#### Conceptos clave
- **React Server Component (RSC):** Componente que solo se ejecuta en el servidor, soporta `async/await` en su cuerpo y no se incluye en el JavaScript enviado al navegador.
- **App Router:** Enrutador de Next.js basado en `app/` donde todos los archivos `page.tsx` y `layout.tsx` son Server Components por defecto.
- **Payload RSC:** Representación serializada del árbol de componentes renderizado en el servidor que React reconstruye en el cliente sin re-ejecutar el código de servidor.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["React Component"]
    
    B["Server Component<br/>// implícito"]
    C["Se ejecuta en servidor<br/>Sin JS en cliente<br/>Acceso a BD directo"]
    
    D["'use client'<br/>Client Component"]
    E["Se ejecuta en cliente<br/>Necesita JS enviado<br/>Interactividad: onClick, etc"]
    
    A -->|Defecto en Next.js| B
    B -->|Resultado| C
    
    A -->|Explícitamente| D
    D -->|Resultado| E
    
    style B fill:#e8f5e9
    style C fill:#4caf50
    style D fill:#fff3e0
    style E fill:#2196f3
```

1. **Server Component por defecto (sin directiva):** En frameworks con RSC como Next.js, todo componente es un Server Component a menos que indiques lo contrario; se ejecuta exclusivamente en el servidor, puede usar `async/await` para consultar la base de datos (`db.tarea.findMany()`) y no suma ni un byte al bundle JavaScript del navegador.
2. **Client Component explícito con `'use client'`:** Solo cuando una pieza necesita interactividad del navegador (`useState`, `useEffect`, manejadores `onClick`), marcas ese archivo con `'use client'` para enviar su código al cliente e hidratarlo.
3. **Beneficio arquitectónico:** Mantener la mayoría del árbol en el servidor reduce el JavaScript descargado y evita cascadas de peticiones `fetch` desde el cliente, reservando `'use client'` para las hojas interactivas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```tsx
async function PaginaTareas() {
  const tareas = await db.tarea.findMany();
  return <ListaTareas tareas={tareas} />;
}
```

```jsx
// app/tareas/page.tsx — Server Component (sin "use client")
async function PaginaTareas() {
  const tareas = await db.tarea.findMany(); // acceso directo a datos, corre solo en el servidor
  return <ListaTareas tareas={tareas} />;
}
```

```bash
mkdir ejemplo-react-m10
cd ejemplo-react-m10
npx create-next-app@latest app --ts --eslint --app --src-dir --no-tailwind --use-npm
cd app
npm run dev
```

> **Trampa común:** Intentar usar hooks de cliente (`useState`, `useEffect`) o manejadores como `onClick` dentro de `PaginaTareas` sin marcar el componente interactivo con `"use client"`, o asumir que un proyecto Vite estándar ejecuta Server Components igual que Next.js.

#### Ejercicio verificable 1

En `PaginaTareas`, si importas una librería pesada de 80 kB para formatear fechas o acceder a `db.tarea.findMany()`, ¿cuántos kilobytes de esa librería se descargan en el navegador del usuario?

**Respuesta esperada:** Cero kilobytes. Al ser un Server Component (sin `"use client"`), `PaginaTareas` y sus dependencias se ejecutan únicamente en el servidor y solo envían al cliente el resultado renderizado para `ListaTareas`.

</details>

### Tema 2: use client para interactividad · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Colocar la directiva `"use client"` en `BotonConfirmarEntrega` para habilitar `useState` y `onClick` manteniendo `PaginaEnvio` como Server Component.
- Pasar props serializables (`envioId: string`) desde un Server Component hacia un Client Component a través de la frontera cliente/servidor.
- Comprobar con `npm run build` que la frontera `"use client"` compila sin errores y minimiza el JavaScript enviado al cliente.

**Problema real:** Un desarrollador puso `"use client"` en la parte superior de `page.tsx` solo para añadir un botón con `useState`, convirtiendo toda la página y sus hijos en Client Components y rompiendo el acceso `async` directo a la base de datos en el servidor.

**Modelo mental:** `"use client"` no significa "renderizar solo en el navegador"; marca la frontera de módulo a partir de la cual el código y sus importaciones se incluyen en el bundle del cliente para hidratarse y responder a eventos. Empujar esa directiva hacia las hojas interactivas (`BotonConfirmarEntrega`) conserva el resto del árbol ligero en el servidor.

#### Conceptos clave
- **Directiva `"use client"`:** Declaración en la primera línea de un archivo que define la frontera entre código exclusivo de servidor y módulos que se empaquetan para el cliente.
- **Props serializables:** Valores que pueden atravesar la red en el payload RSC (strings, números, booleanos, objetos planos y arrays); excluye funciones, instancias de clase o conexiones de BD.
- **Hoja interactiva:** Componente pequeño al final del árbol que encapsula estado y eventos (`BotonConfirmarEntrega`), dejando el layout y la obtención de datos en Server Components padres.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar vas a marcar `BotonConfirmarEntrega` con `"use client"` porque usa `useState`, mientras `PaginaEnvio` (su padre) permanece como Server Component. Prerrequisitos: Tema 1 de este módulo.

#### Implementación paso a paso

```tsx
// src/components/BotonConfirmarEntrega.tsx
"use client";

import { useState } from "react";

interface Props {
  envioId: string;
}

export function BotonConfirmarEntrega({ envioId }: Props) {
  const [confirmado, setConfirmado] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setConfirmado(true)}
      disabled={confirmado}
    >
      {confirmado ? `Entrega ${envioId} confirmada` : "Confirmar entrega"}
    </button>
  );
}
```

```tsx
// src/app/envios/[id]/page.tsx — Server Component por defecto (cero JS innecesario)
import { BotonConfirmarEntrega } from "@/components/BotonConfirmarEntrega";

export default async function PaginaEnvio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Consulta directa en servidor sin exponer credenciales ni enviar este código al navegador
  const envio = { id, destino: "Madrid Centro" };

  return (
    <main>
      <h1>Envío {envio.id} — {envio.destino}</h1>
      <BotonConfirmarEntrega envioId={envio.id} />
    </main>
  );
}
```

```bash
npm run build
```

> **Trampa común:** Intentar pasar una función creada en el Server Component `PaginaEnvio` (por ejemplo, `onConfirm={() => console.log(id)}`) como prop a `BotonConfirmarEntrega`: las funciones no son serializables a través de la frontera RSC (salvo Server Actions) y provocarán un error de compilación o ejecución.

#### Ejercicio verificable 2

En `PaginaEnvio`, ¿por qué el archivo no lleva `"use client"` a pesar de importar y renderizar `<BotonConfirmarEntrega envioId={envio.id} />`, y qué ocurriría si `envioId` fuera una instancia de `Date` con métodos personalizados o una función callback?

**Respuesta esperada:** Porque un Server Component puede importar y renderizar Client Components sin convertirse en uno; la frontera `"use client"` empieza en `BotonConfirmarEntrega.tsx`. Si se pasara una función callback normal como prop desde el Server Component, Next.js lanzaría un error porque las props que cruzan la frontera deben ser serializables.

</details>

### Tema 3: Streaming con Suspense en el servidor · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Aislar una consulta lenta de servidor (`HistorialUbicaciones`) dentro de un `<Suspense fallback={...}>` para no bloquear el primer render de `PaginaEnvio`.
- Entender cómo Next.js envía HTML inicial inmediato por streaming y sustituye el fallback cuando la promesa del Server Component se resuelve.
- Diseñar fronteras de `Suspense` alineadas con la jerarquía visual para mejorar el tiempo hasta el primer contenido visible.

**Problema real:** `PaginaEnvio` hacía `await obtenerHistorial(envioId)` (3 segundos) en el cuerpo principal de la página antes de devolver JSX; el usuario veía una pantalla en blanco durante 3 segundos completos aunque el título, destino y botón de confirmación ya estaban listos en 20 ms.

**Modelo mental:** Con streaming SSR, el servidor no espera a que terminen todas las consultas para empezar a responder. Envía de inmediato el HTML del cascarón y el `fallback` de `<Suspense>` manteniendo la conexión HTTP abierta; en cuanto `HistorialUbicaciones` resuelve sus datos, el servidor transmite el fragmento final y React lo intercambia en su lugar sin recargar la página.

#### Conceptos clave
- **Streaming SSR:** Envío progresivo de la respuesta HTML desde el servidor en fragmentos conforme los componentes asíncronos terminan de resolverse.
- **Frontera de `Suspense`:** Límite que indica a React qué parte de la pantalla puede esperar con un `fallback` sin bloquear el resto del árbol.
- **Waterfall de datos:** Secuencia de `await` encadenados en el mismo componente que obliga a esperar una consulta lenta antes de empezar o mostrar secciones independientes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
<Suspense fallback={<Spinner />}>
  <SeccionLenta /> {/* el resto de la página se muestra mientras esto carga */}
</Suspense>
```

```tsx
async function HistorialUbicaciones({ envioId }: { envioId: string }) {
  const historial = await obtenerHistorial(envioId); // tarda 3 segundos
  return <ul>{historial.map((punto) => <li key={punto}>{punto}</li>)}</ul>;
}
```

```tsx
<Suspense fallback={<p>Cargando historial…</p>}>
  <HistorialUbicaciones envioId={envio.id} /> {/* consulta lenta */}
</Suspense>
```

```bash
npm run dev
```

**Trampa común:** Hacer `const historial = await obtenerHistorial(envio.id)` arriba en `PaginaEnvio` y pasar el array ya resuelto al hijo dentro de `<Suspense>`: el `Suspense` nunca llega a activarse porque el padre se bloqueó esperando los 3 segundos antes de renderizarlo.

#### Ejercicio verificable 3

En el ejemplo de `HistorialUbicaciones`, ¿qué debe ocurrir en la red y en pantalla durante los primeros 3 segundos tras abrir la ruta del envío?

**Respuesta esperada:** El servidor envía inmediatamente el HTML del encabezado y del resto de la página junto con `<p>Cargando historial…</p>` mientras la respuesta HTTP permanece abierta en streaming; a los 3 segundos, cuando `obtenerHistorial(envioId)` resuelve, llega el `<ul>` con los puntos del historial y reemplaza el texto de carga.

</details>

### Tema 4: Server Actions · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar una Server Action (`confirmarEntregaAction`) con `"use server"` conectada directamente al atributo `action` de un `<form>` sin escribir una ruta `/api/...` manual.
- Validar las entradas recibidas (`FormData`, como el PIN) y aplicar las mismas comprobaciones de seguridad que en cualquier endpoint HTTP público.
- Comprender el flujo POST que genera automáticamente Next.js al invocar una Server Action desde el cliente.

**Problema real:** Un equipo creó una Server Action para marcar entregas asumiendo que, como se importaba desde un componente interno, nadie fuera de la UI podía invocarla; un atacante replicó la petición `POST` con `curl` sin pasar por el formulario y alteró estados de envíos sin validar el PIN ni la sesión.

**Modelo mental:** Una Server Action es azúcar sintáctico sobre un endpoint `POST` público que el framework expone y enlaza por ti. Aunque ahorra escribir `fetch` y rutas API repetitivas, se ejecuta en el servidor con datos que vienen de internet: debe validar siempre sus argumentos, autenticar al usuario y verificar permisos antes de tocar la base de datos.

#### Conceptos clave
- **Server Action (`"use server"`):** Función asíncrona que corre exclusivamente en el servidor y puede invocarse desde un `<form action={...}>` o desde un Client Component mediante una petición `POST` gestionada por React/Next.js.
- **Endpoint POST implícito:** Ruta interna que el bundler y el servidor de Next.js asignan a cada Server Action exportada; cualquiera que conozca su identificador puede enviarle una petición HTTP directa.
- **`FormData`:** Objeto estándar del navegador que agrupa los campos de un `<form>` y se pasa automáticamente como argumento a una Server Action al enviarlo.

#### CÓMO FUNCIONA
```mermaid
graph LR
    A["Cliente:<br/>Formulario"] -->|POST generado<br/>por el framework| B["Server Action<br/>endpoint público"]
    B -->|Valida PIN| C{PIN<br/>correcto?}
    C -->|Sí| D["Actualiza DB<br/>estado: entregado"]
    C -->|No| E["Lanza error<br/>PIN incorrecto"]
    D --> F["Respuesta cliente"]
    E --> F
    
    style B fill:#e3f2fd
    style D fill:#e8f5e9
    style E fill:#ffebee
```

1. **Invocación automática por `POST`:** Al enviar el `<form>`, el framework serializa los datos y despacha una petición `POST` hacia el endpoint público que generó internamente para la Server Action (`confirmarEntregaAction`).
2. **Validación obligatoria en el servidor:** Como cualquier cliente externo podría invocar ese endpoint con `curl` saltándose el formulario, la Server Action comprueba el PIN (y la autenticación/autorización) en el servidor antes de tocar datos.
3. **Rama de persistencia o rechazo:** Si el PIN es correcto, actualiza la base de datos marcando el envío como `entregado` y devuelve la respuesta al cliente; si es incorrecto, lanza o devuelve un error sin modificar ningún registro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar vas a implementar `confirmarEntregaAction` como Server Action, invocada directamente desde un `<form>` sin que escribas una ruta API propia, y a tratarla como lo que es: un endpoint POST público que Next.js crea por ti. Prerrequisitos: Tema 3 de este módulo.

**Trampa común:** Confiar en validaciones del lado del cliente (como atributos `required` o `disabled` en el botón) y omitir la validación del PIN y de la sesión dentro de `confirmarEntregaAction`, dejando el endpoint vulnerable a envíos directos fuera del navegador.

#### Ejercicio verificable 4

Según el diagrama de flujo de `confirmarEntregaAction`, ¿qué debe ocurrir en el servidor si alguien envía una petición `POST` directa con un PIN incorrecto, y por qué no basta con validar el PIN en el `<form>` del cliente?

**Respuesta esperada:** La Server Action debe validar el PIN en el servidor, rechazar la operación lanzando o devolviendo un error de PIN incorrecto y no modificar la base de datos. La validación en cliente es solo UX porque cualquier persona puede enviar una petición `POST` directa saltándose el formulario y el JavaScript del navegador.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Server Components por defecto**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Server Components y Next.js** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al actualizar estado con `items.push(x); setItems(items);` React no re-renderiza. Explica la regla de inmutabilidad por referencia.

#### Procedimiento recomendado antes de programar (Server Components y Next.js)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Server Components y Next.js** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Server Components y Next.js** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Server Components y Next.js** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Server Components y Next.js** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En React, los componentes funcionales renderizan de forma pura a partir de `props` y estado (`useState`/`useReducer`), sincronizando efectos externos en `useEffect` con función de limpieza explícita.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Verifica en React Testing Library que el render inicial, eventos de usuario y limpieza al desmontar funcionen sin re-renders infinitos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Server Components y Next.js** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Server Components y Next.js** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/react/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/react/12).
