# Módulo 3: Servicios e inyección de dependencias

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Servicios e inyección de dependencias**, comprobando su comportamiento con pruebas reproducibles.

Cada tema verifica su garantía con comparaciones reales de identidad de objeto (`toBe`) y errores genuinos de Angular: el singleton real de `providedIn: 'root'`, el error real `NG0203` al usar `inject()` fuera de contexto, la jerarquía real de inyectores con overrides a nivel de componente, y `NG0201` (*No provider found*) real al faltar un `InjectionToken`.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **@Injectable y providedIn: root**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Servicios e inyección de dependencias**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **Servicios e inyección de dependencias**.

**Ficha conceptual (las 5 preguntas clave para Servicios e inyección de dependencias):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Servicios e inyección de dependencias** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Servicios e inyección de dependencias** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **Servicios e inyección de dependencias** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Servicios e inyección de dependencias**. |


### Tema 1: @Injectable y providedIn: root · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Comprobar mediante identidad de referencia (`toBe`) que `providedIn: 'root'` entrega la misma instancia de `TareasService` a múltiples componentes independientes.
- Explicar cómo `providedIn: 'root'` habilita el *tree-shaking* para descartar servicios no referenciados del bundle final.
- Compartir estado reactivo con signals desde un servicio raíz sin sincronización manual ni `EventEmitter` entre componentes hermanos.

**Problema real:** En un panel de pedidos, `ComponenteA` agrega el pedido `PED-001` y `ComponenteB` sigue mostrando la lista vacía porque alguien registró `TareasService` dentro del array `providers` de cada componente en lugar de usar `providedIn: 'root'`, creando dos instancias desconectadas con señales separadas.

**Modelo mental:** `providedIn: 'root'` registra una fábrica perezosa (*lazy*) en el `EnvironmentInjector` raíz de la aplicación: la instancia no se crea al arrancar, sino en el primer `inject(TareasService)`, y a partir de ese momento cualquier componente o servicio del árbol recibe exactamente la misma referencia en memoria.

#### Conceptos clave
- **`@Injectable({ providedIn: 'root' })`:** Decorador que registra el servicio en el inyector raíz de la aplicación de forma *tree-shakeable*, garantizando un singleton global.
- **Identidad de referencia (`toBe`):** Comprobación en tests que verifica que dos variables apuntan al mismo objeto exacto en memoria y no a dos copias con el mismo contenido.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A["ComponenteA inject(TareasService)"] --> S["UNA instancia raiz (providedIn: root)"]
  B["ComponenteB inject(TareasService)"] --> S
  C["ComponenteC inject(TareasService)"] --> S
```

1. **Registro perezoso en el inyector raíz:** Decorar `TareasService` con `@Injectable({ providedIn: 'root' })` lo registra en el `EnvironmentInjector` global sin crear la instancia hasta que alguien la solicite por primera vez (y permitiendo *tree-shaking* si nadie lo usa).
2. **Resolución compartida en toda la aplicación:** Cuando `ComponenteA`, `ComponenteB` y `ComponenteC` ejecutan `inject(TareasService)`, Angular devuelve exactamente la misma referencia en memoria.
3. **Estado sincronizado sin cableado extra:** Cualquier cambio hecho mediante `agregar()` sobre el signal interno del servicio se refleja instantáneamente en los tres componentes sin emitir eventos en cadena.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```ts
@Injectable({ providedIn: 'root' }) // singleton de toda la app, tree-shakeable
export class TareasService {
  private tareas = signal<Tarea[]>([]);
  readonly lista = this.tareas.asReadonly();
  agregar(tarea: Tarea) { this.tareas.update(l => [...l, tarea]); }
}
```

```bash
mkdir demo-di
cd demo-di
npx -y @angular/cli@22 new . --standalone --style=css --routing=false --skip-git --defaults
```

```ts
// src/app/tareas.service.ts
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TareasService {
  private tareas = signal<string[]>([]);
  readonly lista = this.tareas.asReadonly();
  agregar(titulo: string) {
    this.tareas.update((l) => [...l, titulo]);
  }
}
```

```ts
// src/app/tareas.service.spec.ts
import { TestBed } from '@angular/core/testing';
import { Component, inject } from '@angular/core';
import { TareasService } from './tareas.service';

@Component({ selector: 'app-a', standalone: true, template: `` })
class ComponenteA {
  servicio = inject(TareasService);
}

@Component({ selector: 'app-b', standalone: true, template: `` })
class ComponenteB {
  servicio = inject(TareasService);
}

describe('providedIn: root garantiza un singleton real', () => {
  it('dos componentes distintos reciben la MISMA instancia del servicio', () => {
    TestBed.configureTestingModule({ imports: [ComponenteA, ComponenteB] });

    const fixtureA = TestBed.createComponent(ComponenteA);
    const fixtureB = TestBed.createComponent(ComponenteB);

    expect(fixtureA.componentInstance.servicio).toBe(fixtureB.componentInstance.servicio);
  });

  it('un cambio desde un componente es visible desde el otro, sin sincronizacion manual', () => {
    TestBed.configureTestingModule({ imports: [ComponenteA, ComponenteB] });

    const fixtureA = TestBed.createComponent(ComponenteA);
    const fixtureB = TestBed.createComponent(ComponenteB);

    fixtureA.componentInstance.servicio.agregar('PED-001');

    expect(fixtureB.componentInstance.servicio.lista()).toEqual(['PED-001']);
  });
});
```

```bash
npx ng test --watch=false
```

> **Trampa común:** Volver a declarar `providers: [TareasService]` en un `@Component` que ya consume un servicio `providedIn: 'root'` provoca silenciosamente una segunda instancia aislada: la app compila sin errores, pero las mutaciones en `agregar()` dejan de reflejarse en los demás componentes.

#### Ejercicio verificable 1

En `tareas.service.spec.ts`, si añades `providers: [TareasService]` únicamente al decorador de `ComponenteB`, ¿qué ocurre con los dos tests de la suite (`toBe` y `toEqual(['PED-001'])`)?

**Respuesta esperada:** Ambos tests fallan: `fixtureA.componentInstance.servicio` apunta a la instancia raíz y `fixtureB.componentInstance.servicio` apunta a una instancia nueva creada por el inyector de `ComponenteB`, por lo que `toBe` falla y `fixtureB.componentInstance.servicio.lista()` devuelve `[]` en lugar de `['PED-001']`.

</details>

### Tema 2: inject() frente a inyección por constructor · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Reproducir el error real `NG0203` al invocar `inject()` desde una función ordinaria fuera de un contexto de inyección.
- Distinguir cuándo es válido usar `inject()` (constructores, inicializadores de campos de clase, guards, interceptores y `runInInjectionContext`) frente a la inyección por constructor.
- Escribir funciones de composición reutilizables que resuelven dependencias con `inject()` sin requerir una clase con constructor.

**Problema real:** Un equipo refactoriza la lógica de carga hacia una función helper `obtenerServicioFueraDeContexto()` llamada dentro de un manejador `(click)` o de un `setTimeout`, y la aplicación revienta en tiempo de ejecución con `NG0203: inject() must be called from an injection context` aunque TypeScript compiló sin advertencias.

**Modelo mental:** Angular mantiene una referencia interna global al inyector activo solo mientras construye una clase, evalúa un guard/interceptor o ejecuta `runInInjectionContext`; `inject()` lee esa ranura temporal, por lo que llamarlo después (en callbacks asíncronos o eventos del DOM) encuentra la ranura vacía y lanza `NG0203`.

#### Conceptos clave
- **Contexto de inyección:** Ventana síncrona durante la cual Angular expone un inyector activo para resolver llamadas a `inject()` (constructor, inicialización de campos, fábricas de providers, guards e interceptores funcionales).
- **`NG0203`:** Código de error de ejecución de Angular que indica que `inject()` se invocó sin un inyector activo en la pila de llamadas.
- **`runInInjectionContext`:** Utilidad de `@angular/core` (y `TestBed.runInInjectionContext` en tests) que ejecuta un callback otorgándole temporalmente un inyector válido.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con el error real NG0203 de Angular, que inject() requiere un contexto de inyección activo, mientras la inyección por constructor está limitada exclusivamente a clases con constructor — la razón real por la que inject() es la única opción viable en guards e interceptores funcionales.**

#### REGLA PRÁCTICA
Usa inyección por constructor cuando ya estás dentro de una clase (es la opción más explícita); usa `inject()` cuando necesites inyectar fuera de un constructor —campo de clase, guard funcional, interceptor funcional— porque ahí la inyección por constructor simplemente no existe como opción. Fuera de un contexto de inyección válido, `inject()` falla con NG0203; no lo llames desde una función ordinaria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌── constructor(private s: Servicio) ┐  SOLO dentro de una clase con constructor
└──────────────────────────────────────┘  siempre tiene contexto valido (Angular lo provee)
┌── inject(Servicio) ─────────────────┐  funciona en constructor, campo de clase,
└──────────────────────────────────────┘  guard funcional... pero fuera de eso: NG0203
```

```ts
@Component({ /* ... */ })
export class ListaTareas {
  private servicio = inject(TareasService); // más conciso, funciona en cualquier contexto de inyección
  tareas = this.servicio.lista;
}
```

```bash
mkdir -p src/app
```

```ts
// src/app/inject-fuera-de-contexto.ts
import { inject } from '@angular/core';
import { TareasService } from './tareas.service';

// funcion ORDINARIA, sin contexto de inyeccion: NO es un guard, NO es un constructor
export function obtenerServicioFueraDeContexto() {
  return inject(TareasService);
}
```

```ts
// src/app/inject-fuera-de-contexto.spec.ts
import { obtenerServicioFueraDeContexto } from './inject-fuera-de-contexto';

describe('inject() fuera de contexto de inyeccion', () => {
  it('lanza el error real NG0203 al invocarse sin contexto valido', () => {
    expect(() => obtenerServicioFueraDeContexto()).toThrowError(/NG0203|injection context/i);
  });
});
```

```bash
npx ng test --watch=false
```

> **Trampa común:** Llamar a `inject(TareasService)` dentro de un método invocado por un evento `(click)` o después de un `await` en una función `async`: tras el primer `await`, el contexto de inyección síncrono ya se cerró y Angular lanza `NG0203`. Resuelve todas las dependencias antes del primer `await` o en campos de clase.

#### Ejercicio verificable 2

En `inject-fuera-de-contexto.spec.ts`, ¿qué tendrías que envolver alrededor de `obtenerServicioFueraDeContexto()` dentro del test para que deje de lanzar `NG0203` y devuelva la instancia real de `TareasService`?

**Respuesta esperada:** Envolver la llamada con `TestBed.runInInjectionContext(() => obtenerServicioFueraDeContexto())`, que activa temporalmente el inyector de `TestBed` durante la ejecución síncrona de la función y devuelve la instancia singleton de `TareasService`.

</details>

### Tema 3: Jerarquía de inyectores · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Comprobar en un test real que un servicio declarado en `providers` de un `@Component` crea una instancia distinta a la instancia raíz (`not.toBe(raiz)`).
- Trazar el orden de resolución jerárquica de Angular desde el inyector de elemento más cercano hacia el inyector de ruta y el inyector raíz.
- Decidir cuándo aislar estado por instancia de componente (como un contador de intentos local) frente a compartir estado global.

**Problema real:** Dos formularios de verificación en la misma pantalla comparten un `ContadorIntentosService` provisto solo en `root`; cuando el usuario agota los intentos en el primer formulario, el segundo también aparece bloqueado porque ambos leen el mismo `signal(0)` en lugar de aislar el proveedor en cada componente.

**Modelo mental:** Los inyectores de Angular forman un árbol paralelo al árbol de componentes y rutas (`ElementInjector` -> `EnvironmentInjector` de ruta -> `root`). Cuando un componente llama a `inject(Token)`, Angular sube nodo por nodo desde el propio componente hacia arriba y se detiene en el primer proveedor que encuentra: el nivel más cercano siempre sombrea al superior.

#### Conceptos clave
- **`ElementInjector`:** Inyector creado por Angular para cada instancia de componente o directiva que declara `providers` o `viewProviders`; se destruye automáticamente junto con el componente.
- **`EnvironmentInjector`:** Inyector de entorno asociado a la raíz de la aplicación o a una ruta con `providers` en su configuración, independiente de elementos del DOM.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con una comparación real de identidad de objeto, que un provider registrado a nivel de componente produce una instancia DISTINTA de la instancia raíz, verificando en código la regla real de resolución jerárquica: el nivel más cercano al punto de inyección gana.**

#### CÓMO FUNCIONA
```mermaid
flowchart TD
  R["Root (toda la app, providedIn: root)"] --> Ro["Inyector de Ruta (providers en una Route)"]
  Ro --> C["Inyector de Componente (providers en @Component)"]
  C -.->|"resuelve buscando desde el mas cercano"| R
```

1. **Árbol paralelo de inyectores:** Angular organiza tres niveles jerárquicos de resolución: el inyector raíz (`providedIn: 'root'`), el inyector de ruta (`providers` en una `Route`) y el inyector local del componente (`providers` en `@Component`).
2. **Búsqueda ascendente desde el consumidor:** Cuando un componente invoca `inject(ContadorIntentosService)`, Angular busca primero en su propio `ElementInjector`; si no lo encuentra sube a los padres, luego al inyector de ruta y por último a `root`.
3. **Aislamiento intencional:** El nivel más cercano gana; por eso registrar un servicio en `providers` de `@Component` crea una instancia independiente por instancia del componente, ideal cuando dos formularios en la misma pantalla no deben compartir intentos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p src/app
```

```ts
// src/app/contador-intentos.service.ts
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ContadorIntentosService {
  private intentos = signal(0);
  readonly valor = this.intentos.asReadonly();
  incrementar() { this.intentos.update((v) => v + 1); }
}
```

```ts
// src/app/contador-intentos.spec.ts
import { TestBed } from '@angular/core/testing';
import { Component, inject } from '@angular/core';
import { ContadorIntentosService } from './contador-intentos.service';

@Component({ selector: 'app-sin-override', standalone: true, template: `` })
class ComponenteSinOverride {
  contador = inject(ContadorIntentosService);
}

@Component({
  selector: 'app-con-override',
  standalone: true,
  providers: [ContadorIntentosService], // override LOCAL: gana sobre la raiz
  template: ``,
})
class ComponenteConOverride {
  contador = inject(ContadorIntentosService);
}

describe('Jerarquia real de inyectores: el mas cercano gana', () => {
  it('un componente SIN provider local recibe la instancia raiz compartida', () => {
    TestBed.configureTestingModule({ imports: [ComponenteSinOverride] });
    const raiz = TestBed.inject(ContadorIntentosService);
    const fixture = TestBed.createComponent(ComponenteSinOverride);

    expect(fixture.componentInstance.contador).toBe(raiz);
  });

  it('un componente CON provider local recibe una instancia DISTINTA de la raiz', () => {
    TestBed.configureTestingModule({ imports: [ComponenteConOverride] });
    const raiz = TestBed.inject(ContadorIntentosService);
    const fixture = TestBed.createComponent(ComponenteConOverride);

    expect(fixture.componentInstance.contador).not.toBe(raiz);
  });
});
```

```bash
npx ng test --watch=false
```

```ts
@Component({ selector: 'app-con-override', ____: [ContadorIntentosService], template: `` })
```

**Trampa común:** Confundir el ciclo de vida de un servicio provisto en un componente con el de un singleton raíz: cada vez que `@if` destruye y vuelve a crear `ComponenteConOverride`, Angular crea una instancia nueva de `ContadorIntentosService` y reinicia `intentos` a `0`, perdiendo el estado previo si no se esperaba ese reinicio.

#### Ejercicio verificable 3

Si en el bloque final rellenas el hueco con `providers` y montas dos instancias simultáneas de `ComponenteConOverride` (`fixture1` y `fixture2`), ¿qué resultado dará `expect(fixture1.componentInstance.contador).toBe(fixture2.componentInstance.contador)` y por qué?

**Respuesta esperada:** El hueco se completa con `providers`, y la aserción `toBe` falla (`false`) porque cada instancia montada de `ComponenteConOverride` crea su propio `ElementInjector` con su propia instancia independiente de `ContadorIntentosService`.

</details>

### Tema 4: Tokens de inyección y decoradores de resolución · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Definir un `InjectionToken<T>` tipado para inyectar valores primitivos o configuraciones que no existen como clases en tiempo de ejecución.
- Verificar que inyectar un `InjectionToken` sin proveedor registrado produce el error real `NG0201` (*No provider found*).
- Controlar la ausencia de un proveedor mediante `inject(API_URL, { optional: true })` para recibir `null` de forma segura en lugar de detener la aplicación.

**Problema real:** Un servicio de API intenta inyectar una interfaz TypeScript `ApiConfig` para obtener la URL base; como las interfaces se borran al compilar a JavaScript, Angular no tiene un token en tiempo de ejecución o, al usar un `InjectionToken` olvidado en `app.config.ts`, la app falla en producción al navegar a la ruta con `NG0201: No provider found for InjectionToken API_URL`.

**Modelo mental:** El inyector de Angular es un diccionario clave-valor en tiempo de ejecución donde las clases sirven como clave porque sobreviven en JavaScript, pero las interfaces y strings no; `new InjectionToken<T>('desc')` crea una clave única en memoria con tipo genérico `T`, y las opciones `{ optional: true }`, `{ self: true }`, `{ skipSelf: true }` y `{ host: true }` controlan exactamente dónde buscar y qué devolver si la clave no existe.

#### Conceptos clave
- **`InjectionToken<T>`:** Objeto único usado como clave de inyección para valores no basados en clases (URLs, feature flags, configuraciones tipadas con interfaces).
- **`NG0201`:** Error en tiempo de ejecución de Angular que indica que ningún inyector de la jerarquía tiene registrado un proveedor para el token solicitado.
- **Modificadores de resolución (`optional`, `self`, `skipSelf`, `host`):** Opciones de `inject(token, opciones)` que restringen en qué niveles del árbol de inyectores busca Angular o permiten devolver `null` si el token falta.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  T["new InjectionToken(API_URL)"] -->|"SIN provider"| E["NG0201 real"]
  T -->|"CON provider useValue"| V["valor inyectable real"]
  T -->|"inject(TOKEN, optional:true)"| N["null, sin error"]
```

1. **Clave en tiempo de ejecución con `InjectionToken`:** Como las interfaces TypeScript desaparecen al compilar a JavaScript, `new InjectionToken<string>('API_URL')` crea un objeto único en memoria que el inyector puede usar como clave para valores no-clase.
2. **Resolución exitosa o fallo explícito (`NG0201`):** Si registraste `{ provide: API_URL, useValue: '...' }`, `inject(API_URL)` devuelve esa cadena real; si olvidas registrar el provider, Angular falla de inmediato con `NG0201` en vez de entregar `undefined` silenciosamente.
3. **Inyección opcional controlada:** Cuando un valor de configuración puede no existir en ciertos entornos, `inject(API_URL, { optional: true })` suprime `NG0201` y devuelve `null` para que apliques un respaldo explícito.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```ts
export const API_URL = new InjectionToken<string>('API_URL');
// en la configuración de la app:
providers: [{ provide: API_URL, useValue: 'https://api.miapp.com' }]
// en cualquier servicio/componente:
private apiUrl = inject(API_URL);
```

```bash
mkdir -p src/app
```

```ts
// src/app/api-url.token.ts
import { InjectionToken } from '@angular/core';

export const API_URL = new InjectionToken<string>('API_URL');
```

```ts
// src/app/api-url.spec.ts
import { TestBed } from '@angular/core/testing';
import { Component, inject, Optional } from '@angular/core';
import { API_URL } from './api-url.token';

@Component({ selector: 'app-config-obligatoria', standalone: true, template: `` })
class ConfigObligatoriaComponent {
  apiUrl = inject(API_URL); // SIN @Optional: obligatorio
}

@Component({ selector: 'app-config-opcional', standalone: true, template: `` })
class ConfigOpcionalComponent {
  apiUrl = inject(API_URL, { optional: true }); // CON optional: no lanza error
}

describe('InjectionToken sin provider (NG0201 real)', () => {
  it('inyectar API_URL sin provider registrado lanza NG0201 real', () => {
    TestBed.configureTestingModule({ imports: [ConfigObligatoriaComponent] });

    expect(() => TestBed.createComponent(ConfigObligatoriaComponent)).toThrowError(/NG0201/);
  });

  it('con optional:true, la ausencia de provider resuelve a null, sin error', () => {
    TestBed.configureTestingModule({ imports: [ConfigOpcionalComponent] });

    const fixture = TestBed.createComponent(ConfigOpcionalComponent);
    expect(fixture.componentInstance.apiUrl).toBeNull();
  });
});
```

```bash
npx ng test --watch=false
```

**Trampa común:** Crear dos instancias separadas de `new InjectionToken<string>('API_URL')` con la misma descripción en archivos distintos (por ejemplo, una en la app y otra en un test) pensando que coinciden por el texto `'API_URL'`: cada `new InjectionToken(...)` genera una referencia distinta, por lo que Angular sigue lanzando `NG0201`. Importa siempre la misma constante exportada.

#### Ejercicio verificable 4

En `api-url.spec.ts`, si agregas `providers: [{ provide: API_URL, useValue: 'https://api.rutaflow.co' }]` a `TestBed.configureTestingModule(...)`, ¿qué devuelve `fixture.componentInstance.apiUrl` en `ConfigOpcionalComponent` y qué ocurre con `ConfigObligatoriaComponent`?

**Respuesta esperada:** En ambos componentes `apiUrl` resuelve a `'https://api.rutaflow.co'`: `ConfigObligatoriaComponent` deja de lanzar `NG0201` y `ConfigOpcionalComponent` recibe el valor provisto en lugar de `null`, porque `{ optional: true }` solo devuelve `null` cuando el proveedor no existe.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **@Injectable y providedIn: root**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Servicios e inyección de dependencias** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
En una plantilla `@for (item of items; track $index)` eliminas el primer elemento y el estado interno de los hijos queda desfasado. ¿Por qué debes usar `track item.id` en lugar de `$index`?

#### Procedimiento recomendado antes de programar (Servicios e inyección de dependencias)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Servicios e inyección de dependencias** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Servicios e inyección de dependencias** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Servicios e inyección de dependencias** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Servicios e inyección de dependencias** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Angular moderno, los componentes *standalone* usan Signals (`signal`, `computed`, `effect`) o RxJS con flujo unidireccional, inyección de dependencias mediante `inject()` y detección de cambios granular sin mutaciones ocultas.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta `ng test` / prueba unitaria verificando que las señales actualicen la vista y no queden suscripciones abiertas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Servicios e inyección de dependencias** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Servicios e inyección de dependencias** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/angular/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/angular/4).
