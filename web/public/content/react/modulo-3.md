# Módulo 3: Formularios y eventos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Formularios y eventos**, comprobando su comportamiento con pruebas reproducibles.

**Servidor del módulo:** cada ejemplo se sirve con `npm run dev` dentro del proyecto `aurora-react` del módulo 0; abre `http://localhost:5173` para ver el resultado y ejecuta `npm test` para las pruebas (Vitest, configurado una sola vez en «Prepara las pruebas» del módulo 0). Si el puerto cambia, usa el que imprima la terminal.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Eventos sintéticos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Formularios y eventos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **Formularios y eventos**.

**Ficha conceptual (las 5 preguntas clave para Formularios y eventos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: Eventos sintéticos · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Manejar el envío de un `<form>` en React con `onSubmit` y `e.preventDefault()` para evitar la recarga completa de la página.
- Extraer valores de campos no controlados usando `new FormData(e.currentTarget)` y reiniciar el formulario tras guardar la guía.
- Explicar cómo `SyntheticEvent` normaliza los eventos nativos del navegador y la diferencia entre `e.target` y `e.currentTarget`.

**Problema real:** Un desarrollador maneja el envío del formulario con un `onClick` en el botón y olvida `e.preventDefault()` en `<form onSubmit>`. Cuando el operador pulsa Enter dentro del `<input>`, el navegador envía un GET nativo que recarga la página completa y borra todo el array `registrados` acumulado en memoria.

**Modelo mental:** React adjunta listeners delegados en la raíz de la aplicación y envuelve cada evento nativo en un `SyntheticEvent` con la misma interfaz en todos los navegadores. En un `<form onSubmit>`, `e.currentTarget` siempre apunta al `<form>` donde se registró el manejador, garantizando acceso seguro a `FormData` y `.reset()`.

#### Conceptos clave
- **SyntheticEvent:** Envoltorio multi-navegador que React pasa a los manejadores de eventos para ofrecer una API uniforme (`preventDefault`, `stopPropagation`, `currentTarget`).
- **e.currentTarget vs e.target:** `currentTarget` es el elemento al que está asociado el manejador (`<form>`); `target` es el nodo más profundo donde se originó el evento.
- **FormData:** API nativa del navegador que recopila los pares `name`/`value` de todos los campos de un `<form>` sin necesitar un `useState` por campo.

#### CÓMO FUNCIONA
```mermaid
graph LR
    A["Evento nativo<br/>del navegador"] -->|Envuelto| B["SyntheticEvent"]
    B -->|API consistente| C["preventDefault"]
    B -->|API consistente| D["target.value"]
    B -->|API consistente| E["currentTarget"]
    
    F["Sin preventDefault"] -->|Recarga| G["Estado perdido"]
    H["Con preventDefault"] -->|Sincrónico| I["Estado preservado"]
    
    style B fill:#e3f2fd
    style G fill:#ffebee
    style I fill:#e8f5e9
```

1. **Normalización con `SyntheticEvent`:** React captura los eventos nativos del navegador y los entrega envueltos en un `SyntheticEvent` que garantiza una API consistente (`preventDefault()`, `target.value`, `currentTarget`) entre distintos navegadores.
2. **Consecuencia de omitir `preventDefault()` en `<form onSubmit>`:** Si el usuario pulsa Enter o Enviar sin llamar a `e.preventDefault()`, el navegador ejecuta el envío HTTP tradicional y recarga la página completa, destruyendo todo el estado en memoria de React.
3. **Control total dentro de la SPA:** Al invocar `e.preventDefault()`, interceptas el envío de forma síncrona, lees los campos desde `new FormData(e.currentTarget)` y actualizas el estado con `setRegistrados` preservando toda la sesión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
import { useState } from 'react';

export default function App() {
  const [registrados, setRegistrados] = useState([]);

  function manejarSubmit(e) {
    e.preventDefault(); // evita la recarga completa de la página
    const datos = new FormData(e.currentTarget);
    setRegistrados(prev => [...prev, datos.get('guia')]);
    e.currentTarget.reset();
  }

  return (
    <>
      <form onSubmit={manejarSubmit}>
        <label>Guía <input name="guia" required /></label>
        <button type="submit">Enviar</button>
      </form>
      <p>Registrados en esta sesión: {registrados.join(', ') || 'ninguno'}</p>
    </>
  );
}
```

```bash
npm run dev
```

> **Trampa común:** Usar `e.target.reset()` en lugar de `e.currentTarget.reset()` o escuchar `onClick` en el botón en lugar de `onSubmit` en el `<form>`: si el usuario pulsa Enter o hace clic en un icono interno del botón, `e.target` no es el formulario y el flujo falla.

#### Ejercicio verificable 1

En `manejarSubmit`, si eliminaras la línea `e.preventDefault()` y enviaras la guía `RF-4471`, ¿qué ocurriría con el texto «Registrados en esta sesión»?

**Respuesta esperada:** El navegador realizaría una recarga completa de la página al enviar el formulario de forma nativa, destruyendo el estado de React en memoria y reiniciando `registrados` a `[]` («ninguno»).

</details>

### Tema 2: React Hook Form y el problema del re-render por tecla · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Identificar el costo de re-render por cada pulsación de tecla en formularios extensos basados en múltiples `useState`.
- Registrar campos no controlados con `useForm` y `register` de React Hook Form para eliminar renders innecesarios durante la escritura.
- Validar campos y mostrar mensajes accesibles (`role="alert"`) usando `handleSubmit` y `formState.errors`.

**Problema real:** Un formulario de despacho con 18 campos controlados por `useState` se vuelve lento al escribir en dispositivos modestos porque cada tecla tecleada re-renderiza el formulario completo y sus listas auxiliares, generando decenas de renders por palabra.

**Modelo mental:** React Hook Form apoya el formulario en inputs no controlados conectados mediante `ref` (`{...register('destinatario')}`). El navegador gestiona las teclas directamente en el DOM sin disparar `setState`, y React solo vuelve a renderizar cuando cambia el estado de validación o se envía el formulario.

#### Conceptos clave
- **register:** Función de `useForm` que devuelve `ref`, `name`, `onChange` y `onBlur` para suscribir un input al registro interno de React Hook Form sin estado controlado.
- **handleSubmit:** Envoltorio que ejecuta `preventDefault()`, valida todos los campos registrados y solo invoca tu callback con `datos` si no hay errores.
- **formState.errors:** Objeto reactivo que contiene los errores de validación por nombre de campo y que React Hook Form observa de forma perezosa (Proxy).

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Formulario con 10+ campos"]
    
    B["Con useState individual"] -->|Cada tecla| C["setFieldValue dispara<br/>Re-render completo"]
    C -->|Costo| D["10+ renders por tecla<br/>Formulario lento"]
    
    E["Con React Hook Form"] -->|Cada tecla| F["useRef/DOM interno<br/>Sin setState"]
    F -->|Costo| G["0 re-renders de React<br/>Solo en submit"]
    
    A -->|Enfoque 1| B
    A -->|Enfoque 2| E
    
    style D fill:#ffebee
    style G fill:#e8f5e9
```

1. **Cuello de botella con `useState` por campo:** En un formulario de 10 o más campos controlados, cada pulsación dispara `setState` y fuerza un re-render del formulario completo, volviendo lenta la escritura cuando hay validaciones o listas asociadas.
2. **Registro basado en `ref` con React Hook Form:** `register('email', ...)` conecta cada `<input>` mediante `ref` de forma no controlada, dejando que el DOM nativo gestione cada tecla sin invocar `setState`.
3. **Renders únicamente cuando importan:** Durante la escritura ocurren `0` re-renders de React; el componente solo vuelve a renderizar al validar en `handleSubmit` o cuando cambia `formState.errors`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
const { register, handleSubmit, formState: { errors } } = useForm();

<form onSubmit={handleSubmit(datos => crearUsuario(datos))}>
  <input {...register('email', { required: 'El email es obligatorio' })} />
  {errors.email && <span>{errors.email.message}</span>}
</form>
```

```jsx
import { useForm } from 'react-hook-form';

function registrarEnvio(datos) {
  console.log('Envío registrado:', datos);
}

function FormularioEnvio() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  console.log('render');

  return (
    <form onSubmit={handleSubmit(datos => registrarEnvio(datos))}>
      <label>
        Destinatario{' '}
        <input {...register('destinatario', { required: 'El destinatario es obligatorio' })} />
      </label>
      {errors.destinatario && <span role="alert">{errors.destinatario.message}</span>}
      <button type="submit">Registrar</button>
    </form>
  );
}

export default function App() {
  return <FormularioEnvio />;
}
```

```bash
npm install react-hook-form
npm run dev
```

> **Trampa común:** Llamar a `watch()` sin argumentos en el cuerpo del formulario para depurar valores: `watch()` suscribe todo el componente a cada pulsación de tecla y anula la ventaja de 0 re-renders de React Hook Form.

#### Ejercicio verificable 2

En `FormularioEnvio`, si escribes «Ana Gómez» (9 teclas) en el campo Destinatario sin pulsar aún «Registrar», ¿cuántas veces extra se imprime `console.log('render')` en la consola?

**Respuesta esperada:** Ninguna (`0` re-renders adicionales mientras escribes). Solo se imprime en el montaje inicial y volvería a renderizar si al pulsar «Registrar» cambia `errors.destinatario`.

</details>

### Tema 3: Validación con zod y formularios multi-paso · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Definir esquemas de validación declarativos con `zod` (`schemaPaquete`, `schemaEntrega`) y conectarlos a React Hook Form mediante `zodResolver`.
- Dividir un registro complejo en pasos independientes (`PasoPaquete`, `PasoEntrega`) acumulando las respuestas parciales en el componente padre.
- Preservar los valores introducidos al retroceder de paso pasando `defaultValues: valores` a cada subformulario.

**Problema real:** Un formulario multi-paso desmonta `PasoPaquete` al avanzar al paso 2 sin guardar ni restaurar sus valores. Cuando el operador pulsa «Volver» para corregir el peso, todos los campos del paso 1 aparecen en blanco y debe volver a escribirlos desde cero.

**Modelo mental:** Cada paso es un formulario independiente con su propio esquema de validación; el padre actúa como acumulador de la verdad (`datos`) y del índice actual (`paso`). Al desmontar y remontar un paso, `defaultValues: valores` hidrata el formulario con lo que ya se había guardado en el padre.

#### Conceptos clave
- **Schema de Zod:** Especificación declarativa de tipos y reglas de negocio (como `z.number().positive()`) que valida y parsea datos en tiempo de ejecución.
- **zodResolver:** Adaptador de `@hookform/resolvers/zod` que traduce los fallos de un esquema Zod al formato `formState.errors` de React Hook Form.
- **defaultValues:** Valores iniciales con los que `useForm` rellena los campos al montarse, imprescindible para no perder datos al navegar hacia atrás en un asistente multi-paso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
const schema = z.object({ email: z.email(), edad: z.number().min(18) });
useForm({ resolver: zodResolver(schema) });

const [paso, setPaso] = useState(1);
const [datos, setDatos] = useState({});
function siguientePaso(datosDelPaso) {
  setDatos(prev => ({ ...prev, ...datosDelPaso }));
  setPaso(p => p + 1);
}
```

```jsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schemaPaquete = z.object({
  peso: z.number().positive('El peso debe ser mayor a 0'),
  direccion: z.string().min(1, 'La dirección es obligatoria'),
});

const schemaEntrega = z.object({
  destinatario: z.string().min(1, 'El destinatario es obligatorio'),
});

function PasoPaquete({ valores, alAvanzar }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schemaPaquete),
    defaultValues: valores, // prellena lo escrito antes al volver a este paso
  });
  return (
    <form onSubmit={handleSubmit(alAvanzar)}>
      <label>Peso (kg) <input type="number" step="0.1" {...register('peso', { valueAsNumber: true })} /></label>
      {errors.peso && <span role="alert">{errors.peso.message}</span>}
      <label>Dirección <input {...register('direccion')} /></label>
      {errors.direccion && <span role="alert">{errors.direccion.message}</span>}
      <button type="submit">Siguiente</button>
    </form>
  );
}

function PasoEntrega({ valores, alVolver, alAvanzar }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schemaEntrega),
    defaultValues: valores,
  });
  return (
    <form onSubmit={handleSubmit(alAvanzar)}>
      <label>Destinatario <input {...register('destinatario')} /></label>
      {errors.destinatario && <span role="alert">{errors.destinatario.message}</span>}
      <button type="button" onClick={alVolver}>Volver</button>
      <button type="submit">Registrar</button>
    </form>
  );
}

export default function App() {
  const [paso, setPaso] = useState(1);
  const [datos, setDatos] = useState({});

  function siguientePaso(datosDelPaso) {
    setDatos(prev => ({ ...prev, ...datosDelPaso }));
    setPaso(p => p + 1);
  }

  if (paso === 1) return <PasoPaquete valores={datos} alAvanzar={siguientePaso} />;
  if (paso === 2) {
    return <PasoEntrega valores={datos} alVolver={() => setPaso(1)} alAvanzar={siguientePaso} />;
  }
  return <pre>{JSON.stringify(datos, null, 2)}</pre>;
}
```

```bash
npm install react-hook-form zod@4 @hookform/resolvers
npm run dev
```

**Trampa común:** Olvidar `{ valueAsNumber: true }` en `register('peso', { valueAsNumber: true })` cuando el esquema Zod espera `z.number()`: los `<input type="number">` entregan strings en el DOM y la validación de tipo número fallará siempre aunque el usuario escriba `2.5`.

#### Ejercicio verificable 3

En `PasoEntrega`, el botón «Volver» tiene `type="button"` en lugar de omitir el atributo `type`. ¿Qué ocurriría si se omitiera `type="button"` dentro de `<form>`?

**Respuesta esperada:** Por defecto, un `<button>` dentro de un `<form>` es `type="submit"`, así que pulsar «Volver» dispararía la validación de `schemaEntrega` y `handleSubmit(alAvanzar)` en lugar de solo retroceder al paso 1.

</details>

### Tema 4: Formularios con Actions: useActionState y useOptimistic · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Conectar una función asíncrona al atributo `<form action={enviar}>` con `useActionState` para gestionar estado de error y bandera `enviando` sin `useState` manuales.
- Mostrar feedback inmediato antes de la respuesta del servidor usando `useOptimistic` en `Notas`.
- Comprobar cómo React revierte automáticamente el estado optimista si la acción falla y devuelve un mensaje de error.

**Problema real:** Un mensajero en ruta con conexión lenta agrega la nota «portería cerrada» y la interfaz no muestra nada durante 1 segundo; pensando que el clic no funcionó, pulsa «Agregar» tres veces y duplica la nota en el servidor. Además, si se implementa un estado optimista manual con `useState`, olvidar revertirlo en el `catch` deja notas fantasma que nunca se guardaron.

**Modelo mental:** Una Form Action en React 19 envuelve el envío en una transición asíncrona: `useActionState` rastrea si la acción está pendiente (`enviando`) y recoge su valor de retorno (`error`), mientras que `useOptimistic` proyecta una capa temporal sobre `notas` que existe únicamente mientras la transición está en curso y desaparece sola al finalizar.

#### Conceptos clave
- **Form Action (`<form action={fn}>`):** Mecanismo de React 19 que ejecuta una función (síncrona o asíncrona) recibiendo directamente el `FormData`, reiniciando el formulario automáticamente al completarse.
- **useActionState:** Hook que devuelve `[estado, accionEnvuelta, estaPendiente]` a partir de una función asíncrona y un estado inicial, eliminando el manejo manual de `loading` y `error`.
- **useOptimistic:** Hook que mantiene un estado proyectado temporalmente durante una transición asíncrona y vuelve automáticamente al estado base (`notas`) cuando la transición termina.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant U as Mensajero
    participant F as Formulario
    participant S as Servidor
    U->>F: envía «portería cerrada»
    F->>F: agregarOptimista: nota «enviando…»
    F->>S: guardarNota()
    S-->>F: ok o error
    F->>F: notas reales actualizadas o nota optimista retirada
```

1. **Respuesta inmediata con `useOptimistic`:** En cuanto el mensajero envía «portería cerrada», el formulario invoca `agregarOptimista` y proyecta una fila temporal marcada como «enviando…» antes de que responda la red, evitando clics repetidos por impaciencia.
2. **Transición rastreada con `useActionState`:** Al mismo tiempo corre la Form Action asíncrona `guardarNota()`, mientras `useActionState` expone el estado pendiente y gestiona el resultado o error devuelto.
3. **Reconciliación automática al volver del servidor:** Si el servidor confirma, las notas reales reemplazan la entrada optimista; si falla, React descarta automáticamente la capa optimista temporal y muestra el error sin requerir lógica manual de rollback.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
import { useActionState, useOptimistic, useState } from 'react';

async function guardarNota(texto) {
  await new Promise((listo) => setTimeout(listo, 1000)); // simula el servidor
  if (texto.includes('error')) throw new Error('El servidor rechazó la nota');
  return { id: crypto.randomUUID(), texto };
}

export default function Notas() {
  const [notas, setNotas] = useState([]);
  const [notasVisibles, agregarOptimista] = useOptimistic(
    notas,
    (actuales, texto) => [...actuales, { id: 'temporal', texto, enviando: true }],
  );

  const [error, enviar, enviando] = useActionState(async (_errorAnterior, formData) => {
    const texto = formData.get('texto').trim();
    if (!texto) return 'Escribe una nota';
    agregarOptimista(texto);
    try {
      const guardada = await guardarNota(texto);
      setNotas((actuales) => [...actuales, guardada]);
      return null;
    } catch (e) {
      return e.message; // la nota optimista desaparece sola
    }
  }, null);

  return (
    <form action={enviar}>
      <ul>
        {notasVisibles.map((n) => <li key={n.id}>{n.texto}{n.enviando && ' (enviando…)'}</li>)}
      </ul>
      <input name="texto" placeholder="Nota para el envío" />
      <button disabled={enviando}>{enviando ? 'Enviando…' : 'Agregar'}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
```

```bash
cd academia-react
npm run dev
```

```text
Al enviar «portería cerrada»: la nota aparece al instante con «(enviando…)», el botón dice «Enviando…» y, un segundo después, la nota queda sin la marca.
Al enviar «error de prueba»: la nota aparece un segundo y desaparece, y se muestra «El servidor rechazó la nota».
```

**Trampa común:** Llamar a `agregarOptimista(texto)` fuera de una transición o de una Action (por ejemplo en un `onClick` normal sin `startTransition`): React emitirá una advertencia y el estado optimista se descartará de inmediato en vez de mantenerse hasta que resuelva la operación asíncrona.

#### Ejercicio verificable 4

En `Notas.jsx`, cuando el usuario envía «error de prueba», el bloque `catch (e)` solo hace `return e.message;` y no llama a ninguna función para borrar la nota optimista. ¿Por qué desaparece entonces de la lista?

**Respuesta esperada:** Porque `useOptimistic` solo superpone la nota temporal mientras la Action de `useActionState` está en curso; al terminar la Action sin haber llamado a `setNotas`, `notasVisibles` vuelve automáticamente a reflejar el estado real `notas`, retirando la entrada temporal.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Eventos sintéticos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Formularios y eventos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al renderizar una lista editable con `key={index}`, al insertar un elemento al inicio los inputs conservan el texto de la fila anterior. ¿Por qué `key` debe ser un ID estable del dominio?

#### Procedimiento recomendado antes de programar (Formularios y eventos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Formularios y eventos** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Formularios y eventos** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Formularios y eventos** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Formularios y eventos** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Formularios y eventos** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Formularios y eventos** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/react/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/react/4).
