# Módulo 7: Supply chain, secretos rotables, hardening de APIs, respuesta a incidentes y auditoría OWASP ASVS

> **Tu punto de partida real:** Llegas al nivel profesional de cierre: ya sabes construir aplicaciones seguras por dentro; ahora proteges la **cadena de suministro de dependencias**, limitas el abuso operativo con **rate limiting**, redactas **logs de auditoría limpios**, conduces una **respuesta a incidentes** y auditas tu sistema frente a **OWASP ASVS**.

> **De dónde venimos:** En el [Módulo 6: KMS, mTLS y secretos](/curso/seguridad/6) cerraste *Módulo criptográfico AES-GCM con AAD, flujo de Envelope Encryption y laboratorio mTLS verificado*. Ahora abres `~/labs/seguridad/m7` dentro del proyecto **Auditoría de seguridad de una API web** para dar el siguiente paso lógico: **Supply chain, secretos rotables, hardening de APIs, respuesta a incidentes y auditoría OWASP ASVS**.

## Aprende construyendo

### Tema 1: Seguridad de la cadena de suministro: SBOM CycloneDX, escaneo SCA/Trivy y lockfiles · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir entre **SAST** (análisis de tu código), **SCA** (dependencias de terceros) y **DAST** (pruebas en ejecución);
- generar un **SBOM (*Software Bill of Materials*)** en formato estándar CycloneDX para responder rápido ante nuevos CVEs;
- proteger builds en CI fijando hashes exactos mediante lockfiles (`npm ci` / `pip --require-hashes`) y permisos mínimos del token CI.

> **Antes de seguir:** Más del 70 % del código que ejecutas en producción proviene de paquetes de terceros; una vulnerabilidad crítica en una dependencia transitiva afecta tu aplicación aunque tu propio código sea impecable.

> **Problema real:** Se anuncia un CVE crítico el viernes por la noche (como *Log4Shell* o una librería comprometida en npm/PyPI). El equipo pierde 12 horas abriendo repositorios uno a uno porque nadie sabe qué versión exacta de cada librería corre en cada servicio desplegado.

> **Modelo mental:** Un **SBOM** es la etiqueta de ingredientes exacta de un alimento procesado: cuando sanidad avisa que un lote de cierto conservante salió defectuoso, no tienes que abrir cada paquete de tu almacén para adivinar qué lleva dentro: consultas tus etiquetas SBOM y sabes en 5 segundos qué versiones están afectadas.

#### Cómo funciona

```mermaid
flowchart LR
  Lock["Lockfile fijado (package-lock.json)"] --> Build["CI Build reproducible (npm ci)"]
  Build --> SBOM["Generar SBOM CycloneDX (inventario exacto)"]
  SBOM --> Trivy["Escáner SCA (Trivy / npm audit) en puerta CI"]
  Trivy -->|"CVE Crítico con parche"| Block["Falla pipeline antes de desplegar"]
```

1. **Instalación determinista:** Usa `npm ci` o lockfiles verificados por hash en CI para impedir que se resuelvan versiones nuevas no auditadas en mitad de un despliegue.
2. **Inventario SBOM:** Genera un artefacto CycloneDX o SPDX por cada release para consultar vulnerabilidades históricas sin reconstruir ni re-escanear código viejo.
3. **Menor privilegio en CI/CD:** Configura `permissions: contents: read` por defecto en tus workflows y evita inyectar secretos en pipelines activados por *pull requests* externos.

#### Glosario del tema
- **SBOM (Software Bill of Materials):** Inventario formal y legible por máquina de todos los componentes, librerías y licencias que integran un artefacto de software.
- **SCA (Software Composition Analysis):** Análisis automatizado de dependencias de código abierto para detectar CVEs conocidos, paquetes abandonados o licencias incompatibles.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m7` · Archivo/entorno `package-lock.json` · Estado previo: arrancas limpio en `~/labs/seguridad/m7` tras completar la preparación inicial del capítulo · Ejecución: `node - << 'EOF'`.

Genera un inventario mínimo tipo CycloneDX desde el `package-lock.json` / dependencias de un proyecto con Node.js (o usa `trivy fs .` si tienes Trivy instalado) para comprobar cómo se estructura la trazabilidad de versiones:

```bash
node - << 'EOF'
const deps = [
  { name: 'express', version: '4.21.1', purl: 'pkg:npm/express@4.21.1' },
  { name: 'zod', version: '3.23.8', purl: 'pkg:npm/zod@3.23.8' },
];

const sbom = {
  bomFormat: 'CycloneDX',
  specVersion: '1.5',
  metadata: { timestamp: new Date().toISOString(), component: { name: 'api-pedidos', version: '1.4.0' } },
  components: deps.map((d) => ({ type: 'library', name: d.name, version: d.version, purl: d.purl })),
};

console.log(JSON.stringify(sbom, null, 2));
EOF
```

> **Salida esperada:** Imprime un documento JSON válido con `bomFormat: "CycloneDX"`, `specVersion: "1.5"` y el listado exacto con identificadores `purl` de cada librería empaquetada.

> **Trampa común:** Ejecutar `npm install` en CI en lugar de `npm ci` (permitiendo modificar el lockfile silenciosamente) o ignorar vulnerabilidades con `--force` sin documentar excepciones con fecha de expiración.

> **Si algo falla:**
> - **El escáner bloquea un PR por un CVE que aún no tiene parche oficial del mantenedor:** Evalúa primero si el vector vulnerable es alcanzable en tu app; si no existe parche, documenta una mitigación compensatoria temporal y filtra con `--ignore-unfixed` en Trivy solo tras revisión explícita.

> **Dudas frecuentes:**
> - *¿SAST y SCA hacen lo mismo?* No: SAST analiza tus archivos fuente buscando patrones inseguros propios (como SQL concatenado); SCA inspecciona librerías de terceros y versiones con CVEs publicados.

#### Ejercicio verificable 1
¿Qué ventaja operativa aporta conservar el SBOM de cada artefacto publicado frente a depender únicamente de escaneos puntuales en el momento del build?

**Respuesta esperada:** Permite saber al instante qué despliegues contienen una librería afectada cuando aparece un CVE nuevo meses después
</details>

### Tema 2: Rate limiting (Token Bucket), validación de payloads y hardening operativo de APIs · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- implementar un algoritmo **Token Bucket** para limitar ráfagas sin castigar tráfico legítimo;
- devolver respuestas **`429 Too Many Requests`** junto a la cabecera estándar **`Retry-After`**;
- aplicar límites de tamaño de body, timeouts de lectura y cabeceras mínimas para prevenir denegación de servicio a nivel de aplicación.

> **Antes de seguir:** La disponibilidad (la «A» de CIA) cae fácilmente cuando una sola IP puede pedir 5.000 búsquedas pesadas o subir un JSON de 500 MB para agotar la memoria RAM de tu proceso.

> **Problema real:** Un endpoint `/login` o `/exportar-pdf` carece de límite de tasa y tamaño de payload. Un script sencillo envía 300 peticiones por segundo o un JSON profundamente anidado, tumbando el servidor para todos los usuarios reales.

> **Modelo mental:** El algoritmo **Token Bucket** funciona como un cubo que recibe fichas a ritmo constante (por ejemplo, 2 fichas por segundo hasta un máximo de 10 fichas guardadas). Un usuario normal que hace 4 clics seguidos gasta 4 fichas acumuladas sin notar nada; un bot que dispara 100 peticiones en un segundo vacía el cubo al instante y recibe `429 Too Many Requests`.

#### Cómo funciona

```mermaid
flowchart LR
  Req["Petición entrante (clave: IP o userId)"] --> Refill["Recargar tokens según tiempo transcurrido (tope: capacity)"]
  Refill --> Has{"¿tokens >= 1?"}
  Has -->|"Sí"| Pass["Restar 1 token -> Procesar petición"]
  Has -->|"No"| Deny["Responder 429 + Retry-After: N segundos"]
```

1. **Claves de límite diferenciadas:** Limita por IP en endpoints anónimos (`/login`, `/recuperar`), y por `user_id` o `tenant_id` en endpoints autenticados para evitar que una oficina tras una misma IP pública bloquee a todo el equipo.
2. **Límites estrictos de entrada:** Define siempre tamaño máximo de cuerpo HTTP (ej. `100 KB` para JSON estándar), profundidad máxima de JSON y timeouts de solicitud.
3. **Ocultar huellas innecesarias:** Desactiva cabeceras informativas como `X-Powered-By`, devuelve errores genéricos sin *stack traces* al cliente y registra el detalle técnico únicamente en logs internos.

#### Glosario del tema
- **Token Bucket:** Algoritmo de control de tasa que acumula tokens a velocidad fija hasta una capacidad máxima, permitiendo pequeñas ráfagas y limitando tasas sostenidas excesivas.
- **`429 Too Many Requests`:** Código de estado HTTP estándar que indica al cliente que superó su cuota permitida, acompañado habitualmente de `Retry-After`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m7` · Archivo/entorno terminal en `~/labs/seguridad/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/seguridad/m7` · Ejecución: `node - << 'EOF'`.

Implementa un limitador Token Bucket completo en Node.js y simula una ráfaga que consume la capacidad inicial hasta disparar `429` + `Retry-After`:

```bash
node - << 'EOF'
class TokenBucket {
  constructor(capacity, refillPerSec) {
    this.capacity = capacity;
    this.refillPerSec = refillPerSec;
    this.buckets = new Map();
  }
  allow(key, nowMs = Date.now()) {
    const b = this.buckets.get(key) || { tokens: this.capacity, last: nowMs };
    const elapsed = Math.max(0, (nowMs - b.last) / 1000);
    b.tokens = Math.min(this.capacity, b.tokens + elapsed * this.refillPerSec);
    b.last = nowMs;
    if (b.tokens >= 1) {
      b.tokens -= 1;
      this.buckets.set(key, b);
      return { ok: true, remaining: Math.floor(b.tokens) };
    }
    this.buckets.set(key, b);
    const retryAfter = Math.ceil((1 - b.tokens) / this.refillPerSec);
    return { ok: false, status: 429, retryAfter };
  }
}

const limiter = new TokenBucket(3, 1);
for (let i = 1; i <= 5; i++) {
  console.log(`Intento ${i}:`, limiter.allow('ip:203.0.113.10', 1000));
}
console.log('Tras 1s:', limiter.allow('ip:203.0.113.10', 2000));
EOF
```

> **Salida esperada:** Los primeros 3 intentos devuelven `{ ok: true }`, los intentos 4 y 5 devuelven `{ ok: false, status: 429, retryAfter: 1 }`, y al pasar 1 segundo (`2000 ms`) vuelve a permitir una petición.

> **Trampa común:** Mantener los contadores de rate limiting en memoria local cuando tienes 5 réplicas tras un balanceador (cada instancia dejaría pasar su propia cuota) o confiar ciegamente en la cabecera `X-Forwarded-For` sin filtrar proxies de confianza.

> **Si algo falla:**
> - **Un atacante suplanta `X-Forwarded-For: 1.2.3.4` para evadir el bloqueo:** Configura tu proxy inverso (NGINX / Cloud LB) para sobrescribir o confiar únicamente en los saltos de red propios antes de leer la IP real del cliente.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre Token Bucket y Fixed Window?* Fixed Window sufre el problema de doble ráfaga en el cambio de minuto (`59s` y `01s`); Token Bucket suaviza la tasa manteniendo un máximo de ráfaga acotado.

#### Ejercicio verificable 2
¿Qué código HTTP y cabecera complementaria debe devolver una API cuando un cliente excede la cuota del limitador de tasa?

**Respuesta esperada:** 429 y Retry-After|429 Too Many Requests y Retry-After
</details>

### Tema 3: Respuesta a incidentes, logs de auditoría sin secretos y checklist OWASP ASVS · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diseñar un **Audit Log estructurado** libre de contraseñas, tokens y datos personales innecesarios;
- ejecutar las fases de **respuesta a incidentes** (detección, contención preservando evidencia, erradicación y postmortem);
- utilizar **OWASP ASVS** como estándar verificable de requisitos de seguridad antes de salir a producción.

> **Antes de seguir:** Cuando ocurre una intrusión real, la diferencia entre un susto controlado y una catástrofe suele depender de si tienes registros claros de quién hizo qué y un plan de acción ensayado antes del caos.

> **Problema real:** Tras detectar actividad sospechosa en un servidor, alguien reinicia o destruye el contenedor inmediatamente borrando la memoria volátil y los logs locales, o descubren que los propios archivos de log contenían cabeceras `Authorization: Bearer ...` y contraseñas en texto plano.

> **Modelo mental:** Los **logs de auditoría** son la caja negra de un avión: graban quién intentó entrar, qué acción ejecutó, desde qué IP y con qué resultado, pero jamás guardan contraseñas ni llaves maestras dentro. Y ante un accidente, primero aseguras a los pasajeros y preservas la caja negra (**contención + evidencia**) antes de limpiar la pista.

#### Cómo funciona

```mermaid
flowchart LR
  Det["1. Detección (Alerta de anomalía / SIEM)"] --> Cont["2. Contención: aislar red + revocar credenciales + snapshot"]
  Cont --> Erad["3. Erradicación: parchear causa raíz + rotar secretos"]
  Erad --> Post["4. Postmortem sin culpas + nuevas pruebas en CI"]
```

1. **Audit Logs seguros y redactados:** Registra eventos de seguridad (`login_failed`, `role_changed`, `secret_rotated`, `access_denied`) en JSON estructurado con `timestamp`, `actor_id`, `tenant_id`, `action`, `outcome` y `correlation_id`, enmascarando siempre `password`, `token`, `cookie` y `authorization`.
2. **Contención sin destruir evidencia:** Nunca mates ni borres un contenedor comprometido al instante si puedes aislarlo de red, capturar logs/memoria/imagen y revocar de inmediato sesiones y claves activas.
3. **OWASP ASVS (Application Security Verification Standard):** Adopta ASVS Nivel 1 (higiene web esencial) o Nivel 2 (apps con datos sensibles/APIs) como checklist objetivo de auditoría continua en tus PRs.

#### Glosario del tema
- **Audit Log:** Registro cronológico e inmutable (idealmente enviado fuera del host en *append-only*) de eventos críticos de autenticación, autorización y cambios administrativos.
- **OWASP ASVS:** Estándar abierto de OWASP que define controles de verificación concretos y testeables para arquitectura, autenticación, sesiones, acceso, criptografía y APIs.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m7` · Archivo/entorno terminal en `~/labs/seguridad/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/seguridad/m7` · Ejecución: `node - << 'EOF'`.

Implementa un registrador de Audit Log estructurado con redacción automática de campos sensibles y ejecuta una validación automática tipo checklist OWASP ASVS sobre eventos de prueba:

```bash
node - << 'EOF'
const CAMPOS_SENSIBLES = new Set(['password', 'token', 'authorization', 'secret', 'cookie']);

function redactar(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const limpio = {};
  for (const [k, v] of Object.entries(obj)) {
    limpio[k] = CAMPOS_SENSIBLES.has(k.toLowerCase()) ? '[REDACTED]' : (typeof v === 'object' ? redactar(v) : v);
  }
  return limpio;
}

function auditLog(evento, actor, detalle) {
  return JSON.stringify({
    ts: new Date().toISOString(),
    event: evento,
    actorId: actor.id,
    tenantId: actor.tenant,
    detail: redactar(detalle),
  });
}

const salida = auditLog('AUTH_TOKEN_REFRESH', { id: 'usr_9', tenant: 'acme' }, {
  ip: '198.51.100.4',
  authorization: 'Bearer eyJhbGciOiJFZERTQSJ9.secret',
  password: 'MiPassword123',
});
console.log(salida);
EOF
```

> **Salida esperada:** Imprime una línea JSON estructurada donde `authorization` y `password` aparecen sustituidos por `"[REDACTED]"` mientras se conservan `ts`, `event`, `actorId`, `tenantId` e `ip`.

> **Trampa común:** Registrar el objeto `req` o `process.env` completo cuando ocurre una excepción no controlada (`logger.error(err)`), volcando tokens de sesión o cadenas de conexión con contraseña directamente a los logs.

> **Si algo falla:**
> - **Un ataque logra modificar logs locales en el mismo servidor vulnerado:** Envía los logs de auditoría en tiempo real por flujo saliente hacia un destino centralizado externo de solo escritura (*append-only*) fuera del host de la aplicación.

> **Dudas frecuentes:**
> - *¿Por qué usar OWASP ASVS si ya existe el OWASP Top 10?* El Top 10 es una lista de concienciación sobre los riesgos más frecuentes; **ASVS** es una lista técnica detallada de requisitos verificables diseñada para ingenieros y auditores.

#### Ejercicio verificable 3
Al detectar un posible compromiso en un contenedor de producción, ¿qué debes hacer ANTES de destruirlo o reiniciarlo?

**Respuesta esperada:** Aislarlo de la red, preservar evidencia (logs/snapshot) y revocar credenciales/sesiones
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra la ruta completa de seguridad verificando en tu servicio o proyecto piloto:
1. Que existe un `SBOM` CycloneDX reproducible y un paso de escaneo SCA en tu flujo de integración continua.
2. Que tus endpoints públicos aplican rate limiting con respuesta `429` + `Retry-After` y topes de tamaño de payload.
3. Que tus logs de auditoría redactan automáticamente credenciales/tokens y cuentas con un runbook documentado de contención más checklist OWASP ASVS.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Pipeline de auditoría SBOM/SCA, API endurecida con rate limiting y runbook operativo OWASP ASVS* cierras el proyecto integral **Auditoría de seguridad de una API web** en `~/labs/seguridad`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
