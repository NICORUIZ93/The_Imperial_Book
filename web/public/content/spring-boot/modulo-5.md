# Módulo 5: Spring Security en aplicaciones reales

> Aprende a construir seguridad defendible desde cero: cadena moderna con `SecurityFilterChain`, validación de JWT en Resource Server, cuándo proteger contra CSRF y configurar CORS sin abrir brechas, mitigación de SSRF por allowlist y un flujo de login limpio sin filtrar secretos.

## Aprende construyendo

### Tema 1: SecurityFilterChain moderno · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- configurar reglas HTTP mediante un bean `@Bean SecurityFilterChain` sin heredar clases deprecadas;
- aplicar el principio de **denegación por defecto** (*default deny*) ordenando rutas específicas antes de `.anyRequest().authenticated()`;
- evitar aperturas accidentales con `permitAll()`.

**Conceptos clave:** `SecurityFilterChain`, `HttpSecurity`, `authorizeHttpRequests`, `default deny`

> **Problema real:** Un desarrollador copia un snippet donde `anyRequest().permitAll()` aparece antes o en lugar de `authenticated()`, o abre `/actuator/**` entero sin querer, dejando expuestas todas las variables de entorno en producción.

> **Modelo mental:** `SecurityFilterChain` es una serie de controles de seguridad en la puerta de acceso evaluados en orden estricto de arriba abajo: la primera regla que coincide decide si entras directo, te piden credenciales (`401`) o te niegan el acceso (`403`).

#### Glosario del tema

**SecurityFilterChain**
- **Definición técnica:** Bean declarativo de Spring Security 6+ que define el pipeline de filtros de seguridad, reglas de autorización por ruta y mecanismos de autenticación sobre `HttpSecurity`.
- **En palabras sencillas:** La configuración en código que decide quién puede entrar a cada ruta y cómo debe demostrar su identidad.
- **Dónde se rompe la comparación:** Poner reglas generales (`anyRequest()`) antes de reglas específicas produce error de configuración al arrancar o anula restricciones específicas.
- **Ejemplo:** `.authorizeHttpRequests(auth -> auth.requestMatchers("/public/**").permitAll().anyRequest().authenticated())`.
- **Error típico:** Copiar `.anyRequest().permitAll()` durante pruebas locales y olvidarlo al pasar a producción.

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  R["Request HTTP"] --> F["SecurityFilterChain (en orden)"]
  F -->|"Autenticado y autorizado"| C["Controller"]
  F -->|"Sin credenciales"| U["401 Unauthorized"]
  F -->|"Sin rol suficiente"| P["403 Forbidden"]
```

```java
@Bean
SecurityFilterChain security(HttpSecurity http) throws Exception {
  return http
    .authorizeHttpRequests(auth -> auth
      .requestMatchers("/public/**").permitAll()
      .anyRequest().authenticated())
    .httpBasic(Customizer.withDefaults())
    .build();
}
```

> **Trampa común:** Revisa siempre la última regla de `authorizeHttpRequests`: debe cerrar con `.anyRequest().authenticated()` o `.denyAll()`, nunca con `.permitAll()`.

#### Checkpoint 1.1
¿Qué código HTTP devuelve una ruta autenticada si el usuario SÍ inició sesión pero NO tiene el rol requerido?

Respuesta: `403 Forbidden` (`401` significa no autenticado; `403` significa autenticado pero sin permiso).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Declara tu cadena por defecto cerrada
En una app con `spring-boot-starter-security`, define únicamente `/public/**` y `/actuator/health` como permitidos y cierra con `.anyRequest().authenticated()`.

#### Ejercicio verificable 1
Intermedio. ¿Qué método final de `authorizeHttpRequests` cierra cualquier ruta no listada exigiendo que el usuario esté autenticado?

<details>
<summary>Ver solución comentada</summary>

`.anyRequest().authenticated()` implementa denegación por defecto para usuarios anónimos en todas las rutas no autorizadas explícitamente.

</details>

**Respuesta esperada:** authenticated()

</details>

### Tema 2: JWT Resource Server y autorización por rol · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- configurar un *OAuth2 Resource Server* con validación automática de firma, expiración e `issuer`;
- mapear *claims* de roles hacia `GrantedAuthority` en Spring Security;
- distinguir entre validar un token firmado y confiar ciegamente en su contenido sin verificar firma.

**Conceptos clave:** `JWT`, `OAuth2 Resource Server`, `claims`, `exp / iss`

> **Problema real:** Un servicio parsea el cuerpo Base64 del JWT a mano sin verificar firma criptográfica ni fecha `exp`. Cualquier atacante edita el JSON poniendo `"role": "ADMIN"` y entra como administrador.

> **Modelo mental:** Un JWT tiene tres partes separadas por puntos (`header.payload.firma`): el payload es visible para cualquiera, solo la **firma criptográfica verificada** contra las llaves del emisor (`issuer` / JWKS) garantiza que nadie alteró los permisos ni venció el plazo.

#### ► CÓMO FUNCIONA

```java
http.oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()));
```

Con `spring.security.oauth2.resourceserver.jwt.issuer-uri`, Spring Security descarga las llaves públicas del emisor, valida firma criptográfica, vigencia temporal (`exp`/`nbf`) e `iss` en cada petición entrante.

> **Trampa común:** Nunca emitas JWTs con expiración de meses sin estrategia de refresh/revocación, ni guardes secretos/contraseñas dentro de los claims del token (es Base64 legible, no está cifrado por defecto).

#### Checkpoint 2.1
¿Un JWT estándar está cifrado o únicamente firmado en Base64URL?

Respuesta: Está únicamente **firmado** (su payload en Base64URL puede leerse sin clave secreta, aunque no puede falsificarse sin la clave privada).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Activa Resource Server JWT
Agrega `spring-boot-starter-oauth2-resource-server`, configura `oauth2ResourceServer(o -> o.jwt(...))` y usa claves de prueba generadas en local (nunca secretos reales en código).

#### Ejercicio verificable 2
Intermedio. ¿Qué método en `HttpSecurity` configura Spring Security para validar tokens JWT entrantes en un servicio stateless?

<details>
<summary>Ver solución comentada</summary>

`oauth2ResourceServer(...)` habilita el filtro que extrae el Bearer token, valida firma y vigencia, y construye el contexto `Authentication`.

</details>

**Respuesta esperada:** oauth2ResourceServer

</details>

### Tema 3: CORS y CSRF según tu arquitectura · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar qué protege **CORS** (política de origen del navegador) frente a **CSRF** (peticiones forjadas con cookies de sesión);
- decidir correctamente cuándo mantener CSRF activo y cuándo puede deshabilitarse con seguridad;
- evitar configuraciones inseguras como `allowedOrigins("*")` junto con `allowCredentials(true)`.

**Conceptos clave:** `CORS`, `CSRF`, `cookies de sesión`, `Bearer stateless`

> **Problema real:** Al conectar un frontend en `localhost:4200` con Spring en `localhost:8080`, el navegador bloquea la llamada por CORS; el programador busca rápido en internet y deshabilita CSRF y abre CORS a `*` con credenciales.

> **Modelo mental:** **CORS** es la lista de invitados permitidos que el navegador consulta antes de entregar datos de tu API a otra web. **CSRF** evita que otra web maliciosa aproveche tus **cookies automáticas** para enviar órdenes en tu nombre sin que lo notes.

#### ► CÓMO FUNCIONA

```mermaid
flowchart TD
  A["¿Autenticas con Cookie automática de sesión?"] -->|"Sí"| C["Mantén CSRF activo"]
  A -->|"No: solo header Authorization Bearer explícito"| D["API stateless: CSRF suele deshabilitarse"]
```

> **Trampa común:** Nunca deshabilites CSRF si tu aplicación guarda la sesión o el JWT dentro de una cookie HTTP; los navegadores envían cookies automáticamente incluso desde sitios externos.

#### Checkpoint 3.1
Si tu API usa autenticación con cookies de sesión en el navegador, ¿debes desactivar la protección CSRF?

Respuesta: No; debes mantenerla activa (por ejemplo con token CSRF legible por tu SPA o cookie `SameSite=Strict/Lax` + verificación).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Configura CORS con orígenes explícitos
Declara explícitamente `allowedOrigins(List.of("http://localhost:4200"))` en tu `CorsConfigurationSource`, evitando comodines `*` cuando hay credenciales.

#### Ejercicio verificable 3
Intermedio. ¿Qué ataque ocurre cuando un sitio externo logra que el navegador de la víctima envíe una petición autenticada automáticamente mediante sus cookies de sesión?

<details>
<summary>Ver solución comentada</summary>

**CSRF** (*Cross-Site Request Forgery*) explota el envío automático de cookies por el navegador cuando no existe token anti-CSRF o restricción adecuada.

</details>

**Respuesta esperada:** CSRF

</details>

### Tema 4: Mitigar SSRF en clientes HTTP del servidor · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- detectar vulnerabilidades **SSRF** (*Server-Side Request Forgery*) cuando un endpoint acepta URLs externas;
- validar esquema (`https`), host permitido (*allowlist*) y bloquear rangos IP internos/metadatos (`169.254.169.254`);
- probar una función base de filtrado URL con Java puro.

**Conceptos clave:** `SSRF`, `allowlist`, `metadata endpoint`, `redirecciones`

> **Problema real:** Un webhook o importador acepta un parámetro `?url=...` y el servidor hace `GET` directo. Un atacante envía `http://169.254.169.254/latest/meta-data/` y roba las credenciales IAM de tu instancia cloud.

> **Modelo mental:** Sin validación SSRF, conviertes tu propio servidor en un proxy interno que obedece órdenes hacia la red privada detrás del firewall.

#### ► CÓMO FUNCIONA

```java
import java.net.URI;
import java.util.Set;

public class DemoSsrf {
  static boolean ok(String raw) {
    URI u = URI.create(raw);
    return "https".equals(u.getScheme()) && Set.of("api.academia.test").contains(u.getHost());
  }

  public static void main(String[] args) {
    System.out.println(ok("https://api.academia.test/x"));
    System.out.println(ok("http://169.254.169.254/"));
  }
}
```

> **Trampa común:** Validar solo el string de URL no basta si el atacante usa un dominio propio cuyo DNS resuelve a `127.0.0.1` o si tu cliente HTTP sigue redirecciones `302` hacia IPs internas; bloquea redirects automáticos y valida la IP resuelta final.

#### Checkpoint 4.1
¿Qué IP especial en proveedores cloud (`AWS`, `GCP`, `Azure`) suele ser el primer objetivo de un ataque SSRF?

Respuesta: `169.254.169.254` (servicio de metadatos link-local de la instancia).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta el validador mínimo en Java
```bash
javac DemoSsrf.java
java DemoSsrf
```

```text
true
false
```

#### Ejercicio verificable 4
Avanzado. ¿Cómo se llama la vulnerabilidad donde un atacante induce a tu servidor a hacer peticiones HTTP hacia servicios internos o `169.254.169.254`?

<details>
<summary>Ver solución comentada</summary>

**SSRF** (*Server-Side Request Forgery*) ocurre cuando el servidor realiza peticiones controladas total o parcialmente por una entrada no confiable sin allowlist ni bloqueo de red interna.

</details>

**Respuesta esperada:** SSRF

</details>

### Tema 5: Flujo completo de login sin filtrar secretos · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- seguir de extremo a extremo el intercambio `/api/auth/login` → emisión de JWT → petición autenticada a `/api/guias`;
- proteger contraseñas con hashing adaptativo (`BCrypt` / `Argon2`) y nunca en texto plano;
- evitar fugas de tokens o credenciales en logs de servidor y trazas HTTP.

**Conceptos clave:** `BCrypt`, `Bearer token`, `redacción de logs`, `HTTPS`

#### ► CÓMO FUNCIONA

```mermaid
sequenceDiagram
  participant U as Cliente
  participant A as POST /api/auth/login
  participant R as GET /api/guias
  U->>A: Credenciales (HTTPS)
  A-->>U: JWT de vida corta
  U->>R: Authorization: Bearer token
  R-->>U: 200 OK (recurso protegido)
```

> **Trampa común:** Imprimir encabezados completos (`Authorization`) o cuerpos de login en `DEBUG` expone tokens activos y contraseñas en texto claro en los agregadores de logs.

#### Checkpoint 5.1
¿Por qué nunca debes guardar contraseñas con SHA-256 directo en lugar de BCrypt o Argon2?

Respuesta: Porque SHA-256 está diseñado para ser rapidísimo (miles de millones de intentos/seg en GPU), mientras que BCrypt/Argon2 introducen factor de costo lento y sal única por usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Verifica la política antes de desplegar
Confirma: `PasswordEncoder` basado en `BCryptPasswordEncoder`, HTTPS en tránsito, logs sin `Authorization`/passwords y TTL acotado en tokens.

#### Resumen
- `SecurityFilterChain` con reglas específicas arriba y cierre autenticado abajo.
- Resource Server valida firma, emisor y expiración de JWT antes de entrar al controlador.
- Mantén CSRF con cookies, restringe orígenes CORS y aplica allowlist + control IP frente a SSRF.

#### Ejercicio verificable 5
Avanzado. ¿Qué clase estándar de Spring Security implementa hashing lento con sal aleatoria para almacenar contraseñas de forma segura?

<details>
<summary>Ver solución comentada</summary>

`BCryptPasswordEncoder` (o `Argon2PasswordEncoder`) añade sal aleatoria única y factor de coste configurable contra ataques por fuerza bruta.

</details>

**Respuesta esperada:** BCryptPasswordEncoder

#### En el trabajo
Revisar `SecurityFilterChain`, configuraciones CORS/CSRF y logs en cada auditoría evita el tipo de fallos críticos que ocurren cuando la seguridad se deja «para el final».

</details>
