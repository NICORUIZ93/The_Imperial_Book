# Módulo 16: Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos

> **De dónde venimos:** En el [Módulo 15: Spring GraphQL](/curso/spring-boot/15) dejaste listo en `~/labs/spring-boot/aurora-api`: *Esquema schema.graphqls de Tienda Aurora con @QueryMapping, @BatchMapping sin N+1 y GraphQlTester*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos**.

## Aprende construyendo

### Tema 1: Prevenir BOLA/IDOR con @EnableMethodSecurity y @PreAuthorize por propietario · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender por qué comprobar solo «está autenticado» permite a un usuario leer pedidos ajenos (OWASP API1: BOLA)
- validar propiedad real del recurso (`pedido.duenoId == jwt.subject`) mediante `@PreAuthorize` o consulta filtrada por dueño
- escribir pruebas de seguridad automatizadas verificando que otro usuario recibe `403 Forbidden`

> **Antes de empezar:** Autenticarte demuestra *quién eres*; **autorización por recurso** demuestra si *ese pedido concreto te pertenece* (o si tienes rol `ADMIN`).

> **Problema real:** Ana está autenticada y llama a `GET /api/pedidos/PED-999` (que pertenece a Luis); el servidor solo comprobó que su JWT era válido y le entrega la dirección y compras de Luis.

> **Modelo mental:** Tener llave del edificio (JWT válido) no te da derecho a entrar en el apartamento del vecino (`PED-999`): en cada consulta verificas que el propietario del pedido coincide con `authentication.name`.

#### Cómo funciona

```mermaid
flowchart LR
  Req["Ana (sub=user-1) -> GET /api/pedidos/PED-999 (dueno=user-2)"] --> Check{"¿dueno == user-1 o ADMIN?"}
  Check -->|"No"| R403["403 Forbidden (BOLA bloqueado)"]
  Check -->|"Sí"| Ok["200 OK Pedido"]
```

1. **Activar `@EnableMethodSecurity`:** Habilita `@PreAuthorize` y `@PostAuthorize` en tus `@Service`.
2. **Filtrar por dueño desde la consulta SQL cuando sea posible:** `findByCodigoAndUsuarioId(codigo, usuarioId)` ni siquiera carga registros ajenos en memoria.
3. **Comprobar en pruebas automatizadas:** Cada endpoint de recurso privado debe tener un test con `user-1` intentando leer un recurso de `user-2` esperando `403`/`404`.

#### Glosario del tema
- **BOLA / IDOR:** Vulnerabilidad *Broken Object Level Authorization* (OWASP API #1) donde un usuario autenticado accede a recursos de otro manipulando el ID.
- **`@EnableMethodSecurity`:** Anotación de Spring Security 6 que habilita expresiones `@PreAuthorize` / `@PostAuthorize` a nivel de método.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/security/PedidoAutorizacionService.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/security
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/security/PedidoAutorizacionService.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.security;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

@Service
public class PedidoAutorizacionService {
    public record PedidoPrivado(String codigo, String duenoId, long totalCentavos) {}

    @PreAuthorize("#duenoId == authentication.name or hasRole('ADMIN')")
    public PedidoPrivado consultarDeUsuario(String codigo, String duenoId) {
        return new PedidoPrivado(codigo, duenoId, 14900L);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Antes de ejecutar el método, Spring Security evalúa la expresión SpEL `#duenoId == authentication.name or hasRole('ADMIN')`; si es falsa, lanza `AccessDeniedException` (HTTP `403`).

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Aceptar `duenoId` desde el JSON enviado por el cliente en lugar de obtenerlo del registro almacenado en BD y compararlo contra `authentication.name` del JWT.

> **Si algo falla:**
> - **`@PreAuthorize` no bloquea nada:** Olvidaste anotar `@EnableMethodSecurity` en `SecurityConfig`.

> **Dudas frecuentes:**
> - *¿Devolver `403` o `404` cuando un usuario intenta leer un ID ajeno?* Devolver `404` evita incluso confirmar al atacante si ese ID existe o no en el sistema.

#### Ejercicio verificable 1
¿Qué vulnerabilidad OWASP API #1 ocurre cuando un usuario autenticado accede a `/api/pedidos/999` de otro usuario simplemente cambiando el número en la URL?

**Respuesta esperada:** BOLA (Broken Object Level Authorization) o IDOR

</details>

### Tema 2: Flujo OAuth 2.1 + OIDC con PKCE y separación de roles · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir autenticación (**OIDC** -> `ID Token`) de autorización (**OAuth 2.1** -> `Access Token`)
- entender por qué SPAs y apps móviles usan **Authorization Code + PKCE (S256)** y nunca el viejo *Implicit Flow*
- validar claims `aud` (audiencia) además de `iss` y `exp` en tu Resource Server

> **Antes de empezar:** Tu API Spring Boot no debería inventar su propio protocolo de login si formas parte de un ecosistema con identidad centralizada (Keycloak, Auth0, Cognito, Entra ID).

> **Problema real:** Una API acepta cualquier JWT firmado por el proveedor de identidad sin validar `aud` (audiencia), permitiendo usar un token emitido para otra aplicación interna.

> **Modelo mental:** Un `ID Token` es tu pasaporte (dice quién eres para el frontend); un `Access Token` es tu boleto de entrada a una sala concreta (`aud: aurora-api`, `scope: pedidos:read`).

#### Cómo funciona

```mermaid
flowchart LR
  App["App Web/Móvil (PKCE S256)"] -->|"1. Login"| IdP["Identity Provider (OIDC)"]
  IdP -->|"2. Access Token (aud=aurora-api)"| App
  App -->|"3. Bearer Token"| Api["aurora-api valida iss + aud + exp + firma JWKS"]
```

1. **Validar audiencia (`aud`):** Configura un `OAuth2TokenValidator<Jwt>` personalizado en tu `JwtDecoder` exigiendo `aud.contains("aurora-api")`.
2. **Mantener tokens de acceso cortos:** Expiración corta (5–15 min) con renovación mediante Refresh Token rotativo.
3. **Separar scopes mínimos:** `pedidos:read` no debe permitir `pedidos:delete`.

#### Glosario del tema
- **PKCE (Proof Key for Code Exchange):** Extensión obligatoria de OAuth 2.1 que protege el intercambio de código de autorización contra robo en apps móviles y SPAs.
- **Claim `aud` (Audience):** Identificador de la API destinataria para la cual fue emitido el token JWT.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/security/ValidadorAudienciaJwt.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/security
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/security/ValidadorAudienciaJwt.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.security;

import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jwt.Jwt;

public class ValidadorAudienciaJwt implements OAuth2TokenValidator<Jwt> {
    private final String audienciaEsperada;
    public ValidadorAudienciaJwt(String audienciaEsperada) { this.audienciaEsperada = audienciaEsperada; }

    @Override
    public OAuth2TokenValidatorResult validate(Jwt jwt) {
        if (jwt.getAudience().contains(audienciaEsperada)) {
            return OAuth2TokenValidatorResult.success();
        }
        return OAuth2TokenValidatorResult.failure(
            new OAuth2Error("invalid_token", "La audiencia del token no corresponde a " + audienciaEsperada, null)
        );
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Combinando este validador con `JwtValidators.createDefaultWithIssuer(issuer)` mediante `DelegatingOAuth2TokenValidator`, rechazas cualquier token destinado a otro servicio.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Usar `Implicit Flow` (`response_type=token` en la URL) o guardar tokens de acceso en `localStorage` sin protección contra XSS.

> **Si algo falla:**
> - **Todos los tokens son rechazados con `invalid_token`:** Verifica que el proveedor de identidad esté configurando el claim `aud` exactamente como `"aurora-api"`.

> **Dudas frecuentes:**
> - *¿Qué pasa si la clave privada del proveedor rota?* Al usar `jwk-set-uri`, `NimbusJwtDecoder` refresca automáticamente las claves públicas según el encabezado `kid` del JWT.

#### Ejercicio verificable 2
¿Qué claim de un JWT confirma que el token fue emitido específicamente para tu API y no para otra aplicación del mismo proveedor?

**Respuesta esperada:** aud (audience)

</details>

### Tema 3: Secretos rotables, cabeceras de endurecimiento y cero credenciales en Git · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener cero contraseñas, claves JWT ni tokens en `application.yml` o historial Git
- añadir cabeceras de seguridad HTTP (`X-Content-Type-Options`, `Strict-Transport-Security`, `Cache-Control`)
- automatizar la detección de secretos filtrados en CI antes de cada merge

> **Antes de empezar:** Una credencial committeada una sola vez en Git queda en el historial para siempre aunque la borres en el siguiente commit: hay que rotarla de inmediato.

> **Problema real:** Un desarrollador sube una API key de pagos en `application-dev.yml` a un repositorio y en minutos bots automatizados la extraen y generan cargos.

> **Modelo mental:** El código en Git es público para cualquiera que tenga acceso al repo o al CI; los secretos entran únicamente en tiempo de ejecución desde Vault, AWS Secrets Manager o variables inyectadas por Kubernetes.

#### Cómo funciona

```mermaid
flowchart LR
  Git["Código + application.yml (solo ${VAR})"] --> CI["CI escanea secretos (gitleaks)"]
  Vault["Secrets Manager / K8s Secret"] -->|"Inyección en runtime"| Pod["aurora-api (nunca en disco Git)"]
```

1. **Inyectar todo secreto vía `${...}`:** En `application-prod.yml`: `password: ${DB_PASSWORD}` sin valor por defecto.
2. **Verificar cabeceras seguras por defecto:** Spring Security añade `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` y `Strict-Transport-Security` automáticamente en HTTPS.
3. **Rotar claves sin caídas:** Soporta dos claves activas (actual + previa) durante la ventana de rotación.

#### Glosario del tema
- **HSTS (`Strict-Transport-Security`):** Cabecera HTTP que obliga al navegador a comunicarse únicamente por HTTPS con tu dominio.
- **Rotación sin caídas:** Cambio periódico de contraseñas o claves de firma aceptando temporalmente clave nueva y anterior antes de revocar la vieja.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/resources/application-prod.yml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/resources
```

**Paso 2 — Escribe `src/main/resources/application-prod.yml`** dentro de `~/labs/spring-boot/aurora-api`:

```yaml
spring:
  datasource:
    url: ${DB_URL}
    username: ${DB_USERNAME}
    password: ${DB_PASSWORD}
  jpa:
    open-in-view: false
    hibernate:
      ddl-auto: validate

server:
  forward-headers-strategy: framework
  error:
    include-stacktrace: never
    include-message: never
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

`include-stacktrace: never` y `include-message: never` impiden fugas accidentales de detalles internos en respuestas de error de producción.

> **Salida esperada:**
> ```text
> Configuración de producción endurecida y libre de secretos en código
> ```

> **Trampa común:** Dejar `server.error.include-stacktrace: always` en producción: le entrega al atacante la arquitectura exacta de clases y versiones de librerías.

> **Si algo falla:**
> - **El servicio falla al arrancar en `prod` por `${DB_PASSWORD}`:** Es lo esperado (fail-fast); inyecta la variable en el entorno del contenedor/servidor.

> **Dudas frecuentes:**
> - *¿Qué herramienta gratuita detecta secretos antes de subir a Git?* `gitleaks` o `trufflehog` como hook pre-commit y en GitHub Actions.

#### Ejercicio verificable 3
¿Qué dos propiedades bajo `server.error` evitan filtrar stack traces y mensajes internos de excepción en producción?

**Respuesta esperada:** include-stacktrace: never e include-message: never

</details>

> **Hacia dónde vamos:** Ya tienes listo *Autorización por propiedad de recurso con @EnableMethodSecurity y pruebas de bloqueo BOLA (403)* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 17: Modulith y despliegue](/curso/spring-boot/17) continuaremos sobre estos mismos archivos para avanzar a **Arquitectura Hexagonal, Spring Modulith y despliegue de producción**.
