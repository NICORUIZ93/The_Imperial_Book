# Módulo 15 (opcional): Angular Native — componentes Angular como vistas nativas reales

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **los conceptos del módulo**, comprobando su comportamiento con pruebas reproducibles.

**Módulo opcional.** No forma parte de la ruta principal del curso: la ruta termina en el Módulo 15. Hazlo solo si te interesa evaluar esta tecnología; depende de un proyecto alpha que puede cambiar sin aviso.

Este módulo explora un proyecto experimental del ecosistema (no oficial de Google ni del equipo de Angular) que renderiza componentes Angular directamente como vistas nativas de iOS/Android sobre el renderer Fabric de React Native, sin que React participe en el render. Cada tema usa el código y los requisitos reales del proyecto (alpha, versión `0.x`), sin inflar su madurez ni ocultar sus límites: el objetivo es que evalúes la tecnología con el mismo criterio técnico con el que evaluarías cualquier dependencia nueva para un proyecto real.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué renderiza Angular Native y por qué no es un WebView**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **los conceptos del módulo**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Angular organiza la aplicación mediante un árbol de componentes *standalone*, **inyección de dependencias jerárquica** y reactividad explícita basada en **Signals** y RxJS. La detección de cambios actualiza el DOM de forma granular cuando cambian las señales leídas en la plantilla, evitando ciclos innecesarios si mantienes el estado predecible e inmutable. En este módulo aplicas exactamente ese principio al trabajar con **este módulo**.

**Ficha conceptual (las 5 preguntas clave para angular):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Angular Native — componentes Angular como vistas nativas reales** dentro de `angular`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Angular Native — componentes Angular como vistas nativas reales** en proyectos de angular. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `angular`. |
| **Por qué se aplica aquí** | Porque dominar **Angular Native — componentes Angular como vistas nativas reales** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Angular Native — componentes Angular como vistas nativas reales**. |


### Tema 1: Qué renderiza Angular Native y por qué no es un WebView · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear un proyecto experimental con el template `@ng-native/template` y construir una pantalla con primitivas nativas (`SafeAreaView`, `Text`, `Pressable`) y signals de Angular.
- Distinguir la arquitectura de Angular Native (renderer Fabric hacia vistas nativas reales) frente a Capacitor/Ionic (WebView) y NativeScript.
- Evaluar honestamente las capacidades y límites de una dependencia experimental en versión `0.x`.

**Problema real:** Un equipo móvil adopta una solución híbrida basada en WebView esperando animaciones de 60 fps y gestos nativos, pero en dispositivos Android de gama media la interfaz sufre retardo de scroll y consumo alto de memoria; al explorar Angular Native, un desarrollador intenta usar etiquetas HTML (`<div>`, `<button>`) y el build falla porque no existe DOM ni WebView.

**Modelo mental:** Angular Native reemplaza el `Renderer2` del navegador por un adaptador que traduce la creación y actualización de nodos de Angular directamente a llamadas del renderer nativo Fabric (UIKit en iOS, Android Views en Android). Conservas `@Component`, `signal()` y la sintaxis de plantillas Angular, pero tus primitivas son componentes nativos (`<view>`, `<text>`, `<pressable>`), no nodos HTML.

#### Conceptos clave
- **Fabric renderer:** Arquitectura de renderizado nativo de React Native que sincroniza árboles de vistas reales de iOS/Android en C++ sin pasar por un navegador embebido.
- **Primitivas nativas (`@ng-native/components`):** Componentes Angular (`SafeAreaView`, `View`, `Text`, `Pressable`) que mapean 1 a 1 con controles nativos del sistema operativo.
- **WebView:** Motor de navegador incrustado dentro de una app móvil (usado por Capacitor/Ionic) que renderiza HTML/CSS tradicional en lugar de vistas nativas.

#### LA IDEA EN UNA FRASE
**Al finalizar vas a levantar un proyecto nuevo con el template oficial, confirmar en el propio dispositivo/simulador que lo que se ve es una vista nativa (no un WebView embebido), y explicar con precisión en qué se diferencia este enfoque del de Capacitor/Ionic y del de NativeScript.**

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph Capacitor/Ionic
        A1[Angular] --> A2[WebView] --> A3[Puente a plugin nativo] --> A4[Vista nativa]
    end
    subgraph "Angular Native"
        B1[Angular] --> B2[Fabric renderer] --> B3[Vista nativa]
    end
```

1. **Arquitectura híbrida clásica (Capacitor/Ionic):** Angular renderiza HTML y CSS dentro de un `WebView` del navegador embebido y necesita cruzar un puente serializado hacia plugins nativos para acceder a capacidades del sistema, sumando sobrecarga de memoria y layout web.
2. **Renderizado directo con Angular Native:** En lugar de usar un `WebView`, Angular reemplaza el adaptador de DOM por el renderer `Fabric`, que traduce los componentes `@Component` y signals de Angular directamente a vistas nativas (`UIKit` en iOS y Android Views).
3. **Consecuencia práctica:** Conservas la sintaxis, DI y reactividad de Angular mientras el sistema operativo dibuja controles nativos reales en pantalla, eliminando la capa intermedia del navegador.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
npx create-expo-app@latest rutaflow-conductor --template @ng-native/template
cd rutaflow-conductor
npx expo start
```

```ts
// src/app/app.ts
import { Component, signal } from '@angular/core';
import { Pressable, SafeAreaProvider, SafeAreaView, Text } from '@ng-native/components';

@Component({
  selector: 'app-root',
  imports: [SafeAreaProvider, SafeAreaView, Text, Pressable],
  template: `
    <safe-area-provider>
      <safe-area-view class="screen">
        <text class="title">RutaFlow Conductor</text>
        <pressable accessibilityRole="button" class="button" (press)="contador.set(contador() + 1)">
          <text class="label">Entregas confirmadas: {{ contador() }}</text>
        </pressable>
      </safe-area-view>
    </safe-area-provider>
  `,
  styles: `
    :host { flex: 1; }
    .screen { align-items: center; justify-content: center; gap: 16px; padding: 24px; }
    .title { font-size: 20px; font-weight: bold; }
    .button { padding: 12px 20px; border-radius: 8px; background-color: #dd0031; }
    .button:active { opacity: 0.7; }
    .label { color: white; font-weight: 600; }
  `,
})
export class App {
  protected readonly contador = signal(0);
}
```

```ts
@Component({
  selector: 'app-root',
  imports: [____],
  template: `<pressable (press)="contador.set(contador() + 1)"><text>{{ contador() }}</text></pressable>`,
})
```

> **Trampa común:** Escribir etiquetas HTML estándar (`<div>`, `<span>`, `<button>`) o eventos web `(click)` en una plantilla de Angular Native: como no hay DOM ni WebView, debes importar y usar las primitivas nativas (`Pressable`, `Text`, `View`) y sus eventos nativos como `(press)`.

#### Ejercicio verificable 1

En el fragmento final del tema, ¿qué componentes debes colocar dentro de `imports: [____]` para que la plantilla compile correctamente y por qué se usa `(press)` en lugar de `(click)`?

**Respuesta esperada:** Debes colocar `imports: [Pressable, Text]`. Se usa `(press)` porque `Pressable` es una primitiva nativa respaldada por Fabric (no un `<button>` HTML del DOM), cuyo evento táctil nativo es `press`.

</details>

### Tema 2: Signals, estilos nativos compilados y el preset de Tailwind · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Renderizar colecciones nativas con `@for` y estado derivado `computed()` dentro de componentes de Angular Native.
- Aplicar variantes de plataforma de Tailwind (`ios:py-3`, `android:py-2`) y clases condicionales (`[class.urgente]`) compiladas a objetos de estilo nativos.
- Explicar por qué los estilos en Angular Native se resuelven en *build time* sin cascada CSS en tiempo de ejecución.

**Problema real:** Un desarrollador acostumbrado a la web define `color: white` en un `<view>` padre esperando que todos los `<text>` hijos hereden el color por cascada CSS; en el simulador iOS/Android el texto aparece negro porque los motores de layout nativos (Yoga) no tienen herencia CSS automática.

**Modelo mental:** El compilador de Angular Native traduce tus clases Tailwind y bloques `styles` en diccionarios de propiedades nativas en tiempo de compilación, resolviendo prefijos como `ios:` y `android:` según el target del build. No existe motor de cascada CSS en runtime: cada `<text>` y `<view>` recibe únicamente los estilos aplicados directamente sobre ese nodo.

#### Conceptos clave
- **Variantes de plataforma (`ios:`, `android:`):** Modificadores del preset de Tailwind que aplican estilos distintos según el sistema operativo destino durante el build.
- **Estilos nativos compilados:** Objetos de propiedades compatibles con el motor de layout nativo (Yoga/Flexbox nativo), sin herencia CSS ni selectores complejos en runtime.
- **Binding de clase nativo (`[class.urgente]`):** Enlace reactivo de Angular que combina dinámicamente los diccionarios de estilo nativos cuando la expresión booleana cambia.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    A[".screen clases Tailwind + ios:/android:"] --> B[Compilador de Angular Native]
    B --> C[Build time: resuelve variante de plataforma]
    C --> D[Estilos nativos embebidos, sin cascada CSS en runtime]
```

1. **Declaración con clases Tailwind y prefijos de plataforma:** En tu componente escribes clases utilitarias junto a variantes explícitas como `ios:` y `android:` sobre primitivas nativas (`View`, `Text`).
2. **Resolución en tiempo de compilación:** El compilador de Angular Native evalúa el target del build y descarta las variantes de la otra plataforma antes de empaquetar la aplicación.
3. **Estilos nativos embebidos sin cascada CSS:** El resultado son diccionarios de estilos nativos aplicados directamente a cada vista, sin motor CSS en runtime ni herencia automática de propiedades como `color` desde un `<view>` padre hacia sus `<text>` hijos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
ng new ejemplo
cd ejemplo
```

```ts
// src/app/lista-entregas.ts
import { Component, signal, computed } from '@angular/core';
import { View, Text } from '@ng-native/components';

interface Entrega { guia: string; urgente: boolean; }

@Component({
  selector: 'app-lista-entregas',
  imports: [View, Text],
  template: `
    @for (e of entregas(); track e.guia) {
      <view class="fila ios:py-3 android:py-2" [class.urgente]="e.urgente">
        <text class="texto">{{ e.guia }}</text>
      </view>
    }
    <text class="resumen">Urgentes: {{ urgentes() }}</text>
  `,
  styles: `
    .fila { padding: 8px 16px; border-bottom-width: 1px; border-bottom-color: #e5e7eb; }
    .urgente { background-color: #fef2f2; }
    .texto { font-size: 16px; }
    .resumen { padding: 12px 16px; font-weight: bold; }
  `,
})
export class ListaEntregas {
  protected readonly entregas = signal<Entrega[]>([
    { guia: 'RF-4471', urgente: true },
    { guia: 'RF-4472', urgente: false },
  ]);
  protected readonly urgentes = computed(() => this.entregas().filter(e => e.urgente).length);
}
```

```bash
npx expo start --ios
```

```ts
protected readonly urgentes = ____(() => this.entregas().filter(e => e.urgente).length);
```

> **Trampa común:** Asumir que propiedades de texto como `font-size` o `color` definidas en un `<view>` contenedor se heredan a los `<text>` internos: en vistas nativas no hay cascada CSS, por lo que el estilo tipográfico siempre debe aplicarse directamente sobre el elemento `<text>`.

#### Ejercicio verificable 2

En `ListaEntregas`, ¿qué primitiva de Angular completa `protected readonly urgentes = ____(...)` y qué padding vertical recibe `<view class="fila ios:py-3 android:py-2">` cuando ejecutas `npx expo start --ios`?

**Respuesta esperada:** Se completa con `computed`. Al compilar y ejecutar en iOS (`--ios`), se aplica la variante `ios:py-3` y se descarta `android:py-2` en tiempo de compilación.

</details>

### Tema 3: Router nativo y servicios de Expo inyectados como servicios Angular · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Configurar pantallas nativas apilables (stacks) usando las mismas definiciones `Routes` de `@angular/router` que en Angular web.
- Leer parámetros de ruta (`:guia`) con `inject(ActivatedRoute)` dentro de un componente de pantalla nativa.
- Consumir APIs de hardware del dispositivo (como `expo-location`) encapsuladas como servicios inyectables estándar de Angular mediante `inject()`.

**Problema real:** Un equipo importa directamente módulos nativos de Expo dentro de diez pantallas distintas; al intentar escribir tests unitarios en CI sin simulador físico, los imports directos fallan porque intentan invocar código nativo del dispositivo en lugar de delegar en un servicio Angular fácilmente reemplazable con `useValue`.

**Modelo mental:** La capa de inyección de dependencias (`inject()`) y el modelo de rutas de `@angular/router` son agnósticos del renderer. Envolver un módulo de Expo como `LocationService` mantiene la arquitectura limpia de Angular: las pantallas piden capacidades por token y no por llamada directa al hardware, permitiendo mockear el GPS en tests unitarios con `TestBed`.

#### Conceptos clave
- **Stack nativo:** Pila de navegación móvil donde cada ruta nueva se apila con transiciones y gestos de retroceso nativos del sistema operativo sobre la pantalla anterior.
- **`ActivatedRoute.snapshot`:** Fotografía estática de los parámetros de la ruta en el momento en que se activa la pantalla del stack.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    A["/entregas (lista, stack raíz)"] -- "push" --> B["/entregas/:guia (detalle)"]
    B -- "inject LocationService" --> C[Módulo de Expo: ubicación nativa]
    C --> D[Coordenadas reales del dispositivo]
```

1. **Navegación nativa en pila (`stack`):** Desde la lista raíz `/entregas`, el router nativo empuja (`push`) la pantalla `/entregas/:guia` sobre la pila de navegación del dispositivo con transiciones propias de la plataforma.
2. **Inyección de capacidades nativas con `inject()`:** La pantalla de detalle no importa módulos de Expo directamente; pide `LocationService` al inyector de Angular.
3. **Desacoplamiento entre hardware y tests:** En el dispositivo, `LocationService` invoca al módulo de Expo para obtener las coordenadas reales del GPS, pero en tests unitarios puedes sustituirlo mediante el inyector de Angular sin necesitar un simulador físico.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
ng new ejemplo
cd ejemplo
```

```ts
// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { ListaEntregas } from './lista-entregas';
import { DetalleEntrega } from './detalle-entrega';

export const routes: Routes = [
  { path: 'entregas', component: ListaEntregas },
  { path: 'entregas/:guia', component: DetalleEntrega },
];
```

```ts
// src/app/detalle-entrega.ts
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { View, Text, Pressable } from '@ng-native/components';

@Component({
  selector: 'app-detalle-entrega',
  imports: [View, Text, Pressable],
  template: `
    <view class="detalle">
      <text>Guía: {{ guia }}</text>
      <pressable (press)="confirmarConUbicacion()">
        <text>Confirmar entrega con ubicación</text>
      </pressable>
      @if (coordenadas()) {
        <text>Lat: {{ coordenadas()!.lat }}, Lon: {{ coordenadas()!.lon }}</text>
      }
    </view>
  `,
})
export class DetalleEntrega {
  private readonly ruta = inject(ActivatedRoute);
  protected readonly guia = this.ruta.snapshot.paramMap.get('guia');
  protected readonly coordenadas = signal<{ lat: number; lon: number } | null>(null);

  async confirmarConUbicacion() {
    // En el proyecto real, LocationService viene de @ng-native/expo e inyecta
    // el módulo expo-location correspondiente; aquí se asume inyectado como `location`.
    const posicion = await this.location.obtenerPosicionActual();
    this.coordenadas.set({ lat: posicion.lat, lon: posicion.lon });
  }

  private readonly location = inject(LocationService);
}
```

```bash
npx expo start
```

```ts
private readonly ruta = ____(ActivatedRoute);
protected readonly guia = this.ruta.snapshot.paramMap.get('guia');
```

**Trampa común:** Invocar `inject(LocationService)` dentro del método `async confirmarConUbicacion()` en vez de declararlo como campo de clase (`private readonly location = inject(LocationService)`): al ejecutarse desde el evento `(press)`, ya no existe contexto de inyección y Angular lanza `NG0203`.

#### Ejercicio verificable 3

En `DetalleEntrega`, ¿qué función completa `private readonly ruta = ____(ActivatedRoute)` y por qué `LocationService` se inyecta como campo de clase en lugar de llamarse dentro de `confirmarConUbicacion()`?

**Respuesta esperada:** Se completa con `inject`. `LocationService` debe inyectarse como campo de clase (o en el constructor) porque ese es un contexto de inyección válido; invocar `inject()` dentro de un manejador de evento `(press)` o tras un `await` lanza el error `NG0203`.

</details>

### Tema 4: Evaluar la madurez de una tecnología alpha con criterio · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Aplicar una checklist técnica objetiva para evaluar una dependencia en versión `0.x` (limitaciones conocidas, cobertura de módulos nativos, costo de CI y tolerancia a *breaking changes*).
- Escribir una prueba de componente nativo sin simulador físico usando `render` y `screen` de `@ng-native/testing`.
- Fundamentar una decisión de adopción (descartar, piloto interno o producción) basada en riesgos medibles y no en entusiasmo por la novedad.

**Problema real:** Un equipo compromete la app móvil de clientes finales sobre una librería `0.x` sin revisar su página de limitaciones ni comprobar si las pruebas corren en CI sin macOS/simulador; meses después, una actualización menor rompe el renderer y faltan módulos críticos de cámara y notificaciones push, bloqueando el lanzamiento.

**Modelo mental:** Evaluar tecnología *alpha* es una decisión de gestión de riesgo, no de estética de código. Un proyecto `0.x` no garantiza estabilidad de API ni soporte oficial a largo plazo: antes de adoptarlo debes verificar tres puertas —cobertura real de hardware requerido, capacidad de testear en CI sin simulador (`@ng-native/testing`) y presupuesto del equipo para absorber cambios disruptivos— limitando su uso inicial a pilotos internos acotados.

#### Conceptos clave
- **Versionado `0.x` (alpha/experimental):** Convención SemVer donde cualquier versión menor puede introducir cambios incompatibles (*breaking changes*) sin periodo de deprecación.
- **Testing sin simulador (`@ng-native/testing`):** Utilidades (`render`, `screen`, `fireEvent`) que permiten verificar lógica y plantillas de componentes nativos en Node/CI sin levantar emuladores de iOS o Android.
- **Piloto interno acotado:** Despliegue controlado para usuarios internos o flujos no críticos diseñado para medir riesgos reales antes de exponer una tecnología experimental a clientes finales.

#### LA IDEA EN UNA FRASE
**Al finalizar vas a producir una checklist de evaluación de madurez tecnológica aplicada específicamente a Angular Native (estado 0.x, página de limitaciones conocidas, testing sin simulador), y vas a decidir, con criterio explícito y no con entusiasmo, si lo adoptarías hoy en un proyecto con usuarios reales.**

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    A[Evaluar Angular Native] --> B{Página de limitaciones revisada?}
    B -->|No| Z[Evaluación incompleta]
    B -->|Sí| C{Cubre los módulos Expo que necesito?}
    C -->|No| D[Esperar o construir el módulo faltante]
    C -->|Sí| E{Puedo testear sin simulador en CI?}
    E -->|No| F[Costo de CI más alto de lo esperado]
    E -->|Sí| G{Proyecto en 0.x: equipo tolera breaking changes?}
    G -->|No| H[No adoptar todavía en producción]
    G -->|Sí| I[Piloto interno, no cliente final]
```

1. **Primera puerta — limitaciones y cobertura Expo:** Antes de escribir código de negocio, revisas la página de limitaciones conocidas y confirmas si Angular Native soporta todos los módulos de Expo que tu app necesita; si falta alguno, debes esperar o asumir el costo de construirlo.
2. **Segunda puerta — viabilidad de pruebas en CI:** Verificas si puedes ejecutar tests unitarios sin simulador en tu pipeline; si cada prueba exige simuladores macOS, el costo y la lentitud de CI suben drásticamente.
3. **Tercera puerta — tolerancia al riesgo `0.x`:** Al tratarse de una tecnología *alpha* con posibles *breaking changes*, solo tiene sentido aprobar un piloto interno si el equipo tolera rupturas; para una app de clientes finales, la decisión responsable es esperar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
ng new ejemplo
cd ejemplo
```

```bash
npx expo start --no-dev --minify & sleep 1
npm test -- --testPathPattern=detalle-entrega
```

```ts
// src/app/detalle-entrega.test.ts
import { render, screen, fireEvent } from '@ng-native/testing';
import { DetalleEntrega } from './detalle-entrega';

describe('DetalleEntrega', () => {
  it('muestra la guía recibida por parámetro de ruta', async () => {
    await render(DetalleEntrega, { routeParams: { guia: 'RF-4471' } });
    expect(screen.getByText('Guía: RF-4471')).toBeTruthy();
  });
});
```

```ts
import { ____ , screen } from '@ng-native/testing';
await ____(DetalleEntrega, { routeParams: { guia: 'RF-4471' } });
```

**Trampa común:** Dar por validada una tecnología móvil *alpha* solo porque el «Hola mundo» arrancó en tu máquina local, sin comprobar en la página de limitaciones qué módulos de Expo faltan ni cuánto cuesta mantener pruebas automatizadas y builds de tienda en CI.

#### Ejercicio verificable 4

En `detalle-entrega.test.ts`, ¿qué función completa ambos huecos `____` de `@ng-native/testing` y, según el diagrama de decisión del tema, cuál es la recomendación cuando la tecnología está en `0.x` y el equipo **sí** tolera *breaking changes*?

**Respuesta esperada:** Ambos huecos se completan con `render`. Según el árbol de decisión, incluso si el equipo tolera *breaking changes*, la recomendación es limitar la adopción a un **piloto interno, no a cliente final**.

</details>

### Tema 5: Persistencia local en el teléfono, cálculo de rachas y feedback háptico (App de hábitos) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Persistir el estado reactivo de un servicio Angular (`HabitService` con `signal()`) en el almacenamiento local del dispositivo (`AsyncStorage`) para que los datos sobrevivan al cerrar la app.
- Implementar el cálculo de **rachas consecutivas** como una función pura independiente de la UI y verificarla con pruebas unitarias rápidas en Node.
- Encapsular APIs nativas de feedback físico (`expo-haptics`) y soporte de **modo oscuro con contraste** en Tailwind nativo sin acoplar las pantallas al hardware.

**Problema real:** Construyes una app de hábitos con `signal()` en memoria: funciona perfecto mientras está abierta, pero al cerrar y volver a abrir la app en el teléfono todos los hábitos y rachas desaparecen porque nunca se hidrataron ni serializaron en almacenamiento persistente.

**Modelo mental:** Un servicio Angular (`HabitService`) mantiene la **fuente de verdad en memoria** con `signal<Habito[]>([])` para que la UI reaccione al instante, y sincroniza de forma asíncrona con un adaptador de almacenamiento (`StorageService` sobre `@react-native-async-storage/async-storage`): al arrancar la app **hidrata** el signal desde disco (`JSON.parse`), y cada mutación (o un `effect()` tras hidratar) **persiste** (`JSON.stringify`) evitando sobrescribir los datos guardados con el arreglo vacío inicial antes de terminar la lectura asíncrona.

#### Conceptos clave
- **Hidratación segura (*hydration flag*):** Bandera `cargado` que impide que un `effect()` de autoguardado sobrescriba el almacenamiento con `[]` antes de que `AsyncStorage.getItem()` termine de leer los datos previos.
- **Función pura de racha:** Función determinista que recibe un arreglo de fechas `YYYY-MM-DD` y la fecha de hoy, devolviendo cuántos días consecutivos lleva activo el hábito (fácil de testear sin emulador).
- **Feedback háptico (`expo-haptics`):** Vibración sutil y nativa del motor Taptic/vibrador al completar una acción importante, envuelta en un servicio inyectable para poder mockearla en tests.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A[Inicio de la app] --> B[StorageService.cargar JSON]
    B --> C[HabitService actualiza signal + cargado = true]
    C --> D[Usuario marca hábito como hecho]
    D --> E[HapticsService.exito + recalcular racha]
    D --> F[effect persiste JSON en AsyncStorage]
```

1. **Hidratación al arrancar:** `HabitService` lee la clave `'habitos_v1'` desde `AsyncStorage`, parsea el JSON con `try/catch` (protegiéndose de datos corruptos) y recién entonces marca `cargado = true`.
2. **Cálculo puro de rachas:** Ordenar fechas únicas descendentes y contar días consecutivos desde hoy (o ayer si hoy aún no se marca) permite probar límites (cambio de mes, año o lista vacía) sin abrir Android Studio.
3. **Toque nativo y modo oscuro:** Al marcar un hábito, `HapticsService` dispara una vibración ligera en paralelo y las clases Tailwind (`bg-stone-50 dark:bg-zinc-950`) garantizan contraste legible en ambos temas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```ts
// src/app/habitos/rachas.ts — lógica pura sin dependencias nativas
export function calcularRacha(fechasIso: string[], hoyIso: string): number {
  const unicas = new Set(fechasIso);
  let cursor = new Date(`${hoyIso}T00:00:00Z`);
  if (!unicas.has(hoyIso)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  let racha = 0;
  while (unicas.has(cursor.toISOString().slice(0, 10))) {
    racha++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return racha;
}
```

```ts
// src/app/habitos/habit.service.ts — persistencia con AsyncStorage + Signals + Haptics
import { Injectable, effect, inject, signal } from '@angular/core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

export interface Habito {
  id: string;
  titulo: string;
  fechasCompletadas: string[];
}

const STORAGE_KEY = 'habitos_v1';

@Injectable({ providedIn: 'root' })
export class HabitService {
  readonly habitos = signal<Habito[]>([]);
  private cargado = false;

  constructor() {
    void this.hidratar();
    effect(() => {
      const actual = this.habitos();
      if (!this.cargado) return; // Evita borrar datos antes de hidratar
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(actual));
    });
  }

  private async hidratar() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.habitos.set(JSON.parse(raw) as Habito[]);
      }
    } catch {
      this.habitos.set([]);
    } finally {
      this.cargado = true;
    }
  }

  async marcarHoy(id: string, hoyIso: string) {
    this.habitos.update(lista =>
      lista.map(h =>
        h.id === id && !h.fechasCompletadas.includes(hoyIso)
          ? { ...h, fechasCompletadas: [...h.fechasCompletadas, hoyIso] }
          : h
      )
    );
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
}
```

> **Trampa común:** Registrar un `effect()` que llame a `AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.habitos()))` **sin** la guarda `if (!this.cargado) return;`: en el primer ciclo tras abrir la app, `habitos()` aún vale `[]` y el `effect` borraría los hábitos guardados del usuario antes de que termine `getItem()`.

#### Ejercicio verificable 5

En `HabitService`, ¿qué ocurre si eliminas `if (!this.cargado) return;` dentro del `effect()` cuando el usuario abre la app por segunda vez con 3 hábitos guardados?

**Respuesta esperada:** El `effect()` se ejecuta con el valor inicial `[]` antes de que `await AsyncStorage.getItem(STORAGE_KEY)` resuelva, sobrescribiendo la clave `'habitos_v1'` con un arreglo vacío y perdiendo los 3 hábitos previos.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué renderiza Angular Native y por qué no es un WebView**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **los conceptos del módulo** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
En una plantilla `@for (item of items; track $index)` eliminas el primer elemento y el estado interno de los hijos queda desfasado. ¿Por qué debes usar `track item.id` en lugar de `$index`?

#### Procedimiento recomendado antes de programar (angular)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
En una pantalla de Angular Native con `@ng-native/components`, un desarrollador escribe `<div class="p-4"><button (click)="guardar()">Guardar</button></div>` y la app falla al compilar. Corrige la plantilla usando las primitivas nativas y el evento táctil correcto.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantilla web inválida (`<div>`, `<button>`, `(click)`) dentro de un proyecto Angular Native. **TE PIDEN:** Reescribirla con primitivas y eventos nativos válidos.
- **Regla aplicada y por qué (teoría):** Angular Native no usa DOM ni WebView; su renderer traduce componentes directamente a vistas nativas mediante `@ng-native/components` (`View`, `Text`, `Pressable`) y eventos nativos como `(press)`.
- **Paso 1 · Reemplazar contenedores y botones:** Cambia `<div>` por `<view>` y `<button>` por `<pressable>` (importando `View`, `Text`, `Pressable` en `imports` del componente standalone).
- **Paso 2 · Envolver texto y cambiar evento:** Todo texto visible en nativo debe ir dentro de `<text>Guardar</text>`, y `(click)` se reemplaza por `(press)="guardar()"`.
- **Comprobación:** Ejecuta `npx expo start` en emulador Android/iOS y verifica que el botón responde al toque sin errores de compilación.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Implementa el guardado persistente en `HabitService` con `AsyncStorage` y un `effect()` de Signals asegurando que, al abrir la app tras cerrarla, no se pierdan los hábitos previos ni falle si el JSON guardado está corrupto.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Servicio Angular `HabitService` con `habitos = signal<Habito[]>([])` que debe persistir en `'habitos_v1'`. **TE PIDEN:** Hidratar al inicio sin sobrescribir datos y manejar JSON inválido.
- **Regla aplicada y por qué (teoría):** `AsyncStorage.getItem()` es asíncrono; si el `effect()` guarda antes de terminar la lectura inicial, sobreescribirá el disco con `[]`. Además, `JSON.parse()` debe ir en `try/catch` para recuperarse de almacenamiento corrupto.
- **Paso 1 · Hidratación segura:** Declara `private cargado = false;`, lee `AsyncStorage.getItem('habitos_v1')` dentro de `try/catch`, actualiza `habitos.set(...)` y pon `this.cargado = true` en `finally`.
- **Paso 2 · Guarda en el `effect()`:** Dentro del `effect()`, lee `const actual = this.habitos();`, retorna temprano `if (!this.cargado) return;` y luego llama a `AsyncStorage.setItem(...)`.
- **Comprobación:** Agrega un hábito, cierra completamente la app en el emulador, vuelve a abrirla y confirma que el hábito sigue listado.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Escribe la función pura `calcularRacha(fechasIso, hoyIso)` y una prueba unitaria que valide: 1) racha de 3 días seguidos terminando hoy, y 2) racha que sigue viva aunque hoy todavía no se haya marcado (si ayer sí se completó).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Arreglo de fechas ISO `'YYYY-MM-DD'` y fecha actual `hoyIso`. **TE PIDEN:** Función pura de conteo de días consecutivos y sus dos casos de prueba unitaria sin simulador.
- **Regla aplicada y por qué (teoría):** Separar la lógica de negocio (cálculo de fechas) en una función pura desacoplada de Expo/UI permite probar todos los casos borde en milisegundos dentro de CI con Node/Vitest/Jest.
- **Paso 1 · Ajustar cursor inicial:** Convierte las fechas a un `Set<string>`. Si `hoyIso` no está en el `Set`, retrocede el cursor un día (a ayer) antes de empezar el bucle `while`.
- **Paso 2 · Contar y verificar:** Incrementa `racha` mientras el día del cursor esté en el `Set` retrocediendo 1 día UTC por iteración. Verifica en test: `calcularRacha(['2026-12-05','2026-12-06','2026-12-07'], '2026-12-07') === 3` y `calcularRacha(['2026-12-05','2026-12-06'], '2026-12-07') === 2`.
- **Comprobación:** Ejecuta el test unitario en Node y confirma que ambos casos pasan en < 100 ms sin levantar emulador.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 14](/curso/angular/14) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 16](/curso/angular/16).
