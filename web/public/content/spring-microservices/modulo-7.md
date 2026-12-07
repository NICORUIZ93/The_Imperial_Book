# Módulo 7: Seguridad en microservicios: JWT, JWKS, BOLA y mTLS

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Zero-Trust: cada microservicio valida su propio JWT con JWKS**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS**.

**Ficha conceptual (las 5 preguntas clave para Seguridad en microservicios: JWT, JWKS, BOLA y mTLS):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS**. |


### Tema 1: Zero-Trust: cada microservicio valida su propio JWT con JWKS · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender por qué confiar únicamente en el API Gateway («perímetro duro, interior blando») es peligroso
- configurar cada microservicio como `OAuth2 Resource Server` validando JWT contra `jwk-set-uri`
- mantener `deny-by-default` dejando únicamente `/actuator/health/**` accesible para probes internas

**Problema real:** El equipo valida JWT únicamente en `gateway-service` y deja `pedidos-service` completamente abierto en red interna; un fallo SSRF expone toda la API interna.

**Modelo mental:** **Zero-Trust** significa que incluso dentro del edificio cada oficina (`catalogo`, `pedidos`, `pagos`) revisa tu credencial JWT localmente usando la clave pública cacheada (JWKS), sin hacer llamadas extra al servidor de identidad.

#### Cómo funciona

```mermaid
flowchart LR
  GW["gateway-service"] -->|"Reenvía Bearer JWT"| Ped["pedidos-service valida firma JWKS + scopes"]
  Ped -->|"Propaga token / mTLS"| Cat["catalogo-service valida firma JWKS"]
```

1. **Activar `oauth2ResourceServer(o -> o.jwt(...))` en cada servicio:** La validación de firma asimétrica (RS256/ES256) ocurre localmente en microsegundos.
2. **Comprobar scopes mínimos por ruta:** `POST /api/v1/pedidos` exige `hasAuthority("SCOPE_pedidos:write")`.
3. **Separar puerto de Actuator si es posible:** `management.server.port: 9082` aísla `/actuator/**` del tráfico de usuarios.

#### Conceptos clave
- **Zero-Trust:** Modelo de seguridad («nunca confíes, verifica siempre») donde ninguna petición interna se considera confiable solo por venir de la red privada.
- **Token Relay:** Propagación segura del `Authorization: Bearer <jwt>` recibido hacia el microservicio vecino para conservar el contexto del usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Aceptar cabeceras sin firma como `X-User-Id: admin` confiando en que solo el Gateway puede enviarlas: si alguien alcanza el servicio directamente, falsifica cualquier identidad.

**Si algo falla:**
- **`403 Forbidden` teniendo un JWT válido:** Inspecciona el claim `scope` del JWT y recuerda que Spring añade el prefijo `SCOPE_` por defecto.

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

**Problema real:** Un usuario envía `GET /api/v1/pedidos/{otroUuid}` y el servicio devuelve el pedido porque solo validó que el JWT era válido sin comprobar que `pedido.clienteId.equals(jwt.getSubject())`.

**Modelo mental:** El `sub` del JWT es tu cédula sellada: `pedidos-service` estampa esa cédula al crear el pedido y exige que coincida en toda consulta posterior.

#### Cómo funciona

```mermaid
flowchart LR
  Jwt["@AuthenticationPrincipal Jwt (sub=u-42)"] --> Q["SELECT ... WHERE id = :id AND cliente_id = 'u-42'"]
  Q -->|"Otro dueño"| R404["404 / 403 BOLA bloqueado"]
```

1. **Fijar `cliente_id` desde `jwt.getSubject()`:** Nunca lo aceptes desde el cuerpo de la petición.
2. **Filtrar por `cliente_id` en el repositorio:** `findByIdAndClienteId(id, jwt.getSubject())` cierra BOLA en una línea.
3. **Propagar cabecera `Authorization` solo a hosts internos de confianza:** Jamás reenvíes el JWT del usuario hacia APIs de terceros externas.

#### Conceptos clave
- **Token Leakage:** Fuga crítica que ocurre al reenviar el `Authorization: Bearer` de un usuario hacia un servicio externo de terceros.
- **`ClientHttpRequestInterceptor`:** Interceptor de `RestClient` que añade cabeceras comunes (como `Authorization` o `X-Request-Id`) a las peticiones salientes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Registrar `TokenRelayInterceptor` en un `RestClient` global que también llama a APIs externas de terceros: les regalarías el token de acceso de tus usuarios.

**Si algo falla:**
- **El token no llega en llamadas `@Async`:** Recuerda propagar `SecurityContext` usando `DelegatingSecurityContextExecutor` o pasar el token explícitamente.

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

**Problema real:** Un pod comprometido dentro del clúster intercepta tráfico HTTP plano entre `pedidos-service` y `pagos-service` leyendo datos sensibles.

**Modelo mental:** TLS es pedirle el carnet solo al banco; **mTLS** es un saludo mutuo donde tanto `pedidos-service` como `pagos-service` muestran certificados firmados por la autoridad interna del clúster antes de intercambiar un solo byte.

#### Cómo funciona

```mermaid
flowchart LR
  Ped["pedidos-service (Cert A)"] <-->|"Handshake mTLS cifrado"| Pag["pagos-service (Cert B)"]
```

1. **Declarar `spring.ssl.bundle.pem.*` en Spring Boot 3.1+:** Permite cargar certificados PEM y recargarlos automáticamente (`reload-on-update: true`).
2. **Activar `server.ssl.client-auth: need` en el servidor mTLS:** Exige certificado válido del cliente.
3. **Delegar rotación a cert-manager o Service Mesh en Kubernetes:** Evita caídas por certificados vencidos a mano.

#### Conceptos clave
- **mTLS (Mutual TLS):** Protocolo TLS donde tanto cliente como servidor presentan y verifican certificados digitales X.509 mutuamente.
- **`SslBundles`:** Abstracción de Spring Boot 3.1+ que centraliza keystores/PEMs con soporte de recarga en caliente sin reiniciar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Configuración mTLS con SslBundles y recarga en caliente
```

**Trampa común:** Desactivar la verificación de certificados en clientes Java (`TrustAllCerts`) «para probar rápido» y olvidarlo en producción.

**Si algo falla:**
- **`SSLHandshakeException: PKIX path building failed`:** El `truststore` del cliente no contiene el certificado raíz CA (`aurora-ca.crt`) que firmó al servidor.

#### Ejercicio verificable 3
¿Qué ventaja aporta `reload-on-update: true` en los `SslBundles` de Spring Boot 3.1+?

**Respuesta esperada:** Permite rotar certificados TLS/mTLS automáticamente en disco sin tener que reiniciar el microservicio

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Zero-Trust: cada microservicio valida su propio JWT con JWKS**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dos microservicios comparten las mismas tablas en una sola base de datos acoplando despliegues y esquemas.

#### Procedimiento recomendado antes de programar (Seguridad en microservicios: JWT, JWKS, BOLA y mTLS)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Seguridad en microservicios: JWT, JWKS, BOLA y mTLS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/spring-microservices/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/spring-microservices/8).
