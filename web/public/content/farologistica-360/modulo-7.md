# Módulo 7: Operación y entrega responsable

El criterio de cierre es levantar el sistema local, completar la ruta del conductor y observar la evidencia procesada, sin desplegar AWS.

### Tema 1: Arquitectura local con Floci · Experto · 40 min

#### Explicación

El proyecto separa perfiles de Compose: `cloud` añade Floci y `app` añade las APIs y el worker. PostgreSQL y Floci conservan sus volúmenes durante una parada normal.

#### Ejemplos

```mermaid
flowchart LR
    Cloud[Perfil cloud] --> Floci
    App[Perfil app] --> APIs[Servicios y worker]
    APIs --> DB[(PostgreSQL)]
    APIs --> Floci
```

```bash
cd projects/farologistica-360
docker compose --profile app --profile cloud ps
docker compose --profile app --profile cloud logs --tail=80
bash scripts/verify-live.sh
bash scripts/verify-cloud-local.sh
```

```salida
Servicios Up y saludables
Verificaciones verify-live y verify-cloud-local: OK
```

#### Comprueba que funciona

Los servicios deben estar `Up`, PostgreSQL `healthy`, Floci `healthy` y ambas pruebas de aceptación deben terminar con `OK`.

### Tema 2: Logs, métricas y recuperación · Experto · 40 min

#### Explicación

El worker reintenta mensajes y usa la DLQ. Los logs sirven para diagnóstico y no deben incluir tokens ni imágenes. Los datos del curso son locales y de prueba.

#### Ejemplos

```mermaid
flowchart LR
    SQS --> Worker
    Worker -->|fallo temporal| Reintento
    Reintento --> Worker
    Worker -->|reintentos agotados| DLQ
    Worker -->|diagnóstico| Logs
```

Para detener el entorno sin borrar datos locales:

```bash
docker compose --profile app --profile cloud stop
```

```salida
Los contenedores quedan detenidos; los volúmenes locales permanecen.
```

#### Comprueba que funciona

Inicia los servicios de nuevo y repite las verificaciones. No borres volúmenes si quieres conservar pedidos y objetos creados durante el curso.

### Tema 3: AWS opcional con presupuesto y reversión · Experto · 45 min

#### Explicación

Floci no prueba IAM, costos, cuotas ni paridad total con AWS. La infraestructura productiva no forma parte del capstone terminado y no se modifica desde los ejercicios.

#### Ejemplos

```mermaid
flowchart LR
    Revisión[Revisión humana] -->|aprueba plan, costos y rollback| Decisión{¿Aprobación explícita?}
    Decisión -->|no| Local[Continuar en entorno local]
    Decisión -->|sí| Plan[Preparar una fase separada]
    Plan -.->|no ejecutar en este curso| Apply[terraform apply]
```

Antes de una futura práctica AWS, el equipo debe revisar plan, región, permisos mínimos, presupuesto y reversión. Un humano aprueba explícitamente el despliegue.

#### Comprueba que funciona

Entrega una lista de riesgos y un plan de costos, pero no ejecutes `terraform apply` ni crees recursos reales.
