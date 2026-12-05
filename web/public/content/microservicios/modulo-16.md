# Módulo 16 · Seguridad en microservicios de Tienda Aurora

La seguridad en microservicios no es un paso posterior ni basta con poner un candado en el perímetro externo. Cada petición cruza redes, pasarelas e identidades; asumir confianza ciega "por estar dentro de la red privada" es la antesala de incidentes graves. Este módulo construye **defensa en profundidad**: **Spring Security `SecurityFilterChain`** stateless con principio *deny-by-default*, validación criptográfica de **JWT / OAuth2 / OIDC**, autorización **RBAC + Ownership (BOLA prevention)** y **Zero-Trust / mTLS**, además de **Vault, SBOM y escaneo CVE** en CI.

## Objetivos del módulo

- Configurar una `SecurityFilterChain` stateless explícita con principio *deny-by-default* en Spring Security 6+.
- Validar firma, algoritmo permitido, `iss`, `aud` y `exp` sobre JWT mediante OAuth2 Resource Server + JWKS sin aceptar `alg=none`.
- Separar **Autenticación (AuthN)** de **Autorización por rol y propiedad del recurso (AuthZ / BOLA)** y blindar tráfico interno con **mTLS / Zero-Trust**.
- Inyectar secretos dinámicos fuera de Git (Vault / Secret Manager) y bloquear CVEs críticos en CI mediante SBOM.

## Proyecto base: `tienda-aurora-security`

```text
tienda-aurora-security/
├── build.gradle.kts        # spring-boot-starter-security + oauth2-resource-server
├── docker-compose.yml      # keycloak:26.0 (IdP local)
└── src/main/resources/application.yml
```

## Aprende construyendo

### Tema 1: `SecurityFilterChain` con principio *deny-by-default* · Intermedio · 150 min

> **Problema real:** Un desarrollador deshabilita seguridad temporalmente durante una prueba o deja `anyRequest().permitAll()`, alguien olvida un nuevo endpoint administrativo sin proteger y los atacantes ejecutan mutaciones directamente vía `curl`.

> **Modelo mental:** La `SecurityFilterChain` es el circuito de aduanas de un edificio seguro: define explícitamente qué rutas públicas existen (`/actuator/health/liveness`, `/actuator/health/readiness`) y cierra cualquier otra ruta con **`.anyRequest().denyAll()`** o `.authenticated()`. La interfaz de usuario jamás protege nada; la seguridad real vive en backend.

<details>
<summary>Capa 1: Versión esencial — FilterChain stateless en Spring Security</summary>

```java
@Configuration
@EnableMethodSecurity
public class SecurityConfig {
  @Bean
  SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
        .csrf(csrf -> csrf.disable()) // API REST stateless con Bearer JWT (sin cookies de sesión)
        .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/actuator/health/**").permitAll()
            .requestMatchers("/api/orders/**").authenticated()
            .anyRequest().denyAll())
        .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))
        .build();
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Pruebas automáticas de seguridad</summary>

1. Cubre todos tus endpoints críticos con **`@WebMvcTest` + `spring-security-test`**: verifica explícitamente `401 Unauthorized` sin token, `403 Forbidden` con rol insuficiente y `200/201` autorizado.
2. Ten cuidado con `/actuator/**`: permite solo `/actuator/health/**` (si expones métricas Prometheus, protégalas en red interna o mediante puerto `management.server.port` separado no expuesto al Ingress público).

</details>

> **Trampa común:** Usar `permitAll()` en `/actuator/**` o configurar `.anyRequest().permitAll()` al final de reglas para "evitar problemas de rutas nuevas", dejando endpoints olvidados abiertos en producción.

#### Glosario del tema

- **`SecurityFilterChain`**: cadena ordenada de filtros Servlet que intercepta peticiones antes de llegar al `DispatcherServlet` para autenticar, autorizar y proteger cabeceras.
- **Deny-by-default**: principio donde todo endpoint no autorizado explícitamente queda bloqueado (`.anyRequest().denyAll()`).

#### Ejercicio verificable

¿Por qué es aceptable `.csrf(csrf -> csrf.disable())` en una API REST pura consumida mediante cabecera `Authorization: Bearer <jwt>` y jamás en aplicaciones basadas en cookies de sesión?

<details>
<summary>Ver solución comentada</summary>

Los navegadores adjuntan cookies automáticamente en peticiones cross-site (origen de CSRF), pero nunca adjuntan automáticamente cabeceras custom `Authorization: Bearer ...`. Si tu API usa cookies `HttpOnly` para autenticación, desactivar CSRF es una vulnerabilidad crítica.

</details>

---

### Tema 2: JWT criptográfico, JWKS y OAuth2/OIDC · Avanzado · 180 min

> **Problema real:** Una API decodifica el payload Base64 del JWT sin validar firma criptográfica ni `aud`/`exp`: un atacante edita `"role": "ADMIN"` en el JSON y entra sin conocer la clave privada del proveedor de identidad.

> **Modelo mental:** Decodificar Base64 no es validar un JWT. Un **Access Token JWT** válido debe superar cinco pruebas estrictas contra la clave pública (**JWKS**) de tu IdP (Keycloak/Auth0/Entra): (1) firma criptográfica válida con algoritmo asimétrico esperado (RS256/ES256, nunca `alg=none`), (2) emisor **`iss`** exacto, (3) audiencia **`aud`** para este microservicio, (4) **`exp`** vigente y (5) no confiar nunca en claims arbitrarios sin firmar.

<details>
<summary>Capa 1: Versión esencial — Simulación de validación completa de claims</summary>

```java
import java.util.*;

public class JwtClaimsValidator {
  static boolean valid(Map<String, Object> claims, String expectedIssuer, String expectedAudience, long nowEpoch) {
    return expectedIssuer.equals(claims.get("iss"))
        && expectedAudience.equals(claims.get("aud"))
        && ((Number) claims.get("exp")).longValue() > nowEpoch;
  }

  public static void main(String[] args) {
    System.out.println("valid=" + valid(Map.of("iss", "https://idp.aurora", "aud", "orders-api", "exp", 2000L),
        "https://idp.aurora", "orders-api", 1000L));
    System.out.println("wrong-aud=" + valid(Map.of("iss", "https://idp.aurora", "aud", "billing-api", "exp", 2000L),
        "https://idp.aurora", "orders-api", 1000L));
  }
}
```

En Spring Security Resource Server, configurar `spring.security.oauth2.resourceserver.jwt.issuer-uri` descarga automáticamente el endpoint `.well-known/openid-configuration` + claves rotatorias JWKS y valida firma y `iss`/`exp` automáticamente; añade un `JwtValidator` compuesto para exigir `aud = "orders-api"`.

</details>

<details>
<summary>Capa 2: Profundización profesional — Tokens opacos/corta vida vs datos sensibles en JWT</summary>

1. **Nunca metas contraseñas ni PII sensible dentro de los claims JWT**: el cuerpo es simplemente Base64URL legible por cualquiera que intercepte el token en un log proxy o navegador.
2. Mantén **Access Tokens de vida corta** (5–15 min) con **Refresh Tokens rotatorios** revocables, y configura validación de audiencia (`aud`) para impedir que un token emitido para `analytics-api` sea reutilizado contra `payments-api`.

</details>

> **Trampa común:** Olvidar validar el claim **`aud` (audience)** aceptando cualquier token emitido por el IdP aunque pertenezca a otro cliente o microservicio distinto dentro de la misma organización.

#### Glosario del tema

- **JWKS (JSON Web Key Set)**: endpoint JSON estándar del proveedor de identidad que publica claves públicas para verificar firmas JWT permitiendo rotación sin downtime.
- **OAuth2 vs OIDC**: OAuth2 delega autorización (Access Token / scopes); OpenID Connect (OIDC) añade capa de identidad autenticada sobre OAuth2 (ID Token / UserInfo).

#### Ejercicio verificable

¿Por qué un microservice Backend actúa como *OAuth2 Resource Server* validando Access Tokens y jamás debe guardar secretos en el frontend SPA para pedir tokens?

<details>
<summary>Ver solución comentada</summary>

Cualquier secreto almacenado en código cliente (JavaScript SPA o app móvil) es público e extraíble. Los clientes públicos usan flujo **Authorization Code + PKCE**, mientras los microservicios backend verifican de forma stateless la firma de los Access Tokens entrantes.

</details>

---

### Tema 3: RBAC, Ownership (BOLA) y Zero-Trust / mTLS · Avanzado · 150 min

> **Problema real:** Un usuario autenticado con rol `USER` consulta `GET /api/orders/987` cambiando el ID en la URL y descarga pedidos de otro cliente (**BOLA / IDOR**, #1 del OWASP API Security Top 10); además un servicio interno falso dentro de la VPC invoca endpoints internos sin cifrado ni identidad mutua.

> **Modelo mental:** Seguridad robusta combina tres anillos: **RBAC/Scopes** (¿tu rol permite esta acción?), **Ownership / ABAC** (¿ese pedido específico te pertenece en PostgreSQL?) y **Zero-Trust con mTLS** (incluso dentro de la red privada del clúster cada pod prueba criptográficamente su identidad con certificado SPIFFE/Istio/Linkerd).

<details>
<summary>Capa 1: Versión esencial — RBAC + comprobación de propietario en servicio</summary>

```java
import java.util.*;

public class RbacAndOwnershipExample {
  static boolean canDelete(Set<String> roles) { return roles.contains("ROLE_ADMIN"); }
  static boolean canReadOrder(String orderOwnerId, String authenticatedUserId, Set<String> roles) {
    return roles.contains("ROLE_ADMIN") || orderOwnerId.equals(authenticatedUserId);
  }

  public static void main(String[] args) {
    System.out.println("user-delete=" + canDelete(Set.of("ROLE_USER")));
    System.out.println("owner-read=" + canReadOrder("u1", "u1", Set.of("ROLE_USER")));
    System.out.println("idor-blocked=" + canReadOrder("u1", "u2", Set.of("ROLE_USER")));
  }
}
```

En Spring Security añade `@EnableMethodSecurity` y protege métodos con `@PreAuthorize("hasRole('ADMIN') or #userId == authentication.name")` o filtrando directamente en queries JPA (`findByIdAndOwnerId(orderId, currentUserId)`).

</details>

<details>
<summary>Capa 2: Profundización profesional — mTLS en Service Mesh vs red plana</summary>

- **mTLS (Mutual TLS)**: a diferencia del TLS clásico (solo el servidor presenta certificado al cliente), en mTLS **ambos extremos verifican sus certificados x509**. En Kubernetes con Linkerd/Istio/Cilium, el proxy sidecar/kernel rota certificados efímeros cada horas de forma transparente sin ensuciar el código Java.
- Evita confiar únicamente en firewall de IP privada: si un pod secundario comprometido entra al clúster, Zero-Trust limita el movimiento lateral mediante `NetworkPolicies` + mTLS + permisos mínimos.

</details>

> **Trampa común:** Validar solo `isAuthenticated()` o `@PreAuthorize("hasRole('USER')")` asumiendo que nadie cambiará un UUID o ID entero en la URL para leer registros de otro tenant.

#### Glosario del tema

- **BOLA / IDOR (Broken Object Level Authorization)**: vulnerabilidad crítica al omitir comprobar si el usuario autenticado es realmente dueño o autorizado sobre el ID del objeto solicitado.
- **mTLS (Mutual TLS)**: protocolo de autenticación bidireccional entre cliente y servidor base de arquitecturas Zero-Trust internas.

#### Ejercicio verificable

¿Cómo previenes errores BOLA en un entorno multi-tenant desde la capa de persistencia Spring Data JPA?

<details>
<summary>Ver solución comentada</summary>

Exige el `tenantId` / `ownerId` extraído del `SecurityContext` como parámetro obligatorio en las firmas del repositorio (`findByIdAndTenantId(id, currentTenant)`) o aplica filtros a nivel de sesión / Row-Level Security (RLS) en PostgreSQL.

</details>

---

### Tema 4: Secretos en Vault, SBOM y escaneo CVE en CI · Intermedio · 120 min

> **Problema real:** Un desarrollador sube por error `application-prod.yml` con la contraseña de PostgreSQL a Git, y una librería transitiva en Gradle incluye una vulnerabilidad crítica RCE conocida sin que el pipeline avise antes de desplegar.

> **Modelo mental:** Tratamiento profesional de secretos y cadena de suministro (*supply chain*): **cero secretos estáticos en código/Git** (inyectados en runtime desde Vault/Secret Manager con rotación automática), inventariado completo de dependencias (**SBOM** con CycloneDX/Syft) y **escaneo bloqueante de CVEs críticos** (Trivy/Grype) antes de liberar imágenes OCI.

<details>
<summary>Capa 1: Versión esencial — Gate de secretos y CVEs en pipeline CI</summary>

```java
public class SupplyChainGate {
  static boolean allowRelease(boolean hasSecretsInGit, int criticalFixedCves) {
    return !hasSecretsInGit && criticalFixedCves == 0;
  }

  public static void main(String[] args) {
    System.out.println("clean-release=" + allowRelease(false, 0));
    System.out.println("blocked-cve=" + allowRelease(false, 1));
    System.out.println("blocked-secret=" + allowRelease(true, 0));
  }
}
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Secretos dinámicos y SBOM en Gradle</summary>

1. **Secretos dinámicos con HashiCorp Vault**: Vault genera credenciales temporales de PostgreSQL exclusivas para cada instancia/lease con TTL limitado y las revoca al apagar el pod.
2. **SBOM + Trivy en CI**: genera `bom.json` en Gradle (`org.cyclonedx.bom`) y analiza la imagen Docker resultante con `trivy image --severity CRITICAL --ignore-unfixed --exit-code 1` antes del push final a producción.

</details>

> **Trampa común:** Borrar una contraseña comprometida haciendo un nuevo `git commit` encima sin rotar inmediatamente la credencial (sigue intacta para siempre en el historial `git log`).

#### Glosario del tema

- **SBOM (Software Bill of Materials)**: inventario legible por máquina de todas las dependencias directas, transitivas y paquetes OS presentes en un artefacto o contenedor.
- **CVE Scanning**: análisis automatizado del SBOM e imagen de contenedor frente a bases públicas de vulnerabilidades antes del despliegue.

#### Ejercicio verificable

Si un commit ya enviado a GitHub contenía una clave de API privada, ¿basta con sobrescribir la línea en un segundo commit?

<details>
<summary>Ver solución comentada</summary>

**No.** La clave quedó grabada en el historial de Git y probablemente clonada/indexada. La única remediación válida es **revocar y rotar inmediatamente la clave en el proveedor**, activar pre-commit/push secret scanning (`gitleaks`) y trasladar el secreto a un Secret Manager.

</details>

---

## Cierre del módulo

La seguridad en microservicios Java opera en defensa por capas: `SecurityFilterChain` stateless *deny-by-default*, verificación criptográfica completa de JWT + audiencia vía JWKS, autorización granular por rol y propiedad (contra BOLA/IDOR), comunicaciones mTLS/Zero-Trust, secretos efímeros fuera de Git y control automatizado de SBOM y CVEs en CI.
