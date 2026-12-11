# Módulo 6: Integración, pruebas y CI

Las verificaciones locales son repetibles y no necesitan secretos de producción. GitHub CI ejecuta pruebas del portal, backend y app móvil.

### Tema 1: Pruebas de contrato e integración · Integración · 40 min

#### Explicación

Las pruebas Spring cubren scopes, propietario, conductor asignado, transiciones, idempotencia y carga de archivos. Los scripts de aceptación comprueban servicios locales reales.

#### Ejemplos

```mermaid
flowchart LR
    Unit[Pruebas unitarias] --> Backend
    Backend --> Portal
    Portal --> Flutter
    Flutter --> Live[Flujo local con Compose y Floci]
```

Desde la raíz del repositorio:

```bash
(cd projects/farologistica-360 && ./gradlew test)
(cd projects/farologistica-360 && bash scripts/verify-live.sh)
(cd projects/farologistica-360 && bash scripts/verify-cloud-local.sh)
```

```salida
BUILD SUCCESSFUL
OK: verificaciones de identidad y permisos
OK: carga, idempotencia y procesamiento de evidencia
```

#### Comprueba que funciona

El primer comando termina `BUILD SUCCESSFUL`; los scripts imprimen `OK` para cada comprobación. Floci, Keycloak, PostgreSQL y los servicios Compose deben estar arriba para aceptación en vivo.

### Tema 2: Pipeline CI/CD reproducible · Integración · 40 min

#### Explicación

El pipeline ejecuta build y pruebas del portal, tests backend, análisis estático Flutter y tests Flutter. Las pruebas no publican ni despliegan recursos.

#### Ejemplos

```mermaid
flowchart LR
    Push --> CI[GitHub Actions]
    CI --> Web[Portal: test y build]
    CI --> Backend[Spring Boot: test]
    CI --> Mobile[Flutter: analyze y test]
```

```bash
(cd web && npm run test:farologistica && npm run build:farologistica)
(cd projects/farologistica-360/mobile && flutter analyze && flutter test)
```

```salida
Portal, backend y app móvil: verificaciones completadas
Sin publicación ni despliegue de recursos
```

#### Comprueba que funciona

Abre `.github/workflows/ci.yml` y verifica jobs `farologistica-backend` y `farologistica-mobile`, y que el job web valida el nuevo portal.

### Tema 3: Verificación de salud y recuperación · Integración · 35 min

#### Explicación

El estado de cada servicio, sus logs y la respuesta HTTP distinguen error de infraestructura de error de autorización o dominio.

#### Ejemplos

```mermaid
flowchart LR
    Estado[Compose ps] --> Servicio[Identificar servicio]
    Servicio --> Logs[Leer logs]
    Logs --> Endpoint[Probar endpoint afectado]
```

```bash
docker compose --profile app --profile cloud ps
docker compose --profile app --profile cloud logs --tail=80 pedidos-service evidence-worker
```

```salida
Servicios activos con estado Up; revisar logs si un endpoint no responde.
```

#### Comprueba que funciona

Si falla aceptación, guarda el primer endpoint que falla y sus logs. No desactives seguridad ni sustituyas la respuesta por un valor de éxito.
