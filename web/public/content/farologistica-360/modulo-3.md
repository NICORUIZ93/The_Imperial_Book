# Módulo 3: Portal de operaciones con Angular

El portal permite que operaciones organice el despacho y conozca el estado real de cada pedido. Las pantallas
consumen el contrato acordado, sin confiar en datos locales como autoridad.

### Tema 1: Tablero de despacho y búsqueda · Aplicación · 40 min

#### Explicación

El tablero agrupa pedidos por estado y permite localizar uno por identificador, zona o conductor. La API sigue
siendo la fuente de verdad; los filtros del navegador solo determinan qué subconjunto se muestra.

#### Ejemplos

```mermaid
flowchart LR
    API[Pedidos API] --> Service[Servicio Angular]
    Service --> State[Estado de pantalla]
    State --> Board[Tablero por estado]
    State --> Search[Búsqueda y filtros]
    Board --> Detail[Detalle autorizado]
    Search --> Detail
```

#### Comprueba que funciona

Busca un pedido existente y uno inexistente. Confirma que el filtro no cambia el estado del servidor y que abrir
el detalle vuelve a respetar los permisos de la API.

### Tema 2: Estados de carga, error y vacío · Aplicación · 35 min

#### Explicación

Una interfaz confiable distingue entre esperar una respuesta, no tener resultados y haber recibido un error.
No muestres una lista vacía como si fuera una carga exitosa cuando la petición falló.

#### Ejemplos

```mermaid
stateDiagram-v2
    [*] --> Cargando
    Cargando --> ConDatos: respuesta con pedidos
    Cargando --> SinResultados: respuesta vacía
    Cargando --> Error: petición fallida
    Error --> Cargando: reintentar
    SinResultados --> Cargando: cambiar filtro
```

#### Comprueba que funciona

Simula respuesta lenta, vacía y fallida. Comprueba que cada estado tiene texto y acción comprensibles y que
reintentar no crea pedidos ni asignaciones.

### Tema 3: Accesibilidad y diseño responsive · Aplicación · 40 min

#### Explicación

Operaciones puede usar teclado, lector de pantalla o una pantalla estrecha. Orden del foco, etiquetas accesibles,
contraste y estados visibles hacen que el despacho no dependa solo del color o del mouse.

#### Ejemplos

```mermaid
flowchart TD
    A[Abrir tablero] --> B[Navegar por teclado]
    B --> C[Filtrar pedidos con etiquetas]
    C --> D[Abrir detalle con nombre accesible]
    D --> E[Actualizar estado]
    E --> F[Confirmación visible y anunciada]
```

#### Comprueba que funciona

Completa una asignación solo con teclado y verifica el foco después de guardar. Reduce el ancho de la pantalla y
confirma que acciones, estados y errores siguen identificables sin depender del color.
