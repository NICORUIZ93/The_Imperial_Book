# Módulo 6: Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **SecurityFilterChain moderno con principio deny-by-default**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF**.

**Ficha conceptual (las 5 preguntas clave para Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF**. |


### Tema 1: SecurityFilterChain moderno con principio deny-by-default · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar seguridad declarando un `@Bean SecurityFilterChain` con sintaxis lambda DSL de Spring Security 6
- aplicar el principio *deny-by-default* (`.anyRequest().authenticated()`) abriendo solo rutas explícitas como `/api/health`
- diferenciar `401 Unauthorized` (sin identidad) de `403 Forbidden` (identidad sin permiso)

**Problema real:** Un desarrollador copia un snippet viejo que termina en `.anyRequest().permitAll()` y deja expuestos sin autenticación todos los endpoints administrativos nuevos que se agreguen en el futuro.

**Modelo mental:** `SecurityFilterChain` es el control de seguridad del aeropuerto antes de llegar a las puertas de embarque (`@RestController`): las reglas se evalúan **de arriba hacia abajo** y la última regla cierra el paso a todo lo no listado explícitamente.

#### Cómo funciona

```mermaid
flowchart LR
  Req["Petición HTTP"] --> Chain["SecurityFilterChain"]
  Chain -->|"/api/health -> permitAll"| Open["200 OK público"]
  Chain -->|"/api/admin/** -> ROLE_ADMIN"| Role{"¿Autenticado + ADMIN?"}
  Role -->|"Sin token"| R401["401 Unauthorized"]
  Role -->|"Sin rol"| R403["403 Forbidden"]
  Role -->|"OK"| Ctrl["Controller"]
```

1. **Declarar `SessionCreationPolicy.STATELESS` para APIs JWT:** Evita crear sesiones HTTP en memoria innecesarias.
2. **Ordenar rutas de más específica a más general:** `/api/health` y `/api/admin/**` van ANTES de `.anyRequest().authenticated()`.
3. **Configurar `PasswordEncoder` con `BCryptPasswordEncoder`:** Nunca guardes ni compares contraseñas en texto plano.

#### Conceptos clave
- **`SecurityFilterChain`:** Bean de Spring Security 6 que define la cadena ordenada de filtros de autenticación y autorización HTTP.
- **Deny-by-default:** Principio de seguridad donde todo acceso no autorizado explícitamente queda denegado (`anyRequest().authenticated()`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Añade Spring Security y Resource Server** en `build.gradle.kts` (`implementation("org.springframework.boot:spring-boot-starter-security")`, `implementation("org.springframework.boot:spring-boot-starter-oauth2-resource-server")`, `testImplementation("org.springframework.boot:spring-boot-starter-security-test")`) y crea la carpeta:

```bash
mkdir -p src/main/java/com/aurora/api/security
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/security/SecurityConfig.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {
    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable()) // solo válido porque esta API es 100 % stateless con Bearer token
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.GET, "/actuator/health", "/api/hola").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .httpBasic(Customizer.withDefaults())
            .build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Nota el orden: primero `/actuator/health` y `/api/hola` públicos, luego `/api/admin/**` restringido a `ADMIN`, y finalmente `.anyRequest().authenticated()` cerrando todo lo demás. (Si corres los tests de módulos anteriores ahora, añade `@WithMockUser` en `@WebMvcTest` para autenticar las peticiones de prueba.)

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Poner `.anyRequest().authenticated()` ANTES de `.requestMatchers("/api/health").permitAll()`: Spring lanza error o ignora las reglas posteriores.

**Si algo falla:**
- **`WebSecurityConfigurerAdapter cannot be resolved`:** Fue eliminado en Spring Security 6 / Boot 3; usa siempre `@Bean SecurityFilterChain`.

#### Ejercicio verificable 1
¿Qué código HTTP responde Spring Security cuando llega una petición sin credenciales y cuál cuando las credenciales son válidas pero falta el rol requerido?

**Respuesta esperada:** 401 Unauthorized sin credenciales y 403 Forbidden cuando falta el rol o permiso

</details>

### Tema 2: API Stateless como OAuth2 Resource Server con JWT · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- validar tokens JWT firmados automáticamente mediante `oauth2ResourceServer(o -> o.jwt(...))`
- verificar firma criptográfica (clave pública JWKS), expiración (`exp`) y emisor (`iss`)
- mapear claims (`scope`/`roles`) a `GrantedAuthority` de Spring Security

**Problema real:** Un desarrollador parsea el Base64 del payload JWT a mano sin verificar la firma ni `exp`; cualquier atacante cambia `"role":"USER"` por `"role":"ADMIN"` y toma control del sistema.

**Modelo mental:** Un JWT es una credencial plastificada firmada con sello oficial (clave privada del servidor de identidad): tu API solo necesita la clave pública (`jwk-set-uri`) para confirmar que nadie la alteró ni venció.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Cliente: Authorization: Bearer <JWT>"] --> Filter["BearerTokenAuthenticationFilter"]
  Filter -->|"Verifica firma JWKS + exp + iss"| Auth["SecurityContext con principal + authorities"]
  Auth --> Ctrl["@RestController lee @AuthenticationPrincipal Jwt"]
```

1. **Añadir `spring-boot-starter-oauth2-resource-server`:** Trae validación completa de JWT y rotación automática de claves JWKS.
2. **Configurar `issuer-uri` en `application.yml`:** Spring descarga y cachea las claves públicas del emisor automáticamente.
3. **Inyectar `@AuthenticationPrincipal Jwt jwt`:** Obtienes `jwt.getSubject()` (el ID real del usuario) sin fiarte nunca de un `userId` enviado en el body JSON.

#### Conceptos clave
- **OAuth2 Resource Server:** API que protege sus recursos validando tokens de acceso (JWT) emitidos por un Authorization Server externo.
- **JWKS (JSON Web Key Set):** Endpoint público que expone las claves públicas vigentes para validar firmas JWT permitiendo rotación sin caídas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/web
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/web/PerfilController.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.web;

import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PerfilController {
    @GetMapping("/api/yo")
    public Map<String, Object> miPerfil(@AuthenticationPrincipal Jwt jwt) {
        return Map.of(
            "usuarioId", jwt.getSubject(),
            "emisor", String.valueOf(jwt.getIssuer())
        );
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

El identificador del usuario proviene de `jwt.getSubject()` verificado criptográficamente, jamás de un parámetro manipulable como `?userId=42`.

**Salida esperada:**
```text
BUILD SUCCESSFUL (GET /api/yo responde {usuarioId, emisor} tras validar JWT)
```

> **Trampa común:** Guardar contraseñas o datos confidenciales dentro del payload de un JWT: el payload solo está codificado en Base64URL y cualquiera puede leerlo.

**Si algo falla:**
- **`401 Invalid signature`:** La clave pública o `issuer-uri` no coincide con el emisor que firmó el token, o el reloj del servidor está desfasado.

#### Ejercicio verificable 2
¿Por qué nunca debes guardar información secreta (como contraseñas) dentro de los claims de un JWT estándar (JWS)?

**Respuesta esperada:** Porque el payload solo está codificado en Base64URL (firmado, no cifrado) y cualquiera puede leerlo

</details>

### Tema 3: CORS explícito y cuándo mantener o desactivar CSRF · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar orígenes permitidos explícitos con `CorsConfigurationSource` para frontends Angular/React
- entender por qué `allowedOrigins("*")` falla al combinarlo con `allowCredentials(true)`
- decidir con criterio técnico cuándo desactivar CSRF (solo Bearer token sin cookies) y cuándo mantenerlo activo (sesiones por cookie)

**Problema real:** Un desarrollador desactiva CSRF en una aplicación que autentica con cookies de sesión y abre `allowedOrigins("*")` permitiendo peticiones maliciosas desde sitios externos.

**Modelo mental:** **CORS** decide qué sitios web tienen permiso para leer tus respuestas desde un navegador; **CSRF** evita que otro sitio abuse de una cookie de sesión que el navegador envía automáticamente.

#### Cómo funciona

```mermaid
flowchart LR
  SPA["Angular :4200"] -->|"OPTIONS preflight"| Cors["CorsConfigurationSource (lista blanca)"]
  Cors -->|"Origen permitido"| Ok["Access-Control-Allow-Origin: http://localhost:4200"]
  Cors -->|"Origen extraño"| Blk["Bloqueado por navegador"]
```

1. **Declarar lista blanca de orígenes por entorno:** En `dev`: `http://localhost:4200`; en `prod`: `https://tienda.aurora.com` desde `application.yml`.
2. **Habilitar `.cors(Customizer.withDefaults())` en `SecurityFilterChain`:** Asegura que los preflight `OPTIONS` pasen antes de exigir autenticación.
3. **Regla de oro de CSRF:** ¿Usas cookies de sesión? Mantén CSRF ACTIVO. ¿Solo `Authorization: Bearer <jwt>` sin cookies? Puedes desactivar CSRF.

#### Conceptos clave
- **CORS (Cross-Origin Resource Sharing):** Mecanismo de cabeceras HTTP mediante el cual el servidor indica al navegador qué orígenes externos pueden consumir la API.
- **CSRF (Cross-Site Request Forgery):** Ataque donde una página maliciosa engaña al navegador para enviar una petición autenticada con las cookies activas del usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Añade Spring Security y Resource Server** en `build.gradle.kts` (`implementation("org.springframework.boot:spring-boot-starter-security")`, `implementation("org.springframework.boot:spring-boot-starter-oauth2-resource-server")`, `testImplementation("org.springframework.boot:spring-boot-starter-security-test")`) y crea la carpeta:

```bash
mkdir -p src/main/java/com/aurora/api/security
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/security/CorsConfig.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.security;

import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class CorsConfig {
    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOrigins(List.of("http://localhost:4200"));
        cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        cfg.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        cfg.setAllowCredentials(false);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", cfg);
        return source;
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Solo `http://localhost:4200` queda autorizado para `/api/**` con cabeceras `Authorization` y `Content-Type`, y no se usan comodines `*`.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Configurar `CORS` solo en `@CrossOrigin` olvidando `.cors(Customizer.withDefaults())` en `SecurityFilterChain`: el filtro de seguridad rechaza la petición `OPTIONS` con `401` antes de llegar al controlador.

**Si algo falla:**
- **El navegador reporta CORS bloqueado en `OPTIONS`:** Verifica que `.cors(Customizer.withDefaults())` está activado en `SecurityFilterChain`.

#### Ejercicio verificable 3
¿En qué único caso es seguro desactivar la protección CSRF en Spring Security?

**Respuesta esperada:** Cuando la API es estrictamente stateless autenticada únicamente mediante cabecera Authorization: Bearer y no usa cookies de sesión

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **SecurityFilterChain moderno con principio deny-by-default**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una entidad JPA carga una relación `@OneToMany` en un bucle fuera de transacción y falla con `LazyInitializationException` o dispara consultas N+1. ¿Cómo lo resuelves con `JOIN FETCH` o DTO?

#### Procedimiento recomendado antes de programar (Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/spring-boot/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/spring-boot/7).
