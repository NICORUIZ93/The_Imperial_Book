import { CourseModule, Track, createModule } from './course-module.model';
import { JAVASCRIPT_MODULES } from './tracks/javascript.track';
import { NODE_MODULES } from './tracks/node.track';
import { ANGULAR_MODULES } from './tracks/angular.track';
import { REACT_MODULES } from './tracks/react.track';
import { JAVA_MODULES } from './tracks/java.track';
import { SPRING_BOOT_MODULES } from './tracks/spring-boot.track';
import { KOTLIN_MULTIPLATFORM_MODULES } from './tracks/kotlin-multiplatform.track';
import { ANDROID_MODULES } from './tracks/android.track';
import { IOS_MODULES } from './tracks/ios.track';
import { FLUTTER_MODULES } from './tracks/flutter.track';
import { FOUNDATIONS_MODULES } from './tracks/foundations.track';
import { CONTROL_1_MODULES } from './tracks/control-1.track';
import { CIRCUITOS_I_MODULES } from './tracks/circuitos-i.track';
import { CIRCUITOS_II_MODULES } from './tracks/circuitos-ii.track';
import { ELECTRONICA_I_MODULES } from './tracks/electronica-i.track';
import { CONTROL_2_MODULES } from './tracks/control-2.track';
import { ELECTRONICA_ANALOGICA_MODULES } from './tracks/electronica-analogica.track';
import { ELECTRONICA_POTENCIA_MODULES } from './tracks/electronica-potencia.track';
import { MAQUINAS_ELECTRICAS_MODULES } from './tracks/maquinas-electricas.track';
import { ACCIONAMIENTOS_ELECTRICOS_MODULES } from './tracks/accionamientos-electricos.track';
import { INSTRUMENTACION_INDUSTRIAL_MODULES } from './tracks/instrumentacion-industrial.track';
import { AUTOMATIZACION_INDUSTRIAL_MODULES } from './tracks/automatizacion-industrial.track';
import { REDES_INDUSTRIALES_MODULES } from './tracks/redes-industriales.track';
import { SCADA_HMI_MODULES } from './tracks/scada-hmi.track';
import { CALCULO_MODULES } from './tracks/calculo.track';
import { MATEMATICAS_BASE_MODULES } from './tracks/matematicas-base.track';
import { SENALES_SISTEMAS_MODULES } from './tracks/senales-sistemas.track';
import { GIT_MODULES } from './tracks/git.track';
import { LINUX_MODULES } from './tracks/linux.track';
import { SQL_MODULES } from './tracks/sql.track';
import { ARQUITECTURA_MODULES } from './tracks/arquitectura.track';
import { SEGURIDAD_MODULES } from './tracks/seguridad.track';
import { CIBERSEGURIDAD_MODULES } from './tracks/ciberseguridad.track';
import { TYPESCRIPT_MODULES } from './tracks/typescript.track';
import { KOTLIN_MODULES } from './tracks/kotlin.track';
import { DOCKER_MODULES } from './tracks/docker.track';
import { KUBERNETES_MODULES } from './tracks/kubernetes.track';
import { CICD_MODULES } from './tracks/cicd.track';
import { IAC_MODULES } from './tracks/iac.track';
import { OBSERVABILIDAD_MODULES } from './tracks/observabilidad.track';
import { MENSAJERIA_MODULES } from './tracks/mensajeria.track';
import { SPRING_MICROSERVICES_MODULES } from './tracks/spring-microservices.track';
import { NODE_MICROSERVICES_MODULES } from './tracks/node-microservices.track';
import { CLOUD_MODULES } from './tracks/cloud.track';
import { ALGEBRA_LINEAL_MODULES } from './tracks/algebra-lineal.track';
import { PYTHON_MODULES } from './tracks/python.track';
import { PROBABILIDAD_ESTADISTICA_MODULES } from './tracks/probabilidad-estadistica.track';
import { INGLES_TECNICO_MODULES } from './tracks/ingles-tecnico.track';
import { ESCRITURA_TECNICA_MODULES } from './tracks/escritura-tecnica.track';
import { TRIGONOMETRIA_MODULES } from './tracks/trigonometria.track';
import { MATEMATICAS_DISCRETAS_MODULES } from './tracks/matematicas-discretas.track';
import { FISICA_EM_MODULES } from './tracks/fisica-em.track';
import { METODOS_NUMERICOS_MODULES } from './tracks/metodos-numericos.track';
import { REDES_MODULES } from './tracks/redes.track';
import { ESTRUCTURAS_DATOS_MODULES } from './tracks/estructuras-datos.track';
import { TESTING_MODULES } from './tracks/testing.track';
import { ANALISIS_DATOS_MODULES } from './tracks/analisis-datos.track';
import { DISENO_DIGITAL_MODULES } from './tracks/diseno-digital.track';

export type { CourseModule, Track };
export { createModule };

export interface ServiceGroup {
  name: string;
  description: string;
  color: string;
  services: string[];
}

export { CLOUD_MODULES as COURSE_MODULES };

export const SERVICE_GROUPS: ServiceGroup[] = [
  { name: 'Identidad y seguridad', color: '#bd4b72', description: 'Gestiona acceso, secretos, cifrado y autenticación.', services: ['IAM', 'STS', 'KMS', 'Cognito', 'Secrets Manager', 'SSM', 'ACM', 'AWS Config'] },
  { name: 'Almacenamiento y bases de datos', color: '#2f6f9f', description: 'Persiste objetos, documentos, relaciones e índices.', services: ['S3', 'DynamoDB', 'DynamoDB Streams', 'RDS', 'ElastiCache', 'Neptune', 'OpenSearch', 'AWS Backup'] },
  { name: 'Mensajería y eventos', color: '#8167a9', description: 'Desacopla, enruta, programa y transmite.', services: ['SQS', 'SNS', 'EventBridge', 'Scheduler', 'EventBridge Pipes', 'Kinesis', 'Firehose', 'MSK'] },
  { name: 'Cómputo y contenedores', color: '#e85d4a', description: 'Ejecuta código, contenedores y máquinas virtuales.', services: ['Lambda', 'ECS', 'EKS', 'EC2', 'ECR', 'Auto Scaling', 'CodeBuild', 'CodeDeploy'] },
  { name: 'API y orquestación', color: '#137c8b', description: 'Expón, enruta y coordina servicios.', services: ['API Gateway v1', 'API Gateway v2', 'Step Functions', 'AppSync', 'AppConfig', 'AppConfigData', 'EventBridge Pipes'] },
  { name: 'Red y distribución', color: '#4f7a5d', description: 'Gestiona tráfico, DNS y distribución de contenido.', services: ['CloudFront', 'Route53', 'ELB v2', 'Transfer Family'] },
  { name: 'Analítica, IA y observabilidad', color: '#e9a23b', description: 'Cataloga, consulta, procesa y observa a escala.', services: ['CloudWatch', 'CloudFormation', 'Athena', 'Glue', 'Bedrock Runtime', 'Textract', 'Transcribe', 'SES', 'Pricing', 'Cost Explorer', 'CUR'] },
];

// ── Multi-cloud comparison ───────────────────────────────────────────────────

export interface CloudComparison {
  categoria: string;
  descripcion: string;
  aws: string;
  azure: string;
  gcp: string;
  modulo: number;
}

export interface AltCloudGroup {
  nombre: string;
  descripcion: string;
  color: string;
  servicios: string[];
}

export const CLOUD_COMPARISON: CloudComparison[] = [
  { categoria: 'Almacenamiento de objetos', descripcion: 'Guarda archivos, imágenes y backups sin gestionar servidores.', aws: 'S3 (puerto 4566)', azure: 'Blob Storage (puerto 4577)', gcp: 'Cloud Storage (puerto 4588)', modulo: 2 },
  { categoria: 'Colas de mensajes', descripcion: 'Desacopla productores y consumidores con entrega garantizada.', aws: 'SQS', azure: 'Service Bus Queues (AMQP 5673)', gcp: 'Pub/Sub + Cloud Tasks', modulo: 3 },
  { categoria: 'Base de datos NoSQL', descripcion: 'Clave-valor y documentos con escala automática.', aws: 'DynamoDB', azure: 'Cosmos DB', gcp: 'Firestore / Datastore', modulo: 4 },
  { categoria: 'Secretos y credenciales', descripcion: 'Almacena y rota contraseñas, API keys y certificados.', aws: 'Secrets Manager + KMS', azure: 'Key Vault (puerto 4577)', gcp: 'Secret Manager (puerto 4588)', modulo: 10 },
  { categoria: 'Cómputo serverless', descripcion: 'Ejecuta código sin aprovisionar servidores.', aws: 'Lambda (Docker real en cloud local)', azure: 'Azure Functions (HTTP + Timer)', gcp: 'Cloud Functions / Cloud Run', modulo: 5 },
  { categoria: 'API HTTP / REST', descripcion: 'Expone funciones como endpoints HTTP seguros.', aws: 'API Gateway v1 y v2', azure: 'API Management', gcp: 'Cloud Endpoints', modulo: 6 },
  { categoria: 'Notificaciones push (fan-out)', descripcion: 'Distribuye mensajes a múltiples suscriptores a la vez.', aws: 'SNS', azure: 'Event Grid', gcp: 'Pub/Sub Topics', modulo: 11 },
  { categoria: 'Bus de eventos de dominio', descripcion: 'Enruta eventos con filtros y transformaciones declarativas.', aws: 'EventBridge', azure: 'Event Hubs (AMQP 5672)', gcp: 'Eventarc', modulo: 11 },
  { categoria: 'Streaming en tiempo real', descripcion: 'Procesa flujos de datos con múltiples consumidores paralelos.', aws: 'Kinesis + MSK (Kafka real)', azure: 'Event Hubs + Kafka', gcp: 'Pub/Sub + Managed Kafka', modulo: 17 },
  { categoria: 'Observabilidad y logs', descripcion: 'Logs, métricas y alarmas de toda la arquitectura.', aws: 'CloudWatch', azure: 'Azure Monitor', gcp: 'Cloud Monitoring + Logging', modulo: 12 },
  { categoria: 'Base de datos relacional', descripcion: 'PostgreSQL/MySQL gestionado con backups automáticos.', aws: 'RDS (PostgreSQL real en cloud local)', azure: 'Azure SQL / PostgreSQL Flexible', gcp: 'Cloud SQL / AlloyDB', modulo: 13 },
  { categoria: 'Contenedores gestionados', descripcion: 'Corre contenedores con orquestación sin gestionar nodos.', aws: 'ECS / EKS (Docker real en cloud local)', azure: 'AKS / Container Apps', gcp: 'GKE Autopilot / Cloud Run', modulo: 14 },
  { categoria: 'Infraestructura como código', descripcion: 'Describe y versiona tu infraestructura en archivos de texto.', aws: 'CloudFormation', azure: 'Bicep / ARM Templates', gcp: 'Deployment Manager / Terraform', modulo: 15 },
  { categoria: 'Orquestación de flujos', descripcion: 'Coordina pasos con lógica condicional y reintentos.', aws: 'Step Functions', azure: 'Logic Apps / Durable Functions', gcp: 'Workflows', modulo: 16 },
  { categoria: 'Autenticación de usuarios', descripcion: 'Registro, login y sesiones para usuarios finales.', aws: 'Cognito (OAuth 2.0 real)', azure: 'Entra ID B2C', gcp: 'Identity Platform', modulo: 18 },
  { categoria: 'Consultas SQL analíticas', descripcion: 'SQL sobre datos en object storage sin moverlos.', aws: 'Athena (DuckDB en cloud local)', azure: 'Synapse Serverless', gcp: 'BigQuery', modulo: 19 },
  { categoria: 'ETL y catálogo de datos', descripcion: 'Descubre, transforma y prepara datos para analítica.', aws: 'Glue Catalog + Crawler', azure: 'Data Factory', gcp: 'Dataflow / Data Catalog', modulo: 19 },
  { categoria: 'IA generativa (LLMs)', descripcion: 'Accede a modelos de lenguaje grande con API REST.', aws: 'Bedrock Runtime (stub en cloud local)', azure: 'Azure OpenAI Service', gcp: 'Vertex AI / Gemini API', modulo: 20 },
  { categoria: 'OCR / Extracción de documentos', descripcion: 'Extrae texto y datos de imágenes y PDFs.', aws: 'Textract (cloud local)', azure: 'Document Intelligence', gcp: 'Document AI', modulo: 20 },
  { categoria: 'Registro de imágenes Docker', descripcion: 'Almacena y versiona imágenes de contenedor privadas.', aws: 'ECR (cloud local)', azure: 'Container Registry', gcp: 'Artifact Registry', modulo: 14 },
  { categoria: 'Caché en memoria', descripcion: 'Acelera lecturas con Redis real gestionado.', aws: 'ElastiCache (Redis real en cloud local)', azure: 'Azure Cache for Redis', gcp: 'Memorystore', modulo: 13 },
  { categoria: 'Configuración externalizada', descripcion: 'Parámetros de app sin reiniciar ni tocar código.', aws: 'SSM Parameter Store', azure: 'App Configuration local', gcp: 'Runtime Configurator', modulo: 10 },
  { categoria: 'Correo electrónico transaccional', descripcion: 'Envía y recibe correos desde tu aplicación.', aws: 'SES (cloud local)', azure: 'Communication Services', gcp: 'Gmail API (Workspace)', modulo: 11 },
  { categoria: 'DNS gestionado', descripcion: 'Gestiona registros DNS con alta disponibilidad.', aws: 'Route 53 (cloud local)', azure: 'Azure DNS', gcp: 'Cloud DNS', modulo: 14 },
];

export const AZURE_GROUPS: AltCloudGroup[] = [
  { nombre: 'Identidad y seguridad', color: '#0078d4', descripcion: 'Gestiona acceso, secretos y cumplimiento — disponible en Azure local (puerto 4577).', servicios: ['Key Vault (Secrets/Keys/Certs)', 'Entra ID / Azure AD', 'Azure RBAC', 'Azure Policy'] },
  { nombre: 'Almacenamiento y datos', color: '#00b4d8', descripcion: 'Persiste objetos, tablas, documentos y colas — disponible en Azure local.', servicios: ['Blob Storage', 'Queue Storage', 'Table Storage', 'Cosmos DB (SQL/Mongo/Cassandra/Gremlin)'] },
  { nombre: 'Mensajería y eventos', color: '#7209b7', descripcion: 'Desacopla, enruta y transmite — disponible en Azure local (AMQP: 5672/5673).', servicios: ['Service Bus (Queues + Topics)', 'Event Hubs (AMQP + Kafka + REST)'] },
  { nombre: 'Cómputo', color: '#e63946', descripcion: 'Ejecuta código sin gestionar servidores — disponible en Azure local.', servicios: ['Azure Functions (HTTP Trigger)', 'Azure Functions (Timer Trigger)', 'AKS (k3s/mocked)'] },
  { nombre: 'Configuración', color: '#2ec4b6', descripcion: 'Externaliza configuración de la app — disponible en Azure local.', servicios: ['App Configuration (con Labels)', 'Azure SQL (en progreso)'] },
];

export const GCP_GROUPS: AltCloudGroup[] = [
  { nombre: 'Almacenamiento', color: '#34a853', descripcion: 'Persiste objetos y documentos — disponible en GCP local (puerto 4588).', servicios: ['Cloud Storage (REST JSON/XML)', 'Firestore (gRPC)', 'Datastore (REST JSON)'] },
  { nombre: 'Mensajería', color: '#a142f4', descripcion: 'Desacopla y procesa eventos — disponible en GCP local.', servicios: ['Pub/Sub (gRPC)', 'Cloud Tasks (en progreso)', 'Managed Kafka (Redpanda)'] },
  { nombre: 'Identidad y secretos', color: '#4285f4', descripcion: 'Gestiona acceso y secretos — disponible en GCP local.', servicios: ['Secret Manager (gRPC)', 'IAM (REST JSON)'] },
];

// ── Multi-track registry ─────────────────────────────────────────────────────
// Cada track es un "libro": reutiliza el mismo CourseModule que ya valida
// Cloud. El contenido detallado (challenges/questions) de los tracks nuevos
// se redacta por etapas; mientras tanto el módulo ya es navegable con su
// descripción, conceptos clave y entregable previstos.

export const TRACKS: Track[] = [
  // Orden académico limpio por etapas (01 Bases → 07 Ingeniería)
  // 01 · Bases
  { id: 'foundations', name: 'Fundamentos de Ingeniería de Software', shortName: 'Fundamentos', tagline: 'Punto de entrada: computador, terminal, programación y bases web desde cero.', color: '#b45309', icon: 'book-open', modules: FOUNDATIONS_MODULES },
  { id: 'python', name: 'Python Práctico para Ingeniería, Datos y Seguridad', shortName: 'Python', tagline: 'Sintaxis limpia, estructuras de datos, automatización CLI, archivos, HTTP y testing con pytest.', color: '#2563eb', icon: 'terminal', modules: PYTHON_MODULES },
  { id: 'git', name: 'Git y control de versiones', shortName: 'Git', tagline: 'Historial, ramas, colaboración y recuperación de errores con Git.', color: '#c2410c', icon: 'git-branch', modules: GIT_MODULES },
  { id: 'linux', name: 'Linux y terminal', shortName: 'Linux', tagline: 'Shell, procesos, permisos, scripts y un servidor propio endurecido.', color: '#44403c', icon: 'terminal', modules: LINUX_MODULES },
  { id: 'sql', name: 'Bases de datos y SQL', shortName: 'SQL', tagline: 'Modelado, consultas, índices, transacciones y persistencia con PostgreSQL.', color: '#0e7490', icon: 'database', modules: SQL_MODULES },
  // 02 · Lenguajes
  { id: 'java', name: 'Java: fundamentos y temas avanzados', shortName: 'Java', tagline: 'POO, colecciones, concurrencia y JVM moderna hasta Java 25 LTS.', color: '#92400e', icon: 'coffee', modules: JAVA_MODULES },
  { id: 'javascript', name: 'JavaScript: fundamentos y temas avanzados', shortName: 'JavaScript', tagline: 'El lenguaje base de la web: sintaxis, maquetación, DOM, APIs y asincronía.', color: '#a16207', icon: 'braces', modules: JAVASCRIPT_MODULES },
  { id: 'typescript', name: 'TypeScript', shortName: 'TypeScript', tagline: 'Tipos estáticos para JavaScript: contratos, genéricos y configuración del compilador.', color: '#1d4ed8', icon: 'braces', modules: TYPESCRIPT_MODULES },
  { id: 'kotlin', name: 'Kotlin', shortName: 'Kotlin', tagline: 'El lenguaje de Android y KMP: null safety, funciones, colecciones y coroutines.', color: '#7c3aed', icon: 'layers', modules: KOTLIN_MODULES },
  // 03 · Aplicaciones (Backend, Web y Móvil)
  { id: 'spring-boot', name: 'Spring Boot', shortName: 'Spring Boot', tagline: 'APIs, datos, seguridad, mensajería y arquitectura limpia con Spring Boot 4.', color: '#4d7c0f', icon: 'leaf', modules: SPRING_BOOT_MODULES },
  { id: 'node', name: 'Node.js: fundamentos de backend', shortName: 'Node.js', tagline: 'Backend en JavaScript: APIs, bases de datos y operación de servicios.', color: '#4d7c0f', icon: 'server', modules: NODE_MODULES },
  { id: 'angular', name: 'Angular — última versión y migraciones', shortName: 'Angular', tagline: 'Componentes standalone, maquetación moderna, signals y arquitectura sin NgModules.', color: '#be123c', icon: 'shield', modules: ANGULAR_MODULES },
  { id: 'react', name: 'React: fundamentos y aplicaciones', shortName: 'React', tagline: 'Hooks, maquetación accesible, estado, datos y frameworks full-stack con React.', color: '#1d6a6a', icon: 'atom', modules: REACT_MODULES },
  { id: 'android', name: 'Android con Jetpack Compose', shortName: 'Android', tagline: 'Apps Android nativas modernas con Compose y Kotlin.', color: '#15803d', icon: 'smartphone', modules: ANDROID_MODULES },
  { id: 'ios', name: 'iOS con SwiftUI', shortName: 'iOS', tagline: 'Apps iOS nativas con Swift, SwiftUI y concurrencia moderna.', color: '#334155', icon: 'apple', modules: IOS_MODULES },
  { id: 'flutter', name: 'Flutter', shortName: 'Flutter', tagline: 'Una base de código para Android, iOS y web con Dart.', color: '#1e40af', icon: 'wind', modules: FLUTTER_MODULES },
  { id: 'kotlin-multiplatform', name: 'Kotlin Multiplatform', shortName: 'Kotlin MP', tagline: 'Lógica compartida entre Android e iOS con Kotlin.', color: '#7c3aed', icon: 'layers', modules: KOTLIN_MULTIPLATFORM_MODULES },
  // 04 · Arquitectura y Microservicios
  { id: 'arquitectura', name: 'Arquitectura y diseño de sistemas', shortName: 'Arquitectura', tagline: 'Límites, DDD, consistencia, resiliencia y diseño de sistemas distribuidos.', color: '#6d28d9', icon: 'network', modules: ARQUITECTURA_MODULES },
  { id: 'mensajeria', name: 'Mensajería y eventos', shortName: 'Mensajería', tagline: 'Eventos de dominio, colas, Kafka, outbox, idempotencia y sagas.', color: '#be185d', icon: 'messages', modules: MENSAJERIA_MODULES },
  { id: 'spring-microservices', name: 'Microservicios con Spring Boot — de cero a profesional', shortName: 'Microservicios Spring', tagline: 'De tu primer servicio Spring Boot a Outbox, Sagas, Gateway, Resilience4j y Kubernetes.', color: '#15803d', icon: 'leaf', modules: SPRING_MICROSERVICES_MODULES },
  { id: 'node-microservices', name: 'Microservicios con Node.js — de cero a profesional', shortName: 'Microservicios Node', tagline: 'De tu primer servidor Node HTTP a Redis, gRPC, Outbox, BFF, Event Loop y Kubernetes.', color: '#3c873a', icon: 'server', modules: NODE_MICROSERVICES_MODULES },
  // 05 · Infraestructura y Cloud
  { id: 'docker', name: 'Docker y contenedores', shortName: 'Docker', tagline: 'Imágenes, BuildKit, redes, volúmenes, Compose y seguridad de contenedores.', color: '#0369a1', icon: 'container', modules: DOCKER_MODULES },
  { id: 'kubernetes', name: 'Kubernetes', shortName: 'Kubernetes', tagline: 'Pods, servicios, estrategias de despliegue, Helm, Ingress y operación del clúster.', color: '#1e3a8a', icon: 'ship', modules: KUBERNETES_MODULES },
  { id: 'cicd', name: 'CI/CD y entrega continua', shortName: 'CI/CD', tagline: 'Pipelines, estrategias de despliegue, rollback y automatización de pruebas.', color: '#15803d', icon: 'workflow', modules: CICD_MODULES },
  { id: 'iac', name: 'Infraestructura como código', shortName: 'IaC', tagline: 'Terraform y OpenTofu: infraestructura versionada, revisable y reproducible.', color: '#7e22ce', icon: 'file-code', modules: IAC_MODULES },
  { id: 'observabilidad', name: 'Observabilidad y SRE', shortName: 'Observabilidad', tagline: 'Métricas, logs, trazas, SLO e incidentes con Prometheus, Grafana y OpenTelemetry.', color: '#b45309', icon: 'gauge', modules: OBSERVABILIDAD_MODULES },
  { id: 'cloud', name: 'Cloud Local — AWS, Azure y GCP', shortName: 'Cloud', tagline: 'Servicios cloud reales en local con Floci, sin pagar ni crear cuentas, más laboratorios DevOps.', color: '#3f6212', icon: 'cloud-cog', modules: CLOUD_MODULES },
  // 06 · Seguridad y Ciberseguridad
  { id: 'seguridad', name: 'Seguridad de aplicaciones (AppSec)', shortName: 'AppSec', tagline: 'Modelado de amenazas, OWASP, identidad, secretos y DevSecOps para desarrolladores.', color: '#b91c1c', icon: 'shield-check', modules: SEGURIDAD_MODULES },
  { id: 'ciberseguridad', name: 'Ciberseguridad — Red Team y Blue Team desde cero', shortName: 'Ciberseguridad', tagline: 'Redes, laboratorio aislado, pentesting ético, Nmap, logs SOC, SIEM, MITRE ATT&CK, hardening y forense.', color: '#0f766e', icon: 'shield', modules: CIBERSEGURIDAD_MODULES },
  // 07 · Ingeniería: De cero a Ogata
  { id: 'matematicas-base', name: 'Matemáticas Base para Ingeniería', shortName: 'Matemáticas Base', tagline: 'Desde aritmética de signos, fracciones y despejes hasta complejos, matrices, autovalores y residuos.', color: '#0284c7', icon: 'activity', modules: MATEMATICAS_BASE_MODULES },
  { id: 'algebra-lineal', name: 'Álgebra Lineal para Ingeniería y Software', shortName: 'Álgebra Lineal', tagline: 'Vectores, matrices, sistemas, rango, determinantes, autovalores y diagonalización sin saltos.', color: '#0284c7', icon: 'activity', modules: ALGEBRA_LINEAL_MODULES },
  { id: 'calculo', name: 'Cálculo — de cero a experto', shortName: 'Cálculo', tagline: 'Límites, derivadas, técnicas completas de integración, EDOs de 1.º/2.º orden, multivariable y Fourier.', color: '#2563eb', icon: 'activity', modules: CALCULO_MODULES },
  { id: 'probabilidad-estadistica', name: 'Probabilidad y Estadística Aplicada', shortName: 'Probabilidad y Estadística', tagline: 'Axiomas, Bayes, distribuciones, percentiles p95/p99 (SLOs), muestreo y pruebas de hipótesis.', color: '#7c3aed', icon: 'gauge', modules: PROBABILIDAD_ESTADISTICA_MODULES },
  { id: 'senales-sistemas', name: 'Señales, Sistemas y Automatización', shortName: 'Señales y PLC', tagline: 'Sistemas LTI, Laplace, Fourier, muestreo, Transformada Z, modelado físico, GRAFCET, PLC y SCADA/DCS.', color: '#4f46e5', icon: 'workflow', modules: SENALES_SISTEMAS_MODULES },
  { id: 'control-1', name: 'Control 1 — Sistemas de control desde cero', shortName: 'Control 1', tagline: 'Laplace, funciones de transferencia, respuesta temporal, estabilidad, PID y diseño, con cada fórmula demostrada.', color: '#1d4ed8', icon: 'activity', modules: CONTROL_1_MODULES },
  { id: 'ingles-tecnico', name: 'Inglés Técnico para Ingeniería y Software', shortName: 'Inglés Técnico', tagline: 'Lectura fluida de documentación oficial, RFCs, datasheets, mensajes de error y trazas en inglés.', color: '#0f766e', icon: 'book-open', modules: INGLES_TECNICO_MODULES },
  { id: 'escritura-tecnica', name: 'Escritura Técnica: ADRs, Informes y Postmortems', shortName: 'Escritura Técnica', tagline: 'Documentar decisiones arquitectónicas (ADRs), informes de pentest, READMEs reproducibles y postmortems.', color: '#b45309', icon: 'file-code', modules: ESCRITURA_TECNICA_MODULES },
  { id: 'trigonometria', name: 'Trigonometría y Geometría Analítica', shortName: 'Trigonometría', tagline: 'Círculo unitario, radianes, funciones senoidales, identidades, cónicas y geometría analítica para AC y Señales.', color: '#0284c7', icon: 'activity', modules: TRIGONOMETRIA_MODULES },
  { id: 'matematicas-discretas', name: 'Matemáticas Discretas para Computación', shortName: 'Discretas', tagline: 'Lógica proposicional, conjuntos, inducción, conteo, grafos y recurrencias para algoritmos y SQL.', color: '#6d28d9', icon: 'network', modules: MATEMATICAS_DISCRETAS_MODULES },
  { id: 'fisica-em', name: 'Física: Electricidad y Magnetismo para Circuitos', shortName: 'Física E&M', tagline: 'Ley de Coulomb, campo eléctrico, potencial, capacitancia, campo magnético, Biot-Savart y Ley de Faraday.', color: '#0f766e', icon: 'gauge', modules: FISICA_EM_MODULES },
  { id: 'metodos-numericos', name: 'Métodos Numéricos y Simulación para Ingeniería', shortName: 'Métodos Numéricos', tagline: 'Error de redondeo, bisección, Newton-Raphson, integración numérica (Simpson) y EDOs (Euler y RK4).', color: '#2563eb', icon: 'activity', modules: METODOS_NUMERICOS_MODULES },
  { id: 'redes', name: 'Redes de Computadores y Protocolos desde Cero', shortName: 'Redes', tagline: 'TCP/IP, subredes, DNS, HTTP/HTTPS, TLS, puertos, firewalls y diagnóstico con herramientas reales.', color: '#0e7490', icon: 'network', modules: REDES_MODULES },
  { id: 'estructuras-datos', name: 'Estructuras de Datos y Algoritmos', shortName: 'Estructuras y Algoritmos', tagline: 'Notación Big-O, arreglos dinámicos, pilas, colas, tablas hash, árboles binarios, grafos y algoritmos clásicos.', color: '#92400e', icon: 'layers', modules: ESTRUCTURAS_DATOS_MODULES },
  { id: 'testing', name: 'Testing y Calidad de Software (Fuente Única)', shortName: 'Testing', tagline: 'Pirámide de pruebas, diseño de casos borde, dobles de prueba (mocks/fakes), contratos y pruebas E2E.', color: '#15803d', icon: 'shield-check', modules: TESTING_MODULES },
  { id: 'analisis-datos', name: 'Análisis de Datos Práctico con Python', shortName: 'Análisis de Datos', tagline: 'Tablas (DataFrames), limpieza de datos sucios, agregaciones, series temporales y visualización clara.', color: '#0284c7', icon: 'gauge', modules: ANALISIS_DATOS_MODULES },
  { id: 'diseno-digital', name: 'Diseño Digital y Álgebra de Boole desde Cero', shortName: 'Diseño Digital', tagline: 'Binario/hexadecimal, puertas lógicas, Álgebra de Boole, Mapas de Karnaugh, combinacional, flip-flops y FSM.', color: '#4f46e5', icon: 'workflow', modules: DISENO_DIGITAL_MODULES },
  { id: 'circuitos-i', name: 'Circuitos Eléctricos I (DC)', shortName: 'Circuitos I', tagline: 'Magnitudes, Ley de Ohm, serie/paralelo, Kirchhoff, nodos, mallas, superposición y Thévenin/Norton.', color: '#0f766e', icon: 'gauge', modules: CIRCUITOS_I_MODULES },
  { id: 'circuitos-ii', name: 'Circuitos Eléctricos II (AC y Potencia)', shortName: 'Circuitos II', tagline: 'Senoides, fasores, impedancias AC, potencia P/Q/S, trifásica, resonancia y filtros pasivos.', color: '#0284c7', icon: 'gauge', modules: CIRCUITOS_II_MODULES },
  { id: 'electronica-i', name: 'Electrónica I: Transitorios, Op-Amps y Semiconductores', shortName: 'Electrónica I', tagline: 'Op-Amp ideal, capacitores, inductores, RC/RL/RLC, diodos, BJT y MOSFET.', color: '#0f766e', icon: 'gauge', modules: ELECTRONICA_I_MODULES },
  { id: 'control-2', name: 'Control 2 — Control Digital y Moderno', shortName: 'Control 2', tagline: 'Muestreo ZOH, plano z, Jury, PID digital, espacio de estados, LQR y Filtro de Kalman.', color: '#4338ca', icon: 'activity', modules: CONTROL_2_MODULES },
  { id: 'electronica-analogica', name: 'Electrónica Analógica Avanzada', shortName: 'Electrónica Analógica', tagline: 'Op-amps reales (GBWP, slew rate, offset), respuesta en frecuencia de BJT/MOSFET, realimentación, osciladores y reguladores lineales.', color: '#0f766e', icon: 'gauge', modules: ELECTRONICA_ANALOGICA_MODULES },
  { id: 'electronica-potencia', name: 'Electrónica de Potencia y Conversión', shortName: 'Potencia', tagline: 'Interruptores de potencia (MOSFET/IGBT/SiC), rectificadores, convertidores DC-DC (Buck, Boost, Buck-Boost), PWM e inversores.', color: '#b45309', icon: 'gauge', modules: ELECTRONICA_POTENCIA_MODULES },
  { id: 'maquinas-electricas', name: 'Máquinas Eléctricas y Transformadores', shortName: 'Máquinas Eléc.', tagline: 'Circuitos magnéticos, transformadores monofásicos/trifásicos, máquinas DC, motor de inducción y máquina síncrona.', color: '#0e7490', icon: 'gauge', modules: MAQUINAS_ELECTRICAS_MODULES },
  { id: 'accionamientos-electricos', name: 'Accionamientos Eléctricos (VFD, Servo y Stepper)', shortName: 'Accionamientos', tagline: 'Dinámica de carga mecánica, control escalar V/f en VFD, control vectorial FOC, motores paso a paso y servomotores.', color: '#1d4ed8', icon: 'gauge', modules: ACCIONAMIENTOS_ELECTRICOS_MODULES },
  { id: 'instrumentacion-industrial', name: 'Instrumentación Industrial y Lazos 4-20 mA', shortName: 'Instrumentación Ind.', tagline: 'Transmisores de presión/nivel/flujo/temperatura (RTD/Termopares), lazos 4-20 mA, HART, calibración y P&ID.', color: '#0f766e', icon: 'gauge', modules: INSTRUMENTACION_INDUSTRIAL_MODULES },
  { id: 'automatizacion-industrial', name: 'Automatización Industrial con PLC (IEC 61131-3)', shortName: 'PLC y Autom.', tagline: 'Arquitectura de PLC, ciclo de scan, Ladder (LD), Texto Estructurado (ST), GRAFCET, contadores, analógicas y PID en PLC.', color: '#2563eb', icon: 'gauge', modules: AUTOMATIZACION_INDUSTRIAL_MODULES },
  { id: 'redes-industriales', name: 'Redes Industriales y Buses de Campo', shortName: 'Redes Ind.', tagline: 'Capa física RS-485, Modbus RTU/TCP, Profinet, EtherCAT, CAN/CANopen y OPC-UA para interoperabilidad.', color: '#0e7490', icon: 'gauge', modules: REDES_INDUSTRIALES_MODULES },
  { id: 'scada-hmi', name: 'SCADA, HMI e Historiadores de Planta', shortName: 'SCADA / HMI', tagline: 'Diseño ergonómico de pantallas HMI (ISA-101), gestión de alarmas (ISA-18.2), historiadores, OEE y conexión con MES.', color: '#6d28d9', icon: 'gauge', modules: SCADA_HMI_MODULES },
];

export const findTrack = (trackId: string): Track | undefined => TRACKS.find(t => t.id === trackId);

/** Todos los cursos cuentan con logotipo SVG propio en public/brands/. */
export const TRACKS_WITHOUT_LOGO = new Set<string>();
export const trackLogo = (trackId: string): string | null => TRACKS_WITHOUT_LOGO.has(trackId) ? null : `brands/${trackId}.svg`;
