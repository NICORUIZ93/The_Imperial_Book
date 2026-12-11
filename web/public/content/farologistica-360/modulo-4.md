# Módulo 4: Aplicación Flutter para conductores

La app móvil está en `projects/farologistica-360/mobile`. La ruta de Bruno se limita a pedidos asignados al conductor local `1`.

### Tema 1: Flujo de entrega en el móvil · Integración · 40 min

#### Explicación

La app inicia sesión con Authorization Code + PKCE, lee `GET /pedidos/asignados` y ofrece únicamente las transiciones válidas del pedido.

#### Ejemplos

```mermaid
sequenceDiagram
    participant App as Flutter
    participant KC as Keycloak
    participant API as Pedidos API
    App->>KC: PKCE
    KC-->>App: Token
    App->>API: GET /pedidos/asignados
    API-->>App: Pedidos del conductor
```

```bash
cd projects/farologistica-360/mobile
flutter pub get
flutter analyze
flutter test
```

Para Android Emulator, antes de `flutter run` ejecuta:

```bash
adb reverse tcp:8180 tcp:8180
adb reverse tcp:8081 tcp:8081
```

```salida
No issues found!
All tests passed.
```

Inicia sesión con `bruno` / `bruno-local-only`.

#### Comprueba que funciona

Asigna un pedido desde el portal y confirma que aparece en el móvil. Una cuenta sin claim `conductor_id` no tiene ruta asignada.

### Tema 2: Cambios offline y sincronización idempotente · Integración · 50 min

#### Explicación

Si no hay red, la app guarda el estado pendiente junto con una clave estable. Los metadatos se almacenan en secure storage; la imagen se cifra con AES-GCM antes de guardarse.

#### Ejemplos

```mermaid
flowchart LR
    Accion --> Cola[Cola offline]
    Cola -->|cifra| AES[AES-GCM]
    AES -->|red disponible| API[API con Idempotency-Key]
    API -->|confirmación| Borrar[Quitar operación pendiente]
```

1. Abre un pedido que está `ASIGNADO`.
2. Activa modo avión y marca `EN_RUTA`.
3. Reinicia la app; el cambio debe seguir pendiente.
4. Recupera la conexión; la app sincroniza y elimina la operación solo después de recibir confirmación.

#### Comprueba que funciona

Ejecuta `flutter test`. Las pruebas cubren persistencia tras recrear el almacén, aislamiento por usuario, bloqueo de dos transiciones pendientes y cifrado/descifrado de la evidencia.

### Tema 3: Ubicación y evidencia con permiso explícito · Integración · 45 min

#### Explicación

El móvil solicita permiso de cámara al tomar evidencia. El capstone no registra ubicación GPS ni guarda la foto en texto claro durante la cola offline.

#### Ejemplos

```mermaid
flowchart LR
    Permiso{Permiso de cámara}
    Permiso -->|concedido| Captura[Capturar evidencia]
    Permiso -->|denegado| Aviso[Informar al usuario]
    Captura --> Cifrado[Cifrar en cola offline]
    Cifrado --> API[Subir al recuperar conexión]
```

En un pedido `EN_RUTA`, selecciona **Tomar evidencia**. La app guarda la imagen cifrada y la reenvía con `Idempotency-Key` cuando vuelve la conectividad.

#### Comprueba que funciona

Prueba permiso de cámara aceptado y denegado. En ambos casos la app informa el resultado; no se inicia seguimiento de ubicación.
