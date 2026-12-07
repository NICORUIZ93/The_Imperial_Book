# Módulo 16: Proyecto integrador — aplicación standalone completa

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto integrador — aplicación standalone completa**, comprobando su comportamiento con pruebas reproducibles.

Cada tema verifica su garantía con pruebas de integración reales: `RouterTestingHarness` oficial de Angular navegando rutas realmente protegidas, la identidad singleton real de un store inyectado en dos componentes distintos, y `HttpTestingController` real interceptando la petición HTTP genuina de `TareasStore`.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Estructura del proyecto integrador**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto integrador — aplicación standalone completa**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto integrador — aplicación standalone completa**.

**Ficha conceptual (las 5 preguntas clave para Proyecto integrador — aplicación standalone completa):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto integrador — aplicación standalone completa** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto integrador — aplicación standalone completa** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto integrador — aplicación standalone completa** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto integrador — aplicación standalone completa**. |


### Tema 1: Estructura del proyecto integrador · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- estructurar una aplicación Angular standalone por features (`tareas/` y `auth/`) manteniendo `app.routes.ts` y `app.config.ts` como capa de composición;
- conectar dominios independientes a través de contratos explícitos (`CanActivateFn` e interceptores HTTP) sin crear dependencias ocultas;
- comprobar mediante `RouterTestingHarness` que el guard de `auth/` controla la navegación real hacia las rutas de `tareas/`.

**Problema real:** En aplicaciones organizadas por tipo de archivo (`components/`, `services/`, `guards/`), los componentes de tareas terminan importando lógica interna de autenticación; al cambiar la forma de guardar la sesión, se rompen decenas de archivos y pruebas unitarias en dominios que no deberían enterarse.

**Modelo mental:** Cada carpeta de feature (`tareas/`, `auth/`) funciona como un departamento autónomo con su propia lógica interna; la raíz de la aplicación (`app.routes.ts`, `app.config.ts`) solo conecta sus puertas públicas (rutas exportadas, guards e interceptores) mediante contratos explícitos.

#### Conceptos clave
- **Arquitectura por feature:** Organización del código fuente según dominios funcionales del negocio (`tareas/`, `auth/`) agrupando componentes, rutas y stores propios en un mismo subárbol.
- **Punto de integración explícito:** Interfaz pública reducida (como un arreglo `Routes`, un `CanActivateFn` o un `HttpInterceptorFn`) mediante la cual dos features colaboran sin acoplarse a detalles privados.
- **RouterTestingHarness:** Utilidad oficial de `@angular/router/testing` que ejecuta navegaciones reales dentro de `TestBed`, evaluando guards, resolvers y lazy loading, y entrega la instancia del componente activado.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con RouterTestingHarness (la utilidad oficial de test de router de Angular) navegando realmente entre rutas, que la separación tareas/ / auth/ funciona como puntos de integración explícitos: el guard de auth/ bloquea o permite el acceso a las rutas de tareas/ según el estado real de sesión.**

#### LA ANALOGÍA
**Conceptos clave:** organización por feature, separación entre `tareas/` y `auth/`, `RouterTestingHarness`.

Siguiendo el principio de organización por feature estudiado en el Módulo 8, el proyecto integrador se estructura en dos features principales claramente separadas: `tareas/`, que agrupa todo lo relacionado con la gestión de tareas (`tarea-lista.ts` para listar, `tarea-detalle.ts` para ver/editar una tarea individual, `tareas.store.ts` como store centralizado de estado, y `tareas.routes.ts` con las rutas específicas de esta feature), y `auth/`, que agrupa todo lo relacionado con autenticación (`auth.guard.ts` como guard funcional de protección de rutas, `auth.interceptor.ts` como interceptor de autenticación HTTP, y `auth.service.ts` como servicio de estado de sesión).

`app.routes.ts` y `app.config.ts` permanecen en la raíz de `src/app/`, actuando como el punto de composición donde se ensamblan las rutas y providers de cada feature individual (mediante `loadChildren` o composición directa de arreglos de rutas, Módulo 4), sin que la raíz de la aplicación necesite conocer los detalles internos de implementación de cada feature, solo su punto de integración público (las rutas que expone, los providers globales que requiere).

Esta separación clara entre `tareas/` y `auth/` refleja además una separación de responsabilidades a nivel de dominio: `auth/` se preocupa exclusivamente por quién es el usuario actual y si tiene permiso para acceder a ciertas rutas, mientras que `tareas/` se preocupa exclusivamente por la lógica de negocio de gestión de tareas en sí, comunicándose entre sí solo a través de puntos de integración explícitos (el guard consultando el estado de autenticación, el interceptor agregando el token a las peticiones de tareas), sin que la lógica de tareas necesite conocer los detalles internos de cómo funciona la autenticación.

**Analogía:** la estructura del proyecto integrador es como un edificio con departamentos claramente delimitados (tareas, autenticación), cada uno con su propia responsabilidad interna bien definida, comunicándose entre sí únicamente a través de puertas y protocolos explícitos (el guard, el interceptor), sin que un departamento necesite conocer el funcionamiento interno completo del otro.

**Diagrama:**

```
┌── src/app/tareas/ ──────────────────┐   ┌── src/app/auth/ ─────────────────┐
│  tarea-lista.ts                     │   │  auth.guard.ts                   │
│  tarea-detalle.ts                   │   │  auth.interceptor.ts             │
│  tareas.store.ts  (signals+computed)│   │  auth.service.ts                 │
│  tareas.routes.ts                   │   └───────────────────────────────────┘
└──────────────────────────────────────┘
┌── src/app/ (raiz) ───────────────────┐
│  app.routes.ts   (compone ambas)     │
│  app.config.ts                       │
└───────────────────────────────────────┘
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás confirmar, con `RouterTestingHarness` (la utilidad oficial de test de router de Angular) navegando realmente entre rutas, que la separación `tareas/` / `auth/` funciona como puntos de integración explícitos: el guard de `auth/` bloquea o permite el acceso a las rutas de `tareas/` según el estado real de sesión.

**Conocimiento previo:** Módulo 4 de este track (routing y guards); Módulo 8 (organización por feature).

> **Trampa común:** Inyectar `AuthService` directamente dentro de `TareasStore` o en cada componente de vista para comprobar sesión a mano rompe el desacoplamiento por feature y deja huecos si alguien entra por una ruta hija nueva sin pasar por ese componente.

#### Ejercicio verificable 1
Avanzado. ¿Qué utilidad oficial de `@angular/router/testing` permite ejecutar navegaciones reales en `TestBed` para comprobar que el guard de `auth/` protege o redirige el acceso a las rutas de `tareas/`?

<details>
<summary>Ver solución comentada</summary>

`RouterTestingHarness` levanta el router configurado en `TestBed` (junto con `provideRouter(...)`), dispara una navegación real hacia la URL deseada evaluando `canActivate` y `loadChildren`, y permite verificar tanto el componente renderizado como la ruta final tras una redirección.

</details>

**Respuesta esperada:** RouterTestingHarness

</details>

### Tema 2: Integrando routing, store y formularios · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- centralizar el estado de una feature en un store basado en signals (`TareasStore`) registrado como singleton con `providedIn: 'root'`;
- exponer señales de solo lectura (`.asReadonly()`) y métodos públicos de mutación para evitar escrituras descontroladas desde plantillas o formularios;
- demostrar en `TestBed` que dos componentes distintos (`ListaComponent` y `DetalleComponent`) reciben exactamente la misma instancia del store.

**Problema real:** Un equipo declara `providers: [TareasStore]` dentro del decorador `@Component` de la vista de lista y también en la vista de detalle; al agregar una tarea en una pantalla, la otra no se entera porque Angular creó dos instancias independientes en memoria.

**Modelo mental:** Un store con `@Injectable({ providedIn: 'root' })` vive en el inyector raíz como una única pizarra compartida: todas las rutas leen de la misma pizarra en modo solo lectura (`asReadonly()`) y cualquier cambio viaja a través de métodos explícitos del store.

#### Conceptos clave
- **providedIn: 'root':** Opción de `@Injectable` que registra el servicio en el `EnvironmentInjector` raíz como singleton único y habilita el tree-shaking si ninguna ruta o componente lo inyecta.
- **Signal.asReadonly():** Método de `WritableSignal` que retorna una vista `Signal<T>` sin acceso a `.set()` ni `.update()`.
- **Identidad referencial en TestBed (`toBe`):** Comprobación estricta (`===`) de que dos referencias obtenidas desde componentes distintos apuntan exactamente al mismo objeto en memoria.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, inyectando TareasStore desde dos componentes distintos dentro del mismo TestBed, que Angular entrega la MISMA instancia singleton a ambos (gracias a providedIn: 'root'), garantizando que ambos vean siempre el mismo estado consistente sin sincronización manual.**

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  G["auth.guard.ts CanActivateFn"] -->|protege| R["tareas.routes.ts loadComponent lazy"]
  S["tareas.store.ts"] -->|consumido por| L["tarea-lista.ts"]
  S -->|consumido por| D["tarea-detalle.ts"]
  F["formulario reactivo"] -->|store.metodoPublico| S
```

1. **Protección y carga perezosa en el enrutador:** Al entrar a la sección de tareas, el guard funcional `CanActivateFn` (`auth.guard.ts`) valida el acceso antes de activar `tareas.routes.ts` y descargar el componente mediante `loadComponent`.
2. **Fuente única compartida (`TareasStore`):** Al declararse con `@Injectable({ providedIn: 'root' })`, tanto `tarea-lista.ts` como `tarea-detalle.ts` reciben exactamente la misma instancia singleton del store y leen sus señales en modo solo lectura (`asReadonly()`).
3. **Mutaciones encapsuladas desde el formulario:** Cuando el formulario reactivo envía cambios, no altera el estado directamente: invoca un método público del store, actualizando los signals una sola vez para que ambas vistas reflejen el cambio al instante.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p src/app/tareas
```

```ts
// src/app/tareas/tareas.store.ts
import { Injectable, signal } from '@angular/core';

export interface Tarea { id: number; titulo: string; completada: boolean; }

@Injectable({ providedIn: 'root' })
export class TareasStore {
  private tareas = signal<Tarea[]>([]);
  todas = this.tareas.asReadonly();

  agregar(titulo: string) {
    this.tareas.update((actuales) => [...actuales, { id: actuales.length + 1, titulo, completada: false }]);
  }
}
```

```ts
// src/app/tareas/tareas-store-compartido.spec.ts
import { TestBed } from '@angular/core/testing';
import { Component, inject } from '@angular/core';
import { TareasStore } from './tareas.store';

@Component({ selector: 'app-lista', standalone: true, template: `` })
class ListaComponent {
  store = inject(TareasStore);
}

@Component({ selector: 'app-detalle', standalone: true, template: `` })
class DetalleComponent {
  store = inject(TareasStore);
}

describe('TareasStore como singleton compartido', () => {
  it('dos componentes distintos reciben la MISMA instancia del store', () => {
    TestBed.configureTestingModule({ imports: [ListaComponent, DetalleComponent] });

    const fixtureLista = TestBed.createComponent(ListaComponent);
    const fixtureDetalle = TestBed.createComponent(DetalleComponent);

    expect(fixtureLista.componentInstance.store).toBe(fixtureDetalle.componentInstance.store);
  });

  it('una actualizacion desde un componente se refleja en el otro sin sincronizacion manual', () => {
    TestBed.configureTestingModule({ imports: [ListaComponent, DetalleComponent] });

    const fixtureLista = TestBed.createComponent(ListaComponent);
    const fixtureDetalle = TestBed.createComponent(DetalleComponent);

    fixtureDetalle.componentInstance.store.agregar('Revisar entrega PED-001');

    expect(fixtureLista.componentInstance.store.todas()).toHaveLength(1);
    expect(fixtureLista.componentInstance.store.todas()[0].titulo).toBe('Revisar entrega PED-001');
  });
});
```

```bash
npx ng test --watch=false
```

```ts
@Injectable({ providedIn: '____' })
export class TareasStore { /* ... */ }
```

> **Trampa común:** Añadir `providers: [TareasStore]` dentro del `@Component` de `ListaComponent` o `DetalleComponent` crea una instancia local independiente y rompe la sincronización compartida entre rutas.

#### Ejercicio verificable 2
Avanzado. En el fragmento `@Injectable({ providedIn: '____' })`, ¿qué valor garantiza que `ListaComponent` y `DetalleComponent` compartan exactamente la misma instancia singleton de `TareasStore`, y qué matcher de test verifica esa identidad?

<details>
<summary>Ver solución comentada</summary>

`providedIn: 'root'` registra el servicio en el inyector raíz de la aplicación. En el test, `toBe(...)` compara identidad referencial estricta (`===`), demostrando que ambos componentes recibieron la misma instancia en memoria y no copias equivalentes.

</details>

**Respuesta esperada:** 'root' (verificado con toBe)

</details>

### Tema 3: TareasStore — combinando signals, computed y HttpClient · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- integrar peticiones HTTP de `HttpClient` dentro de un store reactivo actualizando señales de datos y carga (`items`, `cargando`);
- derivar colecciones filtradas como `pendientes` mediante `computed()` sin mantener listas paralelas sincronizadas a mano;
- probar `TareasStore.cargar()` sin red real usando `provideHttpClientTesting()` y `HttpTestingController`.

**Problema real:** Un servicio guarda por separado `tareas` y `pendientes` en dos arrays o dos signals distintos; cuando llegan nuevos datos del backend o falla una petición, una lista queda desincronizada o el indicador `cargando` permanece en `true` para siempre.

**Modelo mental:** El store guarda únicamente el estado fuente mínimo (`items` y `cargando`), deja que `HttpClient` actualice `items` tras cada respuesta o apague `cargando` en el error, y delega todas las vistas derivadas (`pendientes`) a `computed()`.

#### Conceptos clave
- **Estado derivado (`computed()`):** Señal de solo lectura memoizada que calcula su resultado a partir de otras señales y solo se recalcula cuando cambia alguna dependencia leída.
- **provideHttpClientTesting():** Función de `@angular/common/http/testing` que sustituye el transporte real de `HttpClient` por un controlador en memoria dentro de `TestBed`.
- **httpMock.verify():** Método de `HttpTestingController` que comprueba al finalizar el test que no quedaron peticiones HTTP abiertas ni inesperadas sin responder.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con HttpTestingController real (la utilidad oficial de Angular para interceptar peticiones HTTP en tests), que TareasStore.cargar() realiza realmente la petición GET esperada y que pendientes deriva correctamente su valor mediante computed() a partir de los datos recibidos.**

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás confirmar, con `HttpTestingController` real (la utilidad oficial de Angular para interceptar peticiones HTTP en tests), que `TareasStore.cargar()` realiza realmente la petición GET esperada y que `pendientes` deriva correctamente su valor mediante `computed()` a partir de los datos recibidos.

**Conocimiento previo:** Módulo 7 de este track (HttpClient); Temas 1-2 de este módulo.

#### Implementación paso a paso

```ts
// src/app/tareas/tareas.store.ts
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

export interface Tarea {
  id: number;
  titulo: string;
  hecha: boolean;
}

@Injectable({ providedIn: 'root' })
export class TareasStore {
  private readonly http = inject(HttpClient);
  private readonly items = signal<Tarea[]>([]);
  readonly cargando = signal(false);

  readonly tareas = this.items.asReadonly();
  readonly pendientes = computed(() => this.items().filter((t) => !t.hecha));

  cargar(): void {
    this.cargando.set(true);
    this.http.get<Tarea[]>('/api/tareas').subscribe({
      next: (data) => {
        this.items.set(data);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}
```

```ts
// src/app/tareas/tareas.store.spec.ts
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TareasStore } from './tareas.store';

describe('TareasStore', () => {
  it('carga tareas por HTTP GET y deriva pendientes con computed()', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const store = TestBed.inject(TareasStore);
    const httpMock = TestBed.inject(HttpTestingController);

    store.cargar();
    const req = httpMock.expectOne('/api/tareas');
    expect(req.request.method).toBe('GET');

    req.flush([
      { id: 1, titulo: 'Configurar CI', hecha: true },
      { id: 2, titulo: 'Validar pruebas', hecha: false },
    ]);

    expect(store.pendientes().length).toBe(1);
    expect(store.pendientes()[0].id).toBe(2);
    httpMock.verify();
  });
});
```

**Trampa común:** Olvidar apagar `this.cargando.set(false)` dentro del manejador `error` de `subscribe()` deja la interfaz bloqueada mostrando un spinner infinito si el endpoint devuelve `500` o falla la red.

#### Ejercicio verificable 3
Avanzado. En la prueba de `TareasStore`, ¿qué secuencia de llamadas sobre `HttpTestingController` intercepta la petición a `/api/tareas`, inyecta la respuesta simulada y valida que no quedaron peticiones pendientes?

<details>
<summary>Ver solución comentada</summary>

Primero `httpMock.expectOne('/api/tareas')` captura la única petición esperada y expone el `TestRequest`; luego `req.flush([...])` entrega el arreglo de tareas simulado haciendo que `items` y `computed()` (`pendientes`) se actualicen; por último `httpMock.verify()` confirma que no hubo peticiones adicionales sin atender.

</details>

**Respuesta esperada:** expectOne, flush y verify()

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Estructura del proyecto integrador**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto integrador — aplicación standalone completa** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un componente se suscribe manualmente a un `Observable` HTTP/intervalo sin `takeUntilDestroyed()` y al navegar fuera sigue ejecutándose en segundo plano. ¿Qué fuga produce y cómo la evitas?

#### Procedimiento recomendado antes de programar (Proyecto integrador — aplicación standalone completa)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto integrador — aplicación standalone completa** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto integrador — aplicación standalone completa** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Proyecto integrador — aplicación standalone completa** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Proyecto integrador — aplicación standalone completa** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Angular moderno, los componentes *standalone* usan Signals (`signal`, `computed`, `effect`) o RxJS con flujo unidireccional, inyección de dependencias mediante `inject()` y detección de cambios granular sin mutaciones ocultas.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta `ng test` / prueba unitaria verificando que las señales actualicen la vista y no queden suscripciones abiertas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Proyecto integrador — aplicación standalone completa** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Proyecto integrador — aplicación standalone completa** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 15](/curso/angular/15) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **angular**.
