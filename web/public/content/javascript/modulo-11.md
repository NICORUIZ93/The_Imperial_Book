# Módulo 11: JavaScript en producción — seguridad, memoria y compatibilidad

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **JavaScript en producción — seguridad, memoria y compatibilidad**, comprobando su comportamiento con pruebas reproducibles.

Una aplicación no está terminada cuando muestra datos. En producción recibe entradas hostiles, permanece abierta durante horas, corre en dispositivos diferentes y debe explicar qué falló sin filtrar información privada. En este módulo endurecerás la SPA del módulo 12 mediante evidencia reproducible.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Datos no confiables y seguridad en el navegador**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **JavaScript en producción — seguridad, memoria y compatibilidad**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
JavaScript es un lenguaje de **un solo hilo de ejecución** apoyado en un **Event Loop**, Call Stack, Web APIs y colas de microtareas (Promises) y macrotareas (`setTimeout`). Los objetos se enlazan por cadena de prototipos, las funciones forman clausuras (*closures*) sobre su ámbito léxico y nunca debes bloquear el hilo principal con cómputo síncrono pesado. En este módulo aplicas exactamente ese principio al trabajar con **JavaScript en producción — seguridad, memoria y compatibilidad**.

**Ficha conceptual (las 5 preguntas clave para JavaScript en producción — seguridad, memoria y compatibilidad):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **JavaScript en producción — seguridad, memoria y compatibilidad** dentro de `javascript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **JavaScript en producción — seguridad, memoria y compatibilidad** en proyectos de javascript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `javascript`. |
| **Por qué se aplica aquí** | Porque dominar **JavaScript en producción — seguridad, memoria y compatibilidad** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **JavaScript en producción — seguridad, memoria y compatibilidad**. |


### Tema 1: Datos no confiables y seguridad en el navegador · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Identificar fronteras de confianza en el navegador (URL, API, storage) y validar estructura y tipos antes de tocar el DOM.
- Renderizar texto no confiable mediante `textContent` y restringir enlaces dinámicos a una *allowlist* de protocolos (`https:`) usando `new URL()`.
- Explicar el papel complementario de CSP, CORS y CSRF y proteger el seguimiento público con una prueba de regresión XSS.

**Problema real:** Un enlace de ayuda proveniente de una API o parámetro de URL contiene `javascript:alert(document.cookie)` y se asigna directamente a `enlace.href`; aunque el texto se pintó con `textContent`, hacer clic en el enlace ejecuta XSS en el origen de la aplicación.

**Modelo mental:** Todo dato que cruza una frontera hacia el DOM puede terminar en un *sink* ejecutable (`innerHTML`, `href`, `src`): el navegador nunca interpreta texto asignado a `textContent`, mientras que `new URL(valor, base)` normaliza la dirección permitiendo aplicar una *allowlist* estricta (`url.protocol === "https:"`) mucho más segura que buscar subcadenas prohibidas.

#### Conceptos clave
- **XSS (Cross-Site Scripting):** Vulnerabilidad que permite inyectar y ejecutar JavaScript arbitrario en el contexto de seguridad de la aplicación víctima.
- **Allowlist de protocolo:** Validación que acepta únicamente esquemas explícitamente permitidos (como `https:`) y rechaza todo lo demás (`javascript:`, `data:`, `vbscript:`).
- **CSP (Content Security Policy):** Cabecera HTTP de defensa en profundidad que restringe desde qué orígenes puede cargarse o ejecutarse código en la página.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    INPUT["URL / API / storage"] --> VALIDATE["validar estructura"]
    VALIDATE --> TEXT["textContent para texto"]
    VALIDATE --> URL["allowlist para URL"]
    VALIDATE --> HTML["sanitizador mantenido si se permite HTML"]
    CSP["CSP / Trusted Types"] -. "defensa adicional" .-> TEXT
```

1. **Validación en la frontera de entrada:** Todo dato externo (parámetros de URL, respuestas de API o `localStorage`) se valida estructuralmente antes de tocar el DOM.
2. **Elección segura del *sink* según el tipo de dato:** El texto plano se asigna con `textContent` (nunca se interpreta como HTML), las URLs se filtran por *allowlist* de protocolos (`https:`, `http:`) tras normalizarlas con `new URL(...)` para bloquear `javascript:`, y si se requiere HTML enriquecido pasa por un sanitizador mantenido.
3. **Defensa en profundidad en el navegador:** Cabeceras `CSP` estrictas y `Trusted Types` actúan como red de seguridad adicional bloqueando ejecuciones no autorizadas incluso si se escapara un descuido en el código.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```javascript
const title = document.createElement('h2');
title.textContent = product.name;
card.replaceChildren(title);
```

```bash
mkdir ejemplo-seguridad-browser
cd ejemplo-seguridad-browser
npm init -y
npm install -D vitest
mkdir src test
```

```js
function urlHttps(valor, base = location.origin) {
  const url = new URL(valor, base);
  if (url.protocol !== "https:") throw new TypeError("Solo se permiten enlaces HTTPS");
  return url.href;
}

export function renderSeguimiento(raiz, entrada) {
  if (typeof entrada !== "object" || entrada === null) {
    throw new TypeError("Seguimiento inválido");
  }
  const { publicCode, status, helpUrl } = entrada;
  if (![publicCode, status, helpUrl].every((valor) => typeof valor === "string")) {
    throw new TypeError("Campos de seguimiento inválidos");
  }

  const titulo = document.createElement("h2");
  // textContent conserva el payload como texto literal.
  titulo.textContent = publicCode;
  const enlace = document.createElement("a");
  enlace.textContent = `Ayuda para ${status}`;
  enlace.href = urlHttps(helpUrl);
  raiz.replaceChildren(titulo, enlace);
}
```

```bash
npm test -- src/seguridad/render-seguimiento.test.js
```

> **Trampa común:** Validar una URL con `valor.startsWith("https://")` o bloquear solo `"javascript:"` en vez de parsearla con `new URL()`: espacios iniciales, mayúsculas (`JaVaScRiPt:`) o caracteres de control eluden fácilmente comprobaciones ingenuas de cadenas.

#### Ejercicio verificable 1

En `renderSeguimiento(raiz, entrada)`, ¿qué ocurre si `entrada.helpUrl` vale `"javascript:alert(1)"` o `"http://ejemplo.com/ayuda"`?

**Respuesta esperada:** `urlHttps` parsea el valor con `new URL(valor, base)` y, al comprobar que `url.protocol !== "https:"`, lanza inmediatamente un `TypeError("Solo se permiten enlaces HTTPS")` antes de modificar el DOM con `raiz.replaceChildren(...)`.

</details>

### Tema 2: Memoria administrada no significa memoria infinita · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Explicar el modelo de *reachability* del recolector de basura de V8 y por qué un objeto DOM desconectado sigue ocupando memoria si un listener global lo retiene.
- Diseñar parejas simétricas de montaje y desmontaje (`mountSearch` → `unmount`) usando `AbortController` para retirar listeners y `unsubscribe()` para liberar suscripciones.
- Confirmar la ausencia de fugas comparando snapshots del heap en DevTools tras ciclos repetidos de montar y desmontar.

**Problema real:** Una SPA abierta durante toda una jornada laboral consume cientos de megabytes extra tras unas pocas horas porque cada visita a la vista de búsqueda registra un `window.addEventListener("keydown", ...)` que captura `root` en su closure y nunca se elimina al cambiar de ruta.

**Modelo mental:** El recolector de basura (GC) de V8 marca todo objeto alcanzable desde raíces globales (`window`, pila activa, temporizadores, listeners registrados): mientras `window` conserve una referencia a `onKeydown` y ese closure capture `root`, ni la vista ni su subárbol DOM pueden liberarse aunque ya se hayan quitado del documento; llamar a `controller.abort()` y `unsubscribe()` corta esos bordes del grafo de retención.

#### Conceptos clave
- **Reachability (alcanzabilidad):** Criterio del GC según el cual un objeto permanece en memoria mientras exista al menos un camino de referencias desde una raíz global hasta él.
- **Detached DOM node:** Nodo eliminado del árbol visible del documento que sigue retenido en memoria por una referencia JavaScript (como un closure o listener).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    ROOT["window: raíz"] --> LISTENER["listener"] --> CLOSURE["closure"] --> VIEW["vista removida"]
    UNMOUNT["unmount"] --> ABORT["abort / disconnect / unsubscribe"] -. "rompe retención" .-> LISTENER
```

1. **Cadena de retención desde una raíz global:** Aunque elimines el elemento visual del DOM, si `window` mantiene registrado un `listener` cuyo `closure` captura la vista o su contenedor `root`, el recolector de basura (GC) ve el objeto como alcanzable y jamás libera esa memoria.
2. **Corte explícito en `unmount`:** Al desmontar la vista, ejecutas `abort()` (con `AbortController`), `disconnect()` (para `ResizeObserver`/`IntersectionObserver`) o `unsubscribe()` en tu store.
3. **Efecto en el Garbage Collector:** Al romper el enlace entre `window` y el listener, la vista y su closure dejan de ser alcanzables desde ninguna raíz y V8 reclama su memoria en el siguiente ciclo de GC.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-lifecycle
cd ejemplo-lifecycle
npm init -y
npm install -D vitest
mkdir src test
```

```javascript
export function mountSearch(root, store, render) {
  const controller = new AbortController();
  const onKeydown = (event) => {
    if (event.key === "/") root.querySelector("input")?.focus();
  };
  window.addEventListener("keydown", onKeydown, { signal: controller.signal });
  const unsubscribe = store.subscribe(render);

  return function unmount() {
    // Rompe listener y suscripción que mantienen alcanzable esta vista.
    controller.abort();
    unsubscribe();
    root.replaceChildren();
  };
}
```

```bash
npm test -- src/lifecycle/mount-search.test.js
npm run dev
```

> **Trampa común:** Pasar una función anónima nueva a `removeEventListener` (que nunca coincide con la referencia original) u olvidar que `root.replaceChildren()` por sí solo no elimina listeners adjuntos a `window` ni suscripciones del `store`.

#### Ejercicio verificable 2

En `mountSearch(root, store, render)`, si eliminas `controller.abort()` de `unmount()` pero mantienes `root.replaceChildren()`, ¿por qué sigue existiendo una fuga de memoria y qué ocurre cuando el usuario pulsa la tecla `/` después de desmontar la vista?

**Respuesta esperada:** `window` mantiene vivo el listener `onKeydown`, cuyo closure retiene la referencia a `root` impidiendo que el GC la libere; además, cada pulsación de `/` sigue ejecutando `onKeydown` innecesariamente (acumulando una ejecución extra por cada vez que la vista se montó).

</details>

### Tema 3: Errores útiles sin convertir usuarios en sensores involuntarios · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Distinguir fallos operacionales recuperables (red caída, timeout) de defectos de programación y propagar contexto usando `new Error(..., { cause })`.
- Filtrar eventos de telemetría con una *allowlist* estricta (`camposPermitidos`) para correlacionar incidentes con `traceId` sin filtrar PII, tokens ni cuerpos HTTP.
- Evitar bucles infinitos de reporte usando una guardia de reentrada (`reportando`) y absorción silenciosa de errores dentro del propio reporter.

**Problema real:** Un fallo en el endpoint de telemetría dispara un error no capturado que vuelve a invocar al reporter de errores en bucle infinito saturando la red del cliente, mientras los logs enviados incluyen el objeto `headers` completo con el token `Authorization` y la dirección del destinatario.

**Modelo mental:** La observabilidad en producción sigue dos reglas de aislamiento: primero, construir el payload por *allowlist* explícita (`camposPermitidos`) para que ningún campo sensible nuevo se filtre por accidente; segundo, tratar el canal de telemetría como *best-effort* (`keepalive: true`, guardia `reportando` y `catch` que devuelve `undefined`) para que un fallo al reportar jamás rompa la recuperación de la UI.

#### Conceptos clave
- **Fallo operacional:** Error esperado en tiempo de ejecución (caída de red, HTTP 503, disco lleno) que la aplicación debe manejar y mostrar con recuperación clara.
- **Allowlist de telemetría:** Lista cerrada de campos no sensibles permitidos en el evento enviado, descartando cualquier otra propiedad por defecto.
- **`keepalive: true`:** Opción de `fetch` que permite completar una petición corta de telemetría incluso si el usuario cierra o abandona la pestaña en ese instante.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    FAILURE["fallo"] --> RECOVER{"¿la capa puede recuperar?"}
    RECOVER -->|"sí"| STATE["estado explícito + reintento controlado"]
    RECOVER -->|"no"| CAUSE["propagar con cause"] --> BOUNDARY["frontera UI"] --> EVENT["evento mínimo correlacionado"]
```

1. **Evaluación local de recuperación:** Ante un fallo, la primera decisión es si la capa actual puede recuperarse por sí misma (por ejemplo con un estado explícito de error en UI y un reintento controlado con límite).
2. **Propagación con contexto (`cause`):** Si esa capa no puede resolver el fallo, vuelve a lanzar un error de dominio preservando el error original en `{ cause }` hasta llegar a la frontera de UI.
3. **Telemetría mínima y segura:** La frontera muestra un mensaje útil al usuario y emite un evento correlacionado construido con *allowlist* de campos (sin filtrar tokens ni cabeceras) y aislado para que un fallo del reporter nunca dispare un bucle infinito.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-errores-privacidad
cd ejemplo-errores-privacidad
npm init -y
npm install -D vitest
mkdir src test
```

```javascript
const camposPermitidos = ["tipo", "version", "rutaLogica", "traceId", "duracionMs"];
let reportando = false;

export async function reportarError(datos, enviar = fetch) {
  if (reportando) return; // Evita un bucle si la propia telemetría falla.
  reportando = true;
  try {
    const evento = Object.fromEntries(
      camposPermitidos.flatMap((campo) => campo in datos ? [[campo, datos[campo]]] : []),
    );
    await enviar("/telemetria/errores", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(evento),
      keepalive: true,
    });
    return evento;
  } catch {
    return undefined; // La observabilidad no debe romper la recuperación de UI.
  } finally {
    reportando = false;
  }
}
```

```bash
npm test -- src/observabilidad/reportar-error.test.js
```

**Trampa común:** Usar una *denylist* (intentar borrar `password` o `token` de un objeto grande antes de enviarlo) en lugar de una *allowlist*: en cuanto el dominio añade un campo nuevo como `direccionEntrega` o `telefono`, la *denylist* lo filtra automáticamente a los logs de terceros.

#### Ejercicio verificable 3

En `reportarError(datos, enviar = fetch)`, si alguien pasa `{ tipo: "HTTP_500", traceId: "tr-9", token: "secret-123", direccion: "Calle 10" }` y `enviar` rechaza la promesa con un error de red, ¿qué campos intenta enviar y qué devuelve finalmente la función?

**Respuesta esperada:** Solo construye y envía `{ tipo: "HTTP_500", traceId: "tr-9" }` (descartando `token` y `direccion` por no estar en `camposPermitidos`), captura el rechazo en `catch`, devuelve `undefined` sin propagar el error y restablece `reportando = false` en `finally`.

</details>

### Tema 4: Compatibilidad, idioma y tiempo son requisitos de datos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Aplicar detección de capacidades (`"IntersectionObserver" in globalThis`) y mejora progresiva ofreciendo un fallback funcional cuando una API moderna no está presente.
- Formatear monedas e instantes UTC según `locale` y `timeZone` explícitos con `Intl.NumberFormat` e `Intl.DateTimeFormat` sin alterar el dato original.
- Explicar por qué moneda, zona horaria, segmentación Unicode y `prefers-reduced-motion` forman parte de los requisitos de datos y compatibilidad.

**Problema real:** Una aplicación concatena `"$" + entrega.costo` y llama a `new Date(iso).toLocaleString()` sin `timeZone`: un usuario en Estados Unidos ve pesos colombianos con signo `$` pareciendo dólares, y un operador que viaja de zona horaria ve horas de entrega desplazadas respecto a la ciudad de destino.

**Modelo mental:** Los datos del dominio almacenan valores canónicos independientes de la presentación (instante UTC ISO-8601, monto numérico + código ISO de moneda); la capa de presentación usa la API `Intl` (respaldada por tablas ICU del motor) para proyectar esos mismos datos según `{ locale, timeZone }`, mientras que la detección de capacidades (`in globalThis`) verifica la existencia real de la API en vez de adivinar por *user-agent*.

#### Conceptos clave
- **Feature detection:** Comprobación directa en tiempo de ejecución de si una API existe (`"IntersectionObserver" in globalThis`) antes de utilizarla.
- **API `Intl`:** Conjunto estándar de internacionalización en JavaScript (`NumberFormat`, `DateTimeFormat`, `Collator`, `Segmenter`) basado en reglas lingüísticas y regionales.
- **Instante UTC frente a fecha civil:** Un instante identifica un punto único en la línea temporal global; una fecha civil expresa día y hora local de calendario que requiere una zona horaria IANA para interpretarse sin ambigüedad.

#### LA ANALOGÍA
**Conceptos clave:** feature detection, progressive enhancement, polyfill, transpilation, browserslist, capability, locale, Intl, Unicode, zona horaria, instante, fecha civil, accesibilidad y reduced motion.

Detecta capacidades, no nombres de navegador. `if ('IntersectionObserver' in window)` expresa la dependencia; analizar user-agent es frágil. Diseña una función básica que opere con HTML y navegación normal y mejora cuando JavaScript o una API está disponible. Un polyfill implementa una API ausente; transpilar cambia sintaxis. Ninguno corrige APIs ni comportamientos que no se incluyeron deliberadamente.

No construyas moneda concatenando símbolos ni fechas separando strings. Locale define convenciones; moneda y zona horaria son datos distintos y obligatorios. Un instante UTC representa un punto temporal; “9:00 del 3 de marzo en Bogotá” es fecha civil más zona. Horarios de verano producen horas repetidas o inexistentes. Conserva instantes para eventos ocurridos y modela zona/regla para eventos futuros.

Unicode significa que longitud de código no siempre equivale a caracteres percibidos. No cortes nombres con `slice(0, 10)` asumiendo diez glifos. Usa `Intl.Segmenter` cuando la experiencia lo requiera. Ordenar texto con `<` tampoco sigue reglas lingüísticas; usa `Intl.Collator`.

La compatibilidad incluye preferencias y dispositivos: teclado, lectores, contraste, `prefers-reduced-motion`, touch y conexiones lentas. Presupuesto de bundle y carga progresiva son parte funcional para quien no puede descargar varios megabytes.

**Analogía:** traducir solo etiquetas es como cambiar los letreros de una estación sin adaptar horarios, moneda, orden alfabético ni accesos.

**¿Por qué es importante?** porque supuestos locales producen precios engañosos, fechas desplazadas y funciones inaccesibles aunque el código “pase” en la máquina del equipo.

**Casos de uso reales:** catálogo multimoneda, agenda internacional, navegador sin observer, usuario con movimiento reducido, nombres Unicode y conexión móvil lenta.

**Diagrama:**

```mermaid
flowchart LR
    BASE["HTML funcional"] --> DETECT["detectar capacidad"] --> ENHANCE["mejora opcional"]
    DATA["instante + zona / cantidad + moneda / texto + locale"] --> INTL["Intl"] --> PRESENT["presentación local"]
```

#### CÓMO FUNCIONA

1. **Mejora progresiva desde HTML funcional:** Construyes una base que funciona con HTML estándar, aplicas *feature detection* para comprobar si el navegador soporta una API avanzada y solo entonces activas la mejora opcional sin romper entornos más limitados.
2. **Datos canónicos separados de la presentación:** Guardas siempre valores neutros en dominio (instante UTC ISO-8601 + zona horaria, monto numérico + código ISO de moneda, texto + `locale`) en lugar de cadenas preformateadas.
3. **Proyección local con `Intl`:** La capa de presentación pasa esos datos por `Intl.DateTimeFormat` e `Intl.NumberFormat` con `locale` y `timeZone` explícitos para mostrar fechas, horas y monedas correctas para cada usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-locale-time
cd ejemplo-locale-time
npm init -y
mkdir src
```

```javascript
export function formatearSeguimiento(entrega, { locale, timeZone }) {
  const costo = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: entrega.moneda,
  }).format(entrega.costo);
  const actualizado = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeStyle: "short",
    timeZone,
  }).format(new Date(entrega.actualizadoEn));
  return { costo, actualizado };
}

export function observarConFallback(elemento, alVisible) {
  if (!("IntersectionObserver" in globalThis)) {
    alVisible(); // La función base permanece disponible sin mejora moderna.
    return () => {};
  }
  const observer = new IntersectionObserver(([entrada]) => {
    if (entrada.isIntersecting) alVisible();
  });
  observer.observe(elemento);
  return () => observer.disconnect();
}
```

```bash
npm test -- src/i18n/formatear-seguimiento.test.js
```

**Trampa común:** Omitir `timeZone` en `Intl.DateTimeFormat` asumiendo que todos los usuarios y servidores de CI comparten la misma zona horaria: el test pasa en la máquina local pero falla en CI (que suele correr en UTC) o muestra fechas del día anterior a usuarios en otras regiones.

#### Ejercicio verificable 4

En `observarConFallback(elemento, alVisible)`, ¿qué sucede cuando se ejecuta en un entorno antiguo o de pruebas donde `IntersectionObserver` no existe en `globalThis`?

**Respuesta esperada:** La comprobación `!("IntersectionObserver" in globalThis)` entra en la rama de fallback, invoca `alVisible()` de inmediato para que la funcionalidad base siga disponible y devuelve una función de limpieza vacía `() => {}` preservando el mismo contrato de retorno.

</details>

#### Endurecimiento de la SPA y verificación ECMAScript moderna

1. **Fechas y APIs modernas:** usa `Intl.DateTimeFormat` con zona explícita o `Temporal` (con polyfill donde el entorno aún no lo soporte nativamente) evitando mutar objetos `Date`.
2. **Endurecimiento de SPA:** valida con pruebas automatizadas que toda entrada de usuario se inserta con `textContent` (nunca `innerHTML` sin sanitizar), que el router aborta peticiones pendientes al cambiar de vista y que `localStorage` solo guarda preferencias no sensibles:

```bash
npm run lint
npm test
npm run build
```

3. **Ampliación recomendada:** agrega una política CSP sin `'unsafe-inline'` y mide la ausencia de fugas de listeners tras 20 cambios de ruta consecutivos.

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Datos no confiables y seguridad en el navegador**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **JavaScript en producción — seguridad, memoria y compatibilidad** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al copiar un objeto anidado con `{ ...usuario }`, modificar `copia.direccion.ciudad` altera también al original. Explica por qué la copia superficial falla aquí.

#### Procedimiento recomendado antes de programar (JavaScript en producción — seguridad, memoria y compatibilidad)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **JavaScript en producción — seguridad, memoria y compatibilidad** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **JavaScript en producción — seguridad, memoria y compatibilidad** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **JavaScript en producción — seguridad, memoria y compatibilidad** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **JavaScript en producción — seguridad, memoria y compatibilidad** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **JavaScript en producción — seguridad, memoria y compatibilidad** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **JavaScript en producción — seguridad, memoria y compatibilidad** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/javascript/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/javascript/12).
