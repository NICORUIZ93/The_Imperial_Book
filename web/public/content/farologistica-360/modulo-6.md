# Módulo 6: Integración, pruebas y CI/CD

Las pruebas validan contratos y límites entre servicios antes de publicar. El pipeline debe ser repetible y
fallar de forma visible cuando una comprobación esencial no pasa.

### Tema 1: Pruebas de contrato e integración · Integración · 40 min

#### Explicación

Las pruebas de contrato detectan cambios incompatibles entre API y clientes. Las pruebas de integración cubren
base de datos, identidad, propiedad del pedido, carga de evidencia y reintentos del worker.

#### Ejemplos

```mermaid
flowchart LR
    Contract[Contrato OpenAPI] --> API[Test de API]
    API --> DB[(PostgreSQL de prueba)]
    API --> KC[Keycloak de prueba]
    API --> Floci[S3 y SQS en Floci]
    API --> Assert[Verificar estado y permisos]
```

#### Comprueba que funciona

Ejecuta la misma suite con datos nuevos y confirma que no depende de una cuenta cloud. Comprueba casos de dueño,
no dueño, token ausente, archivo faltante y mensaje repetido.

### Tema 2: Pipeline CI/CD reproducible · Integración · 40 min

#### Explicación

La integración continua compila y prueba cada cambio. La entrega continua publica un artefacto identificable y
separa su preparación del despliegue. Los secretos de producción nunca son necesarios para pruebas locales.

#### Ejemplos

```mermaid
flowchart LR
    Commit[Commit] --> Validate[Validar formato y contratos]
    Validate --> Test[Pruebas unitarias e integración]
    Test --> Build[Construir imágenes]
    Build --> Artifact[Artefactos etiquetados]
    Artifact --> Approval[Aprobación antes de entorno real]
```

#### Comprueba que funciona

Provoca un fallo de prueba y confirma que el pipeline se detiene antes de publicar. Verifica que cada artefacto
se pueda relacionar con un commit y que no contiene claves de acceso.

### Tema 3: Verificación de salud y recuperación · Integración · 35 min

#### Explicación

Un servicio saludable responde a una comprobación concreta; que el contenedor esté ejecutándose no demuestra
que la API pueda atender pedidos. El runbook identifica señales, acciones seguras y límites de recuperación.

#### Ejemplos

```mermaid
sequenceDiagram
    participant CI as Pipeline
    participant API
    participant DB as PostgreSQL
    CI->>API: GET /health/ready
    API->>DB: comprueba conexión
    DB-->>API: disponible
    API-->>CI: salud lista
    CI->>CI: conserva versión y resultado
```

#### Comprueba que funciona

Detén una dependencia de prueba y confirma que la API informa no saludable sin ocultar el error. Revisa que el
runbook indique cómo restaurar el servicio y qué datos no se deben borrar.
