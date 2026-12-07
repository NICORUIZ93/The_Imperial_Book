# Módulo 8: TypeScript con React

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **TypeScript con React**, comprobando su comportamiento con pruebas reproducibles.

**Servidor del módulo:** este módulo necesita un proyecto con TypeScript, porque las comprobaciones son errores de tipos. Créalo una vez, junto a `aurora-react`:

Cada ejemplo reemplaza `src/App.tsx`. `npm run dev` lo sirve en `http://localhost:5173` (sin revisar tipos); `npm run build` ejecuta `tsc -b` y **es la prueba de este módulo**: falla si hay un error de tipos.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Tipado de props y children**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **TypeScript con React**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **TypeScript con React**.

**Ficha conceptual (las 5 preguntas clave para TypeScript con React):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **TypeScript con React** dentro de `react`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **TypeScript con React** en proyectos de react. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `react`. |
| **Por qué se aplica aquí** | Porque dominar **TypeScript con React** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **TypeScript con React**. |


### Tema 1: Tipado de props y children · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Definir contratos de props claros con `interface` (`EnvioCardProps`, `TarjetaProps`), diferenciando props obligatorias y opcionales (`?`).
- Tipar contenido compuesto con `children?: React.ReactNode` para aceptar texto, elementos JSX, fragmentos o `null`.
- Verificar errores de contrato en tiempo de compilación con `npm run build` (`tsc -b`) antes de llegar al navegador.

**Problema real:** En JavaScript puro, un desarrollador renderizó `<EnvioCard direccion="Calle 10" />` olvidando la prop `guia`. La pantalla compiló sin avisos y en producción apareció una tarjeta sin identificador hasta que un cliente reportó el fallo.

**Modelo mental:** En React + TypeScript, la `interface` de props es el contrato público de un componente: `tsc` comprueba en cada punto de uso que todas las props requeridas estén presentes y con el tipo correcto, mientras `React.ReactNode` modela todo lo que React sabe renderizar dentro de `children`.

#### Conceptos clave
- **`React.ReactNode`:** Tipo unión de React que representa cualquier contenido renderizable (elementos JSX, strings, números, arrays, fragmentos, `boolean`, `null` o `undefined`).
- **Prop opcional (`prop?: Tipo`):** Propiedad de una `interface` que el consumidor puede omitir al invocar el componente.
- **Comprobación estática (`tsc -b`):** Análisis de tipos en compilación ejecutado por `npm run build` que detiene la publicación si un componente recibe props faltantes o incompatibles.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["EnvioCard se invoca<br/>const card = &lt;EnvioCard&gt;"]
    
    B["SIN TypeScript:<br/>JavaScript puro"]
    C["✗ Olvidé pasar guia<br/>✗ Error solo en runtime<br/>✗ El usuario lo ve"]
    
    D["CON TypeScript:<br/>interface EnvioCardProps"]
    E["✓ TypeScript alerta<br/>guia es required<br/>✓ Error en dev, antes de deploy"]
    
    A -->|Arriesgado| B
    B -->|Problema| C
    
    A -->|Seguro| D
    D -->|Ventaja| E
    
    style C fill:#ffebee
    style E fill:#e8f5e9
```

1. **Fallo diferido en JavaScript puro:** Al renderizar `<EnvioCard>` sin la prop obligatoria `guia`, JavaScript no valida el contrato al escribir el código; el fallo se esconde hasta que el usuario abre la pantalla en producción y la tarjeta aparece rota o vacía.
2. **Contrato estático con `interface EnvioCardProps`:** Al declarar `guia: string` (y `children: React.ReactNode` cuando recibe contenido anidado), el compilador `tsc` verifica cada punto de invocación de `<EnvioCard>` durante el desarrollo.
3. **Corrección antes del despliegue:** Si falta una prop requerida o tiene un tipo incompatible, el editor y el build fallan de inmediato antes de llegar al usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

#### Preparación del módulo en tu carpeta viva

```bash
npm create vite@latest aurora-react-ts -- --template react-ts
cd aurora-react-ts
npm install
```

```typescript
interface TarjetaProps {
  titulo: string;
  children: React.ReactNode;
  onSeleccionar?: () => void;
}
```

```tsx
interface TarjetaProps {
  titulo: string;
  children: React.ReactNode;
  onSeleccionar?: () => void; // opcional
}

function Tarjeta({ titulo, children, onSeleccionar }: TarjetaProps) {
  return <div onClick={onSeleccionar}><h2>{titulo}</h2>{children}</div>;
}
```

```tsx
interface EnvioCardProps {
  guia: string;
  direccion: string;
  children?: React.ReactNode;
}

function EnvioCard({ guia, direccion, children }: EnvioCardProps) {
  return <div><h3>{guia}</h3><p>{direccion}</p>{children}</div>;
}

export default function App() {
  return (
    <EnvioCard guia="RF-4471" direccion="Calle 10 # 5-20">
      <p>Entrega antes de las 18:00</p>
    </EnvioCard>
  );
}
```

```bash
npm run build
npm run dev
```

> **Trampa común:** Tipar `children` como `JSX.Element` en lugar de `React.ReactNode`, lo que rechaza textos planos, múltiples elementos hijos o renderizado condicional (`{mostrar && <p>...</p>}`), o olvidar que `npm run dev` en Vite no falla por errores de tipos hasta correr `npm run build`.

#### Ejercicio verificable 1

En `EnvioCardProps`, ¿qué ocurre al ejecutar `npm run build` si renderizas `<EnvioCard guia="RF-4471" />` (sin `direccion` y sin hijos)?

**Respuesta esperada:** `npm run build` (`tsc -b`) falla con un error de compilación indicando que falta la propiedad obligatoria `direccion` en `EnvioCardProps`. En cambio, omitir `children` es completamente válido porque está declarada como opcional (`children?: React.ReactNode`).

</details>

### Tema 2: Hooks genéricos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar el hook genérico `useLocalStorage<T>(clave, valorInicial)` para reutilizar la misma lógica de persistencia con distintos tipos (`string`, `string[]`, uniones literales).
- Devolver una tupla inmutable con `as const` para que TypeScript infiera el tipo exacto de `[valor, setValor]` al desestructurar.
- Proteger `JSON.parse` dentro de un `try/catch` para evitar que datos corruptos en `localStorage` rompan el primer render.

**Problema real:** Un hook `useLocalStorage` devolvía `[valor, setValor]` sin `as const`. TypeScript infirió el retorno como `(T | Dispatch<SetStateAction<T>>)[]`, provocando errores de tipo cada vez que un componente intentaba invocar `setZona('norte')` porque el compilador creía que `setZona` podía ser un `string`.

**Modelo mental:** Un parámetro de tipo genérico `<T>` actúa como una variable de tipo que fluye desde `valorInicial` hacia `useState<T>` y el valor retornado. Combinado con `as const`, garantiza que la posición `0` de la tupla siempre tenga el tipo `T` y la posición `1` sea siempre su `Dispatch<SetStateAction<T>>`, sin perder seguridad de tipos al reutilizar el hook.

#### Conceptos clave
- **Parámetro de tipo genérico (`<T>`):** Marcador de tipo parametrizable en funciones o hooks que conserva el tipo concreto elegido por cada consumidor.
- **Aserción de tupla (`as const`):** Modificador de TypeScript que estrecha un array literal `[valor, setValor]` a una tupla de longitud y tipos fijos por posición.
- **Inicializador perezoso de `useState`:** Función pasada a `useState(() => ...)` que se ejecuta solo en el montaje inicial, evitando leer `localStorage` en cada re-render.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```tsx
function useLocalStorage<T>(clave: string, valorInicial: T) {
  const [valor, setValor] = useState<T>(() => {
    const guardado = localStorage.getItem(clave);
    return guardado ? JSON.parse(guardado) : valorInicial;
  });
  useEffect(() => localStorage.setItem(clave, JSON.stringify(valor)), [clave, valor]);
  return [valor, setValor] as const;
}

// Dentro de un componente (nunca a nivel de módulo):
const [tema, setTema] = useLocalStorage<'claro' | 'oscuro'>('tema', 'claro');
```

```tsx
import { useEffect, useState } from 'react';

function useLocalStorage<T>(clave: string, valorInicial: T) {
  const [valor, setValor] = useState<T>(() => {
    const guardado = localStorage.getItem(clave);
    if (guardado === null) return valorInicial;
    try {
      return JSON.parse(guardado) as T;
    } catch {
      return valorInicial; // JSON corrupto: se descarta en vez de romper el render
    }
  });
  useEffect(() => localStorage.setItem(clave, JSON.stringify(valor)), [clave, valor]);
  return [valor, setValor] as const;
}

export default function App() {
  // Los hooks se llaman dentro de un componente, nunca a nivel de módulo.
  const [zona, setZona] = useLocalStorage<string>('zona', 'todas');
  const [columnas, setColumnas] = useLocalStorage<string[]>('columnas', ['guia', 'estado']);
  return (
    <main>
      <button onClick={() => setZona('norte')}>Zona: {zona}</button>
      <button onClick={() => setColumnas([...columnas, 'direccion'])}>Columnas: {columnas.join(', ')}</button>
    </main>
  );
}
```

```bash
npm run build
npm run dev
```

> **Trampa común:** Omitir `as const` al retornar `[valor, setValor]`, o confiar ciegamente en `JSON.parse(guardado) as T` cuando el formato guardado en `localStorage` cambió tras un despliegue (en producción conviene validar el resultado con un esquema como Zod antes de aceptarlo como `T`).

#### Ejercicio verificable 2

En `App`, si llamas `setColumnas(123)` sobre `const [columnas, setColumnas] = useLocalStorage<string[]>('columnas', ['guia', 'estado'])`, ¿qué detecta TypeScript y qué pasaría si quitaras `as const` del `return` del hook?

**Respuesta esperada:** TypeScript rechaza `setColumnas(123)` en compilación porque `setColumnas` espera `string[]` (o una función actualizadora que devuelva `string[]`), no un `number`. Si quitaras `as const`, TypeScript inferiría una unión `(string[] | Dispatch<SetStateAction<string[]>>)[]` y marcaría error incluso al intentar llamar `setColumnas([...columnas, 'direccion'])`.

</details>

### Tema 3: Eventos tipados y componentes polimórficos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Tipar manejadores de eventos sintéticos de React con su tipo de elemento DOM específico (`React.ChangeEvent<HTMLInputElement>`) para validar el acceso a `e.target.value`.
- Construir un componente polimórfico `Boton<T extends React.ElementType = 'button'>` que adapta sus props válidas dinámicamente mediante `React.ComponentPropsWithoutRef<T>`.
- Comprobar con `npm run build` que TypeScript acepta `href` cuando `as="a"` y rechaza props inválidas cuando el elemento por defecto es `'button'`.

**Problema real:** Un botón compartido aceptaba `as?: string` y `[key: string]: any` para poder renderizarse como `<a>` o `<button>`. Un desarrollador escribió `<Boton href="/envios/RF-4471">Ver detalle</Boton>` olvidando `as="a"`: el código compiló sin avisos y en producción el botón no navegaba a ningún sitio.

**Modelo mental:** Los eventos de React son genéricos sobre el elemento DOM que los dispara (`ChangeEvent<HTMLInputElement>`), y los componentes polimórficos usan un genérico `T extends React.ElementType` combinado con `ComponentPropsWithoutRef<T>` para proyectar exactamente los atributos HTML del elemento elegido en `as`.

#### Conceptos clave
- **`React.ChangeEvent<HTMLInputElement>`:** Tipo de evento sintético de cambio cuyo `target` está estrechado a `HTMLInputElement`, garantizando propiedades como `.value` o `.checked`.
- **Componente polimórfico:** Componente reutilizable cuya etiqueta o componente subyacente se configura con una prop `as` sin perder el tipado estricto de sus atributos nativos.
- **`React.ComponentPropsWithoutRef<T>`:** Tipo utilitario que extrae todas las props válidas del elemento HTML o componente React `T`, excluyendo `ref`.

#### LA ANALOGÍA
Tipar un evento con el tipo específico del elemento permite que TypeScript sepa qué propiedades existen en `e.target`; un componente polimórfico renderiza distintos elementos según una prop `as`, tipado dinámicamente según cuál se indique.
**Conceptos clave:** `React.ChangeEvent<T>`, componentes que renderizan como elemento configurable.

Tipar el parámetro de un manejador de eventos con el tipo específico correspondiente (`function manejarCambio(e: React.ChangeEvent<HTMLInputElement>) { console.log(e.target.value); }`) permite que TypeScript sepa exactamente qué propiedades existen en `e.target` según el tipo de elemento involucrado (`.value` existe en un `HTMLInputElement`, pero no necesariamente de la misma forma en otros tipos de elementos), detectando en tiempo de compilación el acceso a una propiedad que no existiría realmente en ese tipo específico de evento, en vez de descubrir ese error únicamente en tiempo de ejecución con un valor `undefined` inesperado.

Un componente polimórfico es aquel que puede renderizarse como distintos elementos HTML o componentes subyacentes según una prop `as` (`<Boton as="a" href="/inicio">Ir</Boton>` renderizando un `<a>` en vez de un `<button>`), y tiparlo correctamente (`type BotonProps<T extends React.ElementType> = { as?: T } & React.ComponentPropsWithoutRef<T>`) requiere que TypeScript infiera dinámicamente qué props son válidas según el elemento específico indicado en `as` (aceptando `href` cuando `as="a"`, pero rechazándolo cuando `as` es el valor por defecto `'button'`, dado que un `<button>` no tiene una prop `href` válida), un patrón de tipado avanzado que preserva la seguridad de tipos incluso para componentes deliberadamente flexibles en cuanto a qué elemento final renderizan.

**Analogía:** un componente polimórfico correctamente tipado es como un formulario de pedido que ajusta automáticamente qué campos son válidos y obligatorios según qué producto específico se seleccione, en vez de mostrar siempre el mismo conjunto fijo de campos sin importar qué producto realmente se está pidiendo.

**¿Por qué es importante?** Tipar eventos sintéticos correctamente detecta accesos inválidos a propiedades del evento en tiempo de compilación; tipar componentes polimórficos preserva la seguridad de tipos incluso cuando el elemento final renderizado es configurable dinámicamente.

**Código del ejemplo:**

```tsx
function manejarCambio(e: React.ChangeEvent<HTMLInputElement>) {
  console.log(e.target.value); // TypeScript sabe que .value existe
}

type BotonProps<T extends React.ElementType> = { as?: T } & React.ComponentPropsWithoutRef<T>;
function Boton<T extends React.ElementType = 'button'>({ as, ...props }: BotonProps<T>) {
  const Componente = as || 'button';
  return <Componente {...props} />;
}
```

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    A["Boton as=?"] -->|as no definido| B["Componente = 'button'"]
    A -->|as='a'| C["Componente = 'a', requiere href"]
    A -->|as='label'| D["Componente = 'label', requiere htmlFor"]
    B --> E[TypeScript infiere props válidas de ComponentPropsWithoutRef T]
    C --> E
    D --> E
```

1. **Elemento por defecto sin prop `as`:** Si invocas `<Boton>` sin pasar `as`, el genérico `T extends React.ElementType = 'button'` fija el componente subyacente como `'button'` y TypeScript solo acepta atributos válidos de un botón HTML.
2. **Adaptación polimórfica según `as`:** Al pasar `as="a"`, `T` se infiere como `'a'` y `ComponentPropsWithoutRef<T>` exige y autocompleta `href`; al pasar `as="label"`, habilita `htmlFor` y rechaza props incompatibles.
3. **Seguridad en tiempo de compilación:** El mismo componente reutilizable proyecta automáticamente las props exactas del elemento HTML elegido, impidiendo errores silenciosos como pasar `href` a un `<button>`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```tsx
function manejarCambio(e: React.ChangeEvent<HTMLInputElement>) {
  console.log(e.target.value); // TypeScript sabe que .value existe
}

type BotonProps<T extends React.ElementType> = { as?: T } & React.ComponentPropsWithoutRef<T>;
function Boton<T extends React.ElementType = 'button'>({ as, ...props }: BotonProps<T>) {
  const Componente = as || 'button';
  return <Componente {...props} />;
}
```

```bash
npm run build
```

```tsx
function manejarCambioBusqueda(e: React.ChangeEvent<HTMLInputElement>) {
  console.log(e.target.value); // TypeScript sabe que .value existe en HTMLInputElement
}

type BotonProps<T extends React.ElementType> = { as?: T } & React.ComponentPropsWithoutRef<T>;

function Boton<T extends React.ElementType = 'button'>({ as, ...props }: BotonProps<T>) {
  const Componente = as || 'button';
  return <Componente {...props} />;
}

export default function App() {
  return (
    <main>
      <input aria-label="Buscar envío" onChange={manejarCambioBusqueda} />
      <Boton as="a" href="/envios/RF-4471">Ver detalle</Boton>
      <Boton onClick={() => console.log('acción')}>Marcar entregado</Boton>
    </main>
  );
}
```

```bash
npm run build
npm run dev
```

**Trampa común:** Tipar `as?: React.ElementType` sin parámetro genérico `<T extends React.ElementType = 'button'>` (lo que hace perder la inferencia de `href` o `onClick`), o usar `React.ChangeEvent` sin especificar `<HTMLInputElement>` ni `<HTMLSelectElement>`.

#### Ejercicio verificable 3

Con la definición de `Boton<T extends React.ElementType = 'button'>` en `App.tsx`, ¿qué sucede en `npm run build` si escribes `<Boton href="/envios/RF-4471">Ver detalle</Boton>` sin la prop `as="a"`?

**Respuesta esperada:** `npm run build` falla con un error de tipos: al omitir `as`, el parámetro genérico `T` toma el valor por defecto `'button'`, y `React.ComponentPropsWithoutRef<'button'>` no incluye la propiedad `href`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Tipado de props y children**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **TypeScript con React** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al actualizar estado con `items.push(x); setItems(items);` React no re-renderiza. Explica la regla de inmutabilidad por referencia.

#### Procedimiento recomendado antes de programar (TypeScript con React)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **TypeScript con React** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **TypeScript con React** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **TypeScript con React** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **TypeScript con React** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En React, los componentes funcionales renderizan de forma pura a partir de `props` y estado (`useState`/`useReducer`), sincronizando efectos externos en `useEffect` con función de limpieza explícita.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Verifica en React Testing Library que el render inicial, eventos de usuario y limpieza al desmontar funcionen sin re-renders infinitos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **TypeScript con React** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **TypeScript con React** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/react/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/react/9).
