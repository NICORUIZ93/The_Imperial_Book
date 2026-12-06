# Módulo 16: Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor

> **De dónde venimos:** En el [Módulo 15: Isolates y Dart FFI](/curso/flutter/15) dejaste listo en `~/labs/flutter/aurora-app`: *Parser JSON masivo en segundo plano con Isolate.run y ejemplo tipado de enlace nativo con dart:ffi*. Seguimos trabajando dentro de **la misma carpeta `~/labs/flutter/aurora-app`** de **Tienda Aurora App (aurora-app)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Compras dentro de la app (in_app_purchase), suscripciones y verificación en servidor**.

## Aprende construyendo

### Tema 1: Flujo oficial de in_app_purchase y suscripción temprana a purchaseStream · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir productos consumibles, no consumibles y suscripciones auto-renovables
- suscribirse a `InAppPurchase.instance.purchaseStream` apenas arranca la app
- manejar todos los `PurchaseStatus` (`pending`, `purchased`, `restored`, `error`, `canceled`)

> **Antes de empezar:** Si vendes bienes físicos (como café o tazas), usas pasarelas externas (Stripe/MercadoPago). Si vendes contenido digital o membresías dentro de la app (como envío gratis ilimitado o cursos digitales), Apple y Google exigen usar sus sistemas nativos mediante `in_app_purchase`.

> **Problema real:** Una app se suscribe a `purchaseStream` solo al abrir la pantalla de precios: si el usuario cierra la app mientras el pago estaba pendiente, al reabrir nunca se entrega la suscripción y Google Play reembolsa el dinero a los 3 días.

> **Modelo mental:** El flujo de compra móvil es asíncrono y sobrevive reinicios: la tienda es el cajero; tu app debe escuchar `purchaseStream` desde el arranque para enterarse de compras aprobadas, pendientes o restauradas.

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

#### Glosario del tema
- **`purchaseStream`:** Flujo global que emite cada cambio de estado de compras nuevas, pendientes o restauradas.
- **`completePurchase`:** Confirmación (*acknowledge* / *finishTransaction*) que avisa a Google Play o App Store que la compra fue procesada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/features/membresia/data/servicio_compras.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter analyze`.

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

> **Salida esperada:**
> ```text
> No issues found!
> ```

> **Trampa común:** Activar la membresía premium con un simple `sharedPrefs.setBool("esPro", true)` sin validar el recibo en tu servidor: cualquier usuario con teléfono rooteado lo falsifica en segundos.

> **Si algo falla:**
> - **`queryProductDetails` devuelve `notFoundIDs`:** Asegúrate de que los IDs de producto están creados y activos en Play Console / App Store Connect, y que el `applicationId`/`bundleId` coincide exactamente.

> **Dudas frecuentes:**
> - *¿Por qué es obligatorio el botón "Restaurar compras"?* Apple rechaza automáticamente cualquier app con compras no consumibles o suscripciones que no ofrezca un botón visible para restaurarlas en un dispositivo nuevo.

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

> **Antes de empezar:** El teléfono solo sabe lo que pasó en el momento de la compra. Las renovaciones mensuales, fallos de tarjeta o reembolsos ocurren aunque el usuario no abra la app en semanas.

> **Problema real:** Un usuario cancela su suscripción desde los ajustes de Apple, pero sigue teniendo acceso premium infinito porque la app nunca revalida su derecho contra el backend.

> **Modelo mental:** La fuente de verdad de los derechos (*entitlements*) vive en tu backend: la app envía el token de compra a `aurora-api`, el servidor lo valida contra Google/Apple API y guarda la fecha de expiración real.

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

#### Glosario del tema
- **Entitlement (derecho):** Permiso concreto otorgado a un usuario (ej. `aurora_club_activo` hasta `2026-12-31`), desacoplado del SKU de cada tienda.
- **RTDN / App Store Server Notifications:** Webhooks enviados por Google/Apple a tu backend cuando cambia el estado de una suscripción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/features/membresia/domain/derecho_membresia.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter analyze`.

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

> **Salida esperada:**
> ```text
> No issues found!
> ```

> **Trampa común:** Confiar únicamente en `DateTime.now()` del teléfono para validar expiraciones críticas sin sincronizar periódicamente con el servidor: un usuario puede atrasar el reloj del dispositivo.

> **Si algo falla:**
> - **Fallo al probar compras en local:** En Android usa cuentas de prueba registradas en License Testing (Play Console); en iOS usa StoreKit Configuration File en Xcode o cuentas Sandbox.

> **Dudas frecuentes:**
> - *¿Cuándo conviene usar RevenueCat en lugar de implementar la verificación desde cero?* Cuando no tienes equipo backend dedicado para mantener webhooks de Apple y Google al día; el cliente Flutter sigue exactamente la misma arquitectura de *entitlements*.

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

> **Antes de empezar:** Muchas apps técnicamente impecables son rechazadas en revisión porque el botón de compra no muestra el precio real de la tienda, oculta la renovación automática o carece de enlaces a Términos y Privacidad.

> **Problema real:** La primera subida de Tienda Aurora a App Store es rechazada bajo Guideline 3.1.2 por no explicar el precio y la política de cancelación antes del botón de pago.

> **Modelo mental:** Un buen paywall respeta al usuario: indica claramente qué incluye el plan, cuánto cuesta en su moneda local, cómo cancelar y ofrece un botón visible de "Restaurar compras".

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

#### Glosario del tema
- **Paywall:** Pantalla donde el usuario conoce los beneficios, precio y condiciones de un plan de pago.
- **`ProductDetails`:** Objeto devuelto por la tienda con título, descripción y precio formateado en la moneda local del usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora App (aurora-app)** · Carpeta única `~/labs/flutter/aurora-app` · Archivo que creas o editas ahora: `lib/features/membresia/presentation/paywall_card.dart` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/flutter/aurora-app`: `pubspec.yaml` · Comando para probarlo: `flutter analyze`.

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

> **Salida esperada:**
> ```text
> No issues found!
> ```

> **Trampa común:** Mostrar un precio distinto en el botón del que aparece luego en la hoja de pago del sistema operativo.

> **Si algo falla:**
> - **Rechazo de App Review por falta de cuenta de prueba:** Proporciona siempre credenciales de demo y pasos claros en App Store Connect > Review Notes.

> **Dudas frecuentes:**
> - *¿Qué pasa si la app vende tanto café físico como una membresía digital?* Los productos físicos se cobran con pasarela externa (Stripe, etc.) y los beneficios digitales exclusivos dentro de la app con `in_app_purchase`.

#### Ejercicio verificable 3
¿Qué tres elementos visuales exige habitualmente la revisión de App Store en una pantalla de suscripción?

**Respuesta esperada:** Precio localizado real de la tienda con periodo de renovación, enlaces a Términos y Privacidad, y un botón visible para restaurar compras

</details>

> **Hacia dónde vamos:** Ya tienes listo *Servicio de compras y suscripciones con listener desde el arranque, restauración y validación server-side* dentro de `~/labs/flutter/aurora-app`. En el [Módulo 17: Monetización responsable](/curso/flutter/17) continuaremos sobre estos mismos archivos para avanzar a **Monetización responsable: anuncios (google_mobile_ads), espacio reservado sin saltos y consentimiento**.
