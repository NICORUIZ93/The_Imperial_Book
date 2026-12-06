# Módulo 0: Tus primeros pasos en Dart: hablar con la computadora desde cero

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/flutter/aurora-app` construyendo paso a paso **Tienda Aurora App (aurora-app)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Tu primer programa en Dart en 3 líneas (sin pantallas todavía) · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar que Flutter y Dart están listos en tu computadora
- crear la carpeta única `~/labs/flutter/aurora-app` que usarás durante todo el curso
- escribir y ejecutar tu primer archivo `hola.dart` de 3 líneas

> **Antes de empezar:** Todas las apps de Flutter se escriben en un lenguaje llamado **Dart**. Antes de abrir botones, colores y emuladores, practicarás 3 ejercicios cortitos en terminal para entender el idioma sin distracciones.

> **Problema real:** Abrir de golpe un proyecto Flutter con 20 archivos llenos de código desconocido hace que cualquiera se sienta perdido en los primeros 5 minutos.

> **En palabras sencillas:** Aprender Dart primero es como aprender a leer las notas musicales en un piano antes de tocar una sinfonía. `void main()` es simplemente el botón «Empezar aquí» y `print(...)` muestra un mensaje en tu pantalla.

#### Cómo funciona

```mermaid
flowchart LR
  File["hola.dart (3 líneas)"] -->|"dart run hola.dart"| Out["Consola: Hola, Tienda Aurora"]
```

1. **Comprobar tu instalación:** Ejecuta `dart --version` en tu terminal. Si aparece Dart 3.x, ya puedes empezar (viene dentro del SDK de Flutter).
2. **Crear tu archivo `hola.dart`:** Solo necesita `void main()` y un `print(...)` terminado en punto y coma `;`.
3. **Ejecutarlo con `dart run hola.dart`:** Verás la respuesta en menos de un segundo, sin esperar a ningún emulador.

#### Glosario del tema
- **Dart:** Lenguaje de programación moderno y claro en el que se escriben todas las apps de Flutter.
- **`void main()`:** Puerta de entrada donde Dart empieza a leer tus instrucciones.


[Laboratorio visual interactivo: Árbol de Widgets y Layout Row/Column en vivo](/visuals/temas/flutter/widgets-estado-layout.html)


> **En 60 segundos:** **Qué resuelve:** compilar una sola base de código Dart a apps nativas fluidas (60/120 fps) para iOS, Android, web y escritorio. **Úsalo** cuando buscas velocidad de equipo y UI consistente multiplataforma. **Evita** meter toda una pantalla en un único `Widget` gigante de 600 líneas.

> **Sí vs No:**
> - Sí — Divide la UI en widgets pequeños con `const`, separa lógica/estado fuera del `build()` y usa `flutter pub add` en vez de editar versiones a ciegas.
> - No — Ejecutar llamadas HTTP o cálculos pesados dentro de `build()` (se dispara en cada frame/reconstrucción).

> **Predice antes de ejecutar:** ¿Qué ocurre si llamas a `setState(() {})` repetidamente en el widget raíz de toda tu app 60 veces por segundo?
>
> Respuesta: Fuerza la reconstrucción innecesaria de todo el subárbol descendiente. La regla profesional es **bajar el estado** lo más cerca posible del widget que realmente cambia y marcar los demás como `const`.

> **Consejo de comunidad y producción:** En comunidades de Flutter y los cursos de **Fernando Herrera** y **MoureDev**, el salto de principiante a profesional ocurre cuando dejas de pelear con `setState` global, dominas `const` + composición de widgets pequeños y entiendes el ciclo de vida del `BuildContext`. Referente en YouTube: [Fernando Herrera](https://www.youtube.com/@fernandoherrera).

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

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.


[Laboratorio visual interactivo: Arquitectura Móvil (UDF, Ciclo de Vida y Offline-First)](/visuals/temas/mobile/ciclo-vida-estado-ui-lab.html)

#### Checklist de Cumplimiento para Tiendas (App Store & Google Play Compliance)
- Revisa los más de 125 patrones clásicos de rechazo antes de subir tu release: `PrivacyInfo.xcprivacy` en iOS, declaración *Data Safety* en Play Console, eliminación de cuenta in-app, permisos justificados y cumplimiento normativo para funciones de IA.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `hola.dart` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/flutter/aurora-app` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `dart run hola.dart`.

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

> **Salida esperada:**
> ```text
> Hola, bienvenido a Tienda Aurora
> ```

> **Trampa común:** Olvidar el punto y coma `;` al final de `print(...)`: Dart te señalará la línea exacta donde falta.

> **Si algo falla:**
> - **`dart: command not found`:** Instala Flutter desde docs.flutter.dev y agrega `flutter/bin` al `PATH` de tu sistema.

> **Dudas frecuentes:**
> - *¿Usaré esta misma carpeta `~/labs/flutter/aurora-app` para mi app móvil?* Sí: en el Módulo 1 crearemos el proyecto Flutter real dentro de esta misma carpeta.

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

> **Antes de empezar:** Cuando luego veas un widget de Flutter como `Text("Hola", maxLines: 2)`, te parecerá súper natural porque aquí aprenderás cómo funcionan esos parámetros con etiqueta.

> **Problema real:** Quien nunca ha visto `{required int precio}` se confunde al leer su primera pantalla de Flutter pensando que es una sintaxis secreta.

> **En palabras sencillas:** Una variable `final` es una caja sellada después de llenarla; `var` es una pizarra que puedes borrar y volver a escribir. Y una función con llaves `{required ...}` es un formulario con casillas etiquetadas: siempre sabes qué dato estás rellenando.

#### Cómo funciona

```mermaid
flowchart LR
  Args["precio: 15, cantidad: 2"] --> Fn["calcularTotal(...)"]
  Fn --> Res["Total: $30"]
```

1. **Preferir `final` cuando el valor no cambia:** Hace tu código más seguro y fácil de leer.
2. **Usar `$variable` dentro de comillas:** `print("Producto: $nombre")` inserta el valor sin usar `+`.
3. **Probar parámetros nombrados `{required ...}`:** Así funcionan casi todos los widgets de Flutter.

#### Glosario del tema
- **`final` vs `var`:** `final` guarda un valor que ya no cambiará; `var` permite cambiarlo después.
- **Parámetro nombrado:** Dato que pasas a una función escribiendo su nombre primero (`cantidad: 2`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `carrito_simple.dart` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/flutter/aurora-app` (ya tienes `hola.dart`) · Comando para probarlo: `dart run carrito_simple.dart`.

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
  print('Total de 2 cafes: $$total');
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
dart run carrito_simple.dart
```

Nota cómo `calcularTotal(precio: 15, cantidad: 2)` se lee casi como español normal, exactamente igual que los widgets que construirás en el próximo módulo.

> **Salida esperada:**
> ```text
> Productos en tienda: 2
> Primero: Cafe Origen
> Total de 2 cafes: $30
> ```

> **Trampa común:** Olvidar escribir el nombre del parámetro (`calcularTotal(15, 2)` en vez de `calcularTotal(precio: 15, cantidad: 2)`): Dart te avisará que el parámetro es nombrado.

> **Si algo falla:**
> - **Error `The named parameter ... is required`:** Asegúrate de pasar todos los argumentos marcados con `required`.

> **Dudas frecuentes:**
> - *¿Para qué sirven las llaves en `${productos.length}`?* Cuando solo imprimes una variable simple basta `$total`; si llamas una propiedad o cálculo (`.length`), lo envuelves en `${...}`.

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

> **Antes de empezar:** En una tienda real, algunos clientes escriben un cupón de descuento y otros lo dejan vacío. Si un programa intenta leer un cupón vacío sin permiso, la app se cierra de golpe.

> **Problema real:** Miles de apps móviles se cierran inesperadamente porque alguien asumió que un dato siempre llegaría lleno y llegó vacío (`null`).

> **En palabras sencillas:** En Dart, una caja normal `String` **jamás** puede estar vacía. Si quieres permitir que una caja pueda venir vacía (como un cupón opcional), le pones un signo de pregunta: `String?`. Y cuando la abres, usas `??` que significa «si está vacía, usa este plan B».

#### Cómo funciona

```mermaid
flowchart LR
  Cup["String? cupon = null"] -->|"cupon ?? 'SIN-CUPON'"| Safe["'SIN-CUPON' (app nunca se cierra)"]
```

1. **Usar `String` para datos siempre presentes:** Ejemplo: el nombre de un producto nunca debe ser `null`.
2. **Usar `String?` solo cuando la ausencia tenga sentido:** Ejemplo: `String? notaEntrega;` porque el cliente puede no escribir ninguna nota.
3. **Resolver con `??`:** `final texto = notaEntrega ?? "Sin instrucciones";` garantiza un `String` seguro.

#### Glosario del tema
- **`null`:** Representa la ausencia total de valor (caja vacía).
- **Operador `??`:** Devuelve el valor de la izquierda si existe, o el respaldo de la derecha si es `null`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `cupon_seguro.dart` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/flutter/aurora-app` (ya tienes `hola.dart`, `carrito_simple.dart`) · Comando para probarlo: `dart run cupon_seguro.dart`.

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

> **Salida esperada:**
> ```text
> Cupon aplicado: SIN-CUPON
> Cupon aplicado: AURORA10
> ```

> **Trampa común:** Usar el signo `!` (`cuponOpcional!`) para forzar a Dart a confiar en que no es `null`: si llega vacío, tu app explotará en manos del usuario.

> **Si algo falla:**
> - **`A value of type String? can't be assigned to String`:** Añade `?? "valor por defecto"` o verifica primero con `if (dato != null)`.

> **Dudas frecuentes:**
> - *¿Puedo usar `?.` para llamar un método solo si no es `null`?* Sí: `cuponOpcional?.toUpperCase() ?? "SIN-CUPON"` limpia y protege en una sola línea.

#### Ejercicio verificable 3
¿Qué operador de Dart devuelve un valor de respaldo cuando una variable opcional (`?`) es `null`?

**Respuesta esperada:** ??

</details>

> **Hacia dónde vamos:** Ya tienes listo *Tu carpeta viva ~/labs/flutter/aurora-app creada con tus primeros 3 scripts Dart ejecutados* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 1: POO, async y primera pantalla](/curso/flutter/1) continuaremos sobre estos mismos archivos para avanzar a **Dart orientado a objetos, async/await y tu primera pantalla Flutter**.
