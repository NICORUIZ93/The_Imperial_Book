# Módulo 16: Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Flujo oficial de in_app_purchase y suscripción temprana a purchaseStream**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Flutter dibuja cada píxel directamente sobre el motor gráfico (Impeller/Skia) a partir de un árbol inmutable de **Widgets** ligero, respaldado por árboles de `Element` y `RenderObject` que reutilizan la geometría cuando cambia el estado. Mantener el método `build()` puro y rápido garantiza animaciones constantes a 60/120 FPS. En este módulo aplicas exactamente ese principio al trabajar con **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor**.

**Ficha conceptual (las 5 preguntas clave para Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor** dentro de `flutter`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor** en proyectos de flutter. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `flutter`. |
| **Por qué se aplica aquí** | Porque dominar **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor**. |


### Tema 1: Flujo oficial de in_app_purchase y suscripción temprana a purchaseStream · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir productos consumibles, no consumibles y suscripciones auto-renovables
- suscribirse a `InAppPurchase.instance.purchaseStream` apenas arranca la app
- manejar todos los `PurchaseStatus` (`pending`, `purchased`, `restored`, `error`, `canceled`)

**Problema real:** Una app se suscribe a `purchaseStream` solo al abrir la pantalla de precios: si el usuario cierra la app mientras el pago estaba pendiente, al reabrir nunca se entrega la suscripción y Google Play reembolsa el dinero a los 3 días.

**Modelo mental:** El flujo de compra móvil es asíncrono y sobrevive reinicios: la tienda es el cajero; tu app debe escuchar `purchaseStream` desde el arranque para enterarse de compras aprobadas, pendientes o restauradas.

#### Cómo funciona

```mermaid
flowchart LR
  Buy["buyNonConsumable / Subscription"] --> Store["App Store / Google Play"]
  Store -->|"purchaseStream"| App["Listener global en aurora-app"]
  App -->|"1. Verificar en backend"| API["aurora-api /pagos/verificar"]
  API -->|"2. OK"| Ack["completePurchase(detalle)"]
```

1. **Comprobar `await iap.isAvailable()`:** La tienda puede no estar disponible en emuladores sin Play Store o dispositivos restringidos.
2. **Consultar catálogo con `queryProductDetails(ids)`:** Nunca escribas precios fijos en Dart: usa siempre `product.price` localizado que entrega la tienda.
3. **Llamar a `completePurchase(detalle)` solo tras entregar o validar el beneficio:** Si no lo confirmas, Google Play revierte el cobro automáticamente tras 3 días.

#### Conceptos clave
- **`purchaseStream`:** Flujo global que emite cada cambio de estado de compras nuevas, pendientes o restauradas.
- **`completePurchase`:** Confirmación (*acknowledge* / *finishTransaction*) que avisa a Google Play o App Store que la compra fue procesada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
flutter pub add in_app_purchase
mkdir -p lib/features/membresia/data
```

**Paso 2 — Escribe `lib/features/membresia/data/servicio_compras.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'dart:async';
import 'package:in_app_purchase/in_app_purchase.dart';

typedef VerificadorRecibo = Future<bool> Function(PurchaseDetails compra);

class ServicioCompras {
  ServicioCompras({
    InAppPurchase? iap,
    required this.verificarEnServidor,
  }) : _iap = iap ?? InAppPurchase.instance;

  final InAppPurchase _iap;
  final VerificadorRecibo verificarEnServidor;
  StreamSubscription<List<PurchaseDetails>>? _sub;

  void iniciarEscucha({required void Function(String mensaje) onEstado}) {
    _sub = _iap.purchaseStream.listen((compras) async {
      for (final compra in compras) {
        if (compra.status == PurchaseStatus.pending) {
          onEstado('Pago pendiente de confirmacion...');
        } else if (compra.status == PurchaseStatus.error) {
          onEstado('Error en la compra: ${compra.error?.message ?? "desconocido"}');
        } else if (compra.status == PurchaseStatus.purchased ||
            compra.status == PurchaseStatus.restored) {
          final valido = await verificarEnServidor(compra);
          if (valido) {
            onEstado('Membresia Aurora Club activa');
          }
        }
        if (compra.pendingCompletePurchase) {
          await _iap.completePurchase(compra);
        }
      }
    });
  }

  Future<void> restaurarCompras() => _iap.restorePurchases();

  Future<void> dispose() async => _sub?.cancel();
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

El servicio recibe `verificarEnServidor` inyectado, comprueba `pendingCompletePurchase` y ofrece `restaurarCompras()`, requisito obligatorio de revisión en App Store.

**Salida esperada:**
```text
No issues found!
```

> **Trampa común:** Activar la membresía premium con un simple `sharedPrefs.setBool("esPro", true)` sin validar el recibo en tu servidor: cualquier usuario con teléfono rooteado lo falsifica en segundos.

**Si algo falla:**
- **`queryProductDetails` devuelve `notFoundIDs`:** Asegúrate de que los IDs de producto están creados y activos en Play Console / App Store Connect, y que el `applicationId`/`bundleId` coincide exactamente.

#### Ejercicio verificable 1
¿Qué ocurre en Google Play si una compra se completa pero tu app olvida llamar a `completePurchase(compra)`?

**Respuesta esperada:** Google Play asume que no se entregó el beneficio y reembolsa automáticamente la compra pasados unos días

</details>

### Tema 2: Verificación de recibos en servidor y webhooks de renovación · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- enviar `verificationData.serverVerificationData` y `productID` a tu backend `aurora-api`
- entender por qué las renovaciones, cancelaciones y reembolsos se confirman vía notificaciones server-to-server
- modelar el estado de derechos (*entitlement*) devuelto por tu servidor

**Problema real:** Un usuario cancela su suscripción desde los ajustes de Apple, pero sigue teniendo acceso premium infinito porque la app nunca revalida su derecho contra el backend.

**Modelo mental:** La fuente de verdad de los derechos (*entitlements*) vive en tu backend: la app envía el token de compra a `aurora-api`, el servidor lo valida contra Google/Apple API y guarda la fecha de expiración real.

#### Cómo funciona

```mermaid
flowchart LR
  App["aurora-app"] -->|"serverVerificationData"| API["aurora-api"]
  API -->|"Verifica token"| StoreAPI["Google Play / App Store API"]
  StoreAPI -->|"Webhooks renovación/cancelación"| API
```

1. **Enviar `productID`, `source` y `serverVerificationData` al backend:** Nunca guardes llaves privadas de Google Play o App Store dentro de la app móvil.
2. **Guardar un `Entitlement` con fecha `expiraEnUtc`:** Permite uso offline temporal sin fiarse de un booleano eterno.
3. **Escuchar webhooks (RTDN en Google, Server Notifications v2 en Apple) en el servidor:** Mantiene sincronizados reembolsos y renovaciones automáticas.

#### Conceptos clave
- **Entitlement (derecho):** Permiso concreto otorgado a un usuario (ej. `aurora_club_activo` hasta `2026-12-31`), desacoplado del SKU de cada tienda.
- **RTDN / App Store Server Notifications:** Webhooks enviados por Google/Apple a tu backend cuando cambia el estado de una suscripción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/features/membresia/domain
```

**Paso 2 — Escribe `lib/features/membresia/domain/derecho_membresia.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
class DerechoMembresia {
  const DerechoMembresia({
    required this.planId,
    required this.activo,
    required this.expiraEnUtc,
  });

  final String planId;
  final bool activo;
  final DateTime expiraEnUtc;

  bool estaVigenteEn(DateTime ahoraUtc) =>
      activo && ahoraUtc.isBefore(expiraEnUtc);
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

Pasar `ahoraUtc` como parámetro a `estaVigenteEn` hace la lógica 100 % determinista y trivial de probar en tests unitarios.

**Salida esperada:**
```text
No issues found!
```

> **Trampa común:** Confiar únicamente en `DateTime.now()` del teléfono para validar expiraciones críticas sin sincronizar periódicamente con el servidor: un usuario puede atrasar el reloj del dispositivo.

**Si algo falla:**
- **Fallo al probar compras en local:** En Android usa cuentas de prueba registradas en License Testing (Play Console); en iOS usa StoreKit Configuration File en Xcode o cuentas Sandbox.

#### Ejercicio verificable 2
¿Por qué la verificación de recibos y el seguimiento de renovaciones/reembolsos deben hacerse en el backend y no solo en el teléfono?

**Respuesta esperada:** Para evitar manipulaciones en el cliente y recibir notificaciones de renovaciones, cancelaciones o reembolsos aunque el usuario no abra la app

</details>

### Tema 3: Pantalla de suscripción transparente y cumplimiento de políticas de tiendas · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mostrar precio exacto localizado, periodo de renovación y botón de restauración de forma clara
- separar la presentación del paywall de la lógica de `ServicioCompras`
- evitar los motivos más comunes de rechazo en App Review y Google Play

**Problema real:** La primera subida de Tienda Aurora a App Store es rechazada bajo Guideline 3.1.2 por no explicar el precio y la política de cancelación antes del botón de pago.

**Modelo mental:** Un buen paywall respeta al usuario: indica claramente qué incluye el plan, cuánto cuesta en su moneda local, cómo cancelar y ofrece un botón visible de "Restaurar compras".

#### Cómo funciona

```mermaid
flowchart TD
  Paywall["Pantalla Aurora Club"] --> Price["Precio real de ProductDetails.price"]
  Paywall --> Terms["Términos + Privacidad + Renovación"]
  Paywall --> Actions["Suscribirse | Restaurar compras"]
```

1. **Renderizar siempre `productDetails.price`:** Nunca hardcodees `"$4.99"` en la UI.
2. **Incluir enlaces activos a Política de Privacidad y Términos de Uso:** Obligatorio en suscripciones auto-renovables.
3. **Deshabilitar el botón mientras el pago está `pending`:** Evita dobles pulsaciones y confusión visual.

#### Conceptos clave
- **Paywall:** Pantalla donde el usuario conoce los beneficios, precio y condiciones de un plan de pago.
- **`ProductDetails`:** Objeto devuelto por la tienda con título, descripción y precio formateado en la moneda local del usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p lib/features/membresia/presentation
```

**Paso 2 — Escribe `lib/features/membresia/presentation/paywall_card.dart`** dentro de `~/labs/flutter/aurora-app`:

```dart
import 'package:flutter/material.dart';

class PaywallCard extends StatelessWidget {
  const PaywallCard({
    super.key,
    required this.precioLocalizado,
    required this.cargando,
    required this.onSuscribirse,
    required this.onRestaurar,
  });

  final String precioLocalizado;
  final bool cargando;
  final VoidCallback onSuscribirse;
  final VoidCallback onRestaurar;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('Aurora Club', style: Theme.of(context).textTheme.headlineSmall),
            const SizedBox(height: 8),
            Text('$precioLocalizado / mes · Se renueva automaticamente. Cancela cuando quieras.'),
            const SizedBox(height: 16),
            FilledButton(
              onPressed: cargando ? null : onSuscribirse,
              child: Text(cargando ? 'Procesando...' : 'Suscribirme ahora'),
            ),
            TextButton(
              onPressed: cargando ? null : onRestaurar,
              child: const Text('Restaurar compras'),
            ),
          ],
        ),
      ),
    );
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/flutter/aurora-app`:

```bash
flutter analyze
```

Mientras `cargando` es `true`, ambos botones quedan deshabilitados (`null`) para impedir compras duplicadas.

**Salida esperada:**
```text
No issues found!
```

**Trampa común:** Mostrar un precio distinto en el botón del que aparece luego en la hoja de pago del sistema operativo.

**Si algo falla:**
- **Rechazo de App Review por falta de cuenta de prueba:** Proporciona siempre credenciales de demo y pasos claros en App Store Connect > Review Notes.

#### Ejercicio verificable 3
¿Qué tres elementos visuales exige habitualmente la revisión de App Store en una pantalla de suscripción?

**Respuesta esperada:** Precio localizado real de la tienda con periodo de renovación, enlaces a Términos y Privacidad, y un botón visible para restaurar compras

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Flujo oficial de in_app_purchase y suscripción temprana a purchaseStream**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `TextEditingController` o `AnimationController` no se libera en `dispose()`, acumulando listeners en memoria al navegar entre pantallas.

#### Procedimiento recomendado antes de programar (Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En Flutter, el árbol de Widgets es inmutable y declarativo: `StatelessWidget` depende solo de sus parámetros y `StatefulWidget` / Riverpod / Bloc reconstruye únicamente el subárbol afectado mediante `setState` o streams.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta `flutter test` (`testWidgets`) comprobando el árbol renderizado, interacciones (`tester.tap`) y estados de carga/error.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 15](/curso/flutter/15) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 17](/curso/flutter/17).
