# FaroLogística 360

Curso independiente de FaroLab y proyecto integrador de última milla. Tiene una secuencia y lecciones propias; Angular, Spring Boot, Flutter, Cloud y los demás cursos pueden servir como material de consulta, pero no son prerrequisitos para seguir esta ruta.

## Objetivo de negocio

Una empresa logística necesita registrar pedidos, asignarlos a conductores, seguir su estado y conservar evidencia de entrega. Operaciones necesita una vista de despacho; el conductor necesita una app de campo que tolere conectividad intermitente; soporte necesita poder investigar fallos sin acceder a datos de otros clientes.

### Flujo principal

1. Operaciones crea un pedido y lo asigna a un conductor.
2. El conductor consulta sus entregas, cambia su estado y registra ubicación solo con permiso explícito.
3. Al entregar, la app carga la evidencia y confirma el resultado.
4. El backend guarda el estado y publica un evento para tareas posteriores, como validar metadatos o notificar al cliente.
5. Operaciones consulta el estado y el historial con acceso autorizado.

## Arquitectura inicial

```mermaid
flowchart LR
    Ops["Portal de operaciones\nAngular"] -->|"Conexión segura + inicio de sesión"| API["API de pedidos\nSpring Boot"]
    Driver["App de conductor\nFlutter; iOS como ruta alternativa"] -->|"Conexión segura + inicio de sesión"| API
    API --> Orders[("PostgreSQL\npropiedad de pedidos-service")]
    API --> Drivers["conductores-service\ncertificados mutuos + reenvío de identidad"]
    API -->|"evidencia"| S3["Almacenamiento de archivos S3\nFloci local"]
    API -->|"aviso de procesamiento"| SQS["Cola de mensajes SQS\nFloci local"]
    SQS --> Worker["Proceso en segundo plano\nfase posterior"]
    API --> IdP["Keycloak local\nservidor de inicio de sesión"]
```

El laboratorio de seguridad entre pedidos y conductores ya implementa y prueba dos servicios Spring Boot, PostgreSQL, Keycloak, control de propiedad (cada cliente solo puede consultar sus pedidos), propagación de identidad y certificados mutuos entre servicios. Está en `Documents/FaroLab_Labs/reparto-ms`; sus resultados se obtuvieron ejecutando pruebas en vivo. El bucket y la cola de Floci son la primera base cloud local; integrar la carga de archivos y el consumo de mensajes queda como siguiente fase, no se presenta como ya terminado.

### Tecnologías y responsabilidades

| Capa | Tecnología | Responsabilidad |
|---|---|---|
| Operaciones web | Angular | Despacho, búsqueda y seguimiento; diseño responsive, accesibilidad y estados vacíos/error/carga. |
| Campo móvil | Flutter | Flujo del conductor, modo offline, sincronización idempotente y captura de evidencia. |
| Cliente iOS | SwiftUI opcional | Alternativa nativa para implementar el mismo contrato móvil, no una segunda plataforma obligatoria. |
| Dominio y API | Spring Boot | Pedidos y conductores con límites de servicio, contratos HTTP y autorización por recurso. |
| Persistencia transaccional | PostgreSQL | Datos operativos; cada servicio conserva la propiedad de sus datos. |
| Identidad | Keycloak en desarrollo; inicio de sesión estándar en despliegue | Credenciales firmadas, permisos por función y separación entre iniciar sesión y decidir qué puede hacer cada usuario. La elección del proveedor productivo se registra junto con las razones. |
| Archivos y eventos | S3 y SQS | S3 guarda las fotos y firmas fuera de la base de datos; SQS entrega avisos a procesos en segundo plano, con reintentos y una cola separada para mensajes fallidos. |
| Cloud local | Floci | Desarrollo y pruebas locales contra AWS-compatible APIs, sin credenciales ni cargos. |
| Entrega | Docker, automatización de GitHub, Terraform y AWS | Construcción repetible, pruebas automáticas y despliegue explícito a una cuenta aislada. |

No se añaden de entrada una capa BFF para adaptar la API, Kafka, Redis o Kubernetes. Se incorporan solo si una necesidad medida del proyecto lo justifica; los cursos correspondientes permiten explorar esas alternativas.

## Progresión local → cloud real

### 1. Desarrollo y pruebas locales

- Docker Compose ejecuta PostgreSQL, Keycloak y los servicios Spring.
- Floci AWS corre únicamente bajo el perfil `cloud`, en `127.0.0.1:4566`.
- El laboratorio crea `farologistica-evidencias` y `farologistica-procesamiento-evidencias`.
- Los comandos de AWS CLI usan endpoint local y credenciales ficticias; nunca se redirigen a una cuenta real.
- Los clientes web y móvil apuntan a la API local. No se guardan secretos ni tokens de producción en el repositorio.

### 2. Validación de integración

- El servicio de pedidos genera una carga de evidencia autorizada y almacena solo la clave del objeto en PostgreSQL.
- La confirmación publica en SQS un mensaje mínimo con el identificador de pedido y la clave del archivo; no incluye datos personales ni la foto.
- Un proceso en segundo plano valida el mensaje, registra el resultado y evita duplicar acciones si recibe el mismo aviso más de una vez. Los mensajes que siguen fallando pasan a una cola separada para revisión.
- Las pruebas cubren dueño/no dueño, token ausente, reintento de mensajes, archivo inexistente y caída del worker.

### 3. Despliegue de aprendizaje en AWS real

El primer proveedor real elegido es AWS. El despliegue es una fase explícita y opcional, separada del flujo local:

- Imágenes de Spring Boot en el registro de contenedores de AWS (ECR) y servicios en el entorno administrado ECS Fargate, detrás de un balanceador.
- PostgreSQL administrado en RDS; evidencia en S3; SQS con una cola separada para mensajes fallidos.
- Portal Angular en S3 + CloudFront; la app móvil consume la API HTTPS.
- Permisos IAM limitados por servicio y automatización de GitHub con identidad federada; sin claves AWS de larga duración en pruebas o despliegues.
- Presupuesto y alerta, región permitida, etiquetas de coste, registros y plan de eliminación antes del primer despliegue.
- Keycloak local no se expone a Internet; el proveedor de inicio de sesión para AWS se define y prueba por separado.

Floci reduce el riesgo de desarrollo, pero no certifica que un `terraform apply` sea seguro ni que cada API se comporte igual en producción. La cuenta real requiere revisión de plan, permisos mínimos, presupuesto y aprobación humana. No se ejecutan despliegues reales automáticamente desde este laboratorio.

Azure y GCP se mantienen como comparaciones y laboratorios locales opcionales mediante `floci az` y `floci gcp`. No se promete un despliegue multi-cloud del producto: las diferencias de identidad, redes, datos, operación y coste se estudian antes de decidir una segunda nube.

## Ruta del curso independiente

El curso tiene su propio track en FaroLab y avanza desde el problema de negocio hasta un producto local
integrado. Cada módulo produce una parte del mismo sistema; Floci es el entorno cloud inicial y AWS queda como
etapa opcional que requiere revisión y aprobación explícitas.

| Módulo | Etapa | Resultado |
|---|---|---|
| 0. Producto, operación y alcance | Fundamentos | Actores, flujo de pedido y criterios de aceptación. |
| 1. Dominio y contrato de la API | Fundamentos | Modelo de pedido y contrato HTTP compartido por los clientes. |
| 2. Backend seguro con Spring Boot y PostgreSQL | Aplicación | API con identidad y autorización por propiedad del recurso. |
| 3. Portal de operaciones con Angular | Aplicación | Tablero de despacho accesible conectado a la API. |
| 4. Aplicación Flutter para conductores | Integración | Entrega móvil con cola offline y sincronización idempotente. |
| 5. Evidencias y procesamiento con S3, SQS y Floci | Integración | Carga de evidencia y worker con reintentos y cola de fallos. |
| 6. Integración, pruebas y CI/CD | Integración | Pruebas y pipeline sin credenciales de producción. |
| 7. Operación y entrega responsable | Experto | Capstone local, runbook y plan AWS opcional sin despliegue automático. |

La ruta es autocontenida: los tracks de Angular, Spring Boot, Flutter y Cloud amplían conceptos si el estudiante
los necesita, pero el producto, los entregables y las verificaciones se explican dentro de este curso.

## Entregables y criterio de aceptación

1. **Diseño:** mapa de personas y flujos, prototipo Angular/móvil probado con usuarios, decisiones de accesibilidad y registro de las decisiones importantes de arquitectura.
2. **Backend:** pedido creado y asignado; credenciales verificadas; cada usuario solo accede a sus pedidos; pruebas automáticas.
3. **Móvil:** entrega y evidencia con permiso explícito; cola local de cambios pendientes con una clave que evita duplicar pedidos al reintentar; estado comprensible sin conexión.
4. **Cloud local:** creación repetible del bucket y la cola en Floci; prueba de archivo y mensaje; proceso en segundo plano y cola de fallos visibles.
5. **Operación:** automatización ejecuta pruebas y análisis; registros enlazados por identificador de petición; métricas y guía para recuperarse de fallos.
6. **Cloud real opcional:** plan de infraestructura revisado, permisos mínimos, presupuesto habilitado, prueba breve, reversión y eliminación de recursos documentadas.

## Límite de la primera versión del curso

El track independiente y sus ocho módulos de contenido ya están registrados en FaroLab. Las lecciones describen
el flujo, la arquitectura y cómo comprobar cada etapa; no afirman que toda la aplicación esté construida. El
laboratorio `reparto-ms` implementa y prueba parte del backend de seguridad, y Floci ya tiene la base local de S3
y SQS. El portal Angular, la app Flutter, la integración del worker y el despliegue AWS del producto siguen como
entregables de implementación del curso. No se han desplegado recursos reales.

## Diccionario breve

- **M7, M34 y códigos parecidos:** significan “módulo 7”, “módulo 34”, etc. Son números internos del curso; no indican nivel ni tecnología. En esta guía usamos el nombre del curso y el tema para que sea fácil encontrarlos.
- **JWT:** credencial firmada que acompaña una petición para demostrar quién inició sesión.
- **OIDC:** estándar que permite iniciar sesión con un proveedor de identidad, como Keycloak.
- **Control de propiedad (BOLA):** comprobar que la persona solo puede ver o cambiar sus propios pedidos.
- **mTLS:** conexión en la que ambos servicios presentan certificados para comprobarse mutuamente.
- **S3:** almacenamiento de objetos/archivos de AWS; **SQS:** cola de mensajes de AWS.
- **Idempotencia:** repetir una operación no crea resultados duplicados.
- **CI/CD:** automatización que compila, prueba y prepara despliegues.
