# Módulo 7: Operación y entrega responsable

El capstone termina con una instalación local reproducible, señales para operar el producto y un diseño opcional
para AWS. El curso no despliega recursos reales ni presupone que haya presupuesto aprobado.

### Tema 1: Arquitectura local con Floci · Experto · 40 min

#### Explicación

Compose reúne la API, PostgreSQL, Keycloak y el worker; Floci emula los servicios AWS usados por el flujo de
evidencias. El endpoint local debe quedar explícito para evitar que una prueba use por accidente una cuenta real.

#### Ejemplos

```mermaid
flowchart LR
    Web[Angular] --> API[Spring Boot]
    Mobile[Flutter] --> API
    API --> DB[(PostgreSQL)]
    API --> KC[Keycloak local]
    API --> S3[S3 Floci]
    API --> SQS[SQS Floci]
    SQS --> Worker[Worker local]
```

#### Comprueba que funciona

Levanta el perfil local, verifica el endpoint de salud y crea un bucket y una cola de prueba. Confirma que las
variables de entorno apuntan a Floci y usan credenciales ficticias.

### Tema 2: Logs, métricas y recuperación · Experto · 40 min

#### Explicación

Los registros correlacionados con un identificador de petición ayudan a seguir el recorrido entre servicios.
Las métricas muestran latencia, fallos y reintentos; los logs no deben incluir tokens, fotos ni datos personales.

#### Ejemplos

```mermaid
flowchart LR
    Client[Cliente] --> API[Pedidos API]
    API -->|requestId| Worker[Worker]
    API --> Logs[Logs estructurados]
    Worker --> Logs
    API --> Metrics[Métricas de salud]
    Worker --> Metrics
    Logs --> Runbook[Diagnóstico y recuperación]
    Metrics --> Runbook
```

#### Comprueba que funciona

Sigue una petición de prueba por su identificador y verifica que aparece en ambos servicios. Provoca un error
controlado y confirma que la guía de recuperación señala el componente sin revelar información sensible.

### Tema 3: AWS opcional con presupuesto y reversión · Experto · 45 min

#### Explicación

AWS es una etapa opcional posterior a Floci. Antes de cualquier despliegue real se revisan costos, región,
permisos, plan de infraestructura, presupuesto, aprobación humana y procedimiento de eliminación.

#### Ejemplos

```mermaid
flowchart TD
    Local[Capstone probado en local] --> Plan[Plan de infraestructura]
    Plan --> Review[Revisión de permisos y costos]
    Review --> Budget{Presupuesto y aprobación}
    Budget -->|No| Stop[No desplegar]
    Budget -->|Sí| Deploy[Despliegue breve y supervisado]
    Deploy --> Verify[Verificar criterios]
    Verify --> Rollback[Reversión y eliminación documentadas]
```

#### Comprueba que funciona

Entrega el plan y la estimación sin ejecutarlos. Verifica que exista un presupuesto aprobado, un rol de privilegio
mínimo y una ruta de reversión antes de considerar cualquier prueba en AWS.
