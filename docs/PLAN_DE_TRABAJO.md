# Plan de trabajo: Angular completo y curso de Clean Code + Arquitectura Hexagonal

Fecha: 8 de diciembre de 2026. Pedido de Nicolás: quitar las preguntas de los escalones, rehacer Angular con muchos más temas, nombres y explicación técnica correctos, más visualización y ayuda de maquetación, e implementar el curso de Clean Code y Arquitectura Hexagonal con Java y Spring.

## Reglas que aplican a todo

- Tema → explicación → ejemplos que suben de a un escalón.
- **Sin ejercicios, preguntas ni retos:** cada tema se aprende con su explicación y ejemplos que suben de a un escalón (y más temas en vez de ejercicios).
- Nombres de tema que digan qué aprendes, en español claro (no «`set`» ni «Una clase»).
- Cada término técnico se define bien la primera vez, con el nombre oficial entre paréntesis.
- Todo el código se prueba con la versión actual (Angular 22.3, Spring Boot 4.2, Java 25) antes de publicar.
- Todo dentro de la página y sin internet; enlaces solo para ir más allá.
- Se publica en `main` al terminar cada fase.

## Fase 1 · Quitar los ejercicios (hecho)

Se quitaron todas las preguntas de Angular; el validador ya no pide ejercicios y rechaza la sección «Ejercicios» en el formato de temas.

## Fase 2 · Angular: temario obligatorio (8 dic 2026, entregado por Nicolás)

Nombres de los temas: los oficiales de Angular (Componentes Standalone, Data Binding, Signals, linkedSignal…), con la explicación sencilla en el texto. Cada API se prueba en Angular 22.3 antes de escribirla; si algo del temario no existe o cambió en la versión 22, se enseña lo real y se avisa.

**Fase 1 · Fundamentos del ecosistema**
- Cap. 0 · Preparar el entorno: Node.js, Angular CLI y VS Code
- Cap. 1 · JavaScript moderno (ES2022+): módulos ESM, destructuring, spread/rest, optional chaining, nullish coalescing, promesas y async/await
- Cap. 2 · TypeScript para Angular: interface y type, genéricos, decoradores, async/await tipado y tipos utilitarios (Partial, Omit, Pick, Record)
- Cap. 3 · Angular CLI y estructura del workspace standalone: ng new, ng generate, angular.json, main.ts, app.config.ts, bootstrapApplication (sin NgModules)

**Fase 2 · Componentes y plantillas**
- Cap. 4 · Componentes Standalone: @Component, selector, template, styles, imports, encapsulación de estilos y :host
- Cap. 5 · Maquetación de componentes: modelo de caja, Flexbox, CSS Grid, diseño responsive y variables CSS
- Cap. 6 · Plantillas y Data Binding: interpolación, property binding, attribute/class/style binding, event binding, two-way binding con signals, variables de plantilla, pipes y @let
- Cap. 7 · Control de flujo nativo: @if/@else, @for con track, $index y @empty, @switch
- Cap. 8 · Comunicación entre componentes: input(), input.required(), output(), model(), proyección de contenido (ng-content) y viewChild()
- Cap. 9 · Ciclo de vida y @defer: ngOnInit, ngOnDestroy, DestroyRef, afterNextRender; @defer, disparadores, @placeholder y @loading

**Fase 3 · Reactividad moderna (Signals)**
- Cap. 10 · Signals básicos: signal(), computed(), effect(); leer, set() y update()
- Cap. 11 · Signals avanzados: linkedSignal(), untracked(), afterRenderEffect(), resource()
- Cap. 12 · Interoperabilidad RxJS ↔ Signals: Observables, operadores, toSignal(), toObservable() y cuándo usar cada uno
- Cap. 13 · Change Detection y Zoneless: OnPush, Eager, provideZonelessChangeDetection() y por qué zone.js ya no hace falta

**Fase 4 · Lógica de negocio y datos**
- Cap. 14 · Inyección de dependencias moderna: inject(), InjectionToken, proveedores y jerarquía de inyectores
- Cap. 15 · Servicios y estado compartido: @Service() (nuevo en 22) y @Injectable({ providedIn: 'root' }), servicios que exponen signals
- Cap. 16 · HttpClient y httpResource: provideHttpClient(withFetch()), GET, POST, PUT, DELETE, httpResource() y manejo de errores
- Cap. 17 · Interceptores funcionales: HttpInterceptorFn para autenticación, registro y errores centralizados

**Fase 5 · Navegación y formularios**
- Cap. 18 · Routing moderno: provideRouter, RouterOutlet, routerLink, parámetros de ruta y de query, rutas hijas y redirecciones
- Cap. 19 · Lazy Loading y Guards: loadComponent, loadChildren, CanActivateFn, CanDeactivateFn y resolvers
- Cap. 20 · Formularios reactivos: FormGroup, FormControl, FormArray y validadores tipados
- Cap. 21 · Signal Forms: form(), schema(), validación síncrona y asíncrona, y el estado del formulario como signal

**Fase 6 · Calidad y producción**
- Cap. 22 · Testing con Vitest: TestBed, Angular Testing Library (consultas por rol), pruebas de signals y de HTTP
- Cap. 23 · Testing E2E: Playwright (y Cypress) para login, compra y navegación
- Cap. 24 · Autenticación: JWT, interceptor del token, guards y manejo de sesión
- Cap. 25 · Despliegue y CI/CD: build de producción, entornos, GitHub Actions y actualización con ng update

**Fase 7 · Arquitectura y nivel experto**
- Cap. 26 · Gestión de estado global: NgRx (Store, Effects, Selectors) frente a servicios con signals
- Cap. 27 · Arquitectura por features: core/, shared/, features/ y reglas de importación
- Cap. 28 · Rendimiento avanzado: virtualización con @angular/cdk/scrolling, NgOptimizedImage y Angular DevTools
- Cap. 29 · SSR e hidratación: hidratación incremental, event replay, TransferState y modos de render por ruta
- Cap. 30 · Accesibilidad (a11y): foco en rutas y modales, aria-live, Angular Aria y pruebas con axe-core
- Cap. 31 · Seguridad: DomSanitizer, CSP con ngCspNonce y Trusted Types
- Cap. 32 · Monorepos y microfrontends: Nx y Native Federation
- Cap. 33 · Angular Native (opcional)
- Cap. 34 · Proyecto final

### Cómo se hace cada capítulo

1. Probar cada API del capítulo en un proyecto Angular 22.3 (y anotar lo que no exista o haya cambiado).
2. Escribir los temas: explicación corta y ejemplos que suben de a un escalón, sin ejercicios.
3. Visualización: animación de código vivo en cada tema; diagrama cuando haya estructura (árbol, flujo de datos, rutas); en maquetación, el CSS al lado de la caja que se mueve.
4. Validador, pruebas de la página y publicación en `main`.

El contenido actual de Angular (cap. 0–16) se reparte en este temario; lo que ya está probado se reutiliza.

## Fase 3 · Visualización y maquetación

- Más animaciones «código vivo» (archivo, línea que cambia y página al lado).
- Diagramas de estructura: árbol de componentes, flujo de datos padre ↔ hijo, cómo viaja una ruta.
- En maquetación, vista lado a lado: el CSS que cambia y la caja que se mueve (Flexbox y Grid interactivos).
- Plantillas de maquetación listas para copiar (menú, tarjetas, formulario, tabla) para usar en los ejemplos.

## Fase 4 · Curso nuevo: Clean Code y Arquitectura Hexagonal con Java y Spring

Parte 1 · Código limpio: por qué limpiar, nombres, métodos pequeños, comentarios y formato, errores y excepciones, clases y SOLID, pruebas limpias, refactorizar paso a paso.

Parte 2 · Arquitectura hexagonal: el problema, el dominio en Java puro, puertos, adaptadores, ensamblar con Spring y Gradle multimódulo, probar cada capa (JUnit, Testcontainers, ArchUnit), el error de la hexagonal de mentira y el proyecto final (servicio de pedidos de Reparto).

El tema de hexagonal del capítulo 17 de Spring Boot se mueve a este curso para no repetirlo.

## Estado (8 dic 2026, noche)

- Angular: los 35 capítulos del temario obligatorio están publicados (0–34).
- Curso nuevo «Clean Code y Arquitectura Hexagonal con Java y Spring»: 16 capítulos publicados (`clean-code`).
- Pendiente: el tema de Spring Modulith del capítulo 17 de Spring Boot sigue allá (no se movió).

## Orden y entregas

1. Fase 1 (quitar ejercicios) → publicar.
2. Fase 2 y 3 juntas, capítulo por capítulo del temario obligatorio, publicando cada capítulo.
3. Fase 4, capítulo por capítulo, publicando cada capítulo.
