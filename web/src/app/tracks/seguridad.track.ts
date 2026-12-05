import { CourseModule, createModule as m } from '../course-module.model';

export const SEGURIDAD_MODULES: CourseModule[] = [
  m(0, 'Fundamentos de seguridad web, modelo de amenazas y HTTPS/TLS desde cero', 'Fundamentos y TLS', 'Fundamentos', '2 h', '#6d5dfc',
    'Comprende la tríada CIA, dibuja límites de confianza con modelado de amenazas STRIDE e inspecciona certificados y cifrado HTTPS/TLS en vivo con curl y OpenSSL.',
    [
      'Confidencialidad, integridad, disponibilidad (CIA) y límites de confianza',
      'Modelado de amenazas práctico con STRIDE y diagramas de flujo de datos',
      'Cómo viaja HTTP frente a HTTPS: TLS, certificados y verificación con curl y OpenSSL',
    ],
    [
      'Traza el diagrama de flujo de datos de una API de pedidos marcando sus límites de confianza',
      'Inspecciona una cadena de certificados TLS real con openssl s_client y curl -v',
    ],
    [
      '¿Por qué el cifrado en tránsito protege la confidencialidad e integridad pero no sustituye a la autorización?',
      '¿Qué indica un cambio de frontera de confianza en un diagrama de flujo de datos?',
    ],
    ['HTTP', 'TLS', 'OpenSSL', 'curl'],
    'Documento de modelo de amenazas STRIDE y trazado verificado de un handshake TLS 1.3.'),
  m(1, 'Contraseñas, hashing seguro, sesiones y cookies endurecidas', 'Contraseñas y sesiones', 'Fundamentos', '2 h 30 min', '#6d5dfc',
    'Almacena credenciales de forma irreversible con Argon2id o scrypt con sal única, diseña sesiones en servidor y protege cookies con HttpOnly, Secure, SameSite y __Host-.',
    [
      'Hashing lento con sal (Argon2id y scrypt) frente a cifrado y hashes rápidos',
      'Sesiones con estado en servidor vs tokens firmados y ciclo de vida del login',
      'Cookies endurecidas: HttpOnly, Secure, SameSite y prefijo __Host-',
    ],
    [
      'Implementa registro y verificación de contraseñas usando crypto.scrypt con sal aleatoria y timingSafeEqual',
      'Configura cabeceras Set-Cookie con prefijo __Host-, HttpOnly, Secure y SameSite=Lax',
    ],
    [
      '¿Por qué SHA-256 sin sal ni factor de coste es inseguro para almacenar contraseñas?',
      '¿Qué garantiza el prefijo __Host- frente a una cookie de sesión normal?',
    ],
    ['Node.js Crypto', 'Argon2id', 'HTTP Cookies'],
    'Módulo de autenticación con scrypt, comparación en tiempo constante y cookies endurecidas.'),
  m(2, 'Inyecciones (SQLi, Command Injection) y XSS desde la raíz', 'Inyecciones y XSS', 'Aplicación', '2 h 30 min', '#6d5dfc',
    'Elimina la raíz de las vulnerabilidades de inyección separando código de datos mediante consultas SQL parametrizadas, ejecución segura de procesos y escapado DOM contextual.',
    [
      'Inyección SQL (SQLi) y consultas parametrizadas frente a concatenación de texto',
      'Inyección de comandos en shell y escape seguro de argumentos de proceso',
      'Cross-Site Scripting (XSS) reflejado, almacenado y escapado contextual en DOM',
    ],
    [
      'Reproduce una inyección SQL sobre SQLite con texto concatenado y corrígela con placeholders',
      'Sustituye una llamada vulnerable con shell=True por execFile / lista de argumentos',
    ],
    [
      '¿Por qué las consultas parametrizadas neutralizan la SQLi incluso si el input contiene comillas?',
      '¿Qué diferencia hay entre insertar entrada de usuario con innerHTML frente a textContent?',
    ],
    ['SQLite', 'Node.js', 'Python', 'DOM'],
    'Suite comparativa de código vulnerable vs remediado para SQLi, Command Injection y XSS.'),
  m(3, 'CSRF, CORS, cabeceras de seguridad y Content Security Policy', 'CSRF, CORS y CSP', 'Aplicación', '3 h', '#6d5dfc',
    'Defiende navegadores y APIs contra peticiones falsificadas (CSRF), configura orígenes CORS sin comodines con credenciales y despliega HSTS junto a Content Security Policy.',
    [
      'Cross-Site Request Forgery (CSRF): tokens anti-CSRF y defensa con SameSite',
      'Política del mismo origen (SOP) y CORS bien configurado sin comodines peligrosos',
      'Cabeceras defensivas en producción: HSTS, X-Content-Type-Options y CSP con nonce',
    ],
    [
      'Verifica con curl cómo falla un endpoint protegido por token anti-CSRF cuando falta el token',
      'Audita respuestas OPTIONS preflight para validar una lista blanca estricta de orígenes CORS',
    ],
    [
      '¿Por qué Access-Control-Allow-Origin: * es incompatible con Access-Control-Allow-Credentials: true?',
      '¿Qué protege HSTS frente a ataques de degradación de HTTPS a HTTP?',
    ],
    ['HTTP Headers', 'CORS', 'CSP', 'curl'],
    'Middleware de cabeceras defensivas, lista blanca CORS y prueba negativa de protección CSRF.'),
  m(4, 'Identidad moderna: OAuth 2.1, OpenID Connect, PKCE y JWT estricto', 'OAuth 2.1, PKCE y JWT', 'Integración', '3 h', '#6d5dfc',
    'Implementa flujos modernos de autenticación delegada con Authorization Code + PKCE S256 y verifica JWT asimétricos comprobando firma, emisor, audiencia y expiración.',
    [
      'OAuth 2.1 y OpenID Connect (OIDC): roles, flujo Authorization Code y parámetro state',
      'PKCE con S256 (code_verifier y code_challenge) contra interceptación de códigos',
      'Validación estricta de JWT: firma asimétrica (JWKS), alg, iss, aud y exp',
    ],
    [
      'Genera en CLI un par code_verifier / code_challenge SHA-256 Base64URL y parámetro state',
      'Valida un JWT firmado con EdDSA/RS256 rechazando explícitamente alg=none y audiencia errónea',
    ],
    [
      '¿Qué amenaza concreta evita PKCE incluso cuando el cliente no guarda un client_secret?',
      '¿Por qué el servidor debe fijar una lista blanca de algoritmos permitidos al verificar un JWT?',
    ],
    ['OAuth 2.1', 'OIDC', 'PKCE', 'JWT'],
    'Cliente PKCE S256 y validador estricto de JWT con pruebas de rechazo de tokens manipulados.'),
  m(5, 'Control de acceso en APIs: RBAC/ABAC, prevención de BOLA/IDOR, Mass Assignment y SSRF', 'Autorización, IDOR y SSRF', 'Integración', '3 h', '#6d5dfc',
    'Aplica autorización a nivel de objeto e inquilino en cada consulta, bloquea asignación masiva de campos sensibles y neutraliza ataques SSRF contra la red interna.',
    [
      'Autorización granular (RBAC y ABAC) y erradicación de BOLA/IDOR en consultas',
      'Protección contra Mass Assignment y validación estricta de esquemas de entrada',
      'Prevención de SSRF hacia redes privadas y metadatos cloud (169.254.169.254)',
    ],
    [
      'Escribe una consulta SQL parametrizada por id y tenant_id que impida leer recursos ajenos',
      'Implementa un validador de URL salientes que resuelva DNS y bloquee rangos privados o link-local',
    ],
    [
      '¿Por qué verificar que el usuario tiene rol "USER" no previene un fallo BOLA/IDOR?',
      '¿Cómo puede un atacante burlar un filtro SSRF ingenuo que solo comprueba la URL textual?',
    ],
    ['OWASP API', 'SQL', 'Node.js', 'Python'],
    'Capa de autorización multi-tenant, DTO de entrada estricto y filtro anti-SSRF validado.'),
  m(6, 'Criptografía aplicada, KMS/Envelope Encryption, mTLS y gestión de secretos', 'KMS, mTLS y secretos', 'Experto', '3 h 30 min', '#6d5dfc',
    'Protege datos en reposo mediante cifrado autenticado AES-256-GCM con AAD y Envelope Encryption, exige identidad mutua mTLS entre servicios y frena fugas de secretos en Git.',
    [
      'Cifrado autenticado AES-256-GCM y contexto AAD para evitar intercambio de registros',
      'Envelope Encryption (KEK y DEK) y rotación limpia de claves sin re-cifrar todo',
      'Zero Trust en red interna: autenticación mutua mTLS y detección de secretos en Git',
    ],
    [
      'Cifra un payload con AES-256-GCM vinculando tenant_id en AAD y comprueba que falla si cambia el contexto',
      'Genera una CA local con OpenSSL, emite certificados servidor/cliente y verifica mTLS con curl',
    ],
    [
      '¿Qué ataque impide incluir el tenant_id como Additional Authenticated Data (AAD) en AES-GCM?',
      '¿Por qué la rotación de una KEK con Envelope Encryption es rápida frente a re-cifrar terabytes?',
    ],
    ['AES-256-GCM', 'KMS', 'mTLS', 'OpenSSL'],
    'Módulo criptográfico AES-GCM con AAD, flujo de Envelope Encryption y laboratorio mTLS verificado.'),
  m(7, 'Supply chain, secretos rotables, hardening de APIs, respuesta a incidentes y auditoría OWASP ASVS', 'Supply chain, hardening y ASVS', 'Experto', '3 h 30 min', '#6d5dfc',
    'Asegura dependencias con SBOM y escaneo SCA/Trivy, protege APIs con rate limiting Token Bucket y diseña respuesta a incidentes más auditoría verificable bajo OWASP ASVS.',
    [
      'Seguridad de la cadena de suministro: SBOM CycloneDX, escaneo SCA/Trivy y lockfiles',
      'Rate limiting (Token Bucket), validación de payloads y hardening operativo de APIs',
      'Respuesta a incidentes, logs de auditoría sin secretos y checklist OWASP ASVS',
    ],
    [
      'Genera un inventario SBOM CycloneDX y audita vulnerabilidades críticas desde CLI',
      'Implementa un limitador Token Bucket devolviendo 429 con cabecera Retry-After y redacta un runbook',
    ],
    [
      '¿Para qué sirve conservar un SBOM de cada release cuando se descubre un nuevo CVE meses después?',
      '¿Qué diferencia práctica existe entre apagar un servidor comprometido y aislarlo preservando evidencia?',
    ],
    ['Trivy', 'SBOM', 'OWASP ASVS', 'Rate Limiting'],
    'Pipeline de auditoría SBOM/SCA, API endurecida con rate limiting y runbook operativo OWASP ASVS.'),
];
