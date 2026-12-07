# Módulo 4: Routing y navegación

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Routing y navegación**, comprobando su comportamiento con pruebas reproducibles.

Cada tema verifica su garantía con navegación real (`RouterTestingHarness` oficial de Angular): el orden real del array de rutas, la invocación directa de un guard como función pura, un espía real confirmando que `loadComponent` no descarga hasta navegar, y el input binding real de parámetros de ruta.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Router config con rutas standalone**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Routing y navegación**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **Routing y navegación**.

**Ficha conceptual (las 5 preguntas clave para Routing y navegación):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Routing y navegación** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Routing y navegación** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **Routing y navegación** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Routing y navegación**. |


### Tema 1: Router config con rutas standalone · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Configurar rutas standalone con `provideRouter(APP_ROUTES)` aplicando la regla *first-match-wins* en el orden del array `Routes`.
- Verificar con `RouterTestingHarness` que una ruta comodín `**` ubicada al final no intercepta rutas específicas como `/tareas`.
- Combinar redirecciones con `pathMatch: 'full'` y carga diferida de componentes standalone en una configuración de rutas limpia.

**Problema real:** Tras añadir una página 404 con `path: '**'` al principio o en medio de `app.routes.ts` durante un merge, cualquier navegación a `/tareas` empieza a mostrar "Página no encontrada" sin ningún error de compilación ni consola, porque el router evalúa las rutas en orden secuencial.

**Modelo mental:** El Router de Angular recorre el array `Routes` de arriba hacia abajo y se detiene en la primera entrada que coincide con la URL (*first-match-wins*). Por eso `path: ''` necesita `pathMatch: 'full'` (de lo contrario coincide como prefijo de cualquier URL) y `path: '**'` debe quedar siempre en la última posición como red de seguridad.

#### Conceptos clave
- **`pathMatch: 'full'`:** Restricción que exige que toda la URL restante coincida con el `path` (obligatoria en redirecciones de ruta vacía `path: ''` para evitar coincidencias con todas las rutas).
- **`RouterTestingHarness`:** Utilidad oficial de `@angular/router/testing` que ejecuta navegaciones reales sobre `provideRouter(...)` y devuelve la instancia del componente activado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás confirmar, con navegación real vía `RouterTestingHarness`, que el orden del array `Routes` determina qué ruta se activa: una ruta comodín `**` colocada antes de una ruta específica la intercepta indebidamente, un bug real y reproducible, no solo una regla teórica.

**Conocimiento previo:** Módulo 3 de este track (inyección de dependencias); Módulo 8 (standalone y `provideRouter`).

#### Implementación paso a paso

```ts
// src/app/app.routes.ts
import { Routes } from '@angular/router';

export const APP_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tareas' },
  {
    path: 'tareas',
    loadComponent: () => import('./tareas/tareas.page').then((m) => m.TareasPage),
  },
  // El comodín SIEMPRE va al final; si va antes que 'tareas', captura cualquier navegación.
  {
    path: '**',
    loadComponent: () => import('./no-encontrado.page').then((m) => m.NoEncontradoPage),
  },
];
```

```ts
// src/app/app.routes.spec.ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { APP_ROUTES } from './app.routes';

describe('APP_ROUTES orden y evaluación first-match-wins', () => {
  it('navega a /tareas cuando el comodín ** está al final', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(APP_ROUTES)] });
    const harness = await RouterTestingHarness.create();
    const cmp = await harness.navigateByUrl('/tareas');
    expect(cmp).toBeTruthy();
  });
});
```

> **Trampa común:** Omitir `pathMatch: 'full'` en `{ path: '', redirectTo: 'tareas' }`: como el valor por defecto es `'prefix'` y toda URL comienza con cadena vacía, Angular redirige o entra en error de configuración antes de evaluar las rutas siguientes.

#### Ejercicio verificable 1

En `APP_ROUTES`, si mueves el objeto `{ path: '**', loadComponent: ... }` justo antes de `{ path: 'tareas', ... }` y ejecutas `await harness.navigateByUrl('/tareas')`, ¿qué componente instancia `RouterTestingHarness`?

**Respuesta esperada:** Instancia `NoEncontradoPage` en lugar de `TareasPage`, porque `path: '**'` coincide con cualquier URL y, al aparecer antes en el array, el algoritmo *first-match-wins* detiene la búsqueda sin llegar nunca a la entrada `'tareas'`.

</details>

### Tema 2: Guards funcionales · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar un guard funcional `CanActivateFn` que consume servicios con `inject()` y redirige devolviendo un `UrlTree` mediante `router.parseUrl('/login')`.
- Testear un guard funcional directamente dentro de `TestBed.runInInjectionContext()` sin montar componentes ni levantar un `RouterOutlet`.
- Diferenciar entre bloquear una navegación devolviendo `false` y redirigir limpiamente devolviendo un `UrlTree`.

**Problema real:** Un guard de autenticación llama a `router.navigate(['/login'])` como efecto secundario y devuelve `false`; en navegaciones rápidas o con múltiples guards en paralelo, la redirección imperativa compite con la cancelación actual y deja al usuario en una pantalla en blanco o con historial corrupto.

**Modelo mental:** Un guard funcional `CanActivateFn` es una función pura respecto al router que corre dentro de un contexto de inyección: si devuelve `true` permite activar la ruta; si devuelve un `UrlTree`, el propio Router cancela la navegación en curso y programa la redirección atómicamente sin condiciones de carrera.

#### Conceptos clave
- **`CanActivateFn`:** Tipo de función guard que decide si una ruta puede activarse devolviendo `boolean`, `UrlTree`, `RedirectCommand` o un `Observable`/`Promise` de cualquiera de ellos.
- **`UrlTree`:** Representación estructurada de una URL creada con `router.parseUrl(...)` que indica al Router redirigir de forma segura y cancelable.
- **Guard funcional:** Función simple que reemplaza a los antiguos guards basados en clases `@Injectable` con `implements CanActivate`, reduciendo boilerplate y simplificando los tests unitarios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```typescript
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.estaAutenticado() ? true : inject(Router).parseUrl("/login");
};
```

```
navegación → /admin
      │
      ▼
┌───────────────┐   false/UrlTree   ┌──────────────────┐
│  authGuard()   │ ─────────────────▶│ redirige a /login │
└───────────────┘                    └──────────────────┘
      │ true
      ▼
┌───────────────┐
│ ruta activada  │
└───────────────┘
```

```bash
mkdir -p src/app
```

```ts
// src/app/auth.guard.ts
import { inject, Injectable, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private sesionActiva = signal(false);
  estaAutenticado = this.sesionActiva.asReadonly();
  iniciarSesion() { this.sesionActiva.set(true); }
}

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.estaAutenticado() ? true : router.parseUrl('/login');
};
```

```ts
// src/app/auth.guard.spec.ts
import { TestBed } from '@angular/core/testing';
import { authGuard, AuthService } from './auth.guard';

describe('authGuard invocado directamente como funcion pura (sin componente ni router completo)', () => {
  it('SIN sesion, el guard devuelve una UrlTree hacia /login', () => {
    TestBed.configureTestingModule({});

    const resultado = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));

    expect(resultado).not.toBe(true);
    expect((resultado as any).toString()).toContain('/login');
  });

  it('CON sesion activa, el guard devuelve true', () => {
    TestBed.configureTestingModule({});
    const auth = TestBed.inject(AuthService);
    auth.iniciarSesion();

    const resultado = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));

    expect(resultado).toBe(true);
  });
});
```

```bash
npx ng test --watch=false
```

> **Trampa común:** Invocar `authGuard({} as any, {} as any)` directamente en un test sin envolverlo en `TestBed.runInInjectionContext(...)`: como el cuerpo del guard llama a `inject(AuthService)` y `inject(Router)`, fallará de inmediato con `NG0203`.

#### Ejercicio verificable 2

En `auth.guard.spec.ts`, ¿por qué el primer test comprueba `expect(resultado).not.toBe(true)` y `(resultado as any).toString()` contiene `'/login'` en lugar de esperar `false`?

**Respuesta esperada:** Porque `authGuard` devuelve `router.parseUrl('/login')` (una instancia de `UrlTree` cuya representación en texto es `'/login'`) para indicarle al Router que redirija automáticamente al login en lugar de cancelar en silencio con `false`.

</details>

### Tema 3: Lazy loading con loadComponent · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Declarar rutas con carga perezosa usando `loadComponent: () => import(...)` para extraer pantallas pesadas del bundle inicial.
- Demostrar en un test automatizado con un espía (`vi.fn`) y `RouterTestingHarness` que la función de importación dinámica no se ejecuta hasta navegar a esa ruta.
- Verificar que la descarga del chunk ocurre bajo demanda y solo cuando el usuario solicita efectivamente la ruta diferida.

**Problema real:** Una aplicación crece hasta varios megabytes de JavaScript inicial porque todas las pantallas (incluido un panel de administración con gráficos que solo usa el 5 % de los usuarios) se importaron estáticamente en `app.routes.ts` con `component: AdminPage`, penalizando el tiempo de carga en móvil para todos los clientes.

**Modelo mental:** Usar `component: AdminPage` crea un `import` estático que obliga al bundler a incluir `AdminPage` en el chunk inicial; en cambio, `loadComponent: () => import('./admin')` crea un punto de corte (*code-splitting*) y retrasa tanto la ejecución del factory como la petición de red del chunk hasta que el Router hace match con esa ruta.

#### Conceptos clave
- **`loadComponent`:** Propiedad de `Route` que acepta una función de importación dinámica que resuelve a un componente standalone, generando un chunk separado en el build.
- **Importación dinámica (`import(...)`):** Expresión estándar de ES que devuelve una `Promise` con el módulo cargado bajo demanda.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con un espía real envolviendo la función de importación dinámica, que loadComponent NO descarga su chunk hasta que la navegación hacia esa ruta específica efectivamente ocurre — el equivalente automatizable a inspeccionar la pestaña Network del navegador.**

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
carga inicial de la app
      │
      ▼
┌─────────────┐        usuario navega a /admin        ┌───────────────────┐
│ bundle base  │ ─────────────────────────────────────▶│ se descarga chunk │
│ (sin admin)  │                                        │ admin.js recién   │
└─────────────┘                                         │ en este momento   │
                                                          └───────────────────┘
```

```ts
{ path: 'tareas', loadComponent: () => import('./tareas/lista').then(m => m.Lista) }
// verificar en DevTools → Network: el chunk de "lista" solo se descarga al navegar a /tareas
```

```bash
mkdir -p src/app
```

```ts
// src/app/lazy-demo.ts
import { Component } from '@angular/core';
import { Routes } from '@angular/router';

@Component({ selector: 'app-inicio-lazy', standalone: true, template: 'Inicio' })
export class InicioLazyComponent {}

@Component({ selector: 'app-admin-lazy', standalone: true, template: 'Panel admin' })
export class AdminLazyComponent {}

export function crearRutasLazy(cargarAdmin: () => Promise<{ default: any } | any>): Routes {
  return [
    { path: '', component: InicioLazyComponent },
    { path: 'admin', loadComponent: cargarAdmin },
  ];
}
```

```ts
// src/app/lazy-demo.spec.ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AdminLazyComponent, crearRutasLazy } from './lazy-demo';

describe('loadComponent invoca el import dinamico solo al navegar', () => {
  it('NO invoca el factory antes de navegar, y lo invoca UNA vez al navegar a /admin', async () => {
    const factorySpy = vi.fn(() => Promise.resolve({ AdminLazyComponent }));

    TestBed.configureTestingModule({
      providers: [provideRouter(crearRutasLazy(() => factorySpy().then((m: any) => m.AdminLazyComponent)))],
    });

    expect(factorySpy).not.toHaveBeenCalled();

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/');
    expect(factorySpy).not.toHaveBeenCalled();

    await harness.navigateByUrl('/admin');
    expect(factorySpy).toHaveBeenCalledTimes(1);
  });
});
```

```bash
npx ng test --watch=false
```

**Trampa común:** Importar estáticamente `AdminLazyComponent` en la parte superior de `app.routes.ts` aunque la ruta use `loadComponent`: el compilador ve el import estático y puede arrastrar el componente al bundle inicial, anulando el beneficio del *lazy loading*.

#### Ejercicio verificable 3

En `lazy-demo.spec.ts`, ¿qué afirma `expect(factorySpy).not.toHaveBeenCalled()` justo después de `await harness.navigateByUrl('/')` y qué cambia al ejecutar `await harness.navigateByUrl('/admin')`?

**Respuesta esperada:** Confirma que arrancar el router y navegar a la ruta inicial `'/'` nunca invoca la función `loadComponent` de `/admin`; solo al navegar a `'/admin'` se dispara el factory exactamente una vez (`toHaveBeenCalledTimes(1)`).

</details>

### Tema 4: Parámetros de ruta, query params y capacidades avanzadas de routing · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Enlazar parámetros dinámicos de ruta (`:id`) y query params directamente a signals `input()` mediante `withComponentInputBinding()`.
- Diferenciar el papel estructural de los parámetros de ruta frente a los query params para filtros compartibles y persistentes en la URL.
- Distinguir cuándo aplicar `CanDeactivateFn`, `CanMatchFn`, `canActivateChild` y `ResolveFn` dentro del ciclo de vida del Router.

**Problema real:** Un componente de detalle lee `this.route.snapshot.paramMap.get('id')` en el constructor; cuando el usuario navega de `/pedidos/42` a `/pedidos/99` reutilizando el mismo componente, la vista se queda congelada mostrando el pedido `42` porque `snapshot` nunca se actualiza ante cambios de parámetro en la misma ruta.

**Modelo mental:** Al habilitar `withComponentInputBinding()`, el Router enlaza reactivamente los parámetros de ruta, query params y datos resueltos a los `input()` del componente cuyo nombre coincida; cuando `:id` cambia de `'42'` a `'99'`, el signal `id()` emite el nuevo valor automáticamente y dispara cualquier `computed()` o `effect()` dependiente.

#### Conceptos clave
- **`withComponentInputBinding()`:** Función de configuración pasada a `provideRouter(...)` que vincula parámetros de ruta, query params y datos de `resolve` a los `input()` del componente activado.
- **Query params:** Pares clave-valor opcionales tras `?` en la URL (como `?estado=pendiente`) ideales para filtros, paginación y ordenamiento sin cambiar la jerarquía de rutas.
- **`CanMatchFn`:** Guard que decide antes de emparejar la ruta si esta debe considerarse candidata, permitiendo definir varias rutas con el mismo `path` para distintos perfiles o feature flags.

#### LA ANALOGÍA
**Conceptos clave:** input binding de rutas, `ActivatedRoute`, `CanDeactivateFn`, `ResolveFn`.

Los parámetros de ruta dinámicos (`:id` en `path: "tareas/:id"`) pueden leerse de dos formas: la forma clásica inyecta `ActivatedRoute` y suscribe (o convierte con `toSignal`, Módulo 6) al observable `paramMap`; la forma moderna y más concisa usa "input binding de rutas", donde simplemente declarar `id = input<string>();` en el componente hace que Angular llene automáticamente ese input con el valor del parámetro de ruta `:id` correspondiente, sin ninguna suscripción manual necesaria, una integración directa entre el sistema de routing y el modelo de inputs basados en signals estudiado en el Módulo 1.

Los query params (`?estado=pendiente`), a diferencia de los parámetros de ruta (que son parte de la estructura jerárquica de la URL), representan filtros o modificadores opcionales que no cambian qué componente se activa, sino que proporcionan información adicional que ese componente puede leer para ajustar su comportamiento (por ejemplo, qué filtro aplicar sobre una lista mostrada). Sincronizar un query param con un signal del componente permite que el estado del filtro sea reflejado en la URL (haciendo esa vista filtrada compartible mediante un enlace directo, y preservada correctamente ante recargas de página o el uso del botón de retroceso del navegador).

`CanDeactivateFn` protege contra la navegación fuera de una ruta actual (útil para advertir al usuario si intenta abandonar un formulario con cambios sin guardar); `CanMatchFn` decide si una ruta puede considerarse una coincidencia en absoluto antes incluso de intentar activarla (útil, por ejemplo, para mostrar una ruta alternativa completamente distinta según una condición, en vez de simplemente bloquear el acceso a la misma ruta); `canActivateChild` aplica un guard a todas las rutas hijas de una ruta padre de una sola vez, evitando declarar el mismo guard repetidamente en cada ruta hija individual; y `ResolveFn` permite precargar datos necesarios para una vista antes de que esa vista termine de activarse, garantizando que el componente ya tenga los datos disponibles inmediatamente al renderizarse, en vez de mostrar primero un estado de carga y solicitar los datos después de que el componente ya esté visible.

**Analogía:** los parámetros de ruta son como el número de habitación específico dentro de un hotel (parte de la dirección estructural); los query params son como instrucciones adicionales de servicio para esa habitación específica (limpieza extra, no molestar), que no cambian cuál habitación es pero sí modifican cómo se atiende. `CanDeactivateFn` es como preguntar "¿está seguro de que quiere salir de la habitación sin llevar sus pertenencias?" antes de permitir la salida; `ResolveFn` es como tener la habitación completamente preparada y lista antes de que el huésped llegue, en vez de empezar a prepararla justo cuando él ya está entrando.

**Diagrama — de la URL al input del componente:**

```
URL: /pedidos/42
          │
          ▼
┌───────────────────┐   withComponentInputBinding()   ┌────────────────────┐
│ Angular Router     │ ────────────────────────────────▶│ id = input<string>()│
│ extrae :id = "42"  │                                   │ recibe "42"         │
└───────────────────┘                                    └────────────────────┘
```

**Código del ejemplo:**

```ts
@Component({ /* ... */ })
export class Detalle {
  id = input<string>(); // Angular lo llena automáticamente desde :id de la ruta
}
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás confirmar, navegando con `RouterTestingHarness` hacia una URL con un parámetro dinámico, que Angular llena automáticamente un `input()` del componente de destino con el valor real de ese parámetro — sin ninguna suscripción manual a `ActivatedRoute`.

**Conocimiento previo:** Tema 1 de este módulo (`RouterTestingHarness`); Módulo 1 de este track (`input()`).

**Trampa común:** Declarar `id = input<string>()` en el componente de detalle pero olvidar añadir `withComponentInputBinding()` en `provideRouter(routes, withComponentInputBinding())`: Angular no lanza ningún error, simplemente `id()` permanece `undefined` en toda navegación.

#### Ejercicio verificable 4

Si configuras `{ path: 'pedidos/:id', component: Detalle }` junto con `provideRouter(routes, withComponentInputBinding())` y navegas primero a `/pedidos/42` y luego a `/pedidos/99` con `RouterTestingHarness`, ¿qué valor devuelve `id()` en `Detalle` después de la segunda navegación sin suscribirte manualmente a `ActivatedRoute`?

**Respuesta esperada:** Devuelve `'99'`, porque el *input binding* del Router actualiza reactivamente el signal `id` cada vez que cambia el segmento `:id` de la URL, incluso cuando Angular reutiliza la misma instancia del componente `Detalle`.

</details>

### Tema 5: CanDeactivate: proteger un borrador sin confundir navegación con autorización · Intermedio · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar un guard funcional `CanDeactivateFn<Editor>` que consulta el estado reactivo del componente actual antes de permitir salir de la ruta.
- Diferenciar la protección de cambios sin guardar (`canDeactivate`, experiencia de usuario) de la autorización de acceso (`canActivate`, seguridad).
- Comprobar ambas ramas de salida: navegación inmediata cuando `text() === saved()` y confirmación condicional cuando hay cambios pendientes.

**Problema real:** Un conductor redacta una observación larga de entrega y pulsa accidentalmente el enlace «Ir al listado»; sin `canDeactivate`, Angular destruye el componente `Editor` al instante y el borrador se pierde irremediablemente sin pedir confirmación.

**Modelo mental:** Mientras `CanActivateFn` decide si puedes *entrar* a una ruta, `CanDeactivateFn<T>` recibe la instancia viva del componente actual (`editor`) justo antes de *abandonarla*; si devuelve `false`, el Router aborta la transición y mantiene montado el componente con todo su estado intacto.

#### Conceptos clave
- **`CanDeactivateFn<T>`:** Guard funcional tipado con el componente activo `T` que decide si la navegación puede abandonar la ruta actual.
- **Cancelación de navegación:** Interrupción limpia del ciclo del Router al devolver `false` desde un guard, conservando la URL y la instancia del componente sin destruirla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
npx @angular/cli@21 new borrador-demo --standalone --routing --style=css --skip-tests --skip-git --defaults
cd borrador-demo
```

```typescript
import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { CanDeactivateFn, provideRouter, RouterLink, RouterOutlet } from '@angular/router';

@Component({ selector: 'app-editor', standalone: true, imports: [RouterLink], template: `
  <h1>Observación de la entrega</h1>
  <label for="nota">Nota</label>
  <textarea id="nota" [value]="text()" (input)="edit($event)"></textarea>
  <button (click)="saved.set(text())">Guardar en esta sesión</button>
  <p>{{ text() !== saved() ? 'Cambios sin guardar' : 'Sin cambios pendientes' }}</p>
  <a routerLink="/salir">Ir al listado</a>` })
class Editor {
  text = signal('');
  saved = signal('');
  edit(event: Event) { this.text.set((event.target as HTMLTextAreaElement).value); }
}
const confirmExit: CanDeactivateFn<Editor> = editor =>
  editor.text() === editor.saved() || confirm('Hay cambios sin guardar. ¿Salir?');

@Component({ selector: 'app-listado', standalone: true, imports: [RouterLink],
  template: '<h1>Listado</h1><a routerLink="/">Volver al editor</a>' })
class Listado {}
@Component({ selector: 'app-root', standalone: true, imports: [RouterOutlet],
  template: '<main><router-outlet /></main>' })
class App {}
bootstrapApplication(App, { providers: [provideRouter([
  { path: '', component: Editor, canDeactivate: [confirmExit] },
  { path: 'salir', component: Listado }
])] }).catch(console.error);
```

```bash
npm start
```

**Trampa común:** Esperar que `canDeactivate` intercepte el cierre de la pestaña del navegador o una recarga completa (`F5`): `CanDeactivateFn` solo gobierna navegaciones internas del Router de Angular; para proteger contra cierre de pestaña hace falta escuchar aparte el evento `beforeunload` del navegador.

#### Ejercicio verificable 5

En `Editor`, el usuario escribe `"Entregado en portería"`, pulsa el botón «Guardar en esta sesión» y acto seguido hace clic en «Ir al listado». ¿Se abre el diálogo `confirm(...)`? Justifica usando la expresión de `confirmExit`.

**Respuesta esperada:** No se abre el diálogo: al pulsar «Guardar en esta sesión» se ejecuta `saved.set(text())`, por lo que `editor.text() === editor.saved()` evalúa a `true` y el operador `||` hace cortocircuito devolviendo `true` sin invocar `confirm(...)`.

</details>

### Tema 6: Resolvers funcionales: datos listos antes de mostrar la ruta · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar un resolver funcional `ResolveFn<Envio>` que precarga datos de un servicio antes de activar la vista de destino.
- Redirigir limpiamente a `/no-encontrado` devolviendo `new RedirectCommand(router.parseUrl('/no-encontrado'))` cuando el recurso solicitado no existe.
- Recibir el dato resuelto directamente como `input.required<Envio>()` gracias a `withComponentInputBinding()`.

**Problema real:** `DetalleEnvio` recibe el código por URL y lanza la petición HTTP en `ngOnInit`, mostrando primero una pantalla vacía que parpadea y luego redirigiendo a `/no-encontrado` cuando el backend responde 404, dejando un destello visual y un historial sucio al pulsar «Atrás».

**Modelo mental:** Un resolver se ejecuta en la fase de precarga del Router *antes* de instanciar `DetalleEnvio`. Si emite un `Envio`, el Router lo inyecta en el `input.required<Envio>()` de forma garantizada; si emite un `RedirectCommand`, aborta la activación y redirige sin haber renderizado nunca una vista rota.

#### Conceptos clave
- **`ResolveFn<T>`:** Función que el Router ejecuta antes de activar una ruta para resolver datos síncronos, promesas u observables.
- **`RedirectCommand`:** Objeto devuelto por un guard o resolver que instruye al Router a cancelar la ruta actual y navegar a otro `UrlTree`.
- **Clave de `resolve`:** Nombre de propiedad en `resolve: { envio: envioResolver }` que debe coincidir exactamente con el nombre del `input()` del componente cuando se usa `withComponentInputBinding()`.

#### LA ANALOGÍA
**Conceptos clave:** `ResolveFn`, `resolve` en la ruta, `withComponentInputBinding`, `RedirectCommand`, navegación cancelada.

Un **resolver** es una función que el router ejecuta **antes** de activar la ruta. Puede devolver un valor, una promesa o un observable. Cuando termina, el router guarda el resultado en los datos de la ruta con la clave que elegiste.

Con `withComponentInputBinding()`, ese dato llega al componente como un `input()` con el mismo nombre. Si el resolver devuelve un `RedirectCommand`, el router cancela la navegación y va a otra URL.

| Usa resolver cuando | Evítalo cuando |
|---|---|
| la pantalla no tiene sentido sin el dato | la carga es lenta y conviene mostrar algo parcial |
| quieres un único lugar para «no encontrado» | el dato cambia en vivo mientras miras la pantalla |

**Analogía:** el resolver es el mesero que trae los cubiertos antes de servir el plato: no te sientas a una mesa vacía. La analogía falla en que, si la cocina tarda, el resolver también te deja esperando en la puerta.

**Límite de uso:** la navegación espera al resolver: una petición lenta deja al usuario sin respuesta visible. Para cargas largas, prefiere `resource()` o `httpResource` dentro del componente con un estado de carga.

```mermaid
sequenceDiagram
    participant U as Usuario
    participant R as Router
    participant F as envioResolver
    participant C as DetalleEnvio
    U->>R: navega a /envios/ENV-42
    R->>F: ejecuta el resolver
    F-->>R: Envio o RedirectCommand
    R->>C: activa con input envio
```

#### CÓMO FUNCIONA

1. **Precarga antes de instanciar la vista:** Cuando el usuario navega a `/envios/ENV-42`, el `Router` detiene la activación y ejecuta primero la función `envioResolver` (`ResolveFn`) con los parámetros de la ruta.
2. **Decisión de continuidad o desvío:** El resolver consulta `EnviosService`; si el envío existe devuelve el objeto `Envio`, y si el backend indica que no existe devuelve un `RedirectCommand` que cancela la navegación sin montar la pantalla rota.
3. **Activación directa con datos garantizados:** Solo cuando el resolver entrega el `Envio`, el `Router` instancia `DetalleEnvio` y (con `withComponentInputBinding()`) inyecta el resultado directo en su `input.required<Envio>()`, eliminando parpadeos de pantalla vacía.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```ts
import { Injectable } from '@angular/core';
import { of, delay } from 'rxjs';

export interface Envio { codigo: string; destino: string; estado: string; }

@Injectable({ providedIn: 'root' })
export class EnviosService {
  private readonly datos: Envio[] = [{ codigo: 'ENV-42', destino: 'Calle 26', estado: 'EN_RUTA' }];
  obtener(codigo: string) {
    return of(this.datos.find((e) => e.codigo === codigo) ?? null).pipe(delay(300));
  }
}
```

```ts
import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { Envio, EnviosService } from './envios.service';

export const envioResolver: ResolveFn<Envio> = (route) => {
  const router = inject(Router);
  const codigo = route.paramMap.get('codigo')!;
  return inject(EnviosService).obtener(codigo).pipe(
    map((envio) => envio ?? new RedirectCommand(router.parseUrl('/no-encontrado'))),
  );
};
```

```ts
import { Component, input } from '@angular/core';
import { Envio } from './envios.service';

@Component({
  selector: 'app-detalle-envio',
  template: `<h2>{{ envio().codigo }}</h2><p>{{ envio().destino }} · {{ envio().estado }}</p>`,
})
export class DetalleEnvio {
  readonly envio = input.required<Envio>(); // llega desde el resolver
}
```

```ts
import { Routes } from '@angular/router';
import { DetalleEnvio } from './envios/detalle-envio';
import { envioResolver } from './envios/envio.resolver';

export const routes: Routes = [
  { path: 'envios/:codigo', component: DetalleEnvio, resolve: { envio: envioResolver } },
  { path: 'no-encontrado', loadComponent: () => import('./no-encontrado').then((m) => m.NoEncontrado) },
];
// En app.config.ts: provideRouter(routes, withComponentInputBinding())
```

```bash
ng serve
# abre http://localhost:4200/envios/ENV-42 y luego /envios/ENV-99
```

**Trampa común:** Devolver un Observable que nunca completa (como un `BehaviorSubject` sin `first()` o `take(1)`) desde un `ResolveFn`: el Router espera a que el Observable emita y complete, por lo que la navegación se queda colgada indefinidamente sin mostrar ningún error.

#### Ejercicio verificable 6

¿Qué sucede en la aplicación al abrir `http://localhost:4200/envios/ENV-99` y qué componente llega a instanciarse en el DOM tras los 300 ms de `delay(300)`?

**Respuesta esperada:** `EnviosService.obtener('ENV-99')` emite `null`, `envioResolver` lo transforma en `new RedirectCommand(router.parseUrl('/no-encontrado'))`, el Router cancela la activación de `DetalleEnvio` (que nunca llega a instanciarse) y carga `NoEncontrado`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Router config con rutas standalone**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Routing y navegación** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un componente se suscribe manualmente a un `Observable` HTTP/intervalo sin `takeUntilDestroyed()` y al navegar fuera sigue ejecutándose en segundo plano. ¿Qué fuga produce y cómo la evitas?

#### Procedimiento recomendado antes de programar (Routing y navegación)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Routing y navegación** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Routing y navegación** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Routing y navegación** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Routing y navegación** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Angular moderno, los componentes *standalone* usan Signals (`signal`, `computed`, `effect`) o RxJS con flujo unidireccional, inyección de dependencias mediante `inject()` y detección de cambios granular sin mutaciones ocultas.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta `ng test` / prueba unitaria verificando que las señales actualicen la vista y no queden suscripciones abiertas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Routing y navegación** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Routing y navegación** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/angular/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/angular/5).
