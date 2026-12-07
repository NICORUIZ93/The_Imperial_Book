# Módulo 12: React en producción — resiliencia, accesibilidad y seguridad

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **React en producción — resiliencia, accesibilidad y seguridad**, comprobando su comportamiento con pruebas reproducibles.

Una SPA puede aprobar el flujo feliz y aun desaparecer ante un error de render, perder foco al navegar, ejecutar HTML hostil o hidratar con información distinta a la del servidor. Este módulo convierte el proyecto final en una interfaz que falla de forma contenida, recupera con intención y conserva sus garantías entre cliente y servidor.

**Servidor del módulo:** los temas 1 y 2 se ejecutan en `aurora-react` (`npm run dev`, `http://localhost:5173`; `npm test` usa el Vitest configurado en el módulo 0). Los temas 3 y 4 necesitan servidor y se ejecutan en el proyecto Next.js `app` del módulo 10 (`http://localhost:3000`).

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Diseñar estados de carga, error y recuperación**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **React en producción — resiliencia, accesibilidad y seguridad**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **React en producción — resiliencia, accesibilidad y seguridad**.

**Ficha conceptual (las 5 preguntas clave para React en producción — resiliencia, accesibilidad y seguridad):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **React en producción — resiliencia, accesibilidad y seguridad** dentro de `react`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **React en producción — resiliencia, accesibilidad y seguridad** en proyectos de react. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `react`. |
| **Por qué se aplica aquí** | Porque dominar **React en producción — resiliencia, accesibilidad y seguridad** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **React en producción — resiliencia, accesibilidad y seguridad**. |


### Tema 1: Diseñar estados de carga, error y recuperación · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Combinar `ErrorBoundary` (con `resetKeys`, `fallbackRender` y `onError`) y `<Suspense>` alrededor de `DetalleEnvio` para contener fallos sin desmontar toda la SPA.
- Diferenciar el estado de carga normal (promesa pendiente en `Suspense`) del estado de fallo (promesa rechazada capturada por `ErrorBoundary`).
- Diseñar recuperación real en el reintento cambiando o invalidando el recurso fallido en lugar de volver a leer la misma promesa rechazada en caché.

**Problema real:** Un error de red en `DetalleEnvio` no estaba contenido por un `ErrorBoundary`; la excepción subió hasta la raíz y dejó toda la aplicación en blanco, ocultando incluso la barra de navegación para cambiar a otro envío. Al añadir el boundary, el botón "Intentar de nuevo" seguía leyendo la misma promesa rechazada del `Map` y nunca lograba recuperarse.

**Modelo mental:** `Suspense` y `ErrorBoundary` son fronteras complementarias del árbol React: `Suspense` atrapa promesas pendientes para mostrar un esqueleto, mientras `ErrorBoundary` atrapa excepciones de render (o promesas rechazadas en `use(...)`) y aísla el daño a esa sección. Para que `resetErrorBoundary` funcione, la precondición o entrada en caché que falló debe renovarse antes de re-renderizar.

#### Conceptos clave
- **`ErrorBoundary`:** Componente frontera que intercepta errores lanzados durante el render de sus descendientes, renderiza un `fallback` seguro y permite reportar el `componentStack` en `onError`.
- **`resetKeys`:** Lista de valores (por ejemplo `[envioId]`) que reinicia automáticamente el `ErrorBoundary` cuando el usuario navega a otro envío sin necesidad de pulsar reintentar.
- **Recuperación de recurso:** Acción de limpiar la entrada fallida en caché o invalidar la query antes de ejecutar `resetErrorBoundary`, evitando re-lanzar inmediatamente la misma promesa rechazada.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Componente en árbol"]
    
    B["Durante carga:<br/>useQuery loading"]
    C["Suspense muestra<br/>fallback"]
    
    D["Durante error:<br/>useQuery error"]
    E["ErrorBoundary captura<br/>muestra fallback"]
    
    F["Durante éxito:<br/>datos listos"]
    G["Renderiza contenido<br/>normal"]
    
    A -->|Paso 1| B
    B -->|Si carga| C
    A -->|Paso 2| D
    D -->|Si falla| E
    A -->|Paso 3| F
    F -->|Si éxito| G
    
    style C fill:#fff3e0
    style E fill:#ffebee
    style G fill:#e8f5e9
```

1. **Estado de carga capturado por `Suspense`:** Mientras la petición de `useQuery` (o `use()`) está pendiente, el componente suspende y el límite `<Suspense>` más cercano muestra el `fallback` (skeleton o indicador de carga) sin ensuciar el componente con ramas condicionales manuales.
2. **Estado de error contenido por `ErrorBoundary`:** Si la carga falla o ocurre una excepción en el render, el `<ErrorBoundary>` atrapa el fallo, aísla el daño en ese subárbol y muestra una UI de recuperación con `resetErrorBoundary` o `resetKeys` para reintentar.
3. **Camino feliz limpio:** Cuando los datos están listos y válidos, el componente renderiza su contenido normal con la certeza de que la carga y los errores ya fueron manejados por sus fronteras.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```tsx
<ErrorBoundary
  resetKeys={[taskId]}
  fallbackRender={({ resetErrorBoundary }) => (
    <section role="alert">
      <h2>No pudimos mostrar la tarea</h2>
      <button onClick={resetErrorBoundary}>Intentar de nuevo</button>
    </section>
  )}
  onError={(error, info) => reportError(error, info.componentStack)}
>
  <Suspense fallback={<TaskSkeleton />}>
    <TaskDetails id={taskId} />
  </Suspense>
</ErrorBoundary>
```

```text
render puro -> suspende -> Suspense fallback -> recurso resuelve -> UI
           `-> error -> boundary más cercano -> fallback + reporte
evento async -> catch explícito -> estado recuperable
reset -> nuevo recurso/precondición, no repetir objeto rechazado
```

```jsx
import { Suspense, use, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

// API simulada: RF-0000 siempre falla para poder ver el boundary.
const cache = new Map();
function obtenerEnvio(id) {
  if (!cache.has(id)) {
    cache.set(id, new Promise((resolve, reject) => setTimeout(() => {
      if (id === 'RF-0000') reject(new Error(`La API no encontró ${id}`));
      else resolve({ id, estado: 'en ruta' });
    }, 800)));
  }
  return cache.get(id);
}

function reportError(error, componentStack) {
  console.error('Reportado al servicio de errores:', error.message, componentStack);
}

function EnvioSkeleton() {
  return <p role="status">Cargando envío…</p>;
}

function DetalleEnvio({ id }) {
  const envio = use(obtenerEnvio(id)); // suspende mientras carga, lanza si la promesa falla
  return <p>{envio.id}: {envio.estado}</p>;
}

export default function App() {
  const [envioId, setEnvioId] = useState('RF-4471');
  return (
    <main>
      <nav>
        <button onClick={() => setEnvioId('RF-4471')}>RF-4471</button>
        <button onClick={() => setEnvioId('RF-0000')}>RF-0000 (falla)</button>
      </nav>
      <ErrorBoundary
        resetKeys={[envioId]}
        fallbackRender={({ resetErrorBoundary }) => (
          <section role="alert">
            <h2>No pudimos mostrar este envío</h2>
            <button onClick={resetErrorBoundary}>Intentar de nuevo</button>
          </section>
        )}
        onError={(error, info) => reportError(error, info.componentStack)}
      >
        <Suspense fallback={<EnvioSkeleton />}>
          <DetalleEnvio id={envioId} />
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}
```

```bash
npm install react-error-boundary
npm run dev
```

> **Trampa común:** Llamar `resetErrorBoundary()` en `DetalleEnvio` sin eliminar primero la entrada rechazada de `cache` (`cache.delete(envioId)`), lo que provoca que `use(obtenerEnvio('RF-0000'))` vuelva a recibir exactamente la misma promesa rechazada y regrese al fallback al instante.

#### Ejercicio verificable 1

En el ejemplo de `App`, si seleccionas `RF-0000 (falla)`, aparece el fallback de error, y luego haces clic en el botón de navegación `RF-4471`, ¿por qué la interfaz se recupera automáticamente sin pulsar "Intentar de nuevo"?

**Respuesta esperada:** Porque `ErrorBoundary` recibe `resetKeys={[envioId]}`. Al cambiar `envioId` de `'RF-0000'` a `'RF-4471'`, el boundary se reinicia automáticamente y `<Suspense>` renderiza `DetalleEnvio` con el nuevo identificador.

</details>

### Tema 2: La composición visual debe conservar semántica y foco · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Construir `CampoPin` vinculando explícitamente `<label htmlFor={id}>`, `aria-invalid={Boolean(error)}` y `aria-describedby` hacia el mensaje de error con `role="alert"`.
- Conservar elementos HTML nativos y anunciar errores de validación de forma programática en lugar de depender únicamente de cambios de color.
- Verificar que el flujo de teclado y lector de pantalla mantiene nombre, rol, estado y retroalimentación asociada en formularios de React.

**Problema real:** El formulario de confirmación de entrega pintaba el borde del campo PIN en rojo cuando fallaba, sin `aria-invalid` ni `aria-describedby` ni manejo de foco. Quienes usaban teclado o lector de pantalla pulsaban "Confirmar" sin recibir ningún aviso de por qué el formulario no avanzaba.

**Modelo mental:** La accesibilidad en React nace de la semántica del DOM generado: cada campo compuesto (`CampoPin`) debe conservar su `<label>` asociado por `id`, reflejar su validez mediante `aria-invalid`, enlazar el texto de error con `aria-describedby` y mover el foco al primer campo inválido al fallar el envío.

#### Conceptos clave
- **`aria-invalid`:** Atributo ARIA booleano que informa a tecnologías de asistencia que el valor actual de un campo falló la validación.
- **`aria-describedby`:** Atributo que referencia el `id` de uno o más nodos (como `${id}-error`) para que el lector de pantalla lea el mensaje de error junto con el campo.
- **Gestión de foco:** Práctica de trasladar el foco con `ref.current?.focus()` al campo con error o a un resumen de errores tras un envío inválido para que el usuario de teclado pueda corregir de inmediato.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```tsx
function Field({ id, label, error, ...props }: FieldProps) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && <p id={errorId}>{error}</p>}
    </div>
  );
}
```

```text
componente -> elemento nativo -> nombre + rol + estado
acción teclado -> foco predecible -> feedback asociado
Testing Library/axe -> regresión automática
teclado + lector -> flujo completo comprensible
```

```jsx
import { useState } from 'react';

function CampoPin({ id, label, error, ...props }) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} {...props} />
      {error && <p id={errorId} role="alert">{error}</p>}
    </div>
  );
}

export default function App() {
  const [error, setError] = useState('');
  function enviar(evento) {
    evento.preventDefault();
    const pin = new FormData(evento.currentTarget).get('pin');
    setError(pin === '837201' ? '' : 'El PIN no coincide con el de la guía.');
  }
  return (
    <form onSubmit={enviar}>
      <CampoPin id="pin" name="pin" label="PIN de entrega" inputMode="numeric" error={error} />
      <button type="submit">Confirmar</button>
    </form>
  );
}
```

```bash
npm run dev
```

> **Trampa común:** Mostrar el texto de error con `aria-describedby="pin-error"` sin renderizar el elemento con `id="pin-error"` cuando no hay error (o dejar `aria-describedby` apuntando a un `id` inexistente), u olvidar `htmlFor` en el `<label>`.

#### Ejercicio verificable 2

En `CampoPin`, ¿por qué `aria-describedby` se asigna como `error ? errorId : undefined` en lugar de dejar siempre `aria-describedby={errorId}`?

**Respuesta esperada:** Porque el párrafo `<p id={errorId} role="alert">{error}</p>` solo existe en el DOM cuando `error` tiene contenido. Pasar `undefined` cuando no hay error evita dejar una referencia `aria-describedby` rota apuntando a un `id` que no existe en el documento.

</details>

### Tema 3: Cliente y servidor forman una sola frontera de seguridad · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Auditar Server Actions (`deleteTask`, `confirmarEntregaAction`) para garantizar que autentican sesión, validan `FormData` y autorizan permisos dentro de la propia función de servidor.
- Minimizar los datos enviados desde Server Components hacia Client Components mediante DTOs serializables que nunca filtren secretos ni campos privados.
- Aplicar defensa en profundidad frente a XSS evitando HTML sin sanitizar en `dangerouslySetInnerHTML`, validando esquemas de URL y usando CSP.

**Problema real:** Un panel administrativo ocultaba el botón "Confirmar entrega" si `usuario.rol !== 'operador'`, pero la Server Action no verificaba sesión ni rol en el servidor. Además, un Server Component pasaba el objeto completo `usuario` (incluyendo `passwordHash` y tokens internos) como prop a un Client Component, exponiéndolo en el payload RSC del navegador.

**Modelo mental:** Cliente y servidor comparten JSX, pero nunca comparten confianza. Todo lo que cruza `"use client"` es visible para cualquiera que inspeccione la red del navegador, y toda Server Action es un endpoint HTTP público que debe autenticar, autorizar y validar cada entrada como si viniera de un cliente hostil.

#### Conceptos clave
- **DTO mínimo en frontera RSC:** Objeto plano reducido únicamente a los campos públicos necesarios antes de pasarlo como prop de un Server Component a un Client Component.
- **Sanitización contextual:** Limpieza de HTML no confiable mediante una librería mantenida y política explícita antes de inyectarlo en `dangerouslySetInnerHTML`, complementada con CSP/Trusted Types.
- **Autorización en servidor:** Verificación explícita dentro de cada Server Action (`requireSession()` + `authorize(...)`) de que el usuario autenticado tiene permiso sobre el recurso concreto.

#### LA ANALOGÍA
Una Server Action es un endpoint invocable, no una función privada por estar junto al componente — una puerta tras el mostrador, no una habitación secreta; debe autenticar y autorizar dentro de la propia acción.
**Conceptos clave:** XSS, escape, dangerouslySetInnerHTML, sanitización contextual, URL, CSP, nonce, Server Component, Client Component, serialización, secreto, Server Action, autenticación, autorización, CSRF y cache.

React escapa texto interpolado. `dangerouslySetInnerHTML` omite esa protección porque declara HTML intencional. Solo recibe contenido sanitizado por una política mantenida y apropiada al contexto; no una regex. Valida protocolos de URLs y evita `javascript:`. Librerías que tocan DOM pueden crear sinks fuera de JSX.

```tsx
function RichDescription({ sanitizedHtml }: { sanitizedHtml: SanitizedHtml }) {
  return <section dangerouslySetInnerHTML={{ __html: sanitizedHtml.value }} />;
}
```

El tipo de marca ayuda a que solo el sanitizador cree `SanitizedHtml`, pero no demuestra que la implementación sea segura: prueba payloads y revisa configuración. CSP con nonce/hashes y Trusted Types agrega defensa. Evita permitir `unsafe-inline` global para hacer desaparecer errores.

Server Components no envían su código al cliente, pero los valores que pasan a Client Components se serializan y llegan al navegador. Nunca pases secreto, credencial o objeto con campos privados. Minimiza DTO en la frontera `use client`.

Server Actions son endpoints invocables, no funciones privadas por estar junto al componente. Autentica y autoriza dentro de cada acción, valida `FormData`, protege invariantes y considera CSRF/origen según cookies e infraestructura. Ocultar botón no impide llamar la acción.

La cache del servidor debe incluir identidad, permisos, locale y demás dimensiones que cambian resultado, o evitar cache compartida para datos privados. Tras una mutación, invalida datos correctos sin mostrar a otro usuario una respuesta reutilizada.

```ts
export async function deleteTask(formData: FormData) {
  'use server';
  const session = await requireSession();
  const taskId = TaskId.parse(formData.get('taskId'));
  await authorize(session.userId, 'delete', taskId);
  await tasks.delete(taskId);
}
```

**Analogía:** un Server Action es una puerta tras el mostrador, no una habitación secreta. Aunque el cliente normal llegue mediante un botón, cualquiera puede intentar la dirección y la puerta debe verificar identidad y permiso.

**Casos de uso reales:** CMS, markdown, avatar URL, acción admin, cookie de sesión, RSC con objeto usuario, cache de dashboard y error serializado.

**Diagrama:**

```text
DB/secreto -> Server Component -> DTO mínimo serializable -> Client Component
form/browser -> Server Action -> autenticar -> autorizar -> validar -> mutar
texto -> escape React; HTML permitido -> sanitizador -> sink auditado
CSP/Trusted Types cubren DOM completo
```

**Límites y decisión de uso:** Renderizar en servidor no vuelve confiables entradas ni oculta automáticamente secretos. Revalida sesión y autorización en cada operación y limita los datos enviados al cliente; un control de navegación no sustituye ese límite.

**¿Por qué es importante?** Mezclar render de servidor/cliente mueve datos y acciones a través de fronteras invisibles en JSX; un supuesto equivocado sobre quién verifica qué filtra datos o autoriza por interfaz en vez de por permiso real.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar vas a auditar la Server Action `confirmarEntregaAction` (Módulo 10) para confirmar que autentica y autoriza dentro de la propia función, no solo ocultando el botón en el cliente. Prerrequisitos: Tema 2 de este módulo.

**Trampa común:** Validar solo que `session` exista (`requireSession()`) sin comprobar si ese `session.userId` tiene permiso sobre ese `taskId` o `envioId` concreto (vulnerabilidad IDOR), o sanitizar HTML con expresiones regulares caseras en lugar de un sanitizador dedicado.

#### Ejercicio verificable 3

En `deleteTask(formData: FormData)`, si un usuario autenticado cambia el campo oculto `taskId` en las DevTools por el ID de una tarea perteneciente a otro equipo, ¿qué línea del ejemplo bloquea la eliminación y por qué no basta `requireSession()`?

**Respuesta esperada:** La bloquea `await authorize(session.userId, 'delete', taskId)`. `requireSession()` solo confirma autenticación (quién es el usuario), pero no autorización (si ese usuario tiene permiso para eliminar esa tarea específica).

</details>

### Tema 4: Hidratación determinista, idioma y releases medibles · Experto · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Eliminar mismatches de hidratación pasando `locale` y `userTimeZone` explícitos desde el servidor al Client Component `FechaEntrega`.
- Formatear fechas y monedas de forma determinista con `Intl.DateTimeFormat` e `Intl.NumberFormat` para que el HTML del servidor y el primer render del cliente coincidan exactamente.
- Planificar despliegues medibles con presupuestos de JS, telemetría RUM por deployment ID, canary y rollback compatible.

**Problema real:** `FechaEntrega` formateaba `"2026-11-20T03:30:00Z"` sin especificar `timeZone`. El servidor en UTC renderizó `"20 de noviembre de 2026"`, pero el navegador de un operador en Bogotá (`America/Bogota`, UTC-5) calculó `"19 de noviembre de 2026"` durante la hidratación, provocando un error de *hydration mismatch* y un salto visible de fecha en pantalla.

**Modelo mental:** La hidratación no "reemplaza" el HTML del servidor: React recorre el DOM existente esperando que coincida nodo a nodo con el primer render del cliente para adjuntar listeners. Cualquier fuente no determinista (`Date.now()`, `Math.random()`, zona horaria implícita o `localStorage` durante el render) rompe ese contrato; la solución es decidir el contexto (`locale`, `userTimeZone`) una sola vez y pasarlo serializado.

#### Conceptos clave
- **Hydration mismatch:** Discrepancia entre el HTML generado por SSR en el servidor y el árbol producido en el primer render del cliente, que fuerza trabajo extra o provoca estado visual inconsistente.
- **Determinismo de render:** Propiedad por la cual el mismo componente con las mismas props produce exactamente la misma salida en el servidor y en el navegador.
- **RUM (Real User Monitoring):** Medición continua de métricas reales (LCP, INP, CLS) en navegadores de usuarios finales, etiquetada por ruta y *deployment ID*.

#### LA ANALOGÍA
La hidratación une listeners al HTML del servidor asumiendo que el primer render del cliente coincide exactamente; una zona horaria implícita (o `Date.now()`, `Math.random()`) produce un mismatch.
**Conceptos clave:** SSR, hydration, mismatch, determinismo, identifierPrefix, suppressHydrationWarning, locale, timezone, RTL, streaming, bundle budget, Core Web Vitals, RUM, deployment ID y rollback.

Hydration une listeners al HTML del servidor suponiendo que el primer render cliente coincide. `Date.now()`, `Math.random()`, lectura directa de `window`, locale distinta o datos que cambian entre respuestas producen mismatch. Pasa snapshot serializable, usa IDs estables (`useId` cuando corresponde) y difiere contenido exclusivamente cliente después del montaje si no puede renderizarse igual.

`suppressHydrationWarning` silencia una diferencia inevitable en un nivel; no corrige datos ni debe cubrir árboles completos. Investiga primero: una divergencia puede asociar handlers con DOM equivocado o forzar render cliente.

El locale decidido en servidor debe llegar al cliente y a la ruta. Formatea números, moneda y fecha con locale y zona explícitos. Traduce contenido, labels, errores, metadatos y fallbacks de Suspense. Soporta plural completo y RTL mediante propiedades CSS lógicas (lo practicas con mensajes ICU y `next-intl` en el Módulo 14, Tema 4). Prueba textos largos y mezcla bidireccional.

```tsx
const price = new Intl.NumberFormat(locale, {
  style: 'currency',
  currency: task.currency,
}).format(task.amount);

const due = new Intl.DateTimeFormat(locale, {
  dateStyle: 'long',
  timeZone: userTimeZone,
}).format(new Date(task.dueAt));
```

Define presupuesto de JS inicial y por ruta, pero mide experiencia: LCP, INP y CLS en dispositivos reales, segmentados por versión y ruta. Server Components pueden reducir JS, pero queries secuenciales crean waterfalls. Streaming mejora contenido temprano si boundaries siguen la jerarquía visual.

Cada release incluye deployment ID en telemetría, source maps privados, canary y rollback. Cliente y servidor pueden coexistir durante despliegue; cambios de contrato deben ser compatibles. Un chunk viejo solicitado después de limpiar assets produce fallo: conserva assets por ventana o maneja actualización con recarga segura que no pierda formulario.

**Analogía:** hidratar es superponer un plano interactivo sobre un edificio ya construido. Si puerta y ventana aparecen en posiciones distintas, ocultar la advertencia no alinea el edificio.

**¿Por qué es importante?** porque SSR solo aporta valor si el cliente conserva el resultado, y una app global debe producir el mismo significado entre servidor, navegador y release.

**Casos de uso reales:** hora local distinta, ID aleatorio, tema desde localStorage, locale por header, RTL, chunk desaparecido, despliegue canary y rollback compatible.

**Diagrama:**

```mermaid
graph LR
    A["Request con locale/zona"] --> B["HTML servidor"]
    B --> C["Payload JSON"]
    C --> D["Primer render cliente"]
    D -->|Coincide| E["Hidratación exitosa"]
    D -->|No coincide| F["Hydration mismatch"]
    
    G["Build"] --> H["Presupuesto JS"]
    H --> I["Canary deploy"]
    I --> J["RUM por deployment ID"]
    J -->|Éxito| K["Ampliar a producción"]
    J -->|Regresión| L["Rollback compatible"]
    
    style E fill:#4caf50
    style F fill:#f44336
    style K fill:#4caf50
    style L fill:#ff9800
```

* Ejecutar: `npm run build && npm start` en el proyecto Next.js `app` del módulo 10

#### CÓMO FUNCIONA

1. **Cadena determinista para hidratar sin *mismatch*:** El servidor procesa la petición con un `locale` y `timeZone` explícitos, genera el HTML con `Intl` usando esos mismos parámetros y envía el payload JSON al cliente; cuando el primer render en el navegador produce exactamente el mismo árbol DOM, la hidratación enlaza los eventos sin *hydration mismatch*.
2. **Control de entrega en producción:** Antes de publicar, el build verifica el presupuesto de JavaScript (`bundle budget`) y despliega primero en un *canary deploy*.
3. **Observabilidad por versión y reversión segura:** Las métricas reales de usuarios (*RUM* / Core Web Vitals) etiquetadas por `deployment ID` determinan si se amplía el despliegue a toda la producción o se ejecuta un *rollback* compatible ante una regresión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```tsx
const price = new Intl.NumberFormat(locale, {
  style: 'currency',
  currency: task.currency,
}).format(task.amount);

const due = new Intl.DateTimeFormat(locale, {
  dateStyle: 'long',
  timeZone: userTimeZone,
}).format(new Date(task.dueAt));
```

```tsx
'use client';

export default function FechaEntrega({ fechaEstimada, locale, userTimeZone }: {
  fechaEstimada: string; locale: string; userTimeZone: string;
}) {
  const due = new Intl.DateTimeFormat(locale, {
    dateStyle: 'long',
    timeZone: userTimeZone, // la misma zona decidida en el servidor, no la del navegador
  }).format(new Date(fechaEstimada));
  return <p>Entrega estimada: {due}</p>;
}
```

```tsx
import FechaEntrega from './FechaEntrega';

export default function PaginaFecha() {
  // Se decide una sola vez (aquí fijo; en una app real, desde la sesión del usuario).
  const locale = 'es-CO';
  const userTimeZone = 'America/Bogota';
  return <FechaEntrega fechaEstimada="2026-11-20T03:30:00Z" locale={locale} userTimeZone={userTimeZone} />;
}
```

```bash
npm run dev
```

**Trampa común:** Silenciar el error colocando `suppressHydrationWarning` en contenedores grandes en lugar de corregir la causa raíz (como pasar `timeZone: userTimeZone` de forma explícita), ocultando bugs de fechas erróneas o handlers asociados al nodo equivocado.

#### Ejercicio verificable 4

En `FechaEntrega`, con `fechaEstimada="2026-11-20T03:30:00Z"`, `locale="es-CO"` y `userTimeZone="America/Bogota"`, ¿qué ocurre si eliminas la propiedad `timeZone: userTimeZone` de `Intl.DateTimeFormat` cuando el servidor corre en UTC y el usuario abre la página desde Colombia?

**Respuesta esperada:** El servidor formatea la fecha en UTC (`20 de noviembre de 2026`) y el navegador del cliente la formatea en hora de Colombia (`19 de noviembre de 2026`), produciendo un *hydration mismatch* porque el texto renderizado en el primer render del cliente no coincide con el HTML enviado por el servidor.

</details>

### Tema 5: Migrar a React 19: codemods, cambios que rompen y verificación · Experto · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Ejecutar una migración segura de React 18 a React 19 pasando primero por React 18.3 para detectar y corregir advertencias de APIs deprecadas.
- Aplicar el codemod oficial (`npx codemod@latest react/19/migration-recipe`) para actualizar patrones como `ReactDOM.render` -> `createRoot`, `forwardRef` -> `ref` como prop y `defaultProps` -> valores por defecto en parámetros.
- Validar la migración en una rama aislada mediante `npm test`, `npm run build` y un recorrido funcional.

**Problema real:** Un equipo saltó directamente de React 18.2 a React 19 en la rama principal sin pasar por 18.3 ni correr codemods; la aplicación falló en tiempo de ejecución en producción porque un punto de entrada antiguo aún usaba `ReactDOM.render` y varios componentes dependían de `defaultProps` en funciones.

**Modelo mental:** Migrar de versión mayor en React es un proceso incremental guiado por señales: React 18.3 mantiene compatibilidad pero imprime avisos exactos de todo lo que desaparecerá en React 19; los codemods automatizan la refactorización mecánica sobre el AST y la suite de pruebas + build confirman que no quedan regresiones antes de fusionar.

#### Conceptos clave
- **React 18.3 (versión puente):** Release idéntica en comportamiento a 18.2 que añade advertencias explícitas (`will be removed in React 19`) para localizar APIs obsoletas antes de actualizar.
- **Codemod:** Script de transformación automática de código fuente (como `react/19/migration-recipe`) que reescribe patrones obsoletos de forma sistemática.
- **`ref` como prop:** Simplificación introducida en React 19 que permite recibir `ref` directamente en las props de un componente funcional sin envolverlo en `forwardRef`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["React 18.2"] --> B["18.3: ver avisos"]
    B --> C["corregir avisos"]
    C --> D["codemod react/19"]
    D --> E["React 19 + ajustes manuales"]
    E --> F["pruebas + build + recorrido"]
```

1. **Escala intermedia en React 18.3:** Antes de instalar React 19, subes de `18.2` a `18.3`, una versión puente que conserva compatibilidad pero imprime avisos exactos por cada API obsoleta (`ReactDOM.render`, `propTypes`, `defaultProps` en funciones) para corregirlos sin romper producción.
2. **Refactorización automatizada con codemods:** Una vez limpia la consola de avisos, ejecutas el codemod oficial `react/19` que reescribe mecánicamente el código en masa (por ejemplo migrando `ReactDOM.render` a `createRoot`).
3. **Actualización y verificación completa:** Instalas React 19, resuelves los ajustes manuales restantes y validas con la suite de pruebas, el build de producción y un recorrido de los flujos críticos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
// ANTES (React 18 y anteriores):
// import ReactDOM from 'react-dom';
// ReactDOM.render(<App />, document.getElementById('root'));

// DESPUÉS (lo que deja el codemod):
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
```

```jsx
// ANTES: forwardRef y defaultProps.
// const Campo = forwardRef(function Campo({ etiqueta }, ref) { ... });
// Campo.defaultProps = { etiqueta: 'Código' };

// DESPUÉS: ref es una prop y el valor por defecto va en la firma.
export default function Campo({ etiqueta = 'Código', ref }) {
  return (
    <label>
      {etiqueta}
      <input ref={ref} />
    </label>
  );
}
```

```bash
git switch -c migracion-react-19
npm install react@18.3 react-dom@18.3 && npm test   # el portal necesita un script test, como el del módulo 0
npx codemod@latest react/19/migration-recipe
npm install react@19 react-dom@19
npm test && npm run build
```

```text
Con React 18.3, la consola muestra avisos «will be removed in React 19» para cada patrón obsoleto.
Después del codemod y de React 19: npm test pasa y npm run build termina sin errores.
```

**Trampa común:** Saltarse el paso intermedio de React 18.3 o asumir que el codemod cubre el 100 % de los casos (como librerías de terceros incompatibles o tipos de `@types/react`), fusionando sin revisar los cambios generados ni ejecutar `npm test && npm run build`.

#### Ejercicio verificable 5

En el componente `Campo` migrado a React 19, ¿qué dos patrones de React 18 se reemplazaron y cómo se expresan ahora en la firma `export default function Campo({ etiqueta = 'Código', ref })`?

**Respuesta esperada:** Se reemplazaron `forwardRef` (ahora `ref` se recibe directamente como una prop normal desestructurada en la firma) y `Campo.defaultProps = { etiqueta: 'Código' }` (ahora el valor por defecto se declara con sintaxis estándar de JavaScript `etiqueta = 'Código'`).

</details>

#### Auditoría final de React 19, Compiler y Server Components

1. **Adopción de React Compiler y React 19:** habilita `eslint-plugin-react-hooks` actualizado, valida los Server Actions con esquemas en servidor (`zod`/validador) y verifica que ninguna prop sensible ni secreto cruce la frontera `"use client"`.
2. **Hidratación y build reproducible:** ejecuta el análisis estático y el build de producción para confirmar cero mismatches de hidratación:

```bash
npm run lint
npm test -- --run
npm run build
```

3. **Proyecto de ampliación:** toma una vista del proyecto Next.js con Server Component + formulario con `useActionState`, añade `ErrorBoundary` de recuperación con reintento y verifica el flujo completo sin JavaScript y con red lenta 3G.

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Diseñar estados de carga, error y recuperación**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **React en producción — resiliencia, accesibilidad y seguridad** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al renderizar una lista editable con `key={index}`, al insertar un elemento al inicio los inputs conservan el texto de la fila anterior. ¿Por qué `key` debe ser un ID estable del dominio?

#### Procedimiento recomendado antes de programar (React en producción — resiliencia, accesibilidad y seguridad)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **React en producción — resiliencia, accesibilidad y seguridad** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **React en producción — resiliencia, accesibilidad y seguridad** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **React en producción — resiliencia, accesibilidad y seguridad** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **React en producción — resiliencia, accesibilidad y seguridad** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En React, los componentes funcionales renderizan de forma pura a partir de `props` y estado (`useState`/`useReducer`), sincronizando efectos externos en `useEffect` con función de limpieza explícita.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Verifica en React Testing Library que el render inicial, eventos de usuario y limpieza al desmontar funcionen sin re-renders infinitos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **React en producción — resiliencia, accesibilidad y seguridad** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **React en producción — resiliencia, accesibilidad y seguridad** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/react/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/react/13).
