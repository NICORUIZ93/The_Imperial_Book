# Módulo 7: HttpClient e interceptores

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **HttpClient e interceptores**, comprobando su comportamiento con pruebas reproducibles.

Aprende a consumir APIs REST en Angular con tipado seguro, integrar respuestas con signals sin suscripciones colgadas, centralizar autenticación y manejo de errores mediante interceptores funcionales y probar todo sin red usando `HttpTestingController`.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **HttpClient y peticiones tipadas con signals**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **HttpClient e interceptores**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **HttpClient e interceptores**.

**Ficha conceptual (las 5 preguntas clave para HttpClient e interceptores):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **HttpClient e interceptores** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **HttpClient e interceptores** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **HttpClient e interceptores** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **HttpClient e interceptores**. |


### Tema 1: HttpClient y peticiones tipadas con signals · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- configurar `provideHttpClient()` usando el transporte `fetch` moderno por defecto;
- tipar respuestas HTTP con interfaces TypeScript e integrarlas con `toSignal()`;
- verificar peticiones salientes en memoria usando `HttpTestingController` sin levantar servidor real.

**Conceptos clave:** `HttpClient`, `provideHttpClient`, `FetchBackend`, `HttpTestingController`

**Problema real:** Un servicio hace llamadas `fetch` dispersas sin tipado ni cancelación automática, y cada componente repite flags `cargando` y `error`. Al cambiar el nombre de un campo JSON, fallan pantallas en producción sin aviso previo.

**Modelo mental:** `HttpClient` es un servicio de mensajería tipado: declaras en `app.config.ts` la oficina central (`provideHttpClient()`) y cada método pide un sobre concreto (`get<Usuario[]>`) que luego puedes transformar directamente en un `signal` reactivo.

#### Conceptos clave
- **HttpTestingController:** Utilidad oficial de `@angular/common/http/testing` que intercepta peticiones reales de `HttpClient` en pruebas unitarias sin abrir sockets de red.

#### CÓMO FUNCIONA

En Angular moderno, `provideHttpClient()` registra `FetchBackend` por defecto sin requerir configuración extra para SSR. Cada llamada como `this.http.get<Usuario[]>('/api/usuarios')` devuelve un `Observable` frío que dispara la petición solo al suscribirse (o al enlazarlo con `toSignal()`).

```mermaid
flowchart LR
  S["UsuariosService (inject HttpClient)"] -->|"get&lt;Usuario[]&gt;"| T["HttpTestingController / FetchBackend"]
  T -->|"flush(datos) / Respuesta HTTP"| R["Signal / Observable tipado"]
```

```ts
// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient()],
};

// usuarios.service.ts
export interface Usuario { id: number; nombre: string; }

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private readonly http = inject(HttpClient);
  readonly usuarios = toSignal(this.http.get<Usuario[]>('/api/usuarios'), { initialValue: [] });
}
```

> **Trampa común:** Tipar `http.get<Usuario[]>()` no valida datos en tiempo de ejecución porque TypeScript desaparece al compilar. Para respuestas críticas externas, valida campos obligatorios antes de operar.

#### Checkpoint 1.1
¿Qué función registras en `app.config.ts` para habilitar `HttpClient` con transporte `fetch` moderno?

Respuesta: `provideHttpClient()` dentro del arreglo `providers` de `ApplicationConfig`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Prueba el servicio sin red
Configura `provideHttpClient()` junto con `provideHttpClientTesting()` en tu prueba unitaria, dispara la lectura del servicio y usa `httpTesting.expectOne('/api/usuarios').flush([...])` seguido de `httpTesting.verify()`.

#### Ejercicio verificable 1
Intermedio. ¿Qué controlador de `@angular/common/http/testing` intercepta peticiones de `HttpClient` en pruebas unitarias sin realizar tráfico real?

<details>
<summary>Ver solución comentada</summary>

`HttpTestingController` permite inspeccionar qué peticiones se emitieron (`expectOne`, `match`), simular respuestas (`flush`) o errores de red (`error`), y asegurar con `verify()` que no quedaron peticiones inesperadas.

</details>

**Respuesta esperada:** HttpTestingController

</details>

### Tema 2: Interceptores funcionales · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- escribir un interceptor funcional con firma `HttpInterceptorFn` sin clases boilerplate;
- clonar peticiones HTTP inmutables (`req.clone()`) para añadir el encabezado `Authorization`;
- probar con `HttpTestingController` que la cabecera viaja únicamente en rutas autorizadas.

**Conceptos clave:** `HttpInterceptorFn`, `req.clone()`, `Authorization`, `inmutabilidad`

**Problema real:** Veinte servicios distintos copian `headers: { Authorization: ... }` a mano en cada petición. Cuando cambia el esquema de token o hace falta refrescar sesión ante un `401`, hay que editar cuarenta archivos.

**Modelo mental:** Un interceptor es una garita de control en la salida de la autopista: cada petición (`HttpRequest`) es un sobre sellado que no se puede tachar a mano, así que la garita hace una copia (`req.clone()`) con el sello `Authorization` y la deja continuar (`next(authReq)`).

#### Conceptos clave
- **HttpInterceptorFn:** Función tipada `(req, next) => Observable<HttpEvent<unknown>>` que intercepta peticiones salientes y respuestas entrantes de `HttpClient`.

#### CÓMO FUNCIONA

```mermaid
flowchart LR
  C["Servicio llama http.get('/api/perfil')"] --> I["authInterceptor(req, next)"]
  I -->|"req.clone({ setHeaders })"| N["next(authReq)"]
  N --> S["Backend recibe Authorization"]
```

```ts
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/')) return next(req);
  const token = inject(AuthTokenStore).token();
  if (!token) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
```

> **Trampa común:** Nunca envíes el encabezado `Authorization` a URLs externas arbitrarias; restringe el interceptor a los prefijos propios de tu API (`/api/` o tu dominio).

#### Checkpoint 2.1
¿Por qué dentro de un `HttpInterceptorFn` debemos llamar a `req.clone(...)` en vez de modificar `req.headers` directamente?

Respuesta: Porque `HttpRequest` es inmutable; `req.clone()` crea una nueva instancia segura para el pipeline y evita mutaciones compartidas ante reintentos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Verifica la cabecera con HttpTestingController
Registra `provideHttpClient(withInterceptors([authInterceptor]))` en tu test, llama `/api/perfil` y verifica `expect(testReq.request.headers.get('Authorization')).toBe('Bearer ...')`.

#### Ejercicio verificable 2
Intermedio. ¿Qué método de `HttpRequest` crea una copia modificada con nuevos encabezados en un interceptor funcional?

<details>
<summary>Ver solución comentada</summary>

`req.clone(...)` genera un nuevo `HttpRequest` con las propiedades sobrescritas (`setHeaders`, `setParams`, `url`) respetando la inmutabilidad del flujo HTTP.

</details>

**Respuesta esperada:** req.clone()

</details>

### Tema 3: Orden de interceptores y manejo centralizado de errores · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- registrar múltiples interceptores en orden determinista mediante `withInterceptors([a, b])`;
- entender la ordenación bidireccional (petición en orden directo, respuesta/error en orden inverso);
- centralizar la captura de fallos `401`/`503` con `catchError` y re-lanzar errores tipados hacia la UI.

**Conceptos clave:** `withInterceptors`, `catchError`, `HttpErrorResponse`, `pipeline`

**Problema real:** Un equipo registra el interceptor de logging antes que el de autenticación y descubre que en los logs aparece el error sin saber qué usuario lanzó la petición ni en qué orden se ejecutaron las transformaciones de respuesta.

**Modelo mental:** `withInterceptors([A, B])` es una cebolla de dos capas: al salir hacia la red entras primero por A y luego por B; al volver con la respuesta o el error sales primero por B y luego por A.

#### Conceptos clave
- **withInterceptors:** Función de configuración para `provideHttpClient()` que encadena un arreglo ordenado de `HttpInterceptorFn` sobre todas las peticiones de `HttpClient`.

#### CÓMO FUNCIONA

```mermaid
flowchart LR
  A["1. authInterceptor (req)"] --> B["2. errorInterceptor (req)"]
  B --> S["Red / Servidor"]
  S --> B2["3. errorInterceptor (res / catchError)"]
  B2 --> A2["4. authInterceptor (res)"]
```

```ts
export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const mensaje = err.status === 0
        ? 'Sin conexión con el servidor'
        : `Error HTTP ${err.status}`;
      return throwError(() => new Error(mensaje));
    }),
  );
```

**Trampa común:** No uses interceptores para mostrar `alert()` directamente desde lógica de red; transforma el error en un contrato claro y deja que la capa de UI decida cómo presentarlo.

#### Checkpoint 3.1
Con `withInterceptors([primero, segundo])`, ¿qué interceptor procesa primero la **respuesta** cuando vuelve del servidor?

Respuesta: `segundo` procesa la respuesta antes que `primero` (orden LIFO en el retorno).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Registra la cadena completa en `app.config.ts`
Configura `provideHttpClient(withInterceptors([authInterceptor, errorInterceptor]))` y verifica con dos interceptores espía en test unitario el orden `[ 'auth-req', 'err-req', 'err-res', 'auth-res' ]`.

#### Resumen
- `provideHttpClient()` usa `fetch` por defecto en Angular moderno.
- `HttpInterceptorFn` + `req.clone()` centraliza cabeceras sin duplicar código.
- `withInterceptors([...])` garantiza orden predecible en peticiones, respuestas y errores.

#### Ejercicio verificable 3
Intermedio. ¿Qué función pasas dentro de `provideHttpClient(...)` para registrar interceptores funcionales en un orden específico?

<details>
<summary>Ver solución comentada</summary>

`withInterceptors([interceptorA, interceptorB])` configura la cadena funcional de interceptores dentro de `provideHttpClient(...)`.

</details>

**Respuesta esperada:** withInterceptors

#### En el trabajo
Centralizar autenticación, encabezados de correlación (`X-Request-Id`) y traducción de `HttpErrorResponse` en interceptores probados con `HttpTestingController` elimina código repetido y evita regresiones silenciosas en cada pantalla.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **HttpClient y peticiones tipadas con signals**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **HttpClient e interceptores** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un componente se suscribe manualmente a un `Observable` HTTP/intervalo sin `takeUntilDestroyed()` y al navegar fuera sigue ejecutándose en segundo plano. ¿Qué fuga produce y cómo la evitas?

#### Procedimiento recomendado antes de programar (HttpClient e interceptores)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **HttpClient e interceptores** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **HttpClient e interceptores** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **HttpClient e interceptores** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **HttpClient e interceptores** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Angular moderno, los componentes *standalone* usan Signals (`signal`, `computed`, `effect`) o RxJS con flujo unidireccional, inyección de dependencias mediante `inject()` y detección de cambios granular sin mutaciones ocultas.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta `ng test` / prueba unitaria verificando que las señales actualicen la vista y no queden suscripciones abiertas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **HttpClient e interceptores** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **HttpClient e interceptores** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/angular/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/angular/8).
