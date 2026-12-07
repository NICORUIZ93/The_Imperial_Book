# Módulo 4: Navegación moderna con Navigator y go_router

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Navegación moderna con Navigator y go_router**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Navigator básico frente a rutas declarativas con go_router**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Navegación moderna con Navigator y go_router**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Navegación moderna con Navigator y go_router**.

**Ficha conceptual (las 5 preguntas clave para Navegación moderna con Navigator y go_router):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Navegación moderna con Navigator y go_router** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Navegación moderna con Navigator y go_router** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Navegación moderna con Navigator y go_router** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Navegación moderna con Navigator y go_router**. |


### Tema 1: Navigator básico frente a rutas declarativas con go_router · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender la pila de pantallas (`push` / `pop`) de `Navigator` y sus límites con deep links y web
- configurar `GoRouter` con `MaterialApp.router` y rutas legibles (`/`, `/producto/:sku`)
- distinguir `context.go(...)` (reemplaza ruta) de `context.push(...)` (apila encima con botón atrás)

**Problema real:** Un cliente abre un enlace compartido `aurora://producto/CAF-001` y una app basada solo en `Navigator.push` no sabe qué pantalla abrir ni cómo construir el botón atrás.

**Modelo mental:** `GoRouter` es el mapa de direcciones de tu app: cada pantalla tiene una URL real (`/producto/CAF-001`), de modo que deep links, navegador web y móvil funcionan con un solo código.

#### Cómo funciona

```mermaid
flowchart LR
  Url["context.go('/producto/CAF-001')"] --> GR["GoRouter"]
  GR --> Home["/ (CatalogoPage)"]
  Home --> Det["/producto/:sku (DetalleProductoPage)"]
```

1. **Añadir `go_router` con `flutter pub add go_router`:** Paquete oficial mantenido por el equipo de Flutter.
2. **Usar `MaterialApp.router(routerConfig: appRouter)`:** Sustituye la propiedad `home:`.
3. **Leer parámetros con `state.pathParameters["sku"]`:** Pasa solo el ID/SKU en la URL para que el enlace sea restaurable tras reiniciar la app.

#### Conceptos clave
- **Deep Link:** Enlace externo (`https://aurora.app/producto/CAF-001`) que abre directamente una pantalla interna de la app móvil.
- **`context.go` vs `context.push`:** `go` sincroniza la pila exacta definida por la jerarquía de rutas; `push` apila una pantalla encima independientemente de la ruta actual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
flutter pub add go_router
mkdir -p aurora_app/lib/router
```

**Paso 2 — Escribe `aurora_app/lib/router/app_router.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

final appRouter = GoRouter(
  initialLocation: '/catalogo',
  routes: [
    GoRoute(
      path: '/catalogo',
      builder: (context, state) => Scaffold(
        appBar: AppBar(title: const Text('Catálogo')),
        body: Center(
          child: FilledButton(
            onPressed: () => context.go('/catalogo/CAF-001'),
            child: const Text('Ver Café Aurora'),
          ),
        ),
      ),
      routes: [
        GoRoute(
          path: ':sku',
          builder: (context, state) {
            final sku = state.pathParameters['sku'] ?? 'DESCONOCIDO';
            return Scaffold(
              appBar: AppBar(title: Text('Producto $sku')),
              body: Center(child: Text('Detalle del artículo $sku')),
            );
          },
        ),
      ],
    ),
  ],
);
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter pub add go_router && flutter analyze
```

Al anidar `:sku` como subruta de `/catalogo`, abrir `/catalogo/CAF-001` construye automáticamente el botón de regreso hacia `/catalogo` incluso si el usuario llegó desde un deep link.

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Pasar objetos complejos únicamente por `state.extra` en vez de pasar `:sku` en la URL: en Flutter Web o al restaurar estado tras cierre en segundo plano, `state.extra` se pierde.

**Si algo falla:**
- **La subruta devuelve 404:** Las subrutas relativas NO llevan barra inicial (`path: ':sku'`, no `path: '/:sku'`).

#### Ejercicio verificable 1
¿Por qué es mejor pasar `:sku` en la ruta `/catalogo/:sku` en vez de depender únicamente de `state.extra`?

**Respuesta esperada:** Porque el parámetro en la URL soporta deep links, Flutter Web y restauración de estado sin perderse

</details>

### Tema 2: Pestañas persistentes sin perder scroll con StatefulShellRoute · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear una barra de navegación inferior (`NavigationBar`) con 3 ramas independientes (Catálogo, Carrito, Perfil)
- conservar la posición de scroll y pila de navegación de cada pestaña con `StatefulShellRoute.indexedStack`
- evitar que cambiar de pestaña reconstruya y reinicie desde cero la pestaña anterior

**Problema real:** El usuario baja 40 productos en Catálogo, toca la pestaña Carrito un segundo y al volver a Catálogo la lista saltó al producto #1.

**Modelo mental:** `StatefulShellRoute.indexedStack` mantiene vivas en memoria las 3 pilas de navegación en paralelo y solo cambia cuál está visible en la ventana del `Scaffold`.

#### Cómo funciona

```mermaid
flowchart TD
  Shell["StatefulShellRoute.indexedStack (NavigationBar)"] --> B0["Rama 0: /catalogo (conserva scroll)"]
  Shell --> B1["Rama 1: /carrito (conserva estado)"]
  Shell --> B2["Rama 2: /perfil"]
```

1. **Declarar `StatefulShellBranch` por pestaña:** Cada rama tiene su propio `Navigator` independiente.
2. **Conectar `NavigationBar.onDestinationSelected`:** Llama a `navigationShell.goBranch(index, initialLocation: index == navigationShell.currentIndex)`.
3. **Volver a raíz al retocar la pestaña activa:** El flag `initialLocation` imita el comportamiento nativo esperado en iOS y Android.

#### Conceptos clave
- **`StatefulShellRoute.indexedStack`:** Ruta contenedora de `go_router` que conserva intacto el estado y scroll de cada pestaña de navegación.
- **`NavigationBar`:** Barra de navegación inferior de Material 3 para 3 a 5 destinos principales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/router
```

**Paso 2 — Escribe `aurora_app/lib/router/shell_scaffold.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class ShellScaffold extends StatelessWidget {
  final StatefulNavigationShell navigationShell;
  const ShellScaffold({super.key, required this.navigationShell});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: navigationShell,
      bottomNavigationBar: NavigationBar(
        selectedIndex: navigationShell.currentIndex,
        onDestinationSelected: (idx) => navigationShell.goBranch(
          idx,
          initialLocation: idx == navigationShell.currentIndex,
        ),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.storefront), label: 'Catálogo'),
          NavigationDestination(icon: Icon(Icons.shopping_cart), label: 'Carrito'),
          NavigationDestination(icon: Icon(Icons.person), label: 'Perfil'),
        ],
      ),
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

Pasar `body: navigationShell` mantiene vivas todas las ramas y `goBranch` alterna instantáneamente sin perder scroll ni formularios a medias.

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

> **Trampa común:** Crear un `GoRouter` nuevo dentro de `build(BuildContext context)`: reinicia la navegación a la ruta inicial cada vez que cambia el tema o el teclado.

**Si algo falla:**
- **Al rotar el teléfono vuelve a la pantalla inicial:** Instancia `GoRouter` fuera de `build` (por ejemplo en un campo `final` o provider de Riverpod).

#### Ejercicio verificable 2
¿Qué ruta de `go_router` conserva el scroll y la pila de navegación independientes de cada pestaña de una `NavigationBar`?

**Respuesta esperada:** StatefulShellRoute.indexedStack

</details>

### Tema 3: Guardas de navegación (redirect) para rutas protegidas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- proteger rutas privadas (`/checkout`, `/perfil`) mediante la función `redirect` de `GoRouter`
- evitar bucles infinitos de redirección comprobando `state.matchedLocation == "/login"`
- devolver al usuario automáticamente a la ruta que quería abrir tras iniciar sesión

**Problema real:** Un `redirect` devuelve siempre `"/login"` cuando no hay sesión sin verificar si ya está en `"/login"`, produciendo un bucle infinito de redirecciones.

**Modelo mental:** `redirect` es un portero que responde solo una de dos cosas: `null` («puedes pasar a tu destino») o `"/login"` («primero identifícate allí»).

#### Cómo funciona

```mermaid
flowchart LR
  Nav["Usuario va a /checkout"] --> Red{"¿autenticado?"}
  Red -->|"Sí"| Ok["return null -> entra a /checkout"]
  Red -->|"No y no está en /login"| Log["return '/login?desde=/checkout'"]
```

1. **Retornar `null` cuando no hace falta redirigir:** Si el destino es público o ya estás en `/login`, devuelve `null`.
2. **Guardar la ruta origen en query param:** `/login?desde=${Uri.encodeComponent(destino)}` permite continuar el checkout tras loguearse.
3. **Reactivar redirección con `refreshListenable`:** Cuando cambia la sesión (login/logout), `GoRouter` re-evalúa `redirect` automáticamente.

#### Conceptos clave
- **`GoRouter.redirect`:** Callback síncrono/asíncrono que intercepta cambios de ruta para redirigir según sesión o permisos.
- **`refreshListenable`:** `Listenable` que notifica a `GoRouter` para volver a evaluar `redirect` al cambiar el estado de autenticación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p aurora_app/lib/router
```

**Paso 2 — Escribe `aurora_app/lib/router/auth_guard.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
String? evaluarRedireccion({required bool autenticado, required String rutaDestino}) {
  final esRutaPrivada = rutaDestino.startsWith('/checkout') || rutaDestino.startsWith('/perfil');
  if (!autenticado && esRutaPrivada) {
    return '/login?desde=${Uri.encodeComponent(rutaDestino)}';
  }
  if (autenticado && rutaDestino.startsWith('/login')) {
    return '/catalogo';
  }
  return null;
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
cd aurora_app && flutter analyze
```

Extraer `evaluarRedireccion` como función pura sin dependencias de widgets hace que puedas probar todos los casos de redirección y prevenir bucles en 5 milisegundos.

**Salida esperada:**
```text
Analyzing aurora_app...
No issues found!
```

**Trampa común:** Olvidar comprobar `rutaDestino.startsWith("/login")` al redirigir usuarios no autenticados: crea un bucle infinito `/login -> /login -> /login`.

**Si algo falla:**
- **Al cerrar sesión la app no sale de `/perfil`:** Conecta el estado de autenticación al `refreshListenable` de `GoRouter`.

#### Ejercicio verificable 3
En `GoRouter.redirect`, ¿qué debes retornar cuando el usuario tiene permiso para entrar a la ruta solicitada?

**Respuesta esperada:** null

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Navigator básico frente a rutas declarativas con go_router**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Navegación moderna con Navigator y go_router** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `TextEditingController` o `AnimationController` no se libera en `dispose()`, acumulando listeners en memoria al navegar entre pantallas.

#### Procedimiento recomendado antes de programar (Navegación moderna con Navigator y go_router)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Navegación moderna con Navigator y go_router** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Navegación moderna con Navigator y go_router** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Navegación moderna con Navigator y go_router** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Navegación moderna con Navigator y go_router** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Navegación moderna con Navigator y go_router** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Navegación moderna con Navigator y go_router** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/flutter/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/flutter/5).
