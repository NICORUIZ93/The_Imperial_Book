# Módulo 1: Dominio y contrato de la API

El portal y el móvil comparten el mismo modelo de pedido; la API aplica reglas y permisos aunque un cliente envíe una petición manualmente.

### Tema 1: Modelo de dominio y propiedad de datos · Fundamentos · 35 min

#### Explicación

`pedidos-service` es dueño del pedido, su historial y las referencias de evidencia. `conductores-service` responde por el conductor; no se consulta directamente una base ajena.

#### Ejemplos

```mermaid
flowchart LR
    Portal --> Pedidos[Pedidos service]
    Movil --> Pedidos
    Pedidos --> DB[(PostgreSQL)]
    Pedidos --> Conductores[Conductores service]
```

| Operación | Ruta | Acceso |
|---|---|---|
| Crear y listar pedidos de operaciones | `POST/GET /pedidos` | `pedidos:write` / `pedidos:read` |
| Listar ruta del conductor | `GET /pedidos/asignados` | `pedidos:read` + claim `conductor_id` |
| Asignar conductor | `PUT /pedidos/{id}/conductor/{conductorId}` | Dueño + `pedidos:write` |
| Cambiar estado | `PATCH /pedidos/{id}/estado` | Dueño o conductor asignado |
| Historial | `GET /pedidos/{id}/eventos` | Dueño o conductor asignado |
| Adjuntar archivo | `POST /pedidos/{id}/evidencias` | Dueño o conductor asignado |

#### Comprueba que funciona

Lee `PedidoController` y `PedidosSecurityConfig`. Cada ruta debe exigir scope y validar propiedad/asignación en el controlador.

### Tema 2: Estados, idempotencia y auditoría · Fundamentos · 35 min

#### Explicación

Las transiciones válidas son `ASIGNADO → EN_RUTA`, `EN_RUTA → ENTREGADO|INCIDENCIA` e `INCIDENCIA → EN_RUTA`. El cliente envía `Idempotency-Key`; el historial guarda actor y estado.

#### Ejemplos

```mermaid
stateDiagram-v2
    ASIGNADO --> EN_RUTA
    EN_RUTA --> ENTREGADO
    EN_RUTA --> INCIDENCIA
    INCIDENCIA --> EN_RUTA
```

```bash
curl -X PATCH http://localhost:8081/pedidos/42/estado \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Idempotency-Key: demo-ruta-42' \
  -H 'Content-Type: application/json' \
  -d '{"estado":"EN_RUTA"}'
```

```salida
HTTP 200
{"id":42,"estado":"EN_RUTA"}
```

Una transición válida responde `200`. Repetirla con la misma clave devuelve el resultado; reutilizar esa clave para otro estado responde `409`.

#### Comprueba que funciona

Ejecuta `bash scripts/verify-live.sh` desde `projects/farologistica-360` y comprueba el rechazo sin token (`401`), sin scope (`403`) y entre usuarios (`404`).

### Tema 3: Contrato REST para los clientes · Fundamentos · 40 min

#### Explicación

Los pedidos contienen identificador, cliente, dirección, valor, estado y, si están asignados, conductor. La API no devuelve claves internas de S3.

#### Ejemplos

```mermaid
flowchart LR
    Cliente -->|HTTP + JWT| API[Pedidos API]
    API -->|valida scope y acceso| Pedido
    Pedido -->|DTO sin claves S3| Cliente
```

```json
{
  "id": 42,
  "cliente": "Ana",
  "direccion": "Calle 1",
  "valor": 10000,
  "estado": "ASIGNADO",
  "conductorId": 1,
  "conductor": "Carlos Ruiz"
}
```

```salida
HTTP 200 OK
Pedido con id, estado y conductor asignado; sin claves internas de S3.
```

#### Comprueba que funciona

En `PedidoAccessTest`, busca casos para dueño, conductor asignado, conductor distinto, transición repetida y archivo rechazado. Cada caso debe comprobar el estado HTTP y no solo el cuerpo.
