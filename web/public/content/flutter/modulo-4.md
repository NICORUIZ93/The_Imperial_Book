# Módulo 4: Navegación moderna con Navigator y go_router

> **De dónde venimos:** En el [Módulo 3: Estado local y formularios](/curso/flutter/3) dejaste listo en `~/labs/flutter/aurora-app`: *Pantalla interactiva de carrito local y formulario validado de alta de producto en aurora_app*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Navegación moderna con Navigator y go_router**.

## Aprende construyendo

### Tema 1: Navigator básico frente a rutas declarativas con go_router · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender la pila de pantallas (`push` / `pop`) de `Navigator` y sus límites con deep links y web
- configurar `GoRouter` con `MaterialApp.router` y rutas legibles (`/`, `/producto/:sku`)
- distinguir `context.go(...)` (reemplaza ruta) de `context.push(...)` (apila encima con botón atrás)

> **Antes de empezar:** `Navigator.push` sirve para un diálogo rápido, pero cuando tu app necesita deep links desde notificaciones, URLs web y pestañas con historial independiente, el estándar oficial de Flutter es **`go_router`**.

> **Problema real:** Un cliente abre un enlace compartido `aurora://producto/CAF-001` y una app basada solo en `Navigator.push` no sabe qué pantalla abrir ni cómo construir el botón atrás.

> **Modelo mental:** `GoRouter` es el mapa de direcciones de tu app: cada pantalla tiene una URL real (`/producto/CAF-001`), de modo que deep links, navegador web y móvil funcionan con un solo código.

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

#### Glosario del tema
- **Deep Link:** Enlace externo (`https://aurora.app/producto/CAF-001`) que abre directamente una pantalla interna de la app móvil.
- **`context.go` vs `context.push`:** `go` sincroniza la pila exacta definida por la jerarquía de rutas; `push` apila una pantalla encima independientemente de la ruta actual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/router/app_router.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter pub add go_router && flutter analyze`.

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

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Pasar objetos complejos únicamente por `state.extra` en vez de pasar `:sku` en la URL: en Flutter Web o al restaurar estado tras cierre en segundo plano, `state.extra` se pierde.

> **Si algo falla:**
> - **La subruta devuelve 404:** Las subrutas relativas NO llevan barra inicial (`path: ':sku'`, no `path: '/:sku'`).

> **Dudas frecuentes:**
> - *¿Cómo manejo URLs desconocidas?* Configura `errorBuilder: (context, state) => PaginaNoEncontrada()` en `GoRouter`.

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

> **Antes de empezar:** Si cambias de pestaña con `context.go` plano sin `StatefulShellRoute`, cada vez que regresas a Catálogo pierdes la posición de scroll y vuelves a cargar la lista desde arriba.

> **Problema real:** El usuario baja 40 productos en Catálogo, toca la pestaña Carrito un segundo y al volver a Catálogo la lista saltó al producto #1.

> **Modelo mental:** `StatefulShellRoute.indexedStack` mantiene vivas en memoria las 3 pilas de navegación en paralelo y solo cambia cuál está visible en la ventana del `Scaffold`.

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

#### Glosario del tema
- **`StatefulShellRoute.indexedStack`:** Ruta contenedora de `go_router` que conserva intacto el estado y scroll de cada pestaña de navegación.
- **`NavigationBar`:** Barra de navegación inferior de Material 3 para 3 a 5 destinos principales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/router/shell_scaffold.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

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

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Crear un `GoRouter` nuevo dentro de `build(BuildContext context)`: reinicia la navegación a la ruta inicial cada vez que cambia el tema o el teclado.

> **Si algo falla:**
> - **Al rotar el teléfono vuelve a la pantalla inicial:** Instancia `GoRouter` fuera de `build` (por ejemplo en un campo `final` o provider de Riverpod).

> **Dudas frecuentes:**
> - *¿Y en tablet/escritorio debo usar `NavigationBar` abajo?* Con `LayoutBuilder` puedes mostrar `NavigationBar` en móvil (`< 600 px`) y `NavigationRail` a la izquierda en pantallas anchas.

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

> **Antes de empezar:** En una app real, el catálogo es público pero `/checkout` exige haber iniciado sesión. `GoRouter.redirect` evalúa esa regla de forma centralizada antes de renderizar la pantalla.

> **Problema real:** Un `redirect` devuelve siempre `"/login"` cuando no hay sesión sin verificar si ya está en `"/login"`, produciendo un bucle infinito de redirecciones.

> **Modelo mental:** `redirect` es un portero que responde solo una de dos cosas: `null` («puedes pasar a tu destino») o `"/login"` («primero identifícate allí»).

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

#### Glosario del tema
- **`GoRouter.redirect`:** Callback síncrono/asíncrono que intercepta cambios de ruta para redirigir según sesión o permisos.
- **`refreshListenable`:** `Listenable` que notifica a `GoRouter` para volver a evaluar `redirect` al cambiar el estado de autenticación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `aurora_app/lib/router/auth_guard.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `cd aurora_app && flutter analyze`.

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

> **Salida esperada:**
> ```text
> Analyzing aurora_app...
> No issues found!
> ```

> **Trampa común:** Olvidar comprobar `rutaDestino.startsWith("/login")` al redirigir usuarios no autenticados: crea un bucle infinito `/login -> /login -> /login`.

> **Si algo falla:**
> - **Al cerrar sesión la app no sale de `/perfil`:** Conecta el estado de autenticación al `refreshListenable` de `GoRouter`.

> **Dudas frecuentes:**
> - *¿Una guarda en Flutter reemplaza la seguridad en el backend?* Jamás: las guardas de navegación son solo UX; toda autorización real debe verificarse en el servidor (JWT + BOLA).

#### Ejercicio verificable 3
En `GoRouter.redirect`, ¿qué debes retornar cuando el usuario tiene permiso para entrar a la ruta solicitada?

**Respuesta esperada:** null

</details>

> **Hacia dónde vamos:** Ya tienes listo *Router go_router de aurora_app con rutas /catalogo, /producto/:sku y barra inferior persistente* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 5: Estado con Riverpod](/curso/flutter/5) continuaremos sobre estos mismos archivos para avanzar a **Gestión de estado escalable con ChangeNotifier y Riverpod**.
