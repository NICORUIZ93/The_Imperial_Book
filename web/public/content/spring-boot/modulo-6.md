# Módulo 6: Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF

> **De dónde venimos:** En el [Módulo 5: Testing en Spring Boot](/curso/spring-boot/5) dejaste listo en `~/labs/spring-boot/aurora-api`: *Suite de pruebas por capas (@WebMvcTest, @DataJpaTest y Testcontainers PostgreSQL) ejecutándose en verde*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-boot/aurora-api`** de **Tienda Aurora API (aurora-api)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Spring Security I: SecurityFilterChain, BCrypt, JWT, CORS y CSRF**.

## Aprende construyendo

### Tema 1: SecurityFilterChain moderno con principio deny-by-default · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar seguridad declarando un `@Bean SecurityFilterChain` con sintaxis lambda DSL de Spring Security 6
- aplicar el principio *deny-by-default* (`.anyRequest().authenticated()`) abriendo solo rutas explícitas como `/api/health`
- diferenciar `401 Unauthorized` (sin identidad) de `403 Forbidden` (identidad sin permiso)

> **Antes de empezar:** Al añadir `spring-boot-starter-security`, Spring coloca una cadena de filtros **delante** de `DispatcherServlet` bloqueando todo por defecto hasta que declares tus reglas.

> **Problema real:** Un desarrollador copia un snippet viejo que termina en `.anyRequest().permitAll()` y deja expuestos sin autenticación todos los endpoints administrativos nuevos que se agreguen en el futuro.

> **Modelo mental:** `SecurityFilterChain` es el control de seguridad del aeropuerto antes de llegar a las puertas de embarque (`@RestController`): las reglas se evalúan **de arriba hacia abajo** y la última regla cierra el paso a todo lo no listado explícitamente.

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

#### Glosario del tema
- **`SecurityFilterChain`:** Bean de Spring Security 6 que define la cadena ordenada de filtros de autenticación y autorización HTTP.
- **Deny-by-default:** Principio de seguridad donde todo acceso no autorizado explícitamente queda denegado (`anyRequest().authenticated()`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/security/SecurityConfig.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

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
                .requestMatchers(HttpMethod.GET, "/api/health").permitAll()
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

Nota el orden: primero `/api/health` público, luego `/api/admin/**` restringido a `ADMIN`, y finalmente `.anyRequest().authenticated()` cerrando todo lo demás.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Poner `.anyRequest().authenticated()` ANTES de `.requestMatchers("/api/health").permitAll()`: Spring lanza error o ignora las reglas posteriores.

> **Si algo falla:**
> - **`WebSecurityConfigurerAdapter cannot be resolved`:** Fue eliminado en Spring Security 6 / Boot 3; usa siempre `@Bean SecurityFilterChain`.

> **Dudas frecuentes:**
> - *¿Por qué `hasRole("ADMIN")` busca `ROLE_ADMIN`?* Spring Security añade automáticamente el prefijo `ROLE_` cuando usas `hasRole`; si prefieres controlar el nombre exacto usa `hasAuthority("SCOPE_pedidos:write")`.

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

> **Antes de empezar:** Un JWT (*JSON Web Token*) NO cifra tus datos (cualquiera puede decodificar el Base64): su poder está en la **firma criptográfica** verificable sin consultar la base de datos en cada petición.

> **Problema real:** Un desarrollador parsea el Base64 del payload JWT a mano sin verificar la firma ni `exp`; cualquier atacante cambia `"role":"USER"` por `"role":"ADMIN"` y toma control del sistema.

> **Modelo mental:** Un JWT es una credencial plastificada firmada con sello oficial (clave privada del servidor de identidad): tu API solo necesita la clave pública (`jwk-set-uri`) para confirmar que nadie la alteró ni venció.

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

#### Glosario del tema
- **OAuth2 Resource Server:** API que protege sus recursos validando tokens de acceso (JWT) emitidos por un Authorization Server externo.
- **JWKS (JSON Web Key Set):** Endpoint público que expone las claves públicas vigentes para validar firmas JWT permitiendo rotación sin caídas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/web/PerfilController.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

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

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL (GET /api/yo responde {usuarioId, emisor} tras validar JWT)
> ```

> **Trampa común:** Guardar contraseñas o datos confidenciales dentro del payload de un JWT: el payload solo está codificado en Base64URL y cualquiera puede leerlo.

> **Si algo falla:**
> - **`401 Invalid signature`:** La clave pública o `issuer-uri` no coincide con el emisor que firmó el token, o el reloj del servidor está desfasado.

> **Dudas frecuentes:**
> - *¿Cómo pruebo `/api/yo` en `@WebMvcTest` sin un servidor OAuth real?* Usando `spring-security-test` con `mvc.perform(get("/api/yo").with(jwt().jwt(j -> j.subject("user-7"))))`.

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

> **Antes de empezar:** CORS es una protección del navegador que bloquea llamadas desde `http://localhost:4200` hacia `http://localhost:8080` a menos que tu backend autorice explícitamente ese origen.

> **Problema real:** Un desarrollador desactiva CSRF en una aplicación que autentica con cookies de sesión y abre `allowedOrigins("*")` permitiendo peticiones maliciosas desde sitios externos.

> **Modelo mental:** **CORS** decide qué sitios web tienen permiso para leer tus respuestas desde un navegador; **CSRF** evita que otro sitio abuse de una cookie de sesión que el navegador envía automáticamente.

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

#### Glosario del tema
- **CORS (Cross-Origin Resource Sharing):** Mecanismo de cabeceras HTTP mediante el cual el servidor indica al navegador qué orígenes externos pueden consumir la API.
- **CSRF (Cross-Site Request Forgery):** Ataque donde una página maliciosa engaña al navegador para enviar una petición autenticada con las cookies activas del usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora API (aurora-api)** · Carpeta única `~/labs/spring-boot/aurora-api` · Archivo que creas o editas ahora: `src/main/java/com/aurora/api/security/CorsConfig.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/spring-boot/aurora-api`: `gradlew`, `build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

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

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Configurar `CORS` solo en `@CrossOrigin` olvidando `.cors(Customizer.withDefaults())` en `SecurityFilterChain`: el filtro de seguridad rechaza la petición `OPTIONS` con `401` antes de llegar al controlador.

> **Si algo falla:**
> - **El navegador reporta CORS bloqueado en `OPTIONS`:** Verifica que `.cors(Customizer.withDefaults())` está activado en `SecurityFilterChain`.

> **Dudas frecuentes:**
> - *¿Por qué `curl` no falla por CORS pero el navegador sí?* Porque CORS lo aplica el navegador web, no el servidor ni herramientas CLI como `curl`.

#### Ejercicio verificable 3
¿En qué único caso es seguro desactivar la protección CSRF en Spring Security?

**Respuesta esperada:** Cuando la API es estrictamente stateless autenticada únicamente mediante cabecera Authorization: Bearer y no usa cookies de sesión

</details>

> **Hacia dónde vamos:** Ya tienes listo *Configuración SecurityFilterChain stateless con JWT, roles explícitos y pruebas de acceso 401/403/200* dentro de `~/labs/spring-boot/aurora-api`. En el [Módulo 7: Actuator y observabilidad](/curso/spring-boot/7) continuaremos sobre estos mismos archivos para avanzar a **Configuración tipada (@ConfigurationProperties), Actuator y observabilidad**.
