# Módulo 15 (opcional): Angular Native — componentes Angular como vistas nativas reales

**Módulo opcional.** No forma parte de la ruta principal del curso: la ruta termina en el Módulo 15. Hazlo solo si te interesa evaluar esta tecnología; depende de un proyecto alpha que puede cambiar sin aviso.

Este módulo explora un proyecto experimental del ecosistema (no oficial de Google ni del equipo de Angular) que renderiza componentes Angular directamente como vistas nativas de iOS/Android sobre el renderer Fabric de React Native, sin que React participe en el render. Cada tema usa el código y los requisitos reales del proyecto (alpha, versión `0.x`), sin inflar su madurez ni ocultar sus límites: el objetivo es que evalúes la tecnología con el mismo criterio técnico con el que evaluarías cualquier dependencia nueva para un proyecto real.

> **De dónde venimos:** En el [Módulo 14: Pruebas, E2E y TransferState](/curso/angular/14) cerraste *Práctica verificable de Pruebas, E2E y TransferState*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (proyecto **Centro de control logístico Tienda Aurora (aurora-angular)**) para dar el siguiente paso lógico: **Opcional: Angular Native, componentes Angular como vistas nativas reales**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/angular/aurora-angular`.

## Aprende construyendo

### Tema 1: Qué renderiza Angular Native y por qué no es un WebView · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear un proyecto experimental con el template `@ng-native/template` y construir una pantalla con primitivas nativas (`SafeAreaView`, `Text`, `Pressable`) y signals de Angular.
- Distinguir la arquitectura de Angular Native (renderer Fabric hacia vistas nativas reales) frente a Capacitor/Ionic (WebView) y NativeScript.
- Evaluar honestamente las capacidades y límites de una dependencia experimental en versión `0.x`.

> **Problema real:** Un equipo móvil adopta una solución híbrida basada en WebView esperando animaciones de 60 fps y gestos nativos, pero en dispositivos Android de gama media la interfaz sufre retardo de scroll y consumo alto de memoria; al explorar Angular Native, un desarrollador intenta usar etiquetas HTML (`<div>`, `<button>`) y el build falla porque no existe DOM ni WebView.

> **Modelo mental:** Angular Native reemplaza el `Renderer2` del navegador por un adaptador que traduce la creación y actualización de nodos de Angular directamente a llamadas del renderer nativo Fabric (UIKit en iOS, Android Views en Android). Conservas `@Component`, `signal()` y la sintaxis de plantillas Angular, pero tus primitivas son componentes nativos (`<view>`, `<text>`, `<pressable>`), no nodos HTML.

#### Glosario del tema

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

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Un desarrollador acostumbrado a la web define `color: white` en un `<view>` padre esperando que todos los `<text>` hijos hereden el color por cascada CSS; en el simulador iOS/Android el texto aparece negro porque los motores de layout nativos (Yoga) no tienen herencia CSS automática.

> **Modelo mental:** El compilador de Angular Native traduce tus clases Tailwind y bloques `styles` en diccionarios de propiedades nativas en tiempo de compilación, resolviendo prefijos como `ios:` y `android:` según el target del build. No existe motor de cascada CSS en runtime: cada `<text>` y `<view>` recibe únicamente los estilos aplicados directamente sobre ese nodo.

#### Glosario del tema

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

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Problema real:** Un equipo importa directamente módulos nativos de Expo dentro de diez pantallas distintas; al intentar escribir tests unitarios en CI sin simulador físico, los imports directos fallan porque intentan invocar código nativo del dispositivo en lugar de delegar en un servicio Angular fácilmente reemplazable con `useValue`.

> **Modelo mental:** La capa de inyección de dependencias (`inject()`) y el modelo de rutas de `@angular/router` son agnósticos del renderer. Envolver un módulo de Expo como `LocationService` mantiene la arquitectura limpia de Angular: las pantallas piden capacidades por token y no por llamada directa al hardware, permitiendo mockear el GPS en tests unitarios con `TestBed`.

#### Glosario del tema

- **Stack nativo:** Pila de navegación móvil donde cada ruta nueva se apila con transiciones y gestos de retroceso nativos del sistema operativo sobre la pantalla anterior.
- **Envoltorio (*wrapper*) de servicio Expo:** Servicio `@Injectable` de Angular que encapsula un módulo de Expo (como `expo-location`) para exponer una API tipada y mockeable vía DI.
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

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Invocar `inject(LocationService)` dentro del método `async confirmarConUbicacion()` en vez de declararlo como campo de clase (`private readonly location = inject(LocationService)`): al ejecutarse desde el evento `(press)`, ya no existe contexto de inyección y Angular lanza `NG0203`.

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

> **Problema real:** Un equipo compromete la app móvil de clientes finales sobre una librería `0.x` sin revisar su página de limitaciones ni comprobar si las pruebas corren en CI sin macOS/simulador; meses después, una actualización menor rompe el renderer y faltan módulos críticos de cámara y notificaciones push, bloqueando el lanzamiento.

> **Modelo mental:** Evaluar tecnología *alpha* es una decisión de gestión de riesgo, no de estética de código. Un proyecto `0.x` no garantiza estabilidad de API ni soporte oficial a largo plazo: antes de adoptarlo debes verificar tres puertas —cobertura real de hardware requerido, capacidad de testear en CI sin simulador (`@ng-native/testing`) y presupuesto del equipo para absorber cambios disruptivos— limitando su uso inicial a pilotos internos acotados.

#### Glosario del tema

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

> **Origen del ejemplo:** Proyecto **Centro de control logístico Tienda Aurora (aurora-angular)** · Carpeta viva `~/labs/angular/aurora-angular` · Estado previo: continúas sobre tu carpeta viva `~/labs/angular/aurora-angular` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** Dar por validada una tecnología móvil *alpha* solo porque el «Hola mundo» arrancó en tu máquina local, sin comprobar en la página de limitaciones qué módulos de Expo faltan ni cuánto cuesta mantener pruebas automatizadas y builds de tienda en CI.

#### Ejercicio verificable 4

En `detalle-entrega.test.ts`, ¿qué función completa ambos huecos `____` de `@ng-native/testing` y, según el diagrama de decisión del tema, cuál es la recomendación cuando la tecnología está en `0.x` y el equipo **sí** tolera *breaking changes*?

**Respuesta esperada:** Ambos huecos se completan con `render`. Según el árbol de decisión, incluso si el equipo tolera *breaking changes*, la recomendación es limitar la adopción a un **piloto interno, no a cliente final**.

</details>

> **Hacia dónde vamos:** En el [Módulo 16: Proyecto final](/curso/angular/16) continuarás dentro de tu misma carpeta viva `~/labs/angular/aurora-angular` (sin empezar en carpetas desconectadas) para avanzar hacia **Proyecto integrador — aplicación standalone completa**.
