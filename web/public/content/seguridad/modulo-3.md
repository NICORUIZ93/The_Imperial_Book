# Módulo 3: Autorización granular, prevención de IDOR/BOLA y endurecimiento de APIs

> Cierra la vulnerabilidad número uno en APIs modernas (BOLA / IDOR) aplicando comprobación de propiedad en cada consulta, diseña modelos RBAC y ABAC claros, limita abusos con *Rate Limiting* y endurece cabeceras HTTP frente a inyección y SSRF.

## Aprende construyendo

### Tema 1: Autorización RBAC/ABAC y erradicación de IDOR / BOLA · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir autenticación (*quién eres*), autorización gruesa (**RBAC**) y autorización por atributos (**ABAC**);
- prevenir *Broken Object Level Authorization* (BOLA / IDOR) desde la capa de repositorio y consulta SQL;
- probar sistemáticamente cada endpoint sensible con pruebas de acceso cruzado entre inquilinos (*cross-tenant tests*).

> **Problema real:** el endpoint `GET /api/facturas/1042` verifica que tengas un JWT válido con rol `CLIENTE`, pero ejecuta `SELECT * FROM facturas WHERE id = 1042` sin incluir `AND cuenta_id = :authCuentaId`; cambiando un número en la URL cualquier usuario descarga facturas de toda la empresa.

> **Modelo mental:** verificar un rol en el middleware nunca basta para proteger un recurso individual. Toda operación sobre datos privados debe llevar implícito el filtro del dueño o inquilino (`owner_id` / `tenant_id`) dentro de la propia consulta a la base de datos.

#### Cómo funciona

```mermaid
flowchart LR
  Req["GET /facturas/:id (usuario B)"] --> AuthN["1. JWT válido (usuario B)"]
  AuthN --> RBAC["2. Rol CLIENTE permitido"]
  RBAC --> Repo["3. SQL WHERE id = :id AND tenant_id = :tenantB"]
  Repo -->|"0 filas"| Den["404 / 403 consistente (cero fuga)"]
```

Una petición `GET /facturas/:id` del usuario B supera la autenticación del **JWT** y el permiso grueso **RBAC** (`CLIENTE`), pero esos dos filtros todavía no prueban que la factura le pertenezca. La barrera real contra **BOLA/IDOR** vive en el repositorio, que inyecta el contexto autenticado directo en la consulta: `WHERE id = :id AND tenant_id = :tenantB`. Si el identificador corresponde a otro inquilino, la base devuelve `0` filas y la API responde un `404` uniforme, bloqueando tanto la lectura indebida como la enumeración de IDs ajenos.

#### Glosario del tema
- **BOLA / IDOR:** vulnerabilidad crítica en la que una API confía en un identificador proporcionado por el usuario (`id`, `uuid`, nombre de archivo) sin verificar que el sujeto autenticado tenga permisos sobre ese objeto específico.
- **ABAC (Attribute-Based Access Control):** modelo de autorización que decide en función de atributos del sujeto, recurso y entorno (por ejemplo `recurso.tenantId === usuario.tenantId && recurso.estado !== 'CERRADO'`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Implementa una regla centralizada de políticas ABAC y consultas SQL acotadas al contexto autenticado:

```ts
export interface ContextoActor {
  userId: string;
  tenantId: string;
  roles: ReadonlyArray<'ADMIN' | 'EDITOR' | 'LECTOR'>;
}

export interface RecursoFactura {
  id: string;
  tenantId: string;
  ownerId: string;
}

export function puedeLeerFactura(actor: ContextoActor, factura: RecursoFactura): boolean {
  if (actor.tenantId !== factura.tenantId) return false;
  if (actor.roles.includes('ADMIN')) return true;
  return factura.ownerId === actor.userId;
}
```

> **Trampa común:** devolver `403 Forbidden` cuando el ID existe en otro tenant y `404 Not Found` cuando el ID no existe. Esa diferencia permite enumerar si existen registros privados de otros clientes; responde `404` uniforme cuando la consulta acotada por `tenant_id` no devuelve filas.

#### Ejercicio verificable 1
¿Cuál es el nombre oficial en el OWASP API Security Top 10 de la vulnerabilidad donde un usuario accede a registros ajenos manipulando el identificador de objeto en la petición?

**Respuesta esperada:** BOLA|Broken Object Level Authorization|IDOR
</details>

### Tema 2: Prevención de SSRF, Mass Assignment y validación de límites · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- bloquear *Server-Side Request Forgery* (SSRF) validando esquema HTTPS, lista de permisos y resolviendo IPs privadas (`169.254.169.254`, RFC1918);
- eliminar *Mass Assignment* usando DTOs explícitos en lugar de pasar `req.body` directo al ORM;
- establecer límites de tamaño de payload, paginación máxima y timeouts por petición.

> **Problema real:** una funcionalidad de "importar avatar desde URL" acepta cualquier dirección; un atacante pasa `http://169.254.169.254/latest/meta-data/iam/security-credentials/` y el servidor le devuelve las credenciales temporales de AWS directamente en la respuesta.

> **Modelo mental:** nunca trates una entrada del usuario como segura por simplemente validar una regex de dominio. En SSRF un dominio público puede resolver por DNS a `127.0.0.1` (*DNS rebinding*); resuelve la IP, bloquea rangos privados/link-local y deshabilita redirecciones automáticas.

#### Cómo funciona

```mermaid
flowchart LR
  URL["URL usuario"] --> Parse{"¿https:// + sin userinfo?"}
  Parse -->|"Sí"| DNS["Resolver IP y rechazar 10/8, 172.16/12, 192.168/16, 169.254/16, ::1"]
  DNS -->|"IP pública válida"| Fetch["Fetch sin redirects + timeout 3s"]
```

1. Cada URL suministrada por un usuario pasa primero por un parseo estricto que exige esquema `https://` y rechaza credenciales incrustadas (`userinfo`) usadas para confundir validadores de host.
2. En seguida se resuelve el DNS a su dirección IP real y se descartan rangos privados RFC1918 (`10/8`, `172.16/12`, `192.168/16`), loopback (`::1`) y el bloque link-local `169.254/16` donde viven los metadatos cloud.
3. Solo si la IP es pública se ejecuta el `fetch` con **redirecciones deshabilitadas** y `timeout` de `3s`, impidiendo que un `302` malicioso o *DNS rebinding* desvíe el servidor hacia la red interna (**SSRF**).

#### Glosario del tema
- **SSRF (Server-Side Request Forgery):** fallo que permite a un atacante forzar al servidor a realizar peticiones HTTP hacia red interna o servicios de metadatos cloud.
- **Mass Assignment:** vulnerabilidad por enlazar directamente propiedades JSON enviadas por el cliente sobre modelos internos (pudiendo sobrescribir `role: "admin"` o `balance: 99999`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Construye un filtro estricto de direcciones IP prohibidas antes de permitir tráfico saliente iniciado por usuarios:

```ts
export function esIpPrivadaOReservada(ip: string): boolean {
  if (ip === '127.0.0.1' || ip === '::1' || ip === '0.0.0.0') return true;
  if (ip.startsWith('10.') || ip.startsWith('192.168.') || ip.startsWith('169.254.')) return true;
  const octetos = ip.split('.').map(Number);
  if (octetos.length === 4 && octetos[0] === 172 && octetos[1] >= 16 && octetos[1] <= 31) {
    return true;
  }
  return ip.toLowerCase().startsWith('fc') || ip.toLowerCase().startsWith('fd') || ip.toLowerCase().startsWith('fe80:');
}
```

> **Trampa común:** comprobar solo `url.includes('localhost')` o validar el hostname antes de seguir redirecciones HTTP `302`. Un servidor externo controlado por el atacante responde `302 Location: http://169.254.169.254/...` y el cliente HTTP sigue la redirección automáticamente.

#### Ejercicio verificable 2
¿Qué dirección IP especial link-local suelen explotar los ataques SSRF en proveedores cloud (como AWS/GCP/Azure) para extraer tokens temporales del servicio de metadatos?

**Respuesta esperada:** 169.254.169.254
</details>

### Tema 3: Rate Limiting, cabeceras HTTP defensivas y Content Security Policy · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diferenciar *Fixed Window*, *Sliding Window* y *Token Bucket* para proteger login, OTP y endpoints caros;
- configurar cabeceras de defensa en profundidad (`Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`);
- redactar una política `Content-Security-Policy` estricta basada en `nonce` sin `'unsafe-inline'`.

> **Problema real:** el formulario `/api/login` no tiene límite por IP ni cuenta; un script realiza 40 000 intentos por minuto con contraseñas filtradas (*credential stuffing*), tumbando la CPU del servicio de hashing bcrypt y comprometiendo cuentas con claves débiles.

> **Modelo mental:** el *Rate Limiting* protege tanto disponibilidad como confidencialidad en flujos críticos (autenticación, recuperación de contraseña, envío de SMS), mientras las cabeceras de seguridad instruyen al navegador del usuario sobre exactamente qué orígenes de scripts y marcos puede ejecutar.

#### Cómo funciona

```mermaid
flowchart LR
  Req["Request cliente"] --> Lim{"Token Bucket (IP + Usuario)"}
  Lim -->|"Quedan tokens"| API["Procesar y responder con HSTS + CSP nonce"]
  Lim -->|"0 tokens"| R429["HTTP 429 + Retry-After"]
```

Cada petición entrante descuenta una ficha de un **Token Bucket** identificado por IP confiable y usuario, permitiendo ráfagas breves mientras acota la tasa sostenida. Si el cubo llega a `0` tokens, el borde corta el paso con `HTTP 429` y la cabecera `Retry-After`, frenando ataques de *credential stuffing* antes de saturar el hashing de contraseñas. Cuando sí hay saldo, la API procesa la solicitud y devuelve cabeceras defensivas (`Strict-Transport-Security` y `Content-Security-Policy` con `nonce`) que bloquean degradaciones de protocolo y scripts **XSS** inyectados en el navegador.

#### Glosario del tema
- **Token Bucket:** algoritmo de limitación de tasa que permite ráfagas cortas hasta un máximo de capacidad mientras recarga tokens a tasa constante.
- **CSP (Content Security Policy):** cabecera HTTP que restringe desde dónde puede cargarse y ejecutarse código JavaScript, estilos o frames en el navegador, mitigando el impacto de XSS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Implementa un limitador Token Bucket en memoria (adaptable a Redis con Lua) y la plantilla básica de cabeceras seguras:

```ts
export class TokenBucket {
  private tokens: number;
  private ultimaRecarga = Date.now();

  constructor(private readonly capacidad: number, private readonly recargaPorSeg: number) {
    this.tokens = capacidad;
  }

  consumir(): boolean {
    const ahora = Date.now();
    const transcurridoSeg = (ahora - this.ultimaRecarga) / 1000;
    this.tokens = Math.min(this.capacidad, this.tokens + transcurridoSeg * this.recargaPorSeg);
    this.ultimaRecarga = ahora;
    if (this.tokens < 1) return false;
    this.tokens -= 1;
    return true;
  }
}

export function cabecerasSeguras(nonce: string): Record<string, string> {
  return {
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': `default-src 'self'; script-src 'self' 'nonce-${nonce}'; object-src 'none'; frame-ancestors 'none'`,
  };
}
```

> **Trampa común:** configurar `X-Rate-Limit` leyendo ciegamente el encabezado HTTP `X-Forwarded-For` enviado por el usuario cuando no hay un proxy confiable limpiándolo. El atacante simplemente cambia `X-Forwarded-For: 1.2.3.4` en cada intento y evade por completo el bloqueo.

#### Ejercicio verificable 3
¿Qué código de estado HTTP y cabecera estándar debe devolver una API cuando el cliente excede la cuota de peticiones del *rate limiter*?

**Respuesta esperada:** 429 y Retry-After|429 Retry-After
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Audita un servicio backend existente o de ejemplo añadiendo pruebas negativas de seguridad:
- Escribe un test *cross-tenant* que compruebe que el usuario A recibe `404`/`403` al consultar o modificar recursos del usuario B;
- Verifica que la función de fetch de URLs externas bloquea `127.0.0.1` y `169.254.169.254`;
- Comprueba que el endpoint crítico devuelve `429` + `Retry-After` al superar el límite del `TokenBucket`.
