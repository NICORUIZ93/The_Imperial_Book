# Módulo 14: Proyecto integrador — SPA con datos reales

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto integrador — SPA con datos reales**, comprobando su comportamiento con pruebas reproducibles.

**Servidor del módulo:** el integrador es un proyecto TypeScript nuevo, `rutaflow-react`, creado en el Tema 1 con la plantilla `react-ts` (React 19, Vite 8, TypeScript 7) y Vitest configurado como en el Módulo 0. `npm run dev` lo sirve en `http://localhost:5173`, `npm test` ejecuta la prueba del flujo crítico y `npm run build` revisa los tipos con `tsc -b` antes de empaquetar. Si el puerto cambia, usa el que imprima la terminal. Todo el integrador usa un único dominio: envíos. Aplica lo que aprendiste en el Módulo 11.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Estructura del proyecto integrador**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto integrador — SPA con datos reales**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto integrador — SPA con datos reales**.

**Ficha conceptual (las 5 preguntas clave para Proyecto integrador — SPA con datos reales):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto integrador — SPA con datos reales** dentro de `react`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto integrador — SPA con datos reales** en proyectos de react. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `react`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto integrador — SPA con datos reales** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto integrador — SPA con datos reales**. |


### Tema 1: Estructura del proyecto integrador · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Organizar la SPA `rutaflow-react` por dominio (`features/envios/` y `features/auth/`) manteniendo los esquemas, hooks, componentes y pruebas de cada feature cohesionados.
- Separar el estado de cliente puro (`store/uiStore.ts` con Zustand) del estado de servidor gestionado por TanStack Query.
- Configurar `vite.config.ts` con Vitest + `jsdom` y crear el fixture `public/api/envios.json` como base verificable del proyecto integrador.

**Problema real:** Un proyecto React agrupado solo por tipo de archivo (`components/`, `hooks/`, `types/`) duplicó los envíos de la API dentro del store global de Zustand; al actualizar un envío, el listado de la tabla quedaba desincronizado con la caché HTTP y cualquier cambio en envíos obligaba a editar cinco carpetas dispersas.

**Modelo mental:** Agrupar por *feature* coloca juntas las piezas que cambian juntas (`envio.ts`, `useEnvios.ts`, `ListaEnvios.tsx`, `flujo.test.tsx`), mientras que trazar una línea estricta entre *server state* (TanStack Query, con caché, revalidación y red) y *client UI state* (Zustand, síncrono y efímero) evita mantener dos fuentes de verdad para los mismos datos.

#### Conceptos clave
- **Arquitectura por features:** Organización de carpetas por dominio funcional (`features/envios/`, `features/auth/`) en lugar de capas técnicas globales.
- **Estado de servidor vs. estado de UI:** El estado de servidor vive de forma remota y se cachea con TanStack Query; el estado de UI (`detallesVisibles`, tema) vive solo en el navegador y se gestiona con Zustand.
- **Fixture local (`public/api/envios.json`):** Archivo JSON estático servido por Vite que permite desarrollar y probar el flujo real de `fetch` de forma determinista.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["src/"]
    
    B["features/<br/>envios/"]
    C["Componentes<br/>Hooks especializados<br/>Types"]
    
    D["features/<br/>auth/"]
    E["Componentes<br/>Hooks login/logout<br/>Types"]
    
    F["stores/<br/>UI store"]
    G["Solo UI:<br/>detallesVisibles<br/>tema"]
    
    H["queries/<br/>TanStack Query"]
    I["Datos de servidor<br/>Cachés"]
    
    A --> B
    B --> C
    A --> D
    D --> E
    A --> F
    F --> G
    A --> H
    H --> I
    
    style B fill:#e8f5e9
    style D fill:#e8f5e9
    style F fill:#2196f3
    style H fill:#4caf50
```

1. **Cohesión por dominio en `features/`:** Cada módulo vertical (`features/envios/`, `features/auth/`) reúne sus propios componentes, hooks especializados y tipos, de modo que al evolucionar una funcionalidad modificas archivos vecinos en vez de saltar por carpetas globales.
2. **Separación estricta entre estado de UI y estado de servidor:** `stores/` (por ejemplo Zustand) guarda exclusivamente estado efímero de interfaz (`detallesVisibles`, `tema`), sin copiar entidades remotas.
3. **Caché de red dedicada en `queries/`:** TanStack Query gestiona los datos que provienen del backend (caché, revalidación y reintentos), evitando desincronizaciones entre la API y el store global.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
src/
  features/
    envios/
      ListaEnvios.tsx
      useEnvios.ts        ← hook con TanStack Query
    auth/
      RutaProtegida.tsx
      useAuth.ts
  store/
    uiStore.ts             ← Zustand, solo estado de cliente
  router.tsx
```

```bash
npm create vite@latest rutaflow-react -- --template react-ts
cd rutaflow-react
npm install
npm install react-router@8 @tanstack/react-query@5 zustand@5 zod@4
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom msw@3
npm pkg set scripts.test="vitest run"
```

```text
public/api/envios.json
vite.config.ts           ← reemplaza el de la plantilla
src/
  setupTests.ts
  features/
    envios/
      envio.ts            ← esquema zod y tipo Envio
      useEnvios.ts        ← hook con TanStack Query (Tema 3)
      ListaEnvios.tsx
      flujo.test.tsx      ← prueba del flujo crítico
    auth/
      useAuth.ts
      RutaProtegida.tsx
      PaginaLogin.tsx
  store/
    uiStore.ts            ← Zustand, solo estado de cliente
  router.tsx
  App.tsx                ← reemplaza el de la plantilla
```

```json
[
  { "id": "RF-4471", "zona": "norte", "estado": "pendiente" },
  { "id": "RF-4472", "zona": "norte", "estado": "entregado" },
  { "id": "RF-5101", "zona": "sur", "estado": "pendiente" }
]
```

```ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/ · https://vitest.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  },
})
```

> **Trampa común:** Importar `defineConfig` desde `'vite'` en lugar de `'vitest/config'` en `vite.config.ts` (lo que hace que TypeScript marque error en la propiedad `test`), o guardar el array `envios` devuelto por la API dentro de `uiStore.ts`.

#### Ejercicio verificable 1

Según la estructura de `rutaflow-react`, si necesitas añadir un botón para colapsar el panel lateral de filtros y además mostrar la lista de envíos del backend, ¿en qué módulo vive cada estado y por qué no deben mezclarse?

**Respuesta esperada:** El estado booleano del panel lateral pertenece a `src/store/uiStore.ts` (Zustand) porque es estado puro de UI local; la lista de envíos pertenece a `src/features/envios/useEnvios.ts` (TanStack Query) porque es estado de servidor con ciclo de carga, caché e invalidación. Mezclarlos duplica la fuente de verdad y complica la sincronización con el servidor.

</details>

### Tema 2: Integrando rutas, TanStack Query y Zustand · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Componer rutas protegidas en `router.tsx` envolviendo `LayoutEnvios` con `RutaProtegida` y definiendo `ListaEnvios` como ruta hija (`index: true`).
- Integrar `useEnvios()` (TanStack Query) y `useUiStore` (Zustand con selector puntual) en `ListaEnvios.tsx` manteniendo ambas capas desacopladas.
- Explicar por qué `RutaProtegida` controla el acceso visual de navegación mientras TanStack Query gestiona independientemente la caché de datos.

**Problema real:** Un desarrollador suscribió `ListaEnvios` al store completo con `const ui = useUiStore()` en vez de un selector y acopló la carga de envíos a un efecto dentro de `RutaProtegida`. Cada vez que cambiaba cualquier flag de UI, toda la lista se re-renderizaba y las rutas hijas quedaban atadas al layout de autenticación.

**Modelo mental:** Cada capa tiene una única responsabilidad ortogonal: React Router + `RutaProtegida` decide si el usuario puede entrar al árbol de `/envios`; TanStack Query (`useEnvios`) gestiona petición, caché e invalidación; y Zustand (`useUiStore((s) => s.detallesVisibles)`) solo suscribe al componente a la porción exacta de estado de UI que necesita.

#### Conceptos clave
- **Ruta protegida (`RutaProtegida`):** Componente envoltorio en el router que consulta `useAuth` y redirige a login si no hay sesión, renderizando sus hijos solo cuando el usuario está autenticado.
- **Selector de Zustand (`(s) => s.detallesVisibles`):** Función que selecciona únicamente el campo necesario del store para evitar re-renders cuando cambian otras propiedades de UI.
- **Ruta `index: true`:** Ruta hija que se renderiza por defecto dentro del `<Outlet />` del layout padre (`/envios`) sin añadir un segmento extra a la URL.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
RutaProtegida (useAuth) → protege las rutas de envíos con layout compartido
ListaEnvios.tsx → consume useEnvios() → TanStack Query gestiona cache/invalidación
uiStore.ts (Zustand) → solo estado de UI pura, desacoplado de useEnvios
```

```jsx
{
  path: '/envios',
  element: <RutaProtegida><LayoutEnvios /></RutaProtegida>,
  children: [{ index: true, element: <ListaEnvios /> }],
},
```

```jsx
const { data: envios, isPending, isError } = useEnvios(); // TanStack Query, independiente de RutaProtegida
const detallesVisibles = useUiStore((s) => s.detallesVisibles); // Zustand, solo UI
```

> **Trampa común:** Consumir `const { detallesVisibles } = useUiStore()` sin función selectora (provocando re-renders en `ListaEnvios` cada vez que cambia cualquier otra propiedad de `uiStore`, como el tema) u olvidar renderizar `<Outlet />` dentro de `LayoutEnvios`, haciendo que `ListaEnvios` nunca aparezca.

#### Ejercicio verificable 2

En la integración de `ListaEnvios.tsx`, si cambia una propiedad `tema` en `uiStore.ts` (que `ListaEnvios` no lee), ¿se vuelve a disparar la petición HTTP de `useEnvios()` o a re-renderizar `ListaEnvios`?

**Respuesta esperada:** No. Gracias al selector `useUiStore((s) => s.detallesVisibles)`, `ListaEnvios` ni siquiera se re-renderiza cuando cambia `tema`, y `useEnvios()` gestiona su propia caché en TanStack Query completamente desacoplada de `uiStore`.

</details>

### Tema 3: useEnvios — hook dedicado con TanStack Query · Experto · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Encapsular `useQuery` dentro de `useEnvios()` para centralizar la `queryKey: ['envios']`, el `staleTime` y la `queryFn` en un único punto de la feature.
- Validar en tiempo de ejecución la respuesta JSON del backend con `EnviosSchema.parse(...)` (Zod) antes de entregarla a los componentes.
- Comprender cómo `staleTime: 60_000` evita peticiones redundantes cuando varios componentes consumen `useEnvios()`.

**Problema real:** Tres pantallas llamaban `useQuery` directamente: dos usaron `queryKey: ['envios']` y la tercera escribió `queryKey: ['envio']` por un error tipográfico. Al confirmar una entrega e invalidar `['envios']`, la tercera pantalla siguió mostrando el envío como pendiente; además, un cambio inesperado en el JSON del backend rompió el render porque los tipos de TypeScript desaparecen en ejecución.

**Modelo mental:** Un hook de dominio (`useEnvios`) actúa como frontera de acceso a datos de la feature: garantiza una única `queryKey` compartida para la caché e invalidación, controla la frescura (`staleTime`) y valida la forma real del JSON con Zod en la entrada para que el resto de la app reciba datos garantizados.

#### Conceptos clave
- **Encapsulación de query:** Patrón de ocultar `useQuery`, su `queryKey` y su `queryFn` detrás de un hook de dominio (`useEnvios`) para evitar duplicación y errores tipográficos.
- **`staleTime`:** Tiempo en milisegundos durante el cual TanStack Query considera los datos en caché frescos y reutiliza el resultado sin lanzar un nuevo `fetch` al montar otro consumidor.
- **Validación en runtime (`EnviosSchema.parse`):** Comprobación ejecutada por Zod al recibir el JSON de la red; a diferencia de `Promise<Envio[]>` de TypeScript, sí rechaza respuestas malformadas en producción.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Patrón correcto<br/>useEnvios encapsulado"]
    B["Componente 1<br/>useEnvios"]
    C["Componente 2<br/>useEnvios"]
    D["Componente 3<br/>useEnvios"]
    E["Cache unificada<br/>queryKey: envios"]
    
    A --> B
    A --> C
    A --> D
    B -->|comparte| E
    C -->|comparte| E
    D -->|comparte| E
    
    F["Patrón incorrecto<br/>useQuery directo"]
    G["Componente typo<br/>queryKey: envio"]
    H["Cache duplicada<br/>disparada redundante"]
    
    F --> G
    G -->|crea| H
    
    style E fill:#e8f5e9
    style H fill:#ffebee
```

1. **Frontera única con `useEnvios`:** Cuando tres componentes distintos invocan el hook encapsulado `useEnvios()`, todos comparten exactamente la misma `queryKey: ['envios']`, `staleTime` y validación de esquema (como Zod), apuntando a una sola entrada de caché en TanStack Query.
2. **Deduplicación e invalidación coherente:** Como todos leen la misma clave, TanStack Query realiza una única petición de red y, al invalidar `['envios']` tras una mutación, los tres componentes se actualizan al unísono.
3. **Riesgo del `useQuery` disperso:** Llamar a `useQuery` directamente en cada pantalla permite errores tipográficos como `queryKey: ['envio']`, creando una caché duplicada que dispara peticiones redundantes y queda desactualizada al invalidar `['envios']`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```ts
import { useQuery } from '@tanstack/react-query'
import { EnviosSchema, type Envio } from './envio.ts'

// Único lugar que conoce la queryKey y la queryFn de los envíos.
export function useEnvios() {
  return useQuery({
    queryKey: ['envios'],
    staleTime: 60_000, // datos frescos un minuto: los consumidores nuevos no repiten la petición
    queryFn: async (): Promise<Envio[]> => {
      const respuesta = await fetch('/api/envios.json')
      if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`)
      // El tipo no valida nada en ejecución: parse() sí rechaza datos con otra forma.
      return EnviosSchema.parse(await respuesta.json())
    },
  })
}
```

**Trampa común:** Omitir `if (!respuesta.ok) throw new Error(...)` (porque `fetch` no rechaza promesas en respuestas HTTP 404 o 500, haciendo que TanStack Query no pase a `isError`) o confiar únicamente en `Promise<Envio[]>` sin `EnviosSchema.parse(...)` creyendo que TypeScript valida el JSON en ejecución.

#### Ejercicio verificable 3

Si el servidor responde con HTTP 200 pero devuelve `[{ "id": "RF-4471" }]` (sin `zona` ni `estado`), ¿qué sucede dentro de `useEnvios()` y en qué estado queda el componente que lo consume?

**Respuesta esperada:** `EnviosSchema.parse(...)` lanza un error de validación de Zod dentro de `queryFn`; TanStack Query captura esa excepción y expone `isError: true` (y el error en `error`) al componente consumidor, impidiendo que datos incompletos entren en la caché o rompan el render más adelante.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Estructura del proyecto integrador**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto integrador — SPA con datos reales** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al actualizar estado con `items.push(x); setItems(items);` React no re-renderiza. Explica la regla de inmutabilidad por referencia.

#### Procedimiento recomendado antes de programar (Proyecto integrador — SPA con datos reales)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto integrador — SPA con datos reales** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto integrador — SPA con datos reales** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Proyecto integrador — SPA con datos reales** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Proyecto integrador — SPA con datos reales** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En React, los componentes funcionales renderizan de forma pura a partir de `props` y estado (`useState`/`useReducer`), sincronizando efectos externos en `useEffect` con función de limpieza explícita.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Verifica en React Testing Library que el render inicial, eventos de usuario y limpieza al desmontar funcionen sin re-renders infinitos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Proyecto integrador — SPA con datos reales** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Proyecto integrador — SPA con datos reales** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 13](/curso/react/13) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **react**.
