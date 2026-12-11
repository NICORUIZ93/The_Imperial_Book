# Módulo 2: Backend seguro con Spring Boot y PostgreSQL

El backend ejecutable está en `projects/farologistica-360`; ambos servicios comparten el Compose local de PostgreSQL y validan tokens emitidos por Keycloak.

### Tema 1: Límites de servicio y persistencia · Aplicación · 45 min

#### Explicación

`pedidos-service` es dueño de pedidos, eventos, evidencias y outbox. `conductores-service` publica el dato mínimo para asignar el conductor. El esquema se crea en PostgreSQL local.

#### Ejemplos

```mermaid
flowchart LR
    Pedidos[Pedidos service] --> DB[(PostgreSQL)]
    Conductores[Conductores service] --> DB
    Pedidos -->|consulta asignación| Conductores
```

Desde la raíz del repositorio:

```bash
cd projects/farologistica-360
./gradlew test
```

```salida
BUILD SUCCESSFUL
```

#### Comprueba que funciona

El resultado esperado es `BUILD SUCCESSFUL`. En `PedidoAccessTest` identifica las pruebas de propietario, driver asignado, transición y evidencia.

### Tema 2: Inicio de sesión con OIDC · Aplicación · 45 min

#### Explicación

Keycloak firma los tokens. La API valida emisor y firma, y exige scopes distintos para leer y escribir. El usuario local `bruno` tiene el claim firmado `conductor_id=1`; `ana` es la cuenta de operaciones.

#### Ejemplos

```mermaid
sequenceDiagram
    participant App as App o portal
    participant KC as Keycloak
    participant API as Pedidos API
    App->>KC: Inicio de sesión OIDC
    KC-->>App: Token firmado
    App->>API: Petición con Bearer token
    API->>KC: Obtiene claves públicas
    API-->>App: Respuesta autorizada
```

Desde la raíz del repositorio, prepara e inicia el entorno local:

```bash
cd projects/farologistica-360
./scripts/generate-certs.sh
docker compose --profile cloud up -d floci
bash scripts/bootstrap-cloud-local.sh
docker compose --profile app --profile cloud up -d --build
curl -fsS http://localhost:8180/realms/reparto/.well-known/openid-configuration
```

```salida
El documento OIDC incluye issuer, authorization_endpoint, token_endpoint y jwks_uri.
```

Para acceder a recursos locales, `pedidos-service` usa las claves públicas de Keycloak por la red de Compose. No se guardan secretos productivos en el repositorio.

#### Comprueba que funciona

Ejecuta `bash scripts/verify-live.sh`. Confirma `401` sin token, `403` sin scope, `404` para otro usuario y el acceso mTLS al servicio de conductores.

### Tema 3: Autorización por recurso y comunicación segura · Aplicación · 50 min

#### Explicación

Un conductor solo lee o modifica un pedido si su claim coincide con el conductor asignado. Entre los servicios, pedidos reenvía el JWT y presenta un certificado cliente mTLS.

#### Ejemplos

```mermaid
flowchart LR
    Conductor -->|JWT + scope| Pedidos[Pedidos API]
    Pedidos -->|valida conductor_id y asignación| Pedido
    Pedidos -->|mTLS + JWT reenviado| Conductores[Conductores service]
```

Con el entorno iniciado desde `projects/farologistica-360`:

```bash
docker compose --profile app --profile cloud up -d --build
bash scripts/verify-live.sh
```

```salida
OK: el conductor solo recibe pedidos asociados a su identidad
OK: conductores-service rechaza conexiones sin certificado cliente
```

El certificado de `conductores-service` incluye `DNS:conductores-service`; los archivos privados de `certs/` están ignorados por Git.

#### Comprueba que funciona

En la salida de `verify-live.sh`, confirma el `404` para otro usuario, el acceso a la ruta del conductor y el rechazo de la conexión mTLS sin certificado cliente.
