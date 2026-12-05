import { CourseModule, createModule as m } from '../course-module.model';

export const ARQUITECTURA_MODULES: CourseModule[] = [
  m(0, 'Por qué el software se degrada y cohesión/acoplamiento desde cero', 'Cohesión y acoplamiento', 'Fundamentos', '2 h', '#6d5dfc',
    'Descubre por qué los proyectos rápidos terminan volviéndose imposibles de tocar (Big Ball of Mud), mide cohesión y acoplamiento y mapea sistemas con diagramas C4.',
    [
      'Entropía del software, bola de lodo (Big Ball of Mud) y costo del cambio',
      'Cohesión alta y acoplamiento bajo: medir qué cambia junto y qué se rompe en cascada',
      'Separación de responsabilidades (SoC) y diagramas C4 desde el contexto hasta el componente',
    ],
    [
      'Audita un módulo con responsabilidades mezcladas y sepáralo en capas cohesivas',
      'Dibuja un diagrama C4 en niveles Contexto y Contenedores de un sistema de pedidos',
    ],
    [
      '¿Por qué una clase o archivo «Dios» eleva el costo de cada cambio futuro?',
      '¿Qué diferencia hay entre alta cohesión dentro de un módulo y bajo acoplamiento entre módulos?',
    ],
    ['C4 Model', 'Diseño Modular', 'UML/Mermaid'],
    'Mapa C4 de arquitectura y refactorización de un módulo acoplado en componentes cohesivos.'),
  m(1, 'Requisitos, atributos de calidad y diseño modular limpio', 'Calidad y puertos/adaptadores', 'Fundamentos', '2 h 30 min', '#6d5dfc',
    'Traduce necesidades ambiguas en requisitos verificables y atributos de calidad medibles, y protege la lógica de negocio mediante puertos, adaptadores y DTOs.',
    [
      'Requisitos funcionales frente a atributos de calidad (disponibilidad, latencia, mantenibilidad)',
      'Principio de inversión de dependencias: puertos, adaptadores y aislamiento del núcleo',
      'Contratos explícitos, DTOs en la frontera y manejo limpio de errores sin filtrar infraestructura',
    ],
    [
      'Convierte un requisito vago («que sea rápido») en un escenario de atributo de calidad medible',
      'Implementa un caso de uso desacoplado con un puerto y dos adaptadores intercambiables (memoria vs SQL)',
    ],
    [
      '¿Por qué dos sistemas con exactamente las mismas pantallas pueden requerir arquitecturas opuestas según sus atributos de calidad?',
      '¿Qué protege el principio de inversión de dependencias respecto a tu base de datos o framework HTTP?',
    ],
    ['Atributos de Calidad', 'Hexagonal / Puertos', 'DTOs'],
    'Especificación de calidad verificable y núcleo de dominio aislado con dos adaptadores probados.'),
  m(2, 'Monolito modular, límites de dominio (DDD) y agregados', 'Monolito modular y DDD', 'Aplicación', '2 h 30 min', '#6d5dfc',
    'Aprende cuándo un monolito modular vence a los microservicios prematuros, delimita contextos con lenguaje ubicuo y protege invariantes en agregados mediante eventos.',
    [
      'Monolito bien estructurado frente a microservicios prematuros: la falacia de distribuir pronto',
      'Lenguaje ubicuo y Contextos Delimitados (Bounded Contexts) para separar significados',
      'Agregados, invariantes de negocio y comunicación interna mediante eventos de dominio',
    ],
    [
      'Divide un dominio de e-commerce en dos Contextos Delimitados mostrando dónde cambia el significado de «Producto»',
      'Modela un Agregado Pedido que proteja la invariante de total máximo e emita eventos de dominio',
    ],
    [
      '¿Qué costos ocultos pagas al partir un sistema en microservicios cuando aún no existen límites de dominio claros?',
      '¿Por qué las reglas que deben cumplirse siempre juntas pertenecen al mismo Agregado?',
    ],
    ['DDD', 'Monolito Modular', 'Agregados'],
    'Diseño de monolito modular con contextos delimitados, agregado con invariantes y eventos internos.'),
  m(3, 'Persistencia a escala: SQL vs NoSQL, índices, réplicas y caché', 'Datos, índices y caché', 'Aplicación', '3 h', '#6d5dfc',
    'Elige entre SQL y NoSQL según patrones de acceso reales, diagnostica consultas con EXPLAIN, añade caché Cache-Aside sin datos obsoletos y comprende réplicas y sharding.',
    [
      'Elección pragmática SQL vs NoSQL según patrones de acceso, joins y consistencia',
      'Planes de ejecución (EXPLAIN), índices compuestos y caché Cache-Aside con TTL e invalidación',
      'Réplicas de lectura, lag de replicación y particionado (sharding) con sus trade-offs',
    ],
    [
      'Analiza un plan de consulta SQLite/SQL antes y después de crear un índice compuesto selectivo',
      'Implementa el patrón Cache-Aside con invalidación explícita y protección básica contra Stampede',
    ],
    [
      '¿Qué fenómeno provoca que un usuario no vea el pedido que acaba de crear al leer de una réplica de lectura?',
      '¿Qué operaciones SQL se vuelven costosas o imposibles al aplicar sharding horizontal por clave?',
    ],
    ['SQL', 'NoSQL', 'EXPLAIN', 'Cache-Aside'],
    'Análisis de índices con EXPLAIN, estrategia Cache-Aside y matriz de decisión SQL/NoSQL/Sharding.'),
  m(4, 'Borde del sistema, balanceo de carga, API Gateway y Rate Limiting', 'Borde, Gateway y Rate Limit', 'Integración', '3 h', '#6d5dfc',
    'Diseña la puerta de entrada del sistema: balanceo L4/L7 con health checks, patrones API Gateway y BFF, y protección del backend mediante Rate Limiting y degradación controlada.',
    [
      'Balanceadores de carga (L4 vs L7), reverse proxy y health checks activos',
      'API Gateway y Backend for Frontend (BFF): agregación, autenticación y desacople de clientes',
      'Rate Limiting (Token Bucket y Sliding Window) y degradación controlada bajo picos de carga',
    ],
    [
      'Configura rutas de balanceo L7 con distinción entre /livez (liveness) y /readyz (readiness)',
      'Implementa un agregador BFF con degradación elegante cuando falla una dependencia secundaria',
    ],
    [
      '¿Qué diferencia clave existe entre un balanceador de capa 4 (TCP) y uno de capa 7 (HTTP)?',
      '¿Por qué conviene separar un BFF móvil de un BFF web en lugar de crear un Gateway monolítico con toda la lógica?',
    ],
    ['Load Balancer', 'API Gateway', 'BFF', 'Rate Limiting'],
    'Diseño del borde con health checks L7, BFF resiliente y política de límites por cuota.'),
  m(5, 'Comunicación entre servicios: REST, gRPC, eventos e idempotencia', 'REST, gRPC e idempotencia', 'Integración', '3 h', '#6d5dfc',
    'Elige el estilo de comunicación correcto entre servicios (REST, gRPC o eventos), supera las falacias de la red distribuida e implementa claves de idempotencia y Outbox.',
    [
      'Cuándo usar HTTP/REST, gRPC binario o mensajería asíncrona según el acoplamiento',
      'Falacias de la red distribuida: timeouts parciales y por qué el cliente no sabe si ocurrió',
      'Claves de idempotencia en APIs HTTP y sincronización de datos con patrón Outbox',
    ],
    [
      'Implementa un endpoint HTTP con Idempotency-Key persistida que devuelva exactamente la respuesta previa ante reintentos',
      'Compara latencia y tamaño de contrato entre JSON/REST y formato binario tipado / eventos',
    ],
    [
      '¿Por qué un timeout del cliente HTTP no garantiza que el servidor haya cancelado la operación?',
      '¿En qué casos conviene gRPC frente a REST JSON en comunicación interna entre servicios?',
    ],
    ['REST', 'gRPC', 'Idempotency-Key', 'Outbox'],
    'Tabla de decisión comunicacional y endpoint idempotente probado contra reintentos concurrentes.'),
  m(6, 'Consistencia distribuida, CAP/PACELC, consenso y observabilidad', 'CAP, consenso y SLOs', 'Experto', '3 h 30 min', '#6d5dfc',
    'Domina los límites físicos de los sistemas distribuidos mediante CAP y PACELC, evita split-brain en elección de líder y gobierna la fiabilidad con SLIs, SLOs y Error Budgets.',
    [
      'Teorema CAP y PACELC: elegir entre consistencia y disponibilidad ante particiones de red',
      'Tiempo lógico, elección de líder y por qué evitar bloqueos distribuidos (2PC) en web',
      'Observabilidad arquitectónica: SLIs, SLOs, Error Budgets y trazas distribuidas W3C',
    ],
    [
      'Calcula el presupuesto de error mensual (Error Budget) a partir de un SLO de 99,9 % y define su política',
      'Simula relojes físicos desincronizados frente a relojes lógicos de Lamport para ordenar eventos',
    ],
    [
      '¿Qué añade el modelo PACELC al teorema CAP cuando la red está sana y no hay partición?',
      '¿Por qué un sistema sin quorum puede sufrir split-brain si dos nodos se declaran líderes a la vez?',
    ],
    ['CAP / PACELC', 'Consenso', 'SLO / Error Budget', 'OpenTelemetry'],
    'Matriz PACELC de componentes críticos, reloj lógico simulado y tablero de SLOs con Error Budget.'),
  m(7, 'Arquitectura evolutiva, ADRs, resiliencia distribuida y trade-offs a escala', 'ADRs, Resiliencia y Escala', 'Experto', '3 h 30 min', '#6d5dfc',
    'Gobierna la evolución del sistema con ADRs y Fitness Functions automáticas, protege dependencias con Circuit Breaker y Bulkhead, y migra legados usando Strangler Fig.',
    [
      'Architecture Decision Records (ADRs) y Fitness Functions automatizadas en el pipeline',
      'Resiliencia distribuida: Circuit Breaker, Bulkhead, Timeouts acotados y Fallback elegante',
      'Migración gradual con Strangler Fig y análisis real de trade-offs a escala',
    ],
    [
      'Redacta un ADR completo con contexto, opciones descartadas y consecuencias, más una fitness function en CI',
      'Implementa una máquina de estados Circuit Breaker (Closed -> Open -> Half-Open) junto a un Bulkhead',
    ],
    [
      '¿Cómo previene el patrón Bulkhead que un servicio lento de PDFs agote los hilos de toda tu API?',
      '¿Qué distingue la migración Strangler Fig frente a una reescritura Big Bang desde cero?',
    ],
    ['ADR', 'Fitness Functions', 'Circuit Breaker', 'Strangler Fig'],
    'ADR versionado, Fitness Function ejecutable, Circuit Breaker probado y hoja de ruta Strangler Fig.'),
];
