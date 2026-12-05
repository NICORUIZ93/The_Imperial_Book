import { CourseModule, createModule as m } from '../course-module.model';

export const MENSAJERIA_MODULES: CourseModule[] = [
  m(0, 'Síncrono vs Asíncrono: tu primera cola desde cero', 'Colas y asincronía', 'Fundamentos', '2 h', '#475569',
    'Descubre por qué las llamadas HTTP síncronas encadenadas colapsan bajo picos de tráfico, construye tu primera cola FIFO desde cero y distingue comandos de eventos.',
    [
      'Acoplamiento temporal en HTTP síncrono frente a colas asíncronas',
      'Productor, cola y consumidor: tu primer flujo en memoria y con cola persistente',
      'Comandos frente a eventos de dominio: quién decide qué ocurre',
    ],
    [
      'Simula un cuello de botella HTTP síncrono frente a una cola que amortigua picos de carga',
      'Escribe un productor y consumidor desacoplados diferenciando un comando de un evento de dominio',
    ],
    [
      '¿Por qué una cadena de 4 llamadas HTTP síncronas multiplica la latencia y el riesgo de caída?',
      '¿Qué diferencia práctica existe entre publicar un Comando y emitir un Evento de dominio?',
    ],
    ['HTTP', 'Colas FIFO', 'Node.js', 'Python'],
    'Prototipo productor-cola-consumidor funcionando con separación clara entre comandos y eventos.'),
  m(1, 'Fundamentos de RabbitMQ: Exchanges, Bindings, colas y ACK manual', 'RabbitMQ y AMQP', 'Fundamentos', '2 h 30 min', '#475569',
    'Domina el modelo AMQP de RabbitMQ: separa dónde publica el productor (Exchange) de dónde lee el consumidor (Queue) y protege mensajes con ACK manual y durabilidad.',
    [
      'Modelo AMQP en RabbitMQ: Productor, Exchange, Binding y Queue',
      'Tipos de Exchange en acción: Direct, Fanout, Topic y enrutamiento por routing_key',
      'Confirmación manual (basic_ack / basic_nack), durabilidad de mensajes y prefetch',
    ],
    [
      'Configura un Exchange Topic con bindings como pedidos.*.pagado hacia colas independientes',
      'Comprueba cómo un mensaje sin ACK manual regresa a la cola si el worker muere a mitad del proceso',
    ],
    [
      '¿Por qué en RabbitMQ el productor publica a un Exchange y no directamente a una Queue?',
      '¿Qué ocurre si un consumidor cae justo después de recibir un mensaje cuando autoAck está activado?',
    ],
    ['RabbitMQ', 'AMQP', 'Docker'],
    'Topología RabbitMQ declarativa con Exchanges Topic/Direct, colas durables y ACK manual.'),
  m(2, 'Fundamentos de Apache Kafka: Topics, particiones, offsets y Consumer Groups', 'Kafka y particiones', 'Aplicación', '2 h 30 min', '#475569',
    'Comprende el log distribuido e inmutable de Kafka: escala lecturas en paralelo con Consumer Groups, preserva orden por entidad mediante llaves de partición y evita hot partitions.',
    [
      'El log inmutable de Kafka: Topics, particiones y offsets secuenciales',
      'Escalado horizontal con Consumer Groups y asignación exclusiva de particiones',
      'Llaves de partición (partition key), orden local por entidad y riesgo de hot partitions',
    ],
    [
      'Calcula el reparto de particiones y offsets entre instancias dentro de uno o varios Consumer Groups',
      'Diseña partition keys compuestas para mantener orden por pedido sin saturar una única partición',
    ],
    [
      '¿Cuántos consumidores quedan ociosos si tienes 8 instancias en un Consumer Group para un topic de 4 particiones?',
      '¿Por qué Kafka garantiza orden dentro de una partición pero no orden global entre múltiples particiones?',
    ],
    ['Apache Kafka', 'Consumer Groups', 'Offsets'],
    'Diseño de topics particionados, mapa de Consumer Groups y estrategia de partition keys probada.'),
  m(3, 'Garantías de entrega, idempotencia y control de backpressure', 'Idempotencia y backpressure', 'Aplicación', '3 h', '#475569',
    'Sobrevive a reintentos y duplicados inevitables en red: aplica semántica At-Least-Once con consumidores idempotentes en base de datos y controla la presión con backpressure.',
    [
      'At-Most-Once, At-Least-Once y por qué los duplicados son inevitables en red',
      'Consumidor idempotente: tabla de claves procesadas y operaciones seguras ante reintentos',
      'Backpressure y control de flujo: QoS prefetch en RabbitMQ y max.poll.records en Kafka',
    ],
    [
      'Implementa un consumidor idempotente con SQLite que ignore duplicados sin repetir efectos',
      'Ajusta límites de prefetch / lote en vuelo para evitar saturar la memoria de un worker lento',
    ],
    [
      '¿Qué sucede si haces commit del offset o ACK antes de terminar de guardar en tu base de datos?',
      '¿Por qué el prefetch ilimitado puede provocar OOMKilled en un worker que procesa mensajes lentos?',
    ],
    ['Idempotencia', 'Backpressure', 'SQLite', 'Kafka', 'RabbitMQ'],
    'Consumidor idempotente probado contra entregas duplicadas y configuración de backpressure acotado.'),
  m(4, 'Reintentos, Exponential Backoff con Jitter y Dead Letter Queues (DLQ)', 'Backoff, Jitter y DLQ', 'Integración', '3 h', '#475569',
    'Separa fallos transitorios de poison pills permanentes, implementa reintentos con espera exponencial más jitter y opera Dead Letter Queues con redrive seguro.',
    [
      'Fallos transitorios vs permanentes (poison pills) en el procesamiento de mensajes',
      'Reintentos con Exponential Backoff y Jitter para evitar tormentas de tráfico',
      'Dead Letter Exchanges (DLX/DLQ) en RabbitMQ/Kafka y redrive seguro tras corregir bugs',
    ],
    [
      'Programa una función de backoff exponencial con full jitter acotado y límite de intentos',
      'Enruta mensajes corruptos a una DLQ con metadatos de diagnóstico y ejecuta un redrive filtrado',
    ],
    [
      '¿Por qué añadir aleatoriedad (jitter) evita el efecto thundering herd tras recuperar un servicio caído?',
      '¿Por qué no debes reencolar infinitamente al inicio de la cola un mensaje con JSON malformado?',
    ],
    ['DLQ', 'Backoff + Jitter', 'RabbitMQ DLX', 'Kafka'],
    'Política completa de reintentos acotados, enrutamiento DLQ y script de redrive auditable.'),
  m(5, 'Patrones de integración: Pub/Sub fan-out, Request-Reply y Claim Check', 'Patrones de integración', 'Integración', '3 h', '#475569',
    'Combina patrones clásicos de Enterprise Integration: distribuye hechos con Pub/Sub fan-out, coordina respuestas asíncronas con Correlation ID y aligera mensajes pesados con Claim Check.',
    [
      'Fan-out desacoplado: publicar un hecho a múltiples consumidores independientes',
      'Request-Reply asíncrono con Correlation ID y colas de respuesta temporales',
      'Patrón Claim Check para payloads pesados combinando almacenamiento de objetos y broker',
    ],
    [
      'Construye un flujo fan-out donde facturación, notificaciones y analítica reaccionan al mismo evento',
      'Implementa Request-Reply con correlationId y Claim Check guardando blobs fuera del broker',
    ],
    [
      '¿Qué ventaja tiene que un solo evento dispare múltiples colas independientes frente a llamadas directas?',
      '¿Qué problema provoca enviar archivos de 20 MB directamente por Kafka o RabbitMQ?',
    ],
    ['Pub/Sub', 'Correlation ID', 'Claim Check', 'S3 / Object Storage'],
    'Suite de tres patrones de integración (Fan-out, Request-Reply y Claim Check) ejecutables.'),
  m(6, 'Contratos de eventos, Schema Registry y evolución compatible', 'Schema Registry y Avro', 'Experto', '3 h 30 min', '#475569',
    'Protege a productores y consumidores contra cambios inesperados de formato mediante contratos explícitos, Schema Registry y reglas de compatibilidad BACKWARD, FORWARD y FULL.',
    [
      'Contratos explícitos en eventos frente a JSON implícito frágil en producción',
      'Schema Registry con Avro/JSON Schema: compatibilidad BACKWARD, FORWARD y FULL',
      'Evolución segura de campos, valores por defecto y estrategias para cambios incompatibles',
    ],
    [
      'Valida la evolución de un esquema v1 -> v2 comprobando compatibilidad FULL con campo opcional y default',
      'Detecta automáticamente un cambio rupturista (renombrar o exigir campo nuevo sin default)',
    ],
    [
      '¿Qué exige la compatibilidad BACKWARD cuando añades un campo nuevo a un evento existente?',
      '¿Cuál es la forma segura de aplicar un cambio incompatible sin romper consumidores activos?',
    ],
    ['Schema Registry', 'Avro', 'JSON Schema', 'Contratos'],
    'Registro local de esquemas con verificador automático de compatibilidad BACKWARD/FORWARD/FULL.'),
  m(7, 'Sagas, Outbox con CDC Debezium, replay e idempotencia en producción', 'Sagas, CDC y Replay', 'Experto', '3 h 30 min', '#475569',
    'Orquesta flujos distribuidos compensables con Sagas, publica cambios atómicamente mediante Transactional Outbox + Debezium CDC y ejecuta replay de offsets sin duplicar efectos.',
    [
      'Transacciones distribuidas sin 2PC: Sagas coreografiadas vs orquestadas y compensación',
      'Patrón Transactional Outbox y Change Data Capture (CDC) con Debezium sobre PostgreSQL WAL',
      'Replay controlado de offsets en Kafka, observabilidad W3C traceparent y pruebas de caos',
    ],
    [
      'Modela una máquina de estados de Saga con paso pivot y compensaciones idempotentes ante fallo',
      'Diseña la tabla outbox con Debezium EventRouter y propaga traceparent entre productor y consumidor',
    ],
    [
      '¿Qué problema de consistencia dual resuelve el patrón Transactional Outbox frente a escribir en DB y luego publicar a Kafka?',
      '¿Qué riesgo operativo en PostgreSQL previene limitar max_slot_wal_keep_size en un conector Debezium CDC?',
    ],
    ['Sagas', 'Transactional Outbox', 'Debezium CDC', 'OpenTelemetry'],
    'Orquestador de Saga compensable, diseño Outbox + CDC acotado y plan de replay observable.'),
];
