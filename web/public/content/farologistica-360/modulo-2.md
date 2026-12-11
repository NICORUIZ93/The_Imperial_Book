# Módulo 2: Backend seguro con Spring Boot y PostgreSQL

Este módulo convierte el contrato en servicios locales protegidos. El laboratorio `reparto-ms` existente aporta
una base verificable para la comunicación segura entre pedidos y conductores.

### Tema 1: Límites de servicio y persistencia · Aplicación · 45 min

#### Explicación

El servicio de pedidos es dueño de sus tablas y transacciones. Si consulta a conductores, usa el contrato del otro
servicio en vez de leer su base de datos. PostgreSQL conserva el estado transaccional del pedido.

#### Ejemplos

```mermaid
flowchart LR
    Client[Angular o Flutter] --> API[Pedidos API]
    API --> DB[(PostgreSQL de pedidos)]
    API -->|contrato HTTP| Drivers[Conductores API]
    Drivers --> DriversDB[(PostgreSQL de conductores)]
```

#### Comprueba que funciona

Identifica el servicio dueño de cada tabla y elimina lecturas directas a bases ajenas. Verifica que la API usa una
transacción para guardar el cambio de estado y su registro de auditoría.

### Tema 2: Inicio de sesión con OIDC · Aplicación · 45 min

#### Explicación

Keycloak funciona como proveedor de identidad local. El cliente inicia sesión mediante OpenID Connect (OIDC) y
recibe un token firmado; la API valida emisor, firma y vigencia antes de aceptar una petición protegida.

#### Ejemplos

```mermaid
sequenceDiagram
    participant User as Usuario
    participant Client as Cliente web o móvil
    participant KC as Keycloak local
    participant API as Pedidos API
    User->>Client: inicia sesión
    Client->>KC: flujo OIDC
    KC-->>Client: token firmado
    Client->>API: petición con token
    API->>KC: valida claves públicas del emisor
    API-->>Client: respuesta autorizada
```

#### Comprueba que funciona

Confirma que una petición sin token se rechaza y que un token expirado no se acepta. Mantén las claves y secretos
fuera del repositorio y usa datos ficticios en el entorno local.

### Tema 3: Autorización por recurso y comunicación segura · Aplicación · 50 min

#### Explicación

Autenticación identifica a la persona; autorización decide qué pedido puede consultar o cambiar. Entre servicios,
el canal autenticado y la identidad reenviada deben permitir comprobar el origen y mantener el control de
propiedad.

#### Ejemplos

```mermaid
sequenceDiagram
    participant Driver as Conductor autenticado
    participant Orders as Pedidos API
    participant Service as Conductores API
    Driver->>Orders: consulta pedido-123
    Orders->>Orders: compara propietario con identidad del token
    Orders->>Service: solicitud interna autenticada
    Service-->>Orders: datos mínimos del conductor
    Orders-->>Driver: respuesta autorizada o rechazo
```

#### Comprueba que funciona

Ejecuta pruebas para dueño y no dueño del pedido. Comprueba que el rechazo no filtra datos y que los servicios
internos no aceptan una identidad reenviada por un cliente sin validar.
