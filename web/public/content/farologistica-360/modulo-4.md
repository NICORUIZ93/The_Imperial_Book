# Módulo 4: Aplicación Flutter para conductores

El cliente de campo permite consultar asignaciones y reportar entregas en condiciones de conectividad variable.
La app conserva cambios pendientes y explica cuándo se sincronizaron.

### Tema 1: Flujo de entrega en el móvil · Integración · 40 min

#### Explicación

El conductor consulta sus pedidos asignados, abre el detalle y registra entrega o incidencia. La app solo ofrece
transiciones válidas y muestra la confirmación devuelta por la API.

#### Ejemplos

```mermaid
stateDiagram-v2
    [*] --> Asignaciones
    Asignaciones --> Detalle: abrir pedido propio
    Detalle --> EnRuta: iniciar recorrido
    EnRuta --> Entregado: confirmar entrega
    EnRuta --> Incidencia: informar problema
    Entregado --> [*]
    Incidencia --> Detalle: revisar instrucción
```

#### Comprueba que funciona

Recorre un pedido asignado desde la lista hasta su estado final. Confirma que la app no permite modificar pedidos
que no pertenecen a la persona autenticada.

### Tema 2: Cambios offline y sincronización idempotente · Integración · 50 min

#### Explicación

Sin conexión, la app guarda una operación pendiente con identificador estable. Al recuperar conectividad la
reenvía; si la respuesta se pierde, repetir la misma clave no duplica el cambio.

#### Ejemplos

```mermaid
sequenceDiagram
    participant App as App Flutter
    participant Local as Cola local
    participant API
    App->>Local: guarda entrega pendiente + clave
    Local-->>App: muestra pendiente de sincronizar
    App->>API: envía operación al recuperar red
    API-->>App: confirma estado y clave
    App->>Local: marca operación sincronizada
```

#### Comprueba que funciona

Activa modo avión, registra un cambio y reinicia la app. Restaura la conexión y comprueba que el estado se
sincroniza una sola vez y que el pendiente desaparece solo tras una confirmación.

### Tema 3: Ubicación y evidencia con permiso explícito · Integración · 45 min

#### Explicación

La app pide permiso de ubicación en el momento en que una función lo necesita y explica su propósito. La evidencia
se asocia al pedido autorizado; no se guarda una foto o una coordenada en logs de diagnóstico.

#### Ejemplos

```mermaid
sequenceDiagram
    participant Driver as Conductor
    participant App as App Flutter
    participant OS as Sistema operativo
    participant API
    Driver->>App: activa registro de entrega
    App->>OS: solicita permiso contextual
    OS-->>App: permiso concedido o denegado
    App->>API: registra solo los datos autorizados
    API-->>App: confirma o informa alternativa
```

#### Comprueba que funciona

Prueba permiso concedido, denegado y revocado. Confirma que la entrega puede continuar sin ubicación si la
operación no la exige y que la app comunica dónde queda la evidencia.
