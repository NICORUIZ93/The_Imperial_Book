# Módulo 16: Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Prevenir BOLA/IDOR con @EnableMethodSecurity y @PreAuthorize por propietario**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos**.

**Ficha conceptual (las 5 preguntas clave para Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos**. |


### Tema 1: Prevenir BOLA/IDOR con @EnableMethodSecurity y @PreAuthorize por propietario · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender por qué comprobar solo «está autenticado» permite a un usuario leer pedidos ajenos (OWASP API1: BOLA)
- validar propiedad real del recurso (`pedido.duenoId == jwt.subject`) mediante `@PreAuthorize` o consulta filtrada por dueño
- escribir pruebas de seguridad automatizadas verificando que otro usuario recibe `403 Forbidden`

**Problema real:** Ana está autenticada y llama a `GET /api/pedidos/PED-999` (que pertenece a Luis); el servidor solo comprobó que su JWT era válido y le entrega la dirección y compras de Luis.

**Modelo mental:** Tener llave del edificio (JWT válido) no te da derecho a entrar en el apartamento del vecino (`PED-999`): en cada consulta verificas que el propietario del pedido coincide con `authentication.name`.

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

#### Conceptos clave
- **BOLA / IDOR:** Vulnerabilidad *Broken Object Level Authorization* (OWASP API #1) donde un usuario autenticado accede a recursos de otro manipulando el ID.
- **`@EnableMethodSecurity`:** Anotación de Spring Security 6 que habilita expresiones `@PreAuthorize` / `@PostAuthorize` a nivel de método.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Aceptar `duenoId` desde el JSON enviado por el cliente en lugar de obtenerlo del registro almacenado en BD y compararlo contra `authentication.name` del JWT.

**Si algo falla:**
- **`@PreAuthorize` no bloquea nada:** Olvidaste anotar `@EnableMethodSecurity` en `SecurityConfig`.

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

**Problema real:** Una API acepta cualquier JWT firmado por el proveedor de identidad sin validar `aud` (audiencia), permitiendo usar un token emitido para otra aplicación interna.

**Modelo mental:** Un `ID Token` es tu pasaporte (dice quién eres para el frontend); un `Access Token` es tu boleto de entrada a una sala concreta (`aud: aurora-api`, `scope: pedidos:read`).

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

#### Conceptos clave
- **PKCE (Proof Key for Code Exchange):** Extensión obligatoria de OAuth 2.1 que protege el intercambio de código de autorización contra robo en apps móviles y SPAs.
- **Claim `aud` (Audience):** Identificador de la API destinataria para la cual fue emitido el token JWT.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Usar `Implicit Flow` (`response_type=token` en la URL) o guardar tokens de acceso en `localStorage` sin protección contra XSS.

**Si algo falla:**
- **Todos los tokens son rechazados con `invalid_token`:** Verifica que el proveedor de identidad esté configurando el claim `aud` exactamente como `"aurora-api"`.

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

**Problema real:** Un desarrollador sube una API key de pagos en `application-dev.yml` a un repositorio y en minutos bots automatizados la extraen y generan cargos.

**Modelo mental:** El código en Git es público para cualquiera que tenga acceso al repo o al CI; los secretos entran únicamente en tiempo de ejecución desde Vault, AWS Secrets Manager o variables inyectadas por Kubernetes.

#### Cómo funciona

```mermaid
flowchart LR
  Git["Código + application.yml (solo ${VAR})"] --> CI["CI escanea secretos (gitleaks)"]
  Vault["Secrets Manager / K8s Secret"] -->|"Inyección en runtime"| Pod["aurora-api (nunca en disco Git)"]
```

1. **Inyectar todo secreto vía `${...}`:** En `application-prod.yml`: `password: ${DB_PASSWORD}` sin valor por defecto.
2. **Verificar cabeceras seguras por defecto:** Spring Security añade `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` y `Strict-Transport-Security` automáticamente en HTTPS.
3. **Rotar claves sin caídas:** Soporta dos claves activas (actual + previa) durante la ventana de rotación.

#### Conceptos clave
- **HSTS (`Strict-Transport-Security`):** Cabecera HTTP que obliga al navegador a comunicarse únicamente por HTTPS con tu dominio.
- **Rotación sin caídas:** Cambio periódico de contraseñas o claves de firma aceptando temporalmente clave nueva y anterior antes de revocar la vieja.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Configuración de producción endurecida y libre de secretos en código
```

**Trampa común:** Dejar `server.error.include-stacktrace: always` en producción: le entrega al atacante la arquitectura exacta de clases y versiones de librerías.

**Si algo falla:**
- **El servicio falla al arrancar en `prod` por `${DB_PASSWORD}`:** Es lo esperado (fail-fast); inyecta la variable en el entorno del contenedor/servidor.

#### Ejercicio verificable 3
¿Qué dos propiedades bajo `server.error` evitan filtrar stack traces y mensajes internos de excepción en producción?

**Respuesta esperada:** include-stacktrace: never e include-message: never

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Prevenir BOLA/IDOR con @EnableMethodSecurity y @PreAuthorize por propietario**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un método `@Transactional` captura la excepción `RuntimeException` con `try/catch` sin relanzarla ni marcar rollback, y los cambios parciales quedan guardados. Explica por qué.

#### Procedimiento recomendado antes de programar (Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Spring Security II: OAuth2/OIDC, @PreAuthorize por recurso y secretos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 15](/curso/spring-boot/15) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 17](/curso/spring-boot/17).
