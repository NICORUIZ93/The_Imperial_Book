# Módulo 3: Portal de operaciones con Angular

El portal real está en `web/projects/farologistica-portal`. Usa Keycloak PKCE y la API local; la web no decide permisos de pedidos.

### Tema 1: Tablero de despacho y búsqueda · Aplicación · 40 min

#### Explicación

Operaciones inicia sesión como `ana`, crea pedidos, asigna el conductor local `1` y consulta cambios y evidencias.

#### Ejemplos

```mermaid
flowchart LR
    Operaciones --> Portal[Portal Angular]
    Portal -->|OIDC PKCE| Keycloak
    Portal -->|REST| API[Pedidos API]
    API --> DB[(PostgreSQL)]
```

Desde la raíz del repositorio:

```bash
cd web
npm ci
npm run start:farologistica
```

```salida
Servidor Angular disponible en http://localhost:4200
```

Abre `http://localhost:4200` e inicia sesión con `ana` / `ana-local-only`.

#### Comprueba que funciona

Crea un pedido, asígnalo a `1` y revisa que aparezca en la lista. Luego inicia sesión en el móvil como `bruno` para comprobar la ruta asignada.

### Tema 2: Estados de carga, error y vacío · Aplicación · 35 min

#### Explicación

La pantalla distingue carga, vacío y error. La API responde `401`, `403` o `404` según el fallo; el cliente muestra el error en vez de fingir una respuesta exitosa.

#### Ejemplos

```mermaid
stateDiagram-v2
    [*] --> Cargando
    Cargando --> Datos
    Cargando --> Vacio
    Cargando --> Error
    Error --> Cargando: reintentar
```

```bash
cd web
npm run test:farologistica
npm run build:farologistica
```

```salida
Pruebas del portal: pasan
Build de farologistica-portal: completado
```

#### Comprueba que funciona

Las pruebas y el build deben terminar correctamente. Desconecta el backend y comprueba que la interfaz muestra el fallo de conexión, no una lista vacía presentada como válida.

### Tema 3: Accesibilidad y diseño responsive · Aplicación · 40 min

#### Explicación

El portal prioriza la lista de pedidos, el cliente, la dirección, el conductor y el estado. Las acciones de guardar y cambiar estado permanecen conectadas a la API.

#### Ejemplos

```mermaid
flowchart LR
    Teclado --> Acciones[Acciones accesibles]
    Acciones --> Lista[Lista responsive]
    Lista --> Detalle[Detalle del pedido]
```

Los endpoints consumidos son `GET/POST /pedidos`, `PUT /pedidos/{id}/conductor/{conductorId}`, `PATCH /pedidos/{id}/estado` y `POST /pedidos/{id}/evidencias`.

#### Comprueba que funciona

Prueba el tablero en una ventana estrecha y navega con teclado. Confirma que puedes encontrar un pedido y que la API responde `404` si otra cuenta intenta consultarlo.
