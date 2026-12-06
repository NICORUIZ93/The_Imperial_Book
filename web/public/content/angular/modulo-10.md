# Módulo 10: Testing en Angular

> **De dónde venimos:** En el [Módulo 9: Estado](/curso/angular/9) cerraste *Práctica verificable de Estado*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (proyecto **Centro de control logístico Tienda Aurora (aurora-angular)**) para dar el siguiente paso lógico: **Testing en Angular**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/angular/aurora-angular`.

## Aprende construyendo

### Tema 1: TestBed y componentes standalone · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- montar un componente standalone aislado usando `TestBed.configureTestingModule` y `TestBed.createComponent`;
- pasar entradas a un `input()` signal correctamente mediante `fixture.componentRef.setInput(...)` o `bindings: [inputBinding(...)]`;
- sincronizar el DOM en pruebas asíncronas con `await fixture.whenStable()` y comprobar por qué intentar mutar un input signal con `.set()` falla en ejecución.

> **Problema real:** Al migrar un componente a `input.required<string>()`, una suite de pruebas heredada intenta asignar `fixture.componentInstance.titulo = 'Hola'` o `.set('Hola')`. La prueba falla en runtime o no dispara el enlace real de Angular, dejando sin verificar qué renderiza realmente la plantilla.

> **Modelo mental:** `TestBed` es un escenario mínimo donde Angular instancia un componente standalone y su plantilla real sin cargar el resto de la aplicación. Los `input()` signals son puertos de entrada de solo lectura para el componente: desde un test debes alimentarlos por fuera igual que haría un componente padre en producción —actualizando el binding con `fixture.componentRef.setInput(...)` o enlazándolo con `inputBinding('titulo', miSignal)` al crear la instancia— y esperar a `await fixture.whenStable()` para leer el DOM resultante.

#### Glosario del tema

**fixture.componentRef.setInput()**
- **Definición técnica:** Método oficial de `ComponentRef` que asigna o actualiza dinámicamente el valor de un `@Input` o `input()` signal en un componente montado con `TestBed`, activando la propagación normal de cambios.
- **En palabras sencillas:** La forma correcta de cambiar desde un test el valor de entrada de un componente como si se lo pasara su padre en la plantilla.
- **Ejemplo:** `fixture.componentRef.setInput('titulo', 'Hola mundo');`.
- **Error típico:** Intentar escribir `fixture.componentInstance.titulo.set('Hola')`: los `input()` signals son de solo lectura y no exponen `.set()` en runtime.

**inputBinding()**
- **Definición técnica:** Helper de `@angular/core` que vincula un input del componente creado con `TestBed.createComponent(Comp, { bindings: [...] })` a un `signal` o valor reactivo controlado por la prueba.
- **En palabras sencillas:** Conecta un signal de tu test directamente al atributo de entrada del componente desde el momento en que nace.
- **Ejemplo:** `TestBed.createComponent(Tarjeta, { bindings: [inputBinding('titulo', titulo)] });`.
- **Error típico:** Olvidar llamar `await fixture.whenStable()` después de actualizar el signal enlazado antes de inspeccionar `fixture.nativeElement.textContent`.

**fixture.whenStable()**
- **Definición técnica:** Método del `ComponentFixture` que devuelve una promesa resuelta cuando terminan la detección de cambios pendiente y las tareas asíncronas vinculadas al entorno de prueba (imprescindible en modo zoneless).
- **En palabras sencillas:** Esperar a que Angular termine de reflejar en el HTML los cambios de estado o inputs que acabas de provocar.
- **Ejemplo:** `titulo.set('Cambiado'); await fixture.whenStable();`.
- **Error típico:** Hacer `expect(fixture.nativeElement.textContent)` inmediatamente después de `setInput` o `titulo.set(...)` sin esperar el ciclo de actualización.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con TestBed real, que un input() signal se asigna desde una prueba con fixture.componentRef.setInput(...) o, al crear el componente, con bindings: [inputBinding(...)] —nunca escribiéndolo directamente—, reproduciendo el error real que ocurre al intentar el atajo incorrecto.**

#### LA ANALOGÍA
**Conceptos clave:** `TestBed.configureTestingModule`, `createComponent`, `componentRef.setInput`.

`TestBed` es el entorno de pruebas de Angular que permite crear una instancia real y renderizada de un componente dentro de un entorno controlado y aislado para pruebas, sin necesidad de arrancar la aplicación completa. `TestBed.configureTestingModule({ imports: [Tarjeta] })` declara qué componente (u otras dependencias) estarán disponibles en ese entorno de prueba específico; al tratarse de un componente standalone (Módulo 0), simplemente se importa directamente, sin necesidad de declarar un `NgModule` de pruebas dedicado como se requería en versiones anteriores de Angular.

`TestBed.createComponent(Tarjeta)` instancia realmente el componente dentro del entorno de prueba, devolviendo un `fixture` que da acceso tanto a la instancia del componente como a su elemento DOM real renderizado (`fixture.nativeElement`), permitiendo verificar tanto el estado interno del componente como lo que efectivamente se renderiza visualmente en el DOM, siendo esta verificación del DOM renderizado generalmente preferible a inspeccionar directamente propiedades internas del componente, dado que refleja más fielmente lo que un usuario real experimentaría.

`fixture.componentRef.setInput('titulo', 'Hola')` es la forma correcta y soportada de asignar un valor a un `input()` signal (Módulo 1) desde una prueba: dado que los inputs signal son de solo lectura desde la perspectiva del propio componente, no pueden asignarse directamente como una propiedad normal del componente; `setInput` pasa por el mecanismo interno correcto que Angular usa en producción para propagar valores de binding hacia inputs, siendo necesario además llamar `await fixture.whenStable()` después, para esperar a que la detección de cambios y cualquier efecto asociado (Módulo 2) se hayan estabilizado antes de hacer las aserciones.

**Analogía:** `TestBed` es como un laboratorio controlado donde se puede montar una réplica exacta de un componente para experimentar con él de forma aislada, sin afectar ni depender del resto de la aplicación; `setInput` es como ajustar un dial de entrada del experimento exactamente de la misma forma en que se ajustaría en el mundo real, en vez de forzar internamente un valor que el experimento nunca aceptaría normalmente.

**Diagrama — setInput respeta el mecanismo real de binding:**

```
┌──────────────┐   setInput('titulo','Hola')   ┌──────────────────┐
│ fixture         │ ──────────────────────────────▶│ componentRef       │
│ (entorno de test)│                                │ (mismo mecanismo   │
└──────────────┘                                │  que un binding    │
                                                  │  real en produccion)│
                                                  └──────────────────┘
```

**Código del ejemplo:**

```ts
describe('Tarjeta', () => {
  it('muestra el título', async () => {
    await TestBed.configureTestingModule({ imports: [Tarjeta] }).compileComponents();
    const fixture = TestBed.createComponent(Tarjeta);
    fixture.componentRef.setInput('titulo', 'Hola');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Hola');
  });
});
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌──────────────┐   setInput('titulo','Hola')   ┌──────────────────┐
│ fixture         │ ──────────────────────────────▶│ componentRef       │
│ (entorno de test)│                                │ (mismo mecanismo   │
└──────────────┘                                │  que un binding    │
                                                  │  real en produccion)│
                                                  └──────────────────┘
```

```ts
describe('Tarjeta', () => {
  it('muestra el título', async () => {
    await TestBed.configureTestingModule({ imports: [Tarjeta] }).compileComponents();
    const fixture = TestBed.createComponent(Tarjeta);
    fixture.componentRef.setInput('titulo', 'Hola');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Hola');
  });
});
```

```bash
npx -y @angular/cli@22 new demo-testbed --standalone --skip-git --defaults
cd demo-testbed
mkdir -p src/app
```

```ts
// src/app/tarjeta.ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-tarjeta',
  standalone: true,
  template: `<h2>{{ titulo() }}</h2>`,
})
export class Tarjeta {
  titulo = input.required<string>();
}
```

```ts
// src/app/tarjeta.spec.ts
import { TestBed } from '@angular/core/testing';
import { inputBinding, signal } from '@angular/core';
import { Tarjeta } from './tarjeta';

describe('formas soportadas de asignar un input signal en un test', () => {
  it('setInput propaga el valor y se refleja en el DOM renderizado', async () => {
    await TestBed.configureTestingModule({ imports: [Tarjeta] }).compileComponents();
    const fixture = TestBed.createComponent(Tarjeta);
    fixture.componentRef.setInput('titulo', 'Hola mundo');
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Hola mundo');
  });

  it('inputBinding asigna el input al crear el componente y sigue a su signal', async () => {
    const titulo = signal('Desde inputBinding');
    const fixture = TestBed.createComponent(Tarjeta, { bindings: [inputBinding('titulo', titulo)] });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Desde inputBinding');

    titulo.set('Cambiado');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Cambiado');
  });

  it('intentar llamar .set() directamente sobre el input signal falla en tiempo de ejecucion', async () => {
    await TestBed.configureTestingModule({ imports: [Tarjeta] }).compileComponents();
    const fixture = TestBed.createComponent(Tarjeta);
    fixture.componentRef.setInput('titulo', 'Valor inicial');
    await fixture.whenStable();

    expect(() => {
      (fixture.componentInstance.titulo as any).set('Intento invalido');
    }).toThrow();
  });
});
```

```bash
npx ng test --watch=false
```

> **Trampa común:** Crear un componente con `input.required()` mediante `TestBed.createComponent(Tarjeta)` sin pasar `bindings: [inputBinding(...)]` ni llamar enseguida a `fixture.componentRef.setInput(...)` antes de estabilizar la vista provoca el error `NG0950` al leer `titulo()` en la plantilla sin valor inicial.

#### Ejercicio verificable 1
Intermedio. ¿Qué método de `ComponentRef` permite asignar un valor a `titulo = input.required<string>()` después de crear el fixture sin mutar la instancia directamente?

<details>
<summary>Ver solución comentada</summary>

`fixture.componentRef.setInput('titulo', '...')` utiliza el mecanismo oficial de enlace de Angular para propagar el valor hacia el `input()` signal, mientras que llamar `.set()` sobre `componentInstance.titulo` lanza un error porque los inputs son señales de solo lectura.

</details>

**Respuesta esperada:** fixture.componentRef.setInput

</details>

### Tema 2: Angular Testing Library · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- renderizar componentes standalone con inputs y outputs declarativos usando `render()` de `@testing-library/angular`;
- consultar elementos por rol ARIA y nombre accesible (`screen.getByRole`) en lugar de clases CSS internas frágiles;
- simular interacciones realistas de usuario con `userEvent.click(...)` comprobando la resistencia de la prueba frente a refactors cosméticos.

> **Problema real:** Un diseñador cambia `.boton-interno-v1` por clases utilitarias de CSS sin modificar la funcionalidad de la pantalla. Al instante fallan cuarenta pruebas unitarias porque todas buscaban elementos con `querySelector('.boton-interno-v1')` en vez de consultar el botón tal como lo ve el usuario.

> **Modelo mental:** Angular Testing Library envuelve a `TestBed` para obligarte a probar la interfaz como un usuario real y no como un inspector del código fuente. Si el botón sigue teniendo rol `button` y nombre accesible `"Confirmar entrega"`, `screen.getByRole('button', { name: /confirmar entrega/i })` seguirá encontrándolo aunque cambies todas las clases CSS o reorganices los `<div>` internos; además, una prueba que falla con `getByRole` suele delatar un fallo real de accesibilidad.

#### Glosario del tema

**Consultas por rol (`screen.getByRole`)**
- **Definición técnica:** Método de consulta accesible que localiza un elemento del DOM por su rol semántico ARIA implícito o explícito (como `button`, `heading`, `textbox`) y su nombre accesible (`name`).
- **En palabras sencillas:** Buscar en pantalla "el botón que dice Confirmar entrega", igual que lo hace una persona o un lector de pantalla.
- **Ejemplo:** `screen.getByRole('button', { name: /confirmar entrega/i })`.
- **Error típico:** Recaer en `data-testid` o selectores CSS `.clase-interna` para botones y campos de formulario que ya tienen un rol y etiqueta accesibles claros.

**userEvent**
- **Definición técnica:** Utilidad de `@testing-library/user-event` que simula secuencias completas de eventos del navegador (foco, puntero, teclado, clic) de manera asíncrona al interactuar con un control.
- **En palabras sencillas:** Simula un clic o escritura real de persona en lugar de disparar un evento sintético aislado.
- **Ejemplo:** `await userEvent.click(screen.getByRole('button', { name: /confirmar entrega/i }));`.
- **Error típico:** Olvidar el `await` delante de `userEvent.click(...)`, provocando que el `expect` se ejecute antes de completarse la interacción.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con dos pruebas equivalentes (una por selector CSS interno y otra por rol/texto), que solo la prueba orientada al usuario sobrevive a un refactor puramente cosmético del componente — la garantía concreta que justifica preferir Angular Testing Library.**

#### LA ANALOGÍA
**Conceptos clave:** consultas orientadas al usuario, `render`, `screen`, `userEvent`.

Angular Testing Library es una capa sobre `TestBed` que promueve un estilo de prueba centrado deliberadamente en cómo un usuario real interactúa con la interfaz, en vez de en detalles internos de implementación: en lugar de acceder a elementos del DOM mediante selectores CSS internos (`fixture.nativeElement.querySelector('.boton-interno')`, que se rompe si el nombre de una clase CSS cambia por razones puramente visuales sin afectar el comportamiento real), se consulta el DOM por texto visible o por rol semántico de accesibilidad (`screen.getByRole('button', { name: /ver más/i })`), exactamente la misma información que un usuario (o una tecnología asistiva como un lector de pantalla) usaría para identificar ese elemento.

`render(Tarjeta, { inputs: { titulo: 'Hola' }, on: { seleccionar } })` renderiza el componente pasando directamente los valores de inputs y los manejadores de outputs (Módulo 1) como opciones declarativas, evitando gran parte de la ceremonia manual de `TestBed.configureTestingModule`/`createComponent`/`setInput` del Tema 1 para el caso común de simplemente montar un componente con ciertos valores iniciales. `userEvent.click(screen.getByRole('button', {...}))` simula una interacción de usuario real (incluyendo los eventos intermedios que un clic real dispara en un navegador, no solo el evento `click` final), disparando después la aserción sobre el manejador de output esperado (`expect(seleccionar).toHaveBeenCalled()`).

Este enfoque produce pruebas que sobreviven refactors internos de implementación (cambiar la estructura interna del HTML, renombrar clases CSS, reorganizar el árbol de componentes internos) siempre que el comportamiento observable desde la perspectiva del usuario permanezca igual, a diferencia de pruebas acopladas a selectores CSS internos, que se rompen ante cualquier cambio puramente cosmético sin relación real con el comportamiento probado.

**Analogía:** probar por selector CSS interno es como verificar que un cajero automático funciona revisando el color exacto de un cable interno específico; probar con Testing Library es como verificar que, al presionar el botón correcto en la pantalla (lo que cualquier usuario real haría), el dinero efectivamente sale — sin que importe qué cable interno específico haya cambiado de color entretanto.

**Diagrama — qué sobrevive a un refactor cosmético:**

```
┌───────────────────────────┐   renombrar .boton-interno   ┌────────┐
│ query por selector CSS       │ ─────────────────────────────▶│ ROTA    │
└───────────────────────────┘                                └────────┘
┌───────────────────────────┐   renombrar .boton-interno   ┌────────┐
│ query por rol/texto          │ ─────────────────────────────▶│ SIGUE   │
│ (screen.getByRole)           │                                │ PASANDO │
└───────────────────────────┘                                └────────┘
```

**Código del ejemplo:**

```ts
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

it('emite el evento al hacer click', async () => {
  const seleccionar = vi.fn();
  await render(Tarjeta, { inputs: { titulo: 'Hola' }, on: { seleccionar } });
  await userEvent.click(screen.getByRole('button', { name: /ver más/i }));
  expect(seleccionar).toHaveBeenCalled();
});
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```
┌───────────────────────────┐   renombrar .boton-interno   ┌────────┐
│ query por selector CSS       │ ─────────────────────────────▶│ ROTA    │
└───────────────────────────┘                                └────────┘
┌───────────────────────────┐   renombrar .boton-interno   ┌────────┐
│ query por rol/texto          │ ─────────────────────────────▶│ SIGUE   │
│ (screen.getByRole)           │                                │ PASANDO │
└───────────────────────────┘                                └────────┘
```

```ts
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

it('emite el evento al hacer click', async () => {
  const seleccionar = vi.fn();
  await render(Tarjeta, { inputs: { titulo: 'Hola' }, on: { seleccionar } });
  await userEvent.click(screen.getByRole('button', { name: /ver más/i }));
  expect(seleccionar).toHaveBeenCalled();
});
```

```bash
npm install @testing-library/angular @testing-library/user-event --save-dev
mkdir -p src/app
```

```ts
// src/app/boton-entrega.ts
import { Component, output } from '@angular/core';

@Component({
  selector: 'app-boton-entrega',
  standalone: true,
  template: `<button class="boton-interno-v1" (click)="confirmar.emit()">Confirmar entrega</button>`,
})
export class BotonEntrega {
  confirmar = output<void>();
}
```

```ts
// src/app/boton-entrega.spec.ts
import { TestBed } from '@angular/core/testing';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { BotonEntrega } from './boton-entrega';

describe('prueba acoplada a selector CSS interno (fragil)', () => {
  it('encuentra el boton por su clase CSS interna', async () => {
    await TestBed.configureTestingModule({ imports: [BotonEntrega] }).compileComponents();
    const fixture = TestBed.createComponent(BotonEntrega);
    fixture.detectChanges();
    const boton = fixture.nativeElement.querySelector('.boton-interno-v1');

    expect(boton).not.toBeNull();
  });
});

describe('prueba orientada al usuario con Testing Library (robusta)', () => {
  it('encuentra el boton por su rol y texto visible, sin importar su clase CSS', async () => {
    const confirmar = vi.fn();
    await render(BotonEntrega, { on: { confirmar } });

    await userEvent.click(screen.getByRole('button', { name: /confirmar entrega/i }));

    expect(confirmar).toHaveBeenCalled();
  });
});
```

```bash
npx ng test --watch=false
```

> **Trampa común:** Usar un `<div (click)="confirmar.emit()">Confirmar</div>` en lugar de un `<button>` nativo rompe simultáneamente la accesibilidad por teclado y las consultas `getByRole('button')` en Testing Library.

#### Ejercicio verificable 2
Básico. Si renombramos `class="boton-interno-v1"` a `class="btn-primario"` en `BotonEntrega`, ¿cuál de los dos bloques `describe` en `boton-entrega.spec.ts` sigue pasando sin modificar la prueba?

<details>
<summary>Ver solución comentada</summary>

El segundo bloque (`prueba orientada al usuario con Testing Library (robusta)`) sigue pasando porque consulta el botón por su rol semántico `button` y texto accesible `/confirmar entrega/i`, completamente independiente de las clases CSS internas. El primero falla porque `querySelector('.boton-interno-v1')` devuelve `null`.

</details>

**Respuesta esperada:** El bloque que usa Testing Library (screen.getByRole)

</details>

### Tema 3: Mockear HttpClient y el builder predeterminado basado en Vitest · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar `provideHttpClient()` junto con `provideHttpClientTesting()` en `TestBed` para interceptar peticiones HTTP en memoria;
- simular tanto respuestas exitosas (`req.flush([...])`) como errores HTTP (`req.flush(null, { status: 500, statusText: 'Error' })`) sin red ni backend real;
- comprender por qué `@angular/build:unit-test` adopta Vitest + jsdom como ejecutor predeterminado moderno frente a Karma/Jasmine.

> **Problema real:** Las pruebas unitarias de un servicio de usuarios fallan en CI de forma intermitente porque apuntan a un entorno de staging caído o tardan varios minutos en levantar Chrome con Karma cada vez que un desarrollador guarda un archivo.

> **Modelo mental:** `provideHttpClientTesting()` reemplaza el transporte de red por un buzón controlable (`HttpTestingController`) dentro de `TestBed`: tus servicios siguen usando `HttpClient` real, pero cada petición queda retenida en memoria hasta que tu prueba verifica su URL/método (`expectOne`) e inyecta la respuesta o error deseado (`flush`), cerrando con `verify()` para asegurar que no sobraron llamadas inesperadas. Todo ello corre en milisegundos sobre Vitest y jsdom gracias a `@angular/build:unit-test`.

#### Glosario del tema

**provideHttpClientTesting()**
- **Definición técnica:** Función proveedora de `@angular/common/http/testing` que sustituye el backend HTTP real en `TestBed` por un backend de pruebas inspeccionable vía `HttpTestingController`.
- **En palabras sencillas:** El enchufe de pruebas que desvía todas las llamadas de `HttpClient` hacia un simulador en memoria dentro del test.
- **Ejemplo:** `TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });`.
- **Error típico:** Registrar `provideHttpClientTesting()` sin incluir primero `provideHttpClient()`, lo que deja a `HttpClient` sin configurar.

**@angular/build:unit-test (Vitest)**
- **Definición técnica:** Builder oficial de Angular CLI que ejecuta pruebas unitarias por defecto con Vitest sobre jsdom en lugar de Karma + Jasmine.
- **En palabras sencillas:** El motor moderno y rápido que corre tus `.spec.ts` en Node con DOM simulado sin abrir un navegador Chrome completo en cada corrida.
- **Ejemplo:** `npx ng test --watch=false` ejecutando pruebas con `vi.fn()` y `expect(...).toEqual(...)`.
- **Error típico:** Usar sintaxis global heredada de Jasmine (`jasmine.createSpyObj`) en un proyecto nuevo configurado con Vitest en vez de `vi.fn()` / `vi.spyOn()`.

#### CÓMO FUNCIONA

En cada prueba, el servicio invoca `http.get('/api/usuarios')` y se suscribe. La petición queda en cola dentro de `HttpTestingController`; `httpMock.expectOne('/api/usuarios')` afirma que hubo exactamente una petición a esa ruta y entrega el `TestRequest`, permitiéndote probar la rama exitosa con `req.flush([...])` o la rama de fallo con `req.flush(null, { status: 500, statusText: 'Error' })`, rematando en `afterEach(() => httpMock.verify())`.

#### LA ANALOGÍA
**Conceptos clave:** `HttpTestingController`, aislamiento de pruebas del backend real, migración de Karma a Vitest.

`HttpTestingController` es el mecanismo de Angular para interceptar peticiones HTTP realizadas durante una prueba sin que lleguen a un servidor real: `httpMock.expectOne('/api/usuarios')` verifica que exactamente una petición a esa URL fue realizada por el código bajo prueba, devolviendo un objeto `req` sobre el que se puede llamar `req.flush([{ id: 1, nombre: 'Ana' }])` para simular la respuesta exacta del servidor que la prueba necesita, permitiendo probar cómo el servicio o componente maneja esa respuesta específica (incluyendo casos de error simulados con `req.flush(null, { status: 500, statusText: 'Error' })`) sin ninguna dependencia de un backend real disponible ni de datos reales impredecibles.

Históricamente, las pruebas de Angular se ejecutaban con Karma (un ejecutor de pruebas que abre un navegador real, típicamente Chrome, para ejecutar las pruebas dentro de él) combinado con Jasmine como framework de aserciones; hoy `ng new` configura por defecto el builder `@angular/build:unit-test`, que usa Vitest y jsdom (Karma sigue soportado como opción heredada; fuente: https://angular.dev/guide/testing). Vitest es un ejecutor de pruebas considerablemente más rápido para arrancar y para el modo watch de desarrollo (re-ejecutar automáticamente solo las pruebas afectadas por un cambio de archivo), dado que Vitest puede ejecutar pruebas en un entorno simulado de DOM sin necesidad de abrir un navegador real completo para cada ejecución, aunque sigue siendo posible ejecutar contra un navegador real cuando es necesario verificar comportamiento específico de un motor de renderizado particular.

**Analogía:** `HttpTestingController` es como un actor que se hace pasar por el servidor real durante un ensayo teatral, respondiendo exactamente las líneas que el guion de la prueba requiere, sin necesidad de que el servidor real (y todos sus datos reales impredecibles) esté presente en el ensayo; migrar de Karma a Vitest es como reemplazar un ensayo que requiere montar el escenario físico completo cada vez por uno que puede simularse rápidamente en una sala más simple, llegando al mismo resultado con mucha menor fricción de configuración.

**Diagrama — dos escenarios simulados con la misma peticion:**

```
servicio.cargarUsuarios()
        │
        ▼
┌──────────────────┐
│ HttpTestingController│
└──────────────────┘
   │ flush([...])         │ flush(null, {status:500})
   ▼                       ▼
┌───────────┐        ┌────────────┐
│ caso exito  │        │ caso error  │
└───────────┘        └────────────┘
```

**Código del ejemplo:**

```ts
const httpMock = TestBed.inject(HttpTestingController);
servicio.cargarUsuarios().subscribe();
const req = httpMock.expectOne('/api/usuarios');
req.flush([{ id: 1, nombre: 'Ana' }]);
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás confirmar, con `HttpTestingController` real, tanto una respuesta exitosa como un error 500 simulados, verificando en código que un servicio maneja ambos casos sin ninguna dependencia de un backend real.

**Conocimiento previo:** Módulo 7 de este track (`HttpTestingController`); Temas 1-2 de este módulo.

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

1. Configura el `TestBed` del servicio con `providers: [provideHttpClient(), provideHttpClientTesting()]` e inyecta tanto tu servicio como `HttpTestingController`.
2. En el caso exitoso, llama a `servicio.cargarUsuarios().subscribe(...)`, captura la petición con `const req = httpMock.expectOne('/api/usuarios')`, responde con `req.flush([{ id: 1, nombre: 'Ana' }])` y comprueba los datos recibidos.
3. En el caso de error, repite el flujo y responde con `req.flush(null, { status: 500, statusText: 'Error' })` para validar cómo el servicio captura o propaga el fallo, ejecutando `httpMock.verify()` en `afterEach`.

> **Trampa común:** Llamar a `httpMock.expectOne(...)` antes de suscribirse al `Observable` devuelto por el servicio: como `HttpClient` devuelve Observables fríos, ninguna petición existe todavía hasta que ocurre `.subscribe()` (o `toSignal()`), provocando que `expectOne` falle por 0 peticiones encontradas.

#### Ejercicio verificable 3
Intermedio. ¿Qué llamada sobre `TestRequest` (`req`) simula una falla de servidor HTTP 500 en una prueba con `HttpTestingController`?

<details>
<summary>Ver solución comentada</summary>

`req.flush(null, { status: 500, statusText: 'Error' })` completa la petición interceptada emitiendo un `HttpErrorResponse` con código 500 hacia el suscriptor del servicio, permitiendo probar el manejo de errores sin levantar ningún servidor.

</details>

**Respuesta esperada:** req.flush(null, { status: 500, statusText: 'Error' })

</details>

### Tema 4: Angular Material y CDK: componentes accesibles probados con harnesses · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- construir una tabla accesible con `mat-table`, botones y chips de Angular Material;
- anunciar actualizaciones dinámicas de estado a lectores de pantalla usando `LiveAnnouncer` de `@angular/cdk/a11y`;
- probar componentes de Material mediante *component harnesses* (`TestbedHarnessEnvironment`, `MatTableHarness`, `MatButtonHarness`) sin acoplar los tests a clases CSS internas de la librería.

> **Problema real:** Un equipo prueba una tabla de Material consultando `.mat-mdc-row` y `.mdc-button__label` en sus `.spec.ts`. Al actualizar a la siguiente versión mayor de Angular Material, los nombres internos de las clases DOM cambian y se rompen cincuenta pruebas aunque la tabla siga funcionando perfectamente.

> **Modelo mental:** Angular CDK aporta los cimientos accesibles sin estilo visual (`LiveAnnouncer`, overlays, foco), Angular Material añade encima la estética y ergonomía Material Design, y los **harnesses** actúan como un contrato oficial de pruebas por encima de su HTML interno: tu test pide `MatTableHarness` y `MatButtonHarness` como un usuario interactúa con filas y botones, mientras el equipo de Material mantiene los harnesses alineados con cada actualización de la librería.

#### Glosario del tema

**Component Harness (`TestbedHarnessEnvironment`)**
- **Definición técnica:** Abstracción de prueba proporcionada por `@angular/cdk/testing` y `@angular/material/*/testing` que encapsula la estructura DOM interna de un componente UI detrás de una API asíncrona estable.
- **En palabras sencillas:** Un mando a distancia oficial para probar tablas, botones o diálogos de Material en tests sin tocar sus etiquetas o clases CSS privadas.
- **Ejemplo:** `const loader = TestbedHarnessEnvironment.loader(fixture); const tabla = await loader.getHarness(MatTableHarness);`.
- **Error típico:** Mezclar `querySelector('.mat-mdc-cell')` dentro de un test con harnesses o olvidar el `await` en los métodos de harness (todos son asíncronos).

**LiveAnnouncer (`@angular/cdk/a11y`)**
- **Definición técnica:** Servicio de accesibilidad del Angular CDK que gestiona una región `aria-live` oculta para leer mensajes dinámicos en tecnologías asistivas sin mover el foco del usuario.
- **En palabras sencillas:** Un locutor invisible que avisa a las personas que usan lector de pantalla cuando algo importante cambió en la página (como marcar una entrega).
- **Ejemplo:** `this.anunciador.announce('Envío BO-1 entregado. Quedan 1 en ruta');`.
- **Error típico:** Actualizar contadores visuales silenciosamente asumiendo que el usuario vidente o un rol ARIA estático de la tabla comunica la acción recién completada.

#### LA ANALOGÍA
**Angular Material** ofrece componentes que siguen Material Design y las pautas de accesibilidad (roles ARIA, foco, teclado). Debajo está el **CDK** (Component Dev Kit): utilidades sin estilo como `LiveAnnouncer` (anuncia texto a lectores de pantalla), `FocusTrap` u *overlays*, que sirven aunque uses otro diseño. Los **harnesses** (`MatTableHarness`, `MatButtonHarness`) son APIs de prueba que interactúan con el componente como lo haría una persona, sin depender de su HTML interno.

**Analogía:** Material es una cocina modular que ya viene con enchufes e instalaciones en regla; el harness es el inspector que prueba que los interruptores funcionan sin abrir las paredes.

**Diagrama:**

```mermaid
flowchart LR
    T[Tablero] --> MT[mat-table]
    T --> MB[mat-flat-button]
    T --> LA[LiveAnnouncer del CDK]
    S[spec] --> H[harnesses]
    H --> MT
    H --> MB
```

**¿Por qué es importante?** porque usar bien una librería de componentes ahorra semanas de trabajo, mejora la accesibilidad y hace que las pruebas sobrevivan a los cambios visuales.
**Fuente oficial:** [Angular Material: Table](https://material.angular.dev/components/table/overview), [Angular CDK: Component Harnesses](https://material.angular.dev/cdk/test-harnesses/overview).
**Conceptos clave:** Angular Material, CDK, `LiveAnnouncer`, `mat-table`, component harness, `TestbedHarnessEnvironment`, accesibilidad.
**Cuándo no usarlo:** si el producto tiene un sistema de diseño propio muy distinto de Material, usa solo el CDK y tus estilos, en lugar de pelear con los estilos de Material.

**Transferencia al proyecto integrador «Centro de control logístico»:** reemplaza la tabla de envíos del centro de control por `mat-table` y cubre sus acciones con harnesses.
Como **siguiente** paso, aplica lo aprendido en el proyecto integrador del track y compara el resultado con lo que esperabas.
**Errores comunes:** probar un `mat-table` consultando clases CSS internas de Material en vez de un harness (`MatTableHarness`), lo que rompe la prueba en cada actualización de versión; omitir `LiveAnnouncer` al anunciar un cambio de estado y asumir que el rol ARIA del componente ya lo cubre.

#### CÓMO FUNCIONA
`TestbedHarnessEnvironment.loader(fixture)` crea un `HarnessLoader` ligado al `fixture` de `TestBed`. Desde allí, `loader.getHarness(...)` localiza las instancias reales de `MatTableHarness`, `MatButtonHarness` y `MatChipHarness`, ejecutando acciones (`await boton.click()`) y leyendo el estado visible (`await tabla.getCellTextByColumnName()`, `await boton.isDisabled()`) con sincronización automática de la detección de cambios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```bash
mkdir angular-material && cd angular-material
npx -y @angular/cli@22 new tablero-material --defaults --skip-git --style=css --ssr=false
cd tablero-material
npm install @angular/material@22 @angular/cdk@22
```

```typescript
import { Component, computed, inject, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { LiveAnnouncer } from '@angular/cdk/a11y';

interface Envio { guia: string; barrio: string; estado: 'en ruta' | 'entregado'; }

@Component({
  selector: 'app-tablero',
  imports: [MatTableModule, MatButtonModule, MatChipsModule],
  template: `
    <h2 id="titulo">Envíos de hoy</h2>
    <mat-chip-set aria-label="Resumen">
      <mat-chip>{{ pendientes() }} en ruta</mat-chip>
    </mat-chip-set>

    <table mat-table [dataSource]="envios()" aria-labelledby="titulo">
      <ng-container matColumnDef="guia">
        <th mat-header-cell *matHeaderCellDef>Guía</th>
        <td mat-cell *matCellDef="let e">{{ e.guia }}</td>
      </ng-container>
      <ng-container matColumnDef="barrio">
        <th mat-header-cell *matHeaderCellDef>Barrio</th>
        <td mat-cell *matCellDef="let e">{{ e.barrio }}</td>
      </ng-container>
      <ng-container matColumnDef="estado">
        <th mat-header-cell *matHeaderCellDef>Estado</th>
        <td mat-cell *matCellDef="let e">{{ e.estado }}</td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="columnas"></tr>
      <tr mat-row *matRowDef="let fila; columns: columnas"></tr>
    </table>

    <button mat-flat-button (click)="entregarPrimero()" [disabled]="pendientes() === 0">
      Marcar primera entrega
    </button>
  `,
})
export class Tablero {
  private anunciador = inject(LiveAnnouncer);   // CDK: avisa a lectores de pantalla
  columnas = ['guia', 'barrio', 'estado'];
  envios = signal<Envio[]>([
    { guia: 'BO-1', barrio: 'Chapinero', estado: 'en ruta' },
    { guia: 'BO-2', barrio: 'Suba', estado: 'en ruta' },
    { guia: 'BO-3', barrio: 'Bosa', estado: 'entregado' },
  ]);
  pendientes = computed(() => this.envios().filter((e) => e.estado === 'en ruta').length);

  entregarPrimero() {
    const indice = this.envios().findIndex((e) => e.estado === 'en ruta');
    if (indice < 0) return;
    this.envios.update((lista) => lista.map((e, i) => (i === indice ? { ...e, estado: 'entregado' } : e)));
    this.anunciador.announce(`Envío ${this.envios()[indice].guia} entregado. Quedan ${this.pendientes()} en ruta`);
  }
}
```

```typescript
import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatTableHarness } from '@angular/material/table/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatChipHarness } from '@angular/material/chips/testing';
import { Tablero } from './tablero';

describe('Tablero con Angular Material', () => {
  it('marca entregas y deshabilita el botón al terminar', async () => {
    const fixture = TestBed.createComponent(Tablero);
    // Los harnesses prueban el componente como lo usa una persona, sin depender del HTML interno
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const tabla = await loader.getHarness(MatTableHarness);
    const boton = await loader.getHarness(MatButtonHarness.with({ text: /Marcar primera/ }));
    const chip = await loader.getHarness(MatChipHarness);

    expect((await tabla.getRows()).length).toBe(3);
    expect(await chip.getText()).toBe('2 en ruta');

    await boton.click();
    await boton.click();

    const estados = await tabla.getCellTextByColumnName();
    expect(estados['estado'].text).toEqual(['entregado', 'entregado', 'entregado']);
    expect(await chip.getText()).toBe('0 en ruta');
    expect(await boton.isDisabled()).toBe(true);
  });
});
```

```bash
rm src/app/app.spec.ts
npx ng test --watch=false
```

```text
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

> **Trampa común:** Olvidar el `await` al invocar `loader.getHarness(...)`, `boton.click()` o `tabla.getCellTextByColumnName()`, haciendo que el test compare una `Promise` pendiente contra un arreglo o booleano y falle de forma confusa.

#### Ejercicio verificable 4
Intermedio. En el test `Tablero con Angular Material`, ¿qué clase del CDK se usa para obtener el `loader` a partir del `fixture` y solicitar luego `MatTableHarness` y `MatButtonHarness`?

<details>
<summary>Ver solución comentada</summary>

`TestbedHarnessEnvironment.loader(fixture)` (importado de `@angular/cdk/testing/testbed`) crea el `HarnessLoader` conectado al ciclo de detección de cambios del `fixture`, permitiendo localizar y operar los harnesses de Angular Material de forma segura.

</details>

**Respuesta esperada:** TestbedHarnessEnvironment

</details>

> **Hacia dónde vamos:** En el [Módulo 11: Performance y SSR](/curso/angular/11) continuarás dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (sin empezar en carpetas desconectadas) para avanzar hacia **Performance, SSR y zoneless**.
