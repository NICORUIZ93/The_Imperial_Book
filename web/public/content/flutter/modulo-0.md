# Módulo 0: Tus primeros pasos en Dart: hablar con la computadora desde cero

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **flutter** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Tus primeros pasos en Dart: hablar con la computadora desde cero**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Tu primer programa en Dart en 3 líneas (sin pantallas todavía)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Tus primeros pasos en Dart: hablar con la computadora desde cero**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Tus primeros pasos en Dart: hablar con la computadora desde cero**.

**Ficha conceptual (las 5 preguntas clave para Tus primeros pasos en Dart: hablar con la computadora desde cero):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Tus primeros pasos en Dart: hablar con la computadora desde cero** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Tus primeros pasos en Dart: hablar con la computadora desde cero** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Tus primeros pasos en Dart: hablar con la computadora desde cero** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Tus primeros pasos en Dart: hablar con la computadora desde cero**. |


### Tema 1: Tu primer programa en Dart en 3 líneas (sin pantallas todavía) · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar que Flutter y Dart están listos en tu computadora
- crear la carpeta única `~/labs/flutter/aurora-app` que usarás durante todo el curso
- escribir y ejecutar tu primer archivo `hola.dart` de 3 líneas

**Problema real:** Abrir de golpe un proyecto Flutter con 20 archivos llenos de código desconocido hace que cualquiera se sienta perdido en los primeros 5 minutos.

#### Cómo funciona

```mermaid
flowchart LR
  File["hola.dart (3 líneas)"] -->|"dart run hola.dart"| Out["Consola: Hola, Tienda Aurora"]
```

1. **Comprobar tu instalación:** Ejecuta `dart --version` en tu terminal. Si aparece Dart 3.x, ya puedes empezar (viene dentro del SDK de Flutter).
2. **Crear tu archivo `hola.dart`:** Solo necesita `void main()` y un `print(...)` terminado en punto y coma `;`.
3. **Ejecutarlo con `dart run hola.dart`:** Verás la respuesta en menos de un segundo, sin esperar a ningún emulador.

#### Conceptos clave
- **Dart:** Lenguaje de programación moderno y claro en el que se escriben todas las apps de Flutter.
- **`void main()`:** Puerta de entrada donde Dart empieza a leer tus instrucciones.

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Flutter SDK (incluye Dart), Git y editor VS Code/Android Studio** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Git.Git Microsoft.VisualStudioCode   # + Flutter SDK desde docs.flutter.dev` |
| **macOS** (Terminal + Homebrew) | `brew install --cask flutter && brew install git` |
| **Linux** (Ubuntu / Debian) | `sudo snap install flutter --classic && sudo apt install -y git curl unzip` |

**Verificación rápida en tu terminal:**
```bash
flutter --version && flutter doctor
```

> **Nota para principiantes:** Es normal que `flutter doctor` muestre advertencias en Android Studio o Xcode si aún no los instalas; para empezar este curso te basta con tener **Dart/Flutter** y **Chrome** (o **macOS/Windows** desktop) disponibles.

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Arquitectura Móvil (UDF, Ciclo de Vida y Offline-First)](/visuals/temas/mobile/ciclo-vida-estado-ui-lab.html)

#### Checklist de Cumplimiento para Tiendas (App Store & Google Play Compliance)
- Revisa los más de 125 patrones clásicos de rechazo antes de subir tu release: `PrivacyInfo.xcprivacy` en iOS, declaración *Data Safety* en Play Console, eliminación de cuenta in-app, permisos justificados y cumplimiento normativo para funciones de IA.

#### Vista previa visual: Árbol de Widgets (`Scaffold` → `Column` → `Card`) y `setState()`

```preview
<style>
  .app { max-width: 280px; border: 2px solid var(--border); border-radius: 14px; overflow: hidden; background: var(--card); }
  .appbar { background: var(--accent); color: #fff; padding: 9px 12px; font-weight: 700; font-size: 13px; display: flex; justify-content: space-between; }
  .col { padding: 12px; display: grid; gap: 8px; }
  .tile { padding: 8px 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); font-size: 12px; display: flex; justify-content: space-between; }
  .fab { margin: 0 12px 12px auto; display: block; padding: 6px 12px; border-radius: 99px; border: 0; background: var(--accent); color: #fff; cursor: pointer; font-weight: 700; }
</style>
<div class="app">
  <div class="appbar"><span>Aurora Flutter</span><span id="cnt">2 items</span></div>
  <div class="col" id="col"></div>
  <button class="fab" id="add">+ Agregar widget</button>
</div>
<script>
  const items = ['RF-101 · Listo', 'RF-102 · En camino'];
  function build() {
    document.getElementById('cnt').textContent = items.length + ' items';
    document.getElementById('col').innerHTML = items.map(t => `<div class="tile"><span>${t}</span><span>→</span></div>`).join('');
  }
  document.getElementById('add').onclick = () => { items.push('RF-' + (101 + items.length) + ' · Nuevo'); build(); };
  build();
</script>
```

[Laboratorio visual interactivo: Árbol de Widgets y Layout Row/Column en vivo](/visuals/temas/flutter/widgets-estado-layout.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea la carpeta del proyecto** (solo la primera vez):

```bash
mkdir -p ~/labs/flutter/aurora-app && cd ~/labs/flutter/aurora-app
```

**Paso 2 — Crea el archivo `hola.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
void main() {
  print('Hola, bienvenido a Tienda Aurora');
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
dart run hola.dart
```

¡Eso es todo! Tres líneas bastan para un programa completo en Dart. Fíjate en que los textos van entre comillas simples `'...'` y cada orden termina en `;`.

**Salida esperada:**
```text
Hola, bienvenido a Tienda Aurora
```

> **Trampa común:** Olvidar el punto y coma `;` al final de `print(...)`: Dart te señalará la línea exacta donde falta.

**Si algo falla:**
- **`dart: command not found`:** Instala Flutter desde docs.flutter.dev y agrega `flutter/bin` al `PATH` de tu sistema.

#### Ejercicio verificable 1
¿Qué comando de terminal ejecuta directamente el archivo `hola.dart`?

**Respuesta esperada:** dart run hola.dart

</details>

### Tema 2: Cajas de datos (final, var), listas y funciones con etiquetas · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- guardar datos en variables usando `final` (no cambia) y `var` (puede cambiar)
- insertar variables dentro de textos usando `$nombre`
- crear una función con parámetros con nombre (`{required ...}`), la misma sintaxis que usan los botones y textos de Flutter

**Problema real:** Quien nunca ha visto `{required int precio}` se confunde al leer su primera pantalla de Flutter pensando que es una sintaxis secreta.

#### Cómo funciona

```mermaid
flowchart LR
  Args["precio: 15, cantidad: 2"] --> Fn["calcularTotal(...)"]
  Fn --> Res["Total: $30"]
```

1. **Preferir `final` cuando el valor no cambia:** Hace tu código más seguro y fácil de leer.
2. **Usar `$variable` dentro de comillas:** `print("Producto: $nombre")` inserta el valor sin usar `+`.
3. **Probar parámetros nombrados `{required ...}`:** Así funcionan casi todos los widgets de Flutter.

#### Conceptos clave
- **`final` vs `var`:** `final` guarda un valor que ya no cambiará; `var` permite cambiarlo después.
- **Parámetro nombrado:** Dato que pasas a una función escribiendo su nombre primero (`cantidad: 2`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/flutter/aurora-app` y crea `carrito_simple.dart` practicando variables, listas y una función con etiquetas:

```dart
int calcularTotal({required int precio, required int cantidad}) {
  return precio * cantidad;
}

void main() {
  final productos = ['Cafe Origen', 'Taza Ceramica'];
  final total = calcularTotal(precio: 15, cantidad: 2);

  print('Productos en tienda: ${productos.length}');
  print('Primero: ${productos.first}');
  print('Total de 2 cafes: \$$total');
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
dart run carrito_simple.dart
```

Nota cómo `calcularTotal(precio: 15, cantidad: 2)` se lee casi como español normal, exactamente igual que los widgets que construirás en el próximo módulo.

**Salida esperada:**
```text
Productos en tienda: 2
Primero: Cafe Origen
Total de 2 cafes: $30
```

> **Trampa común:** Olvidar escribir el nombre del parámetro (`calcularTotal(15, 2)` en vez de `calcularTotal(precio: 15, cantidad: 2)`): Dart te avisará que el parámetro es nombrado.

**Si algo falla:**
- **Error `The named parameter ... is required`:** Asegúrate de pasar todos los argumentos marcados con `required`.

#### Ejercicio verificable 2
¿Qué palabra clave colocas delante de un parámetro nombrado para que Dart obligue a pasarlo siempre?

**Respuesta esperada:** required

</details>

### Tema 3: Evitar sorpresas con datos vacíos: Null Safety explicado fácil · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender qué significa `null` (una caja vacía sin nada dentro)
- distinguir un dato obligatorio (`String`) de uno opcional (`String?`)
- dar un valor de respaldo seguro usando `??`

**Problema real:** Miles de apps móviles se cierran inesperadamente porque alguien asumió que un dato siempre llegaría lleno y llegó vacío (`null`).

#### Cómo funciona

```mermaid
flowchart LR
  Cup["String? cupon = null"] -->|"cupon ?? 'SIN-CUPON'"| Safe["'SIN-CUPON' (app nunca se cierra)"]
```

1. **Usar `String` para datos siempre presentes:** Ejemplo: el nombre de un producto nunca debe ser `null`.
2. **Usar `String?` solo cuando la ausencia tenga sentido:** Ejemplo: `String? notaEntrega;` porque el cliente puede no escribir ninguna nota.
3. **Resolver con `??`:** `final texto = notaEntrega ?? "Sin instrucciones";` garantiza un `String` seguro.

#### Conceptos clave
- **`null`:** Representa la ausencia total de valor (caja vacía).
- **Operador `??`:** Devuelve el valor de la izquierda si existe, o el respaldo de la derecha si es `null`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/flutter/aurora-app` y crea `cupon_seguro.dart` practicando datos opcionales con `?` y respaldos `??`:

```dart
String mostrarCupon(String? cuponOpcional) {
  final codigo = cuponOpcional ?? 'SIN-CUPON';
  return 'Cupon aplicado: $codigo';
}

void main() {
  print(mostrarCupon(null));
  print(mostrarCupon('AURORA10'));
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
dart run cupon_seguro.dart
```

Aunque pasamos `null` en la primera llamada, `??` lo convierte automáticamente en `SIN-CUPON` y la aplicación jamás falla.

**Salida esperada:**
```text
Cupon aplicado: SIN-CUPON
Cupon aplicado: AURORA10
```

**Trampa común:** Usar el signo `!` (`cuponOpcional!`) para forzar a Dart a confiar en que no es `null`: si llega vacío, tu app explotará en manos del usuario.

**Si algo falla:**
- **`A value of type String? can't be assigned to String`:** Añade `?? "valor por defecto"` o verifica primero con `if (dato != null)`.

#### Ejercicio verificable 3
¿Qué operador de Dart devuelve un valor de respaldo cuando una variable opcional (`?`) es `null`?

**Respuesta esperada:** ??

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Tu primer programa en Dart en 3 líneas (sin pantallas todavía)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Tus primeros pasos en Dart: hablar con la computadora desde cero** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dentro del método `build()` de un `StatelessWidget` o `StatefulWidget` se dispara una llamada HTTP en cada reconstrucción de frame. ¿Dónde debe ir (`initState` / provider)?

#### Procedimiento recomendado antes de programar (Tus primeros pasos en Dart: hablar con la computadora desde cero)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Tus primeros pasos en Dart: hablar con la computadora desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Tus primeros pasos en Dart: hablar con la computadora desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Tus primeros pasos en Dart: hablar con la computadora desde cero** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Tus primeros pasos en Dart: hablar con la computadora desde cero** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Tus primeros pasos en Dart: hablar con la computadora desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Tus primeros pasos en Dart: hablar con la computadora desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/flutter/1).
