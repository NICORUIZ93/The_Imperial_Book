# Módulo 7: Seguridad en microservicios: JWT, JWKS, BOLA y mTLS

> **De dónde venimos:** En el [Módulo 6: Resiliencia](/curso/spring-microservices/6) dejaste listo en `~/labs/spring-microservices/aurora-spring-ms`: *Llamada pedidos -> catalogo protegida con Circuit Breaker, Bulkhead, Timeout Budget y fallback controlado*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-microservices/aurora-spring-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Spring · Seguridad en microservicios: JWT, JWKS, BOLA y mTLS**.

## Aprende construyendo

### Tema 1: Zero-Trust: cada microservicio valida su propio JWT con JWKS · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender por qué confiar únicamente en el API Gateway («perímetro duro, interior blando») es peligroso
- configurar cada microservicio como `OAuth2 Resource Server` validando JWT contra `jwk-set-uri`
- mantener `deny-by-default` dejando únicamente `/actuator/health/**` accesible para probes internas

> **Antes de empezar:** Si un atacante compromete un contenedor secundario en la misma red interna y `pedidos-service` no valida JWT, puede emitir pedidos o leer cualquier dato sin restricciones.

> **Problema real:** El equipo valida JWT únicamente en `gateway-service` y deja `pedidos-service` completamente abierto en red interna; un fallo SSRF expone toda la API interna.

> **Modelo mental:** **Zero-Trust** significa que incluso dentro del edificio cada oficina (`catalogo`, `pedidos`, `pagos`) revisa tu credencial JWT localmente usando la clave pública cacheada (JWKS), sin hacer llamadas extra al servidor de identidad.

#### Cómo funciona

```mermaid
flowchart LR
  GW["gateway-service"] -->|"Reenvía Bearer JWT"| Ped["pedidos-service valida firma JWKS + scopes"]
  Ped -->|"Propaga token / mTLS"| Cat["catalogo-service valida firma JWKS"]
```

1. **Activar `oauth2ResourceServer(o -> o.jwt(...))` en cada servicio:** La validación de firma asimétrica (RS256/ES256) ocurre localmente en microsegundos.
2. **Comprobar scopes mínimos por ruta:** `POST /api/v1/pedidos` exige `hasAuthority("SCOPE_pedidos:write")`.
3. **Separar puerto de Actuator si es posible:** `management.server.port: 9082` aísla `/actuator/**` del tráfico de usuarios.

#### Glosario del tema
- **Zero-Trust:** Modelo de seguridad («nunca confíes, verifica siempre») donde ninguna petición interna se considera confiable solo por venir de la red privada.
- **Token Relay:** Propagación segura del `Authorization: Bearer <jwt>` recibido hacia el microservicio vecino para conservar el contexto del usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/java/com/aurora/pedidos/PedidosSecurityConfig.java` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/PedidosSecurityConfig.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableMethodSecurity
public class PedidosSecurityConfig {
    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/pedidos").hasAuthority("SCOPE_pedidos:write")
                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
            .build();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

`pedidos-service` exige el scope exacto `pedidos:write` al crear pedidos y rechaza toda ruta no autorizada explícitamente.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Aceptar cabeceras sin firma como `X-User-Id: admin` confiando en que solo el Gateway puede enviarlas: si alguien alcanza el servicio directamente, falsifica cualquier identidad.

> **Si algo falla:**
> - **`403 Forbidden` teniendo un JWT válido:** Inspecciona el claim `scope` del JWT y recuerda que Spring añade el prefijo `SCOPE_` por defecto.

> **Dudas frecuentes:**
> - *¿Qué token usa un job nocturno sin usuario humano?* OAuth2 **Client Credentials Grant**, emitiendo un JWT de máquina-a-máquina con scopes acotados.

#### Ejercicio verificable 1
¿Por qué es peligroso autenticar microservicios internos confiando únicamente en una cabecera plana `X-User-Id` enviada por el Gateway?

**Respuesta esperada:** Porque cualquier proceso o atacante con acceso a la red interna puede falsificar esa cabecera sin firma criptográfica

</details>

### Tema 2: Propagación de identidad y control de propiedad BOLA en consultas distribuidas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- extraer `jwt.getSubject()` como dueño real al crear y consultar pedidos en `pedidos-service`
- propagar el token hacia servicios vecinos mediante un `ClientHttpRequestInterceptor` en `RestClient`
- evitar fugas de datos entre clientes (*multi-tenant* / BOLA) con pruebas automatizadas

> **Antes de empezar:** Cada pedido creado en `pedidos-service` debe registrar `clienteId = jwt.getSubject()` tomado del token verificado, nunca del JSON enviado por el usuario.

> **Problema real:** Un usuario envía `GET /api/v1/pedidos/{otroUuid}` y el servicio devuelve el pedido porque solo validó que el JWT era válido sin comprobar que `pedido.clienteId.equals(jwt.getSubject())`.

> **Modelo mental:** El `sub` del JWT es tu cédula sellada: `pedidos-service` estampa esa cédula al crear el pedido y exige que coincida en toda consulta posterior.

#### Cómo funciona

```mermaid
flowchart LR
  Jwt["@AuthenticationPrincipal Jwt (sub=u-42)"] --> Q["SELECT ... WHERE id = :id AND cliente_id = 'u-42'"]
  Q -->|"Otro dueño"| R404["404 / 403 BOLA bloqueado"]
```

1. **Fijar `cliente_id` desde `jwt.getSubject()`:** Nunca lo aceptes desde el cuerpo de la petición.
2. **Filtrar por `cliente_id` en el repositorio:** `findByIdAndClienteId(id, jwt.getSubject())` cierra BOLA en una línea.
3. **Propagar cabecera `Authorization` solo a hosts internos de confianza:** Jamás reenvíes el JWT del usuario hacia APIs de terceros externas.

#### Glosario del tema
- **Token Leakage:** Fuga crítica que ocurre al reenviar el `Authorization: Bearer` de un usuario hacia un servicio externo de terceros.
- **`ClientHttpRequestInterceptor`:** Interceptor de `RestClient` que añade cabeceras comunes (como `Authorization` o `X-Request-Id`) a las peticiones salientes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/java/com/aurora/pedidos/TokenRelayInterceptor.java` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/TokenRelayInterceptor.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import java.io.IOException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpRequest;
import org.springframework.http.client.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

public class TokenRelayInterceptor implements ClientHttpRequestInterceptor {
    @Override
    public ClientHttpResponse intercept(HttpRequest req, byte[] body, ClientHttpRequestExecution exec) throws IOException {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth instanceof JwtAuthenticationToken jwtAuth) {
            req.getHeaders().set(HttpHeaders.AUTHORIZATION, "Bearer " + jwtAuth.getToken().getTokenValue());
        }
        return exec.execute(req, body);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Este interceptor adjunta el mismo JWT verificado solo en el `RestClient` dirigido a `catalogo-service` interno.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Registrar `TokenRelayInterceptor` en un `RestClient` global que también llama a APIs externas de terceros: les regalarías el token de acceso de tus usuarios.

> **Si algo falla:**
> - **El token no llega en llamadas `@Async`:** Recuerda propagar `SecurityContext` usando `DelegatingSecurityContextExecutor` o pasar el token explícitamente.

> **Dudas frecuentes:**
> - *¿Qué alternativa existe si el servicio destino necesita menos permisos?* OAuth2 Token Exchange (RFC 8693) para intercambiar por un token con alcance más restringido.

#### Ejercicio verificable 2
¿Por qué un `TokenRelayInterceptor` solo debe adjuntarse a `RestClient` que apunten a microservicios internos propios y jamás a APIs externas de terceros?

**Respuesta esperada:** Porque reenviar el Bearer JWT a un tercero filtraría las credenciales de sesión del usuario

</details>

### Tema 3: Cifrado en tránsito y autenticación mutua de servicios (mTLS) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir TLS normal (solo el cliente verifica al servidor) de **mTLS** (ambos servicios presentan certificados X.509)
- configurar `SslBundles` de Spring Boot 3.1+ para rotación limpia de certificados sin reiniciar
- entender cómo un Service Mesh (Istio/Linkerd) automatiza mTLS en Kubernetes

> **Antes de empezar:** Un JWT identifica al *usuario humano*; **mTLS** identifica criptográficamente al *servicio* que llama (`pedidos-service` demostrando a `pagos-service` que realmente es `pedidos-service`) y cifra todo el tráfico interno.

> **Problema real:** Un pod comprometido dentro del clúster intercepta tráfico HTTP plano entre `pedidos-service` y `pagos-service` leyendo datos sensibles.

> **Modelo mental:** TLS es pedirle el carnet solo al banco; **mTLS** es un saludo mutuo donde tanto `pedidos-service` como `pagos-service` muestran certificados firmados por la autoridad interna del clúster antes de intercambiar un solo byte.

#### Cómo funciona

```mermaid
flowchart LR
  Ped["pedidos-service (Cert A)"] <-->|"Handshake mTLS cifrado"| Pag["pagos-service (Cert B)"]
```

1. **Declarar `spring.ssl.bundle.pem.*` en Spring Boot 3.1+:** Permite cargar certificados PEM y recargarlos automáticamente (`reload-on-update: true`).
2. **Activar `server.ssl.client-auth: need` en el servidor mTLS:** Exige certificado válido del cliente.
3. **Delegar rotación a cert-manager o Service Mesh en Kubernetes:** Evita caídas por certificados vencidos a mano.

#### Glosario del tema
- **mTLS (Mutual TLS):** Protocolo TLS donde tanto cliente como servidor presentan y verifican certificados digitales X.509 mutuamente.
- **`SslBundles`:** Abstracción de Spring Boot 3.1+ que centraliza keystores/PEMs con soporte de recarga en caliente sin reiniciar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pagos-service/src/main/resources/application-mtls.yml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `cat pagos-service/src/main/resources/application-mtls.yml`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pagos-service/src/main/resources
```

**Paso 2 — Escribe `pagos-service/src/main/resources/application-mtls.yml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
spring:
  ssl:
    bundle:
      pem:
        aurora-interno:
          reload-on-update: true
          keystore:
            certificate: file:/etc/certs/pagos.crt
            private-key: file:/etc/certs/pagos.key
          truststore:
            certificate: file:/etc/certs/aurora-ca.crt

server:
  ssl:
    bundle: aurora-interno
    client-auth: need
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat pagos-service/src/main/resources/application-mtls.yml
```

Con `reload-on-update: true`, cuando `cert-manager` rota los archivos PEM en disco, Spring Boot recarga los certificados sin reiniciar `pagos-service`.

> **Salida esperada:**
> ```text
> Configuración mTLS con SslBundles y recarga en caliente
> ```

> **Trampa común:** Desactivar la verificación de certificados en clientes Java (`TrustAllCerts`) «para probar rápido» y olvidarlo en producción.

> **Si algo falla:**
> - **`SSLHandshakeException: PKIX path building failed`:** El `truststore` del cliente no contiene el certificado raíz CA (`aurora-ca.crt`) que firmó al servidor.

> **Dudas frecuentes:**
> - *¿mTLS reemplaza a JWT?* No: son complementarios — mTLS autentica *servicio-a-servicio* en la capa de transporte y JWT transporta la identidad y permisos del *usuario final*.

#### Ejercicio verificable 3
¿Qué ventaja aporta `reload-on-update: true` en los `SslBundles` de Spring Boot 3.1+?

**Respuesta esperada:** Permite rotar certificados TLS/mTLS automáticamente en disco sin tener que reiniciar el microservicio

</details>

> **Hacia dónde vamos:** Ya tienes listo *Resource Server JWT configurado en pedidos-service propagando Bearer token y validando propiedad del pedido* dentro de `~/labs/spring-microservices/aurora-spring-ms`. En el [Módulo 8: Observabilidad](/curso/spring-microservices/8) continuaremos sobre estos mismos archivos para avanzar a **Ruta Spring · Observabilidad distribuida: métricas, trazas y logs**.
