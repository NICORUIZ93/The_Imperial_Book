# Módulo 0: Producto, operación y alcance

Este módulo define qué problema resuelve FaroLogística 360 y qué resultado debe entregar la primera versión.
El curso es autocontenido: no necesitas completar otro track de FaroLab para seguirlo.

### Tema 1: Personas usuarias y límites de acceso · Fundamentos · 25 min

#### Explicación

Operaciones organiza pedidos y asignaciones; el conductor consulta sus entregas; soporte investiga fallos. Cada
persona debe ver solo la información necesaria para su función. La ubicación se registra únicamente con permiso
explícito.

#### Ejemplos

```mermaid
flowchart LR
    Ops[Operaciones] -->|crea y asigna| API[API FaroLogística]
    Driver[Conductor] -->|consulta sus entregas| API
    Support[Soporte] -->|investiga con acceso limitado| API
    API -->|datos autorizados| Ops
    API -->|solo pedidos propios| Driver
```

#### Comprueba que funciona

Escribe qué acciones necesita cada rol y elimina las que no aportan al flujo. Confirma que el conductor no puede
consultar pedidos de otra persona y que la ubicación no se activa sin consentimiento.

### Tema 2: Ciclo de vida de un pedido · Fundamentos · 25 min

#### Explicación

Un pedido pasa por estados observables. Separar asignación, tránsito, entrega e incidencia evita que una pantalla
muestre como completado un trabajo que aún requiere atención.

#### Ejemplos

```mermaid
stateDiagram-v2
    [*] --> Creado
    Creado --> Asignado
    Asignado --> EnRuta
    EnRuta --> Entregado
    EnRuta --> Incidencia
    Incidencia --> EnRuta
    Entregado --> [*]
```

#### Comprueba que funciona

Recorre un pedido desde creado hasta entregado y anota quién puede producir cada cambio. Verifica que una incidencia
no se marque como entrega exitosa y que el historial conserve la secuencia.

### Tema 3: Alcance y criterios de aceptación · Fundamentos · 30 min

#### Explicación

El producto inicial cubre creación y asignación del pedido, entrega desde el móvil, evidencia y seguimiento de
operaciones. Integraciones no necesarias para ese flujo quedan fuera del primer alcance.

Prepara el entorno con Git, Node.js LTS y Docker Compose. En Windows y macOS se puede usar Docker Desktop; en Linux,
Docker Engine con el complemento Compose. Java y Flutter se instalan al llegar a sus módulos, según las versiones
fijadas por cada proyecto. Esta guía no sustituye los instaladores oficiales ni pide credenciales cloud.

#### Ejemplos

```mermaid
flowchart TD
    A[Pedido creado] --> B[Conductor asignado]
    B --> C[Entrega actualizada]
    C --> D{¿Entregado?}
    D -->|Sí| E[Evidencia asociada]
    D -->|No| F[Incidencia visible]
    E --> G[Operaciones consulta historial]
    F --> G
```

![Flujo del pedido desde la creación hasta la entrega o incidencia](figures/flujo-ultimo-km.svg)

#### Comprueba que funciona

Relaciona cada criterio de aceptación con un actor, un estado y una evidencia observable. Quita del alcance
cualquier función que no sea necesaria para completar este recorrido.
