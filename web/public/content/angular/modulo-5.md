# Módulo 5: Formularios reactivos y template-driven

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Formularios reactivos y template-driven**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Reactive Forms — FormGroup y FormControl**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Formularios reactivos y template-driven**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **Formularios reactivos y template-driven**.

**Ficha conceptual (las 5 preguntas clave para Formularios reactivos y template-driven):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Formularios reactivos y template-driven** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Formularios reactivos y template-driven** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **Formularios reactivos y template-driven** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Formularios reactivos y template-driven**. |


### Tema 1: Reactive Forms — FormGroup y FormControl · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Construir un `FormGroup` estrictamente tipado con controles `nonNullable: true` y validadores síncronos compuestos (`Validators.required`, `Validators.email`).
- Verificar en tests unitarios puros (sin renderizar HTML ni usar `TestBed`) que cada validador expone su clave exacta dentro de `control.errors`.
- Diferenciar los distintos estados de error de un mismo campo (`required` frente a `email`) para mostrar mensajes precisos en la plantilla.

**Problema real:** Un formulario de checkout muestra el mensaje genérico «Email obligatorio» incluso cuando el usuario ya escribió `ana@`, porque la plantilla solo comprueba `email.invalid` en vez de inspeccionar `email.errors?.['required']` y `email.errors?.['email']`, o porque al llamar a `form.reset()` sin `nonNullable: true` los controles se vuelven `null` y rompen el tipado estricto.

**Modelo mental:** En Reactive Forms, la fuente de verdad vive en un árbol síncrono de objetos TypeScript (`FormGroup` -> `FormControl`), no en el DOM. Cada `setValue()` reevalúa de inmediato los validadores y recalcula `errors` y `valid` de abajo hacia arriba, permitiendo probar toda la lógica del formulario como funciones puras.

#### Conceptos clave
- **`FormGroup`:** Contenedor que agrupa controles nombrados y calcula su validez agregada a partir del estado de todos sus hijos.
- **`nonNullable: true`:** Opción de `FormControl` que hace que `reset()` devuelva el valor inicial (por ejemplo `''`) en lugar de `null`, manteniendo el tipo `string` en lugar de `string | null`.
- **`ValidationErrors`:** Objeto clave-valor retornado por un validador (como `{ email: true }`) o `null` cuando el control es válido.

#### Vista previa visual: Formulario Reactivo con validación por campo

```preview
<style>
  form { display: grid; gap: 8px; max-width: 340px; background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 12px; }
  input { width: 100%; padding: 6px 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); color: var(--fg); }
  .err { color: #ef4444; font-size: 11px; min-height: 14px; }
  button { background: var(--accent); color: #fff; border: 0; padding: 7px 12px; border-radius: 6px; cursor: pointer; font-weight: 600; }
  button:disabled { opacity: .45; cursor: not-allowed; }
</style>
<form id="f">
  <div><input id="nombre" placeholder="Nombre destinatario (mín. 3 letras)" /><div class="err" id="eNombre"></div></div>
  <div><input id="email" placeholder="correo@empresa.com" /><div class="err" id="eEmail"></div></div>
  <button id="send" type="submit" disabled>Registrar despacho</button>
  <div id="ok" style="font-size:12px;color:#16a34a"></div>
</form>
<script>
  const nombre = document.getElementById('nombre'), email = document.getElementById('email'), send = document.getElementById('send');
  function validar() {
    const okN = nombre.value.trim().length >= 3;
    const okE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    document.getElementById('eNombre').textContent = nombre.value && !okN ? 'Mínimo 3 caracteres.' : '';
    document.getElementById('eEmail').textContent = email.value && !okE ? 'Formato de correo inválido.' : '';
    send.disabled = !(okN && okE);
  }
  nombre.oninput = email.oninput = validar;
  document.getElementById('f').onsubmit = (e) => { e.preventDefault(); document.getElementById('ok').textContent = '✓ Formulario válido enviado.'; };
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
FormGroup { nombre, email }
        │
        ▼
┌─────────────────┐   errors?.['required']   ┌──────────────────────┐
│ email = ''       │ ─────────────────────────▶│ "El email es obligatorio" │
└─────────────────┘                            └──────────────────────┘
┌─────────────────┐   errors?.['email']       ┌──────────────────────┐
│ email = 'x'      │ ─────────────────────────▶│ "Formato de email inválido"│
└─────────────────┘                            └──────────────────────┘
```

```ts
form = new FormGroup({
  nombre: new FormControl('', [Validators.required]),
  email: new FormControl('', [Validators.required, Validators.email]),
});
```

```html
<input [formControl]="form.controls.email" />
@if (form.controls.email.errors?.['email']) {
  <span class="error">Email inválido</span>
}
```

```bash
npx -y @angular/cli@22 new demo-forms --standalone --skip-git --defaults
cd demo-forms
mkdir -p src/app
```

```ts
// src/app/delivery-form.model.ts
import { FormControl, FormGroup, Validators } from '@angular/forms';

export function crearFormularioEntrega() {
  return new FormGroup({
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });
}
```

```ts
// src/app/delivery-form.model.spec.ts
import { crearFormularioEntrega } from './delivery-form.model';

describe('FormGroup de entrega valida campos y reporta el error especifico', () => {
  it('con campos vacios, reporta "required" en ambos controles', () => {
    const form = crearFormularioEntrega();
    expect(form.valid).toBe(false);
    expect(form.controls.nombre.errors?.['required']).toBe(true);
    expect(form.controls.email.errors?.['required']).toBe(true);
  });

  it('con email mal formado, reporta "email" (no "required")', () => {
    const form = crearFormularioEntrega();
    form.controls.nombre.setValue('Ana');
    form.controls.email.setValue('no-es-un-email');
    expect(form.controls.email.errors?.['email']).toBe(true);
    expect(form.controls.email.errors?.['required']).toBeUndefined();
    expect(form.valid).toBe(false);
  });

  it('con todos los campos validos, el formulario completo es valido', () => {
    const form = crearFormularioEntrega();
    form.controls.nombre.setValue('Ana');
    form.controls.email.setValue('ana@example.com');
    expect(form.valid).toBe(true);
  });
});
```

> **Trampa común:** Olvidar `{ nonNullable: true }` al crear un `FormControl('')`: al ejecutar `form.reset()`, Angular asigna `null` al control en vez de `''`, lo que obliga a lidiar con `string | null` o provoca fallos al llamar métodos de cadena como `.trim()`.

#### Ejercicio verificable 1

En `delivery-form.model.spec.ts`, si solo asignas `form.controls.email.setValue('ana@example.com')` dejando `nombre` vacío, ¿qué valores tendrán `form.controls.email.valid`, `form.controls.nombre.errors?.['required']` y `form.valid`?

**Respuesta esperada:** `form.controls.email.valid` es `true`, `form.controls.nombre.errors?.['required']` es `true`, y `form.valid` sigue siendo `false` porque un `FormGroup` solo es válido cuando todos sus controles hijos son válidos.

</details>

### Tema 2: Validadores asíncronos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Escribir un validador asíncrono `AsyncValidatorFn` que consulta un servicio basado en `Observable` y mapea la respuesta a un objeto de error o `null`.
- Comprobar con relojes simulados de Vitest (`vi.useFakeTimers()` y `vi.advanceTimersByTime(300)`) la transición real `PENDING` -> `INVALID` / `VALID`.
- Combinar validadores síncronos y asíncronos entendiendo por qué Angular solo dispara los asíncronos cuando los síncronos ya pasaron.

**Problema real:** Un formulario de registro permite pulsar «Enviar» mientras la verificación HTTP de disponibilidad de email todavía está en vuelo, o se queda atascado para siempre en `status: 'PENDING'` porque el Observable devuelto por el validador asíncrono (por ejemplo, un `Subject` o store) nunca completa.

**Modelo mental:** Un control con `AsyncValidatorFn` pasa a `status: 'PENDING'` en cuanto sus validadores síncronos pasan; Angular se suscribe al Observable retornado, cancela automáticamente suscripciones anteriores si el valor vuelve a cambiar, y solo fija `VALID` o `INVALID` cuando el Observable emite y completa.

#### Conceptos clave
- **`AsyncValidatorFn`:** Función que recibe un `AbstractControl` y devuelve un `Observable<ValidationErrors | null>` o una `Promise<ValidationErrors | null>`.
- **Estado `PENDING`:** Estado intermedio de un control (y de su `FormGroup` padre) mientras al menos un validador asíncrono aún no ha resuelto.
- **Reloj simulado (`vi.useFakeTimers`):** Utilidad de Vitest que controla el paso del tiempo en tests para probar `delay(300)` o `debounceTime` de forma determinista y sin esperas reales.

#### LA IDEA EN UNA FRASE
**Al finalizar podrás confirmar, con el reloj simulado de Vitest (vi.useFakeTimers() y vi.advanceTimersByTime()), que un control con un validador asíncrono real permanece en estado PENDING mientras la petición simulada está en curso, y se resuelve a VALID o INVALID exactamente cuando el Observable emite.**

#### LA ANALOGÍA
**Conceptos clave:** `AsyncValidatorFn`, validación contra un servicio externo.

Un validador asíncrono verifica una condición que requiere consultar una fuente externa (típicamente el servidor, mediante una petición HTTP), como verificar si un email ya está registrado en el sistema antes de permitir continuar un formulario de registro, una validación que no puede resolverse instantáneamente y de forma síncrona como los validadores del Tema 1 (`Validators.required`, que puede evaluarse inmediatamente sin ninguna espera). Un `AsyncValidatorFn` recibe el control a validar y devuelve un Observable (o una Promesa) que eventualmente emite `null` (si la validación pasa) o un objeto de error (si falla), integrándose con el mismo mecanismo de reporte de errores que los validadores síncronos, de modo que la plantilla puede consultar `form.controls.email.errors?.["emailOcupado"]` exactamente con la misma sintaxis usada para errores de validadores síncronos.

Angular gestiona automáticamente el estado `pending` del control mientras el validador asíncrono está en curso (mientras espera la respuesta de la petición HTTP), permitiendo mostrar un indicador visual de "verificando..." mientras la validación asíncrona todavía no ha resuelto, y solo marcando el control como definitivamente válido o inválido una vez que la respuesta llega. Es importante que un validador asíncrono que dispara una petición HTTP incluya debounce (Módulo 6 del track de JavaScript, y RxJS en el Módulo 6 de este track) para no disparar una petición nueva en cada tecla presionada mientras el usuario aún está escribiendo el valor a validar, evitando saturar innecesariamente el servidor con peticiones de validación disparadas prematuramente antes de que el usuario termine de escribir.

Combinar validadores síncronos y asíncronos en el mismo control es común y natural: los validadores síncronos (como `Validators.required` y `Validators.email`) se evalúan primero y de forma inmediata; solo si todos los validadores síncronos pasan, Angular procede a evaluar los validadores asíncronos, evitando disparar innecesariamente una petición de red costosa para verificar la disponibilidad de un email que, de entrada, ni siquiera tiene un formato válido de email según los validadores síncronos más baratos de evaluar.

**Analogía:** un validador síncrono es como verificar instantáneamente si un formulario está completo y con el formato correcto simplemente mirándolo; un validador asíncrono es como tener que llamar por teléfono a una oficina externa para confirmar un dato específico antes de poder aprobar completamente el formulario, un proceso que naturalmente toma más tiempo y durante el cual el formulario permanece en un estado de "verificación pendiente".

**Diagrama — ciclo de vida del estado del control:**

```
setValue('ocupado@x.com')
        │
        ▼
┌───────────────┐   Observable en curso   ┌───────────────┐   emite valor   ┌────────────────────┐
│ status: VALID  │ ───────────────────────▶│ status: PENDING│ ───────────────▶│ status: INVALID/VALID│
└───────────────┘                          └───────────────┘                 └────────────────────┘
```

**Código del ejemplo:**

```ts
function emailDisponibleValidator(servicio: UsuariosService): AsyncValidatorFn {
  return (control) => servicio.emailExiste(control.value).pipe(
    map(existe => existe ? { emailOcupado: true } : null)
  );
}
new FormControl('', { asyncValidators: [emailDisponibleValidator(servicio)] });
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
setValue('ocupado@x.com')
        │
        ▼
┌───────────────┐   Observable en curso   ┌───────────────┐   emite valor   ┌────────────────────┐
│ status: VALID  │ ───────────────────────▶│ status: PENDING│ ───────────────▶│ status: INVALID/VALID│
└───────────────┘                          └───────────────┘                 └────────────────────┘
```

```ts
function emailDisponibleValidator(servicio: UsuariosService): AsyncValidatorFn {
  return (control) => servicio.emailExiste(control.value).pipe(
    map(existe => existe ? { emailOcupado: true } : null)
  );
}
new FormControl('', { asyncValidators: [emailDisponibleValidator(servicio)] });
```

```bash
mkdir -p src/app
```

```ts
// src/app/email-disponible.validator.ts
import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface UsuariosService {
  emailExiste(email: string): Observable<boolean>;
}

export function emailDisponibleValidator(servicio: UsuariosService): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> =>
    servicio.emailExiste(control.value).pipe(
      map((existe) => (existe ? { emailOcupado: true } : null))
    );
}
```

```ts
// src/app/email-disponible.validator.spec.ts
import { FormControl } from '@angular/forms';
import { of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { emailDisponibleValidator, UsuariosService } from './email-disponible.validator';

class UsuariosServiceSimulado implements UsuariosService {
  emailExiste(email: string) {
    return of(email === 'ocupado@example.com').pipe(delay(300));
  }
}

describe('validador asincrono gestiona PENDING mientras el Observable esta en curso', () => {
  beforeEach(() => vi.useFakeTimers()); // reloj simulado de Vitest
  afterEach(() => vi.useRealTimers());

  it('el control queda PENDING de inmediato, y se resuelve a INVALID tras 300ms si el email existe', () => {
    const control = new FormControl('ocupado@example.com', {
      nonNullable: true,
      asyncValidators: [emailDisponibleValidator(new UsuariosServiceSimulado())],
    });

    expect(control.status).toBe('PENDING');

    vi.advanceTimersByTime(300);

    expect(control.status).toBe('INVALID');
    expect(control.errors?.['emailOcupado']).toBe(true);
  });

  it('se resuelve a VALID si el email no existe', () => {
    const control = new FormControl('libre@example.com', {
      nonNullable: true,
      asyncValidators: [emailDisponibleValidator(new UsuariosServiceSimulado())],
    });

    vi.advanceTimersByTime(300);

    expect(control.status).toBe('VALID');
  });
});
```

```bash
npx ng test --watch=false
```

> **Trampa común:** Devolver desde un `AsyncValidatorFn` un Observable de larga duración (como un `BehaviorSubject` o `valueChanges`) sin cerrarlo con `first()` o `take(1)`: Angular espera a que el Observable complete para salir de `PENDING`, dejando el formulario bloqueado indefinidamente.

#### Ejercicio verificable 2

En `email-disponible.validator.spec.ts`, si en el primer test solo avanzas el reloj `vi.advanceTimersByTime(200)` en lugar de `300`, ¿qué valor tendrá `control.status` y qué contendrá `control.errors`?

**Respuesta esperada:** `control.status` seguirá siendo `'PENDING'` y `control.errors` será `null`, porque el `delay(300)` del servicio simulado aún no ha emitido el resultado de disponibilidad.

</details>

### Tema 3: FormArray para campos dinámicos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Gestionar listas dinámicas de controles con `FormArray` utilizando `push()`, `removeAt()` y `at(indice)` con tipado completo.
- Verificar que agregar o eliminar controles en un `FormArray` preserva la independencia de estado y validación de los demás elementos.
- Evaluar cómo la validez individual de cualquier ítem del `FormArray` propaga su estado al `FormGroup` contenedor.

**Problema real:** Un formulario de contacto permite añadir teléfonos extra, pero al borrar el primer teléfono (`removeAt(0)`) la plantilla muestra el mensaje de error del teléfono borrado en el segundo campo porque el `@for` usó `track $index` en lugar de rastrear la referencia del control (`track control`).

**Modelo mental:** `FormArray` es una colección ordenada de `AbstractControl` hijos donde cada elemento mantiene su propio valor, estado (`touched`, `dirty`, `errors`) y validadores; `push()` y `removeAt()` mutan la lista y recalculan automáticamente la validez agregada del array y del `FormGroup` padre.

#### Conceptos clave
- **`FormArray`:** Contenedor indexado de controles homogéneos o heterogéneos cuya longitud puede crecer y decrecer en tiempo de ejecución.
- **`at(indice)`:** Método tipado de `FormArray` que devuelve el control en la posición indicada sin necesidad de casts manuales.
- **`removeAt(indice)`:** Método que elimina el control de esa posición, reindexa los controles posteriores y actualiza la validez del formulario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
FormArray inicial: [ tel0 ]
        │ push(new FormControl(''))
        ▼
FormArray: [ tel0, tel1 ]
        │ removeAt(0)
        ▼
FormArray: [ tel1 ]   (tel1 conserva su propio estado de validacion)
```

```ts
form = new FormGroup({ telefonos: new FormArray([new FormControl('')]) });
agregarTelefono() {
  (this.form.controls.telefonos as FormArray).push(new FormControl(''));
}
```

```bash
mkdir -p src/app
```

```ts
// src/app/telefonos-form.model.ts
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';

export function crearFormularioTelefonos() {
  return new FormGroup({
    telefonos: new FormArray([
      new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    ]),
  });
}

export function agregarTelefono(form: ReturnType<typeof crearFormularioTelefonos>) {
  form.controls.telefonos.push(new FormControl('', { nonNullable: true, validators: [Validators.required] }));
}

export function quitarTelefono(form: ReturnType<typeof crearFormularioTelefonos>, indice: number) {
  form.controls.telefonos.removeAt(indice);
}
```

```ts
// src/app/telefonos-form.model.spec.ts
import { agregarTelefono, crearFormularioTelefonos, quitarTelefono } from './telefonos-form.model';

describe('FormArray de telefonos crece y decrece dinamicamente', () => {
  it('empieza con 1 control; agregarTelefono lo lleva a 2; quitarTelefono lo reduce a 1', () => {
    const form = crearFormularioTelefonos();
    expect(form.controls.telefonos.length).toBe(1);

    agregarTelefono(form);
    expect(form.controls.telefonos.length).toBe(2);

    quitarTelefono(form, 0);
    expect(form.controls.telefonos.length).toBe(1);
  });

  it('cada control valida de forma independiente dentro del array', () => {
    const form = crearFormularioTelefonos();
    agregarTelefono(form);

    form.controls.telefonos.at(0).setValue('123456789');

    expect(form.controls.telefonos.at(0).valid).toBe(true);
    expect(form.controls.telefonos.at(1).valid).toBe(false);
  });
});
```

```bash
npx ng test --watch=false
```

**Trampa común:** En una plantilla con `@for`, usar `track $index` al iterar sobre `form.controls.telefonos.controls` y luego eliminar un elemento intermedio con `removeAt(i)`: el DOM reutiliza el `<input>` del índice desplazado y desincroniza foco o estado visual. Usa `track control` (la instancia del propio `FormControl`).

#### Ejercicio verificable 3

En `telefonos-form.model.spec.ts`, después de ejecutar `agregarTelefono(form)` y `form.controls.telefonos.at(0).setValue('123456789')`, ¿cuál es el valor de `form.valid` y qué pasaría con `form.valid` si acto seguido llamas a `quitarTelefono(form, 1)`?

**Respuesta esperada:** Antes de quitar el índice `1`, `form.valid` es `false` porque `at(1)` está vacío e incumple `Validators.required`; al ejecutar `quitarTelefono(form, 1)` solo queda `at(0)` con `'123456789'`, por lo que `form.valid` pasa automáticamente a `true`.

</details>

### Tema 4: Template-driven forms — cuándo siguen siendo válidos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Configurar enlace bidireccional con `[(ngModel)]` importando `FormsModule` en un componente standalone.
- Verificar en un test de componente con `TestBed` y `fixture.whenStable()` que un evento `input` en el DOM actualiza la propiedad del componente.
- Identificar cuándo los formularios *template-driven* son suficientes (búsquedas simples) frente a cuándo conviene pasar a Reactive Forms o Signal Forms.

**Problema real:** Un desarrollador añade `<input [(ngModel)]="busqueda">` en un componente standalone sin importar `FormsModule` y recibe el error de compilación `NG8002: Can't bind to 'ngModel' since it isn't a known property of 'input'`, o al meterlo dentro de un `<form>` olvida el atributo `name` y Angular lanza `NG01352` en tiempo de ejecución.

**Modelo mental:** En Template-Driven Forms, las directivas de `FormsModule` (`NgModel`, `NgForm`) construyen el `FormControl` de manera implícita y asíncrona a partir del HTML; por eso probarlos exige montar el componente y esperar `fixture.whenStable()`, a diferencia de Reactive Forms donde el modelo ya existe síncronamente en TypeScript.

#### Conceptos clave
- **`FormsModule`:** Módulo de `@angular/forms` que aporta las directivas `ngModel` y `ngForm` necesarias para formularios *template-driven*.
- **Enlace bidireccional (`[(ngModel)]`):** Azúcar sintáctico (*banana in a box*) que combina el binding de entrada `[ngModel]` con el evento de salida `(ngModelChange)`.
- **`fixture.whenStable()`:** Promesa de `ComponentFixture` que espera a que concluyan las microtareas pendientes (como la actualización asíncrona de `ngModel`) antes de realizar aserciones en un test.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
┌────────────────┐   usuario escribe   ┌───────────────────┐
│  <input>  (DOM)  │ ───────────────────▶│ componente.busqueda│
└────────────────┘                       └───────────────────┘
       ▲                                          │
       │            componente.busqueda = 'x'     │
       └──────────────────────────────────────────┘
```

```html
<!-- template-driven: apropiado solo para casos muy simples -->
<input [(ngModel)]="busqueda" />
```

```
Reactive Forms: estructura explícita en TypeScript, testeable sin DOM,
                 apropiado para validación cruzada, arrays dinámicos, testing serio
```

```bash
mkdir -p src/app
```

```ts
// src/app/busqueda-template.component.ts
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-busqueda-template',
  standalone: true,
  imports: [FormsModule],
  template: `<input [(ngModel)]="busqueda" name="busqueda" />`,
})
export class BusquedaTemplateComponent {
  busqueda = '';
}
```

```ts
// src/app/busqueda-template.component.spec.ts
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BusquedaTemplateComponent } from './busqueda-template.component';

describe('ngModel sincroniza el input del DOM con la propiedad del componente', () => {
  it('escribir en el input actualiza busqueda del componente', async () => {
    const fixture = TestBed.createComponent(BusquedaTemplateComponent);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.debugElement.query(By.css('input')).nativeElement;

    input.value = 'Angular';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.busqueda).toBe('Angular');
  });
});
```

**Trampa común:** Olvidar el atributo `name` en un `<input [(ngModel)]="...">` cuando está dentro de una etiqueta `<form>`: `FormsModule` registra cada control en el `NgForm` padre usando `name` como clave, y sin él lanza un error en ejecución a menos que se marque `[ngModelOptions]="{ standalone: true }"`.

#### Ejercicio verificable 4

En `busqueda-template.component.ts`, ¿qué error produce Angular si eliminas `FormsModule` del array `imports` del componente y ejecutas `npx ng test --watch=false`?

**Respuesta esperada:** Falla la compilación de la plantilla con el error `NG8002` (`Can't bind to 'ngModel' since it isn't a known property of 'input'`), porque sin `FormsModule` la directiva `NgModel` no está disponible en el alcance standalone del componente.

</details>

### Tema 5: Signal Forms: formularios basados en signals (Angular 22) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Declarar un formulario reactivo con `form(this.modelo, schema, { submission })` sobre un `signal<Entrega>` estándar de `@angular/forms/signals`.
- Enlazar controles y envíos mediante `[formField]` y `[formRoot]` leyendo `touched()`, `invalid()` y `errors()` directamente como signals.
- Comprobar por qué las actualizaciones del modelo deben ser inmutables (`modelo.update(m => ({ ...m, ... }))`) y cómo `type="number"` mantiene el tipo numérico en el signal.

**Problema real:** Al migrar un formulario a Signal Forms, un desarrollador muta el objeto en sitio (`this.modelo().guia = 'RF-9999'`) y el `<input>` jamás se actualiza porque el `signal` no detectó una nueva referencia, produciendo una desincronización silenciosa entre el modelo y la vista.

**Modelo mental:** En Signal Forms, tu `signal<T>` es la única fuente de verdad y `form(modelo, esquema)` proyecta sobre él un árbol de *field signals* (`formulario.guia()`) con estado reactivo (`value()`, `touched()`, `invalid()`, `errors()`). Las reglas del esquema (`required`, `pattern`, `email`, `min`, `max`) reaccionan automáticamente a cada cambio inmutable del signal sin suscripciones RxJS ni `ControlValueAccessor` manual.

#### Conceptos clave
- **`form(modelo, esquema)`:** Función de `@angular/forms/signals` que vincula un `WritableSignal` con un esquema declarativo de validaciones y devuelve un árbol de campos reactivos.
- **`[formField]` y `[formRoot]`:** Directivas que conectan cada `<input>` y el `<form>` con sus nodos correspondientes del árbol de Signal Forms, gestionando valor, `touched` y envío (`submission.action`).
- **Actualización inmutable del modelo:** Uso de `modelo.update(m => ({ ...m, campo: nuevoValor }))` para reemplazar la referencia del objeto y notificar a los signals dependientes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```ts
import { Component, signal } from '@angular/core';
import { email, form, FormField, FormRoot, pattern, required } from '@angular/forms/signals';

export interface Entrega {
  guia: string;
  email: string;
}

@Component({
  selector: 'app-formulario-entrega',
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="formulario">
      <label>
        Guía
        <input [formField]="formulario.guia" />
      </label>
      @if (formulario.guia().touched() && formulario.guia().invalid()) {
        @for (error of formulario.guia().errors(); track error.kind) {
          <p role="alert">{{ error.message }}</p>
        }
      }

      <label>
        Email del destinatario
        <input type="email" [formField]="formulario.email" />
      </label>
      @if (formulario.email().touched() && formulario.email().invalid()) {
        @for (error of formulario.email().errors(); track error.kind) {
          <p role="alert">{{ error.message }}</p>
        }
      }

      <button type="submit">Registrar</button>
    </form>
    @if (registrada(); as e) {
      <p role="status">Registrada {{ e.guia }}</p>
    }
  `,
})
export class FormularioEntrega {
  // El modelo es un signal normal: el formulario lo lee y lo escribe.
  readonly modelo = signal<Entrega>({ guia: '', email: '' });
  readonly registrada = signal<Entrega | null>(null);

  readonly formulario = form(
    this.modelo,
    (ruta) => {
      required(ruta.guia, { message: 'La guía es obligatoria' });
      pattern(ruta.guia, /^RF-\d{4}$/, { message: 'Usa el formato RF-0000' });
      required(ruta.email, { message: 'El email es obligatorio' });
      email(ruta.email, { message: 'Escribe un email válido' });
    },
    {
      submission: {
        // Solo se llama si el formulario es válido.
        action: async (campo) => {
          this.registrada.set(campo().value());
        },
      },
    },
  );
}
```

```ts
import { TestBed } from '@angular/core/testing';
import { FormularioEntrega } from './formulario-entrega';

async function montar() {
  const fixture = TestBed.createComponent(FormularioEntrega);
  await fixture.whenStable();
  return fixture;
}

function escribir(input: HTMLInputElement, valor: string) {
  input.value = valor;
  input.dispatchEvent(new Event('input'));
  input.dispatchEvent(new Event('blur')); // marca el campo como touched
}

describe('FormularioEntrega (Signal Forms)', () => {
  it('cada regla informa su propio mensaje', async () => {
    const fixture = await montar();
    const [guia, correo] = fixture.nativeElement.querySelectorAll('input');
    escribir(guia, 'rf-1');
    escribir(correo, 'ana');
    await fixture.whenStable();
    const mensajes = [...fixture.nativeElement.querySelectorAll('[role=alert]')].map((p: Element) => p.textContent?.trim());
    expect(mensajes).toEqual(['Usa el formato RF-0000', 'Escribe un email válido']);
  });

  it('escribir en el input actualiza el modelo y el modelo actualiza el input', async () => {
    const fixture = await montar();
    const componente = fixture.componentInstance;
    const [guia] = fixture.nativeElement.querySelectorAll('input');
    escribir(guia, 'RF-4471');
    expect(componente.modelo().guia).toBe('RF-4471');

    componente.modelo.update((m) => ({ ...m, guia: 'RF-5101' }));
    await fixture.whenStable();
    expect(guia.value).toBe('RF-5101');
  });

  it('no envía si es inválido y envía el valor cuando es válido', async () => {
    const fixture = await montar();
    const boton: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    boton.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.registrada()).toBeNull();
    expect(fixture.componentInstance.formulario.guia().touched()).toBe(true);

    const [guia, correo] = fixture.nativeElement.querySelectorAll('input');
    escribir(guia, 'RF-4471');
    escribir(correo, 'ana@rutaflow.co');
    boton.click();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role=status]').textContent).toContain('Registrada RF-4471');
  });
});
```

```bash
npx ng test --watch=false
```

```ts
describe('fallo deliberado', () => {
  it('mutar el objeto del modelo en sitio no llega al input', async () => {
    const fixture = await montar();
    const [guia] = fixture.nativeElement.querySelectorAll('input');
    fixture.componentInstance.modelo().guia = 'RF-9999';
    await fixture.whenStable();
    expect(guia.value).toBe('');
  });
});
```

```ts
import { Component, signal } from '@angular/core';
import { form, FormField, max, min } from '@angular/forms/signals';

@Component({
  selector: 'app-paquete',
  imports: [FormField],
  template: `
    <label>Peso (kg) <input type="number" [formField]="paquete.pesoKg" /></label>
    @for (error of paquete.pesoKg().errors(); track error.kind) {
      <p role="alert">{{ error.message }}</p>
    }
  `,
})
export class Paquete {
  readonly modelo = signal({ pesoKg: 1 });
  readonly paquete = form(this.modelo, (ruta) => {
    min(ruta.pesoKg, 0.1, { message: 'El peso mínimo es 0,1 kg' });
    max(ruta.pesoKg, 30, { message: 'El peso máximo es 30 kg' });
  });
}
```

```ts
import { TestBed } from '@angular/core/testing';
import { Paquete } from './paquete';

it('valida el rango del peso y guarda un número', async () => {
  const fixture = TestBed.createComponent(Paquete);
  await fixture.whenStable();
  const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
  input.value = '40';
  input.dispatchEvent(new Event('input'));
  await fixture.whenStable();
  expect(fixture.componentInstance.modelo().pesoKg).toBe(40);
  expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toBe('El peso máximo es 30 kg');
});
```

**Trampa común:** Mutar directamente una propiedad del objeto dentro del signal (`this.modelo().guia = 'RF-9999'`) en vez de crear un nuevo objeto con `this.modelo.update(m => ({ ...m, guia: 'RF-9999' }))`: el comparador de igualdad por referencia (`Object.is`) ve el mismo objeto y no propaga el cambio al `<input>` ni a las validaciones.

#### Ejercicio verificable 5

En `FormularioEntrega`, ¿qué sucede con `registrada()` y con `formulario.guia().touched()` cuando el usuario hace clic en el botón «Registrar» con todos los campos todavía vacíos?

**Respuesta esperada:** `submission.action` no se ejecuta (por lo que `registrada()` permanece `null`), pero `[formRoot]` marca automáticamente todos los campos como tocados (`formulario.guia().touched()` pasa a `true`) para que los mensajes de error en `@if (...touched() && ...invalid())` se hagan visibles de inmediato.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Reactive Forms — FormGroup y FormControl**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Formularios reactivos y template-driven** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un componente con `ChangeDetectionStrategy.OnPush` muta `this.lista.push(nuevo)` sin crear una nueva referencia ni usar `signal`. ¿Por qué la vista no se actualiza?

#### Procedimiento recomendado antes de programar (Formularios reactivos y template-driven)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Formularios reactivos y template-driven** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Formularios reactivos y template-driven** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Formularios reactivos y template-driven** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Formularios reactivos y template-driven** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Angular moderno, los componentes *standalone* usan Signals (`signal`, `computed`, `effect`) o RxJS con flujo unidireccional, inyección de dependencias mediante `inject()` y detección de cambios granular sin mutaciones ocultas.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Ejecuta `ng test` / prueba unitaria verificando que las señales actualicen la vista y no queden suscripciones abiertas.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Formularios reactivos y template-driven** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Formularios reactivos y template-driven** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/angular/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/angular/6).
