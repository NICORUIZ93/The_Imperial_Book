# FaroLogística 360

Proyecto transversal de la academia: una plataforma de última milla construida por etapas dentro de los cursos existentes, no un curso independiente ni una colección de demos sin relación.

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

## Ruta dentro de los cursos existentes

El proyecto aprovecha las prácticas de cada curso sin abrir una ruta académica separada:

| Etapa del proyecto | Cursos y lecciones relacionadas |
|---|---|
| Experiencia y diseño de pantallas | Angular: maquetación, accesibilidad y proyecto final; Flutter: diseño visual, accesibilidad y proyecto final; iOS con SwiftUI: proyecto integrador. Aplicar UX/UI en las pantallas del producto. |
| API, inicio de sesión, acceso a pedidos propios y comunicación segura | Spring Boot y Microservicios con Spring Boot: seguridad entre servicios y proyecto final. El laboratorio verificado `reparto-ms` es la base backend actual. |
| Base de datos, fotos de entrega y avisos para tareas en segundo plano | SQL, Spring Boot y Cloud: almacenamiento de archivos, colas de mensajes y proyecto final serverless. El ejemplo Cloud enseña el patrón S3/SQS que se traslada al flujo de evidencia. |
| Contenedores, infraestructura, pruebas automáticas y operación | Docker, Kubernetes y Cloud: laboratorio con Floci, observabilidad, resiliencia y paso de pruebas locales a nube. Empezar con Compose/Floci; desplegar en AWS solo tras aprobación. |
| Comparación de plataformas cloud | Cloud: proyecto comparativo entre AWS, Azure y GCP en local. Es un ejercicio opcional, no requisito para lanzar la primera versión. |

Los módulos individuales conservan sus ejercicios y progresión técnica. Este documento define el contexto empresarial común y el entregable que los conecta.

## Entregables y criterio de aceptación

1. **Diseño:** mapa de personas y flujos, prototipo Angular/móvil probado con usuarios, decisiones de accesibilidad y registro de las decisiones importantes de arquitectura.
2. **Backend:** pedido creado y asignado; credenciales verificadas; cada usuario solo accede a sus pedidos; pruebas automáticas.
3. **Móvil:** entrega y evidencia con permiso explícito; cola local de cambios pendientes con una clave que evita duplicar pedidos al reintentar; estado comprensible sin conexión.
4. **Cloud local:** creación repetible del bucket y la cola en Floci; prueba de archivo y mensaje; proceso en segundo plano y cola de fallos visibles.
5. **Operación:** automatización ejecuta pruebas y análisis; registros enlazados por identificador de petición; métricas y guía para recuperarse de fallos.
6. **Cloud real opcional:** plan de infraestructura revisado, permisos mínimos, presupuesto habilitado, prueba breve, reversión y eliminación de recursos documentadas.

## Límite de esta primera entrega

Está implementado y verificado el backend del laboratorio de seguridad entre pedidos y conductores, y el aprovisionamiento local del almacenamiento de archivos y la cola de mensajes en Floci. Este documento fija el problema, las partes del sistema, el recorrido de aprendizaje y cómo comprobar el resultado. El portal Angular, las apps móviles, el procesamiento de evidencias y el despliegue AWS de FaroLogística 360 aún no están implementados; se construirán como siguientes incrementos verificables.

## Diccionario breve

- **M7, M34 y códigos parecidos:** significan “módulo 7”, “módulo 34”, etc. Son números internos del curso; no indican nivel ni tecnología. En esta guía usamos el nombre del curso y el tema para que sea fácil encontrarlos.
- **JWT:** credencial firmada que acompaña una petición para demostrar quién inició sesión.
- **OIDC:** estándar que permite iniciar sesión con un proveedor de identidad, como Keycloak.
- **Control de propiedad (BOLA):** comprobar que la persona solo puede ver o cambiar sus propios pedidos.
- **mTLS:** conexión en la que ambos servicios presentan certificados para comprobarse mutuamente.
- **S3:** almacenamiento de objetos/archivos de AWS; **SQS:** cola de mensajes de AWS.
- **Idempotencia:** repetir una operación no crea resultados duplicados.
- **CI/CD:** automatización que compila, prueba y prepara despliegues.
