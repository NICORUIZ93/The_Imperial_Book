# Módulo 1: Dominio y contrato de la API

Antes de construir clientes, este módulo acuerda qué significan pedido, asignación, entrega y evidencia, y cómo
se comunican por HTTP.

### Tema 1: Modelo de dominio y propiedad de datos · Fundamentos · 35 min

#### Explicación

El pedido conserva su identidad e historial; la asignación enlaza el pedido con un conductor; la evidencia guarda
una referencia al archivo, no los bytes dentro de la base transaccional. El servicio dueño de cada dato decide cómo
se consulta y modifica.

#### Ejemplos

```mermaid
erDiagram
    CLIENTE ||--o{ PEDIDO : crea
    PEDIDO ||--o{ ASIGNACION : recibe
    CONDUCTOR ||--o{ ASIGNACION : atiende
    PEDIDO ||--o{ EVENTO_ESTADO : registra
    PEDIDO ||--o{ EVIDENCIA : conserva_referencia
```

#### Comprueba que funciona

Para cada entidad, registra quién la crea y cuál servicio la modifica. Comprueba que la evidencia se representa
con una clave de objeto y que el pedido conserva el identificador de su propietario.

### Tema 2: Estados, idempotencia y auditoría · Fundamentos · 35 min

#### Explicación

Una transición válida cambia el estado una sola vez en el dominio, aunque el cliente repita la petición por una
conexión inestable. El historial permite explicar quién produjo cada cambio y cuándo.

#### Ejemplos

```mermaid
sequenceDiagram
    participant App as App del conductor
    participant API
    participant DB as PostgreSQL
    App->>API: PATCH entrega + clave de idempotencia
    API->>DB: valida dueño y transición
    DB-->>API: guarda estado e historial una vez
    API-->>App: estado confirmado
    App->>API: reintenta la misma clave
    API-->>App: devuelve el resultado ya registrado
```

#### Comprueba que funciona

Repite una transición con la misma clave y verifica que no aparezcan dos eventos. Intenta una transición no
permitida y confirma que la API conserva el estado anterior.

### Tema 3: Contrato REST para los clientes · Fundamentos · 40 min

#### Explicación

El contrato define rutas, campos, permisos y errores antes de que Angular y Flutter implementen sus pantallas.
Este ejemplo ilustra la forma acordada del recurso; no es una respuesta capturada de un servidor en ejecución.

#### Ejemplos

```mermaid
sequenceDiagram
    participant Client as Angular o Flutter
    participant API as Pedidos API
    participant DB as PostgreSQL
    Client->>API: GET /api/pedidos/pedido-123
    API->>API: valida identidad y propiedad
    API->>DB: consulta pedido
    DB-->>API: datos permitidos
    API-->>Client: recurso y estado HTTP
```

```json
{
  "pedidoId": "pedido-123",
  "estado": "ASIGNADO",
  "conductorId": "conductor-45",
  "version": 3
}
```

```resultado
Recurso de ejemplo: GET /api/pedidos/pedido-123
La API devuelve solo campos autorizados para la persona autenticada.
```

#### Comprueba que funciona

Documenta el método, ruta, permiso y respuesta para crear, asignar y consultar un pedido. Asegúrate de describir
los errores de autenticación, propiedad y transición inválida sin revelar datos privados.
