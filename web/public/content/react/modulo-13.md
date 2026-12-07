# Módulo 13: Next.js en producción: caché, Proxy, imágenes, React Aria e i18n

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n**, comprobando su comportamiento con pruebas reproducibles.

**Qué queda fuera y dónde está:** Server Components, streaming con `Suspense` y Server Actions se enseñan en el Módulo 10; la autorización dentro de una acción y la frontera de seguridad cliente/servidor, en el Módulo 13, Tema 3; la hidratación determinista y el formato de fechas por zona, en el Módulo 13, Tema 4. Este módulo parte de esas bases y solo trata lo que no aparece antes: caché ISR, metadatos y Proxy, imágenes y fuentes, componentes accesibles con React Aria e internacionalización con mensajes ICU.

**Proyecto del módulo:** todos los temas trabajan en un proyecto Next.js 16 nuevo, `rutaflow-next`, creado en el Tema 1 sin carpeta `src` (el alias `@/` apunta a la raíz). Usa Node 24 LTS.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Next.js ISR, Metadata y Proxy (antes Middleware)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n**.

**Ficha conceptual (las 5 preguntas clave para Next.js en producción: caché, Proxy, imágenes, React Aria e i18n):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n** dentro de `react`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n** en proyectos de react. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `react`. |
| **Por qué se aplica aquí** | Porque dominar **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n**. |


### Tema 1: Next.js ISR, Metadata y Proxy (antes Middleware) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Separar una redirección temprana de UX en `proxy.ts` (antes `middleware.ts`) de la verificación real de sesión y autorización en `PanelLayout` (`auth()`).
- Configurar páginas públicas con ISR (`revalidate = 60`), generación estática controlada (`generateStaticParams`, `dynamicParams = false`) y metadatos dinámicos (`generateMetadata`).
- Comprobar en modo producción (`npm run build && npm run start`) la regeneración periódica del HTML público y la protección del panel privado.

**Problema real:** Un equipo confió únicamente en la presencia de la cookie `session` en el Proxy/Middleware para proteger `/panel`. Un atacante envió una cookie falsa `session=cualquier-cosa`, superó el Proxy sin redirección y accedió a datos privados porque el layout y las acciones del servidor no verificaban la firma de la sesión con `auth()`.

**Modelo mental:** En Next.js 16, `proxy.ts` es un filtro liviano de navegación antes de entrar a la ruta (ideal para redirigir rápido si no hay cookie), pero nunca sustituye la autenticación y autorización criptográfica cerca de los datos (`PanelLayout` / Server Actions). En paralelo, ISR (`revalidate = 60`) sirve HTML estático ultrarrápido para rutas públicas como seguimiento de envíos y lo regenera en segundo plano al expirar la ventana.

#### Conceptos clave
- **Proxy (antes Middleware):** Función ejecutada antes de completar una petición en rutas coincidentes con `matcher`, útil para redirecciones optimistas o reescrituras de URL, no como única capa de seguridad.
- **ISR (Incremental Static Regeneration):** Estrategia que prerrenderiza HTML estático y lo revalida automáticamente en el servidor tras `revalidate` segundos sin reconstruir todo el sitio.
- **`generateMetadata`:** Función asíncrona exportada por una ruta de App Router para calcular dinámicamente `<title>` y metadatos SEO en el servidor antes de enviar el HTML.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
npx create-next-app@latest rutaflow-next --ts --app --no-src-dir --use-npm --yes
cd rutaflow-next
```

```ts
import { cookies } from 'next/headers';

// Stub de laboratorio: en producción, `auth()` valida una sesión firmada
// (Auth.js, tu proveedor de identidad...). Nunca basta con que la cookie exista.
const sesionesValidas = new Map([
  ['token-ana', 'operador-ana'],
  ['token-luis', 'operador-luis'],
]);

export async function auth(): Promise<{ userId: string } | null> {
  const token = (await cookies()).get('session')?.value;
  const userId = token ? sesionesValidas.get(token) : undefined;
  return userId ? { userId } : null;
}
```

```ts
import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  // Filtro de navegación: NO verifica autenticidad ni permisos.
  if (!request.cookies.get('session')?.value) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: '/panel/:path*' };
```

```tsx
import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.userId) redirect('/login');
  return <main>{children}</main>;
}
```

```tsx
import { notFound } from 'next/navigation';

type Props = { params: Promise<{ id: string }> };
export const revalidate = 60;
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ id: 'RF-4471' }];
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return { title: `Seguimiento público ${id}` };
}

export default async function Seguimiento({ params }: Props) {
  const { id } = await params;
  if (id !== 'RF-4471') notFound();
  // Fecha de generación del HTML, no fecha de la entrega.
  const generado = new Date().toISOString();
  return <main><h1>{id}</h1><p>En tránsito</p><p>Generado: {generado}</p></main>;
}
```

```bash
npm run build
npm run start
```

> **Trampa común:** Probar ISR únicamente con `npm run dev` (en desarrollo Next.js regenera en cada petición y nunca verás la caché de 60 segundos en acción) o asumir que comprobar `request.cookies.get('session')?.value` en `proxy.ts` valida que el token sea legítimo.

#### Ejercicio verificable 1

Si un usuario envía manualmente la cookie `session=token-inventado` al visitar `/panel`, ¿qué hace `proxy.ts` y qué hace `PanelLayout`?

**Respuesta esperada:** `proxy.ts` deja pasar la petición porque solo verifica que la cookie `session` tenga algún valor; luego `PanelLayout` ejecuta `await auth()`, comprueba que `'token-inventado'` no existe en `sesionesValidas`, obtiene `null` y ejecuta `redirect('/login')`.

</details>

### Tema 2: Optimización de imágenes y fuentes · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Renderizar fotos de evidencia de entrega con `next/image` declarando `width` y `height` explícitos en `Photo.tsx` para reservar espacio y evitar saltos de diseño (CLS).
- Cargar tipografías mediante `next/font/google` en `app/layout.tsx` para autoalojar la fuente en tiempo de build y eliminar peticiones bloqueantes externas.
- Medir la mejora en estabilidad visual (CLS) y optimización automática de formato/tamaño en un build de producción.

**Problema real:** La vista de detalle de entrega usaba una etiqueta `<img>` sin dimensiones y un `<link>` externo a Google Fonts. En conexiones móviles 3G, el texto saltaba al cargarse la fuente (FOUT) y la foto empujaba el botón "Confirmar entrega" 300 px hacia abajo justo cuando el operador iba a pulsarlo, disparando el CLS.

**Modelo mental:** El navegador necesita conocer la relación de aspecto de una imagen antes de descargar sus píxeles para reservar su caja en el layout; `next/image` exige `width` y `height` (o `fill`) además de servir formatos modernos (WebP/AVIF) y carga diferida. Por su parte, `next/font` descarga los archivos de fuente durante `npm run build`, los sirve desde tu propio dominio y genera métricas de respaldo (`size-adjust`) que eliminan saltos tipográficos.

#### Conceptos clave
- **CLS (Cumulative Layout Shift):** Métrica de Core Web Vitals que mide desplazamientos inesperados de elementos visibles mientras carga la página.
- **`next/image`:** Componente optimizado de Next.js que redimensiona imágenes bajo demanda, aplica formatos modernos y reserva espacio mediante `width` y `height`.
- **`next/font`:** Sistema de carga de fuentes en tiempo de build que elimina round-trips externos a servidores de fuentes y minimiza el cambio de diseño al intercambiar la tipografía.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
npm run build
npm run start
```

```tsx
// app/components/Photo.tsx
import Image from 'next/image';

export function Photo({ src, alt }: { src: string; alt: string }) {
  return <Image src={src} alt={alt} width={400} height={300} />;
}
```

```ts
// app/layout.tsx
import type { ReactNode } from 'react';
import { Inter } from 'next/font/google';
const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="es"><body className={inter.className}>{children}</body></html>;
}
```

> **Trampa común:** Cargar imágenes de dominios externos con `next/image` sin declarar `images.remotePatterns` en `next.config.ts` (provocando un error en runtime), o importar `Inter` dentro de un componente hoja en lugar de declararlo a nivel de módulo en `app/layout.tsx`.

#### Ejercicio verificable 2

En `Photo.tsx`, ¿qué papel cumplen `width={400} height={300}` en `<Image src={src} alt={alt} width={400} height={300} />` incluso si luego el CSS hace la imagen responsiva con `width: 100%; height: auto`?

**Respuesta esperada:** Permiten que Next.js y el navegador conozcan la relación de aspecto (`4:3`) antes de descargar la imagen, reservando exactamente el espacio vertical necesario en el layout y evitando desplazamientos inesperados (CLS).

</details>

### Tema 3: Accesibilidad y React Aria · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar `ConfirmarEntregaDialog` como Client Component usando el hook `useDialog` de `react-aria` para exponer `dialogProps` y `titleProps` accesibles.
- Enlazar automáticamente el rol `dialog`, el foco inicial y `aria-labelledby` entre el contenedor del modal y su encabezado `<h2>`.
- Contrastar la experiencia en lector de pantalla y teclado entre un `<div>` plano y un diálogo respaldado por primitivas de React Aria.

**Problema real:** Un modal de confirmación de entrega construido como un `<div>` con `position: fixed` no tenía `role="dialog"` ni `aria-labelledby` ni movía el foco al abrirse. Un usuario de teclado seguía tabulando por los botones ocultos detrás del fondo oscuro y activó accidentalmente una acción de otra fila.

**Modelo mental:** Los patrones interactivos complejos (diálogos, combobox, menús) tienen decenas de reglas ARIA y de teclado difíciles de mantener a mano. React Aria separa el comportamiento accesible y el estado (`useDialog`) de la capa visual: tú controlas el marcado y el CSS, mientras el hook inyecta los atributos ARIA exactos (`role`, `tabIndex`, `aria-labelledby`) y gestiona el foco sobre el `ref`.

#### Conceptos clave
- **Primitiva headless (`react-aria`):** Librería de hooks accesibles sin estilos impuestos que aporta semántica ARIA, interacciones de teclado y gestión de foco.
- **`dialogProps` y `titleProps`:** Conjuntos de atributos generados por `useDialog` que conectan el contenedor del diálogo (`role="dialog"`, `tabIndex={-1}`, `aria-labelledby`) con el `id` del título `<h2>`.
- **Trampa de foco (focus management):** Comportamiento esperado en modales que coloca el foco dentro del diálogo al abrirse y lo devuelve al disparador al cerrarse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
npm run build
npm run start
```

```tsx
// app/components/Dialog.tsx
'use client';
import { useDialog } from 'react-aria';
import { useRef } from 'react';

type Props = { onConfirm: () => void; onClose: () => void };

export function ConfirmarEntregaDialog({ onConfirm, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { dialogProps, titleProps } = useDialog({}, ref);

  return (
    <div {...dialogProps} ref={ref}>
      <h2 {...titleProps}>Confirmar entrega</h2>
      <button onClick={onConfirm}>Confirmar</button>
      <button onClick={onClose}>Cancelar</button>
    </div>
  );
}
```

**Trampa común:** Olvidar pasar `{...titleProps}` al `<h2>` (rompiendo el enlace `aria-labelledby` del diálogo) o no propagar `ref={ref}` al `<div>` raíz que recibe `{...dialogProps}`, impidiendo que `useDialog` gestione el foco del modal.

#### Ejercicio verificable 3

En `ConfirmarEntregaDialog`, ¿qué relación crea `useDialog({}, ref)` entre el `<div {...dialogProps} ref={ref}>` y el `<h2 {...titleProps}>Confirmar entrega</h2>`, y por qué el archivo lleva `'use client'`?

**Respuesta esperada:** `useDialog` asigna un `id` único en `titleProps` y lo referencia desde `aria-labelledby` en `dialogProps` (además de añadir `role="dialog"` y gestionar el foco con `ref`), de modo que un lector de pantalla anuncia el diálogo con su título `"Confirmar entrega"`. Lleva `'use client'` porque utiliza `useRef`, hooks interactivos de React Aria y manejadores `onClick`.

</details>

### Tema 4: i18n, pluralización y RTL · Experto · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Modelar mensajes pluralizados con sintaxis ICU para idiomas con distintas reglas gramaticales (español con `one`/`other` y árabe con `zero`/`one`/`two`/`few`/`many`/`other`).
- Configurar el atributo `lang={locale}` y la dirección de lectura `dir={dir}` (`rtl` o `ltr`) en `app/[locale]/layout.tsx` de forma determinista en el servidor.
- Detectar y diagnosticar errores por claves de traducción faltantes entre locales en rutas internacionalizadas.

**Problema real:** Una aplicación concatenaba `${count === 1 ? 'envío' : 'envíos'}` en JSX. Al expandirse a árabe, la interfaz mostraba formas gramaticalmente incorrectas (el árabe distingue 0, 1, 2, pocos y muchos) y los márgenes fijos (`margin-left`) desalinearon toda la navegación al cambiar a escritura de derecha a izquierda (`rtl`).

**Modelo mental:** Internacionalizar no es solo sustituir strings: las reglas de pluralización y la direccionalidad son propiedades lingüísticas que varían por idioma. Usar mensajes ICU delega la selección de categoría plural al estándar Unicode CLDR, mientras establecer `<html lang={locale} dir={dir}>` desde el Server Component `LocaleLayout` asegura que el primer HTML del servidor ya llegue con la dirección correcta y sin flashes ni mismatches.

#### Conceptos clave
- **Formato ICU MessageFormat:** Estándar para plantillas de traducción con soporte nativo de pluralización (`{count, plural, ...}`), selección y formateo dependiente del locale.
- **RTL (Right-to-Left):** Dirección de escritura de derecha a izquierda (como árabe o hebreo), activada con `dir="rtl"` en `<html>` y acompañada de propiedades CSS lógicas (`margin-inline-start`).
- **Segmento dinámico `[locale]`:** Carpeta de App Router (`app/[locale]/layout.tsx`) que extrae el idioma desde la URL en el servidor para renderizar HTML localizado y consistente con el cliente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
npm run build
npm run start
```

```json
{ "envios": "{count, plural, one {# envío} other {# envíos}}" }
```

```json
{ "envios": "{count, plural, zero {بدون شحنات} one {شحنة واحدة} two {شحنتان} few {# شحنات} many {# شحنة} other {# شحنة}}" }
```

```tsx
// app/[locale]/layout.tsx
type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  return (
    <html lang={locale} dir={dir}>
      <body>{children}</body>
    </html>
  );
}
```

**Trampa común:** Programar plurales con ternarios (`count === 1 ? ... : ...`) en lugar de sintaxis ICU, o cambiar `document.documentElement.dir = 'rtl'` dentro de un `useEffect` en el cliente, lo que provoca un parpadeo de inversión de pantalla tras la hidratación.

#### Ejercicio verificable 4

Al comparar el mensaje ICU en español y en árabe del tema, ¿por qué el catálogo árabe incluye las categorías `zero`, `two`, `few` y `many` además de `one` y `other`, y qué atributo del `<html>` en `LocaleLayout` ajusta la dirección de lectura cuando `locale === 'ar'`?

**Respuesta esperada:** Porque las reglas gramaticales del árabe (según CLDR) tienen seis formas plurales distintas según la cantidad, algo imposible de expresar con una condición binaria `count === 1`. En `LocaleLayout`, el atributo `dir="rtl"` sobre `<html lang={locale} dir={dir}>` establece la dirección de derecha a izquierda desde el HTML generado en el servidor.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Next.js ISR, Metadata y Proxy (antes Middleware)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `useEffect(() => { fetchData(userId); }, [])` omite `userId` del array de dependencias y al cambiar de usuario muestra datos viejos (*stale closure*). ¿Cómo lo corriges?

#### Procedimiento recomendado antes de programar (Next.js en producción: caché, Proxy, imágenes, React Aria e i18n)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En React, los componentes funcionales renderizan de forma pura a partir de `props` y estado (`useState`/`useReducer`), sincronizando efectos externos en `useEffect` con función de limpieza explícita.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Verifica en React Testing Library que el render inicial, eventos de usuario y limpieza al desmontar funcionen sin re-renders infinitos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Next.js en producción: caché, Proxy, imágenes, React Aria e i18n** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 12](/curso/react/12) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 14](/curso/react/14).
