# Módulo 16: Seguridad avanzada: OIDC, autorización fina, secretos y tokenización

> Profundiza la seguridad en escenarios empresariales reales: delegación de identidad con OAuth2/OIDC, autorización por recurso en backend con `@PreAuthorize`, integración SSO SAML2, gestión profesional de secretos y **tokenización de tarjetas** para minimizar alcance PCI DSS.

## Aprende construyendo

### Tema 1: OAuth2 y OpenID Connect (OIDC) con Spring Security · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- distinguir el propósito exacto de **OAuth2** (autorización) frente a **OpenID Connect / OIDC** (autenticación e identidad);
- diferenciar **Access Token** frente a **ID Token** sin usarlos al revés;
- delegar el inicio de sesión a un *Identity Provider* (Keycloak, Auth0, Entra ID) evitando gestionar contraseñas propias cuando no hace falta.

**Conceptos clave:** `OAuth2`, `OIDC`, `Access Token`, `ID Token`, `Identity Provider`

> **Problema real:** Un backend intenta autenticar usuarios usando el `ID Token` como si fuera un `Access Token` hacia microservicios aguas abajo, o acepta tokens sin validar `audience` ni emisor (`issuer`).

> **Modelo mental:** En un edificio corporativo, el **ID Token** es tu credencial con foto que dice quién eres al entrar por recepción; el **Access Token** es la llave magnética temporal con permisos concretos para abrir únicamente las salas autorizadas.

#### Glosario del tema

**OpenID Connect (OIDC)**
- **Definición técnica:** Capa de identidad estandarizada sobre OAuth 2.0 que entrega un **ID Token** (JWT firmado) con la identidad verificada del usuario y endpoints como `/userinfo`.
- **En palabras sencillas:** El estándar que añade «quién inició sesión» encima de OAuth 2.0, que originalmente solo resolvía «a qué recursos doy permiso».
- **Dónde se rompe la comparación:** Enviar el ID Token del frontend hacia tus APIs en lugar del Access Token viola los contratos de `aud` (audiencia) y mezcla identidad del cliente con autorización de APIs.
- **Ejemplo:** `spring-boot-starter-oauth2-client` redirige al login de Keycloak y valida el ID Token recibido.
- **Error típico:** Confundir Access Token con ID Token o usar OAuth2 sin validación estricta de `issuer` y `audience`.

#### ► CÓMO FUNCIONA

- **OAuth2 Client (`oauth2Login()`):** gestiona el flujo Authorization Code + PKCE contra tu IdP y establece la sesión del usuario.
- **Resource Server (`oauth2ResourceServer()`):** recibe el **Access Token** Bearer y valida firma, `exp` y `scope` / roles.

**Requisito del entorno:** Para probar el flujo completo contra un IdP real levanta Keycloak o un IdP en contenedor Docker configurando `issuer-uri`.

> **Trampa común:** Nunca confíes en el `sub` o `email` de un token sin verificar que tu servidor validó firma criptográfica, vigencia y `aud` esperado.

#### Checkpoint 1.1
¿Cuál de los dos tokens estándar de OIDC está diseñado para viajar hacia tus APIs de backend demostrando permisos de acceso?

Respuesta: El **Access Token** (mientras que el **ID Token** está destinado al cliente que autentica la identidad del usuario).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Revisa el flujo de roles y tokens
Verifica en tu cliente que `oauth2Login()` conserve sesión segura y que las llamadas a APIs externas reciban únicamente el Access Token con sus scopes acotados.

#### Ejercicio verificable 1
Avanzado. En OpenID Connect, ¿cómo se llama el token JWT dirigido al cliente cuya función es informar **quién** es el usuario autenticado (no autorizar APIs externas)?

<details>
<summary>Ver solución comentada</summary>

El **ID Token** certifica la identidad del usuario autenticado ante la aplicación cliente mediante claims como `sub`, `iss` y `aud`.

</details>

**Respuesta esperada:** ID Token

</details>

### Tema 2: Autorización por recurso y método con @PreAuthorize · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- activar autorización a nivel de método con `@EnableMethodSecurity`;
- evitar vulnerabilidades **IDOR / BOLA** comprobando propiedad del recurso (`@authz.esDueno(#id, authentication)`) y no solo roles globales;
- aplicar defensa en profundidad verificando permisos siempre en servidor aunque la UI oculte botones.

**Conceptos clave:** `@PreAuthorize`, `@EnableMethodSecurity`, `BOLA / IDOR`, `autorización por recurso`

> **Problema real:** El endpoint `GET /api/guias/1042` solo exige estar autenticado (`USER`), sin comprobar si la guía `1042` pertenece al usuario actual. Cualquier usuario registrado cambia el número en la URL y lee guías privadas de otros clientes (**IDOR**).

> **Modelo mental:** Pedir solo «¿tienes entrada al museo?» (`authenticated()`) en la puerta general no basta si existen bóvedas privadas: `@PreAuthorize` pone un control junto a la caja fuerte verificando que la llave coincide con el dueño exacto del recurso `#id`.

#### ► CÓMO FUNCIONA

```java
@PreAuthorize("hasRole('ADMIN') or @authz.esDueno(#id, authentication)")
public GuiaDto obtenerGuia(String id) {
  return repo.buscar(id);
}
```

> **Trampa común:** Ocultar botones en Angular o React cuando un usuario no tiene permiso es solo UX, **no seguridad**; la verificación por rol y propiedad debe ejecutarse siempre en el backend.

#### Checkpoint 2.1
¿Qué anotación de Spring Security habilita el soporte para `@PreAuthorize` y `@PostAuthorize` en tus servicios?

Respuesta: `@EnableMethodSecurity` en una clase `@Configuration`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Implementa una regla de propiedad evaluable
Activa `@EnableMethodSecurity`, crea un bean `@Component("authz")` con `esDueno(String id, Authentication auth)` y escribe pruebas `@WebMvcTest` / `@SpringBootTest` que verifiquen `403 Forbidden` cuando el dueño no coincide.

#### Ejercicio verificable 2
Avanzado. ¿Qué anotación en un método de servicio evalúa expresiones SpEL (como comprobar `hasRole` o propiedad del recurso `#id`) **antes** de ejecutar el cuerpo del método?

<details>
<summary>Ver solución comentada</summary>

`@PreAuthorize("...")` intercepta la llamada antes de entrar al método y devuelve acceso denegado (`403`) si la expresión evalúa a `false`.

</details>

**Respuesta esperada:** @PreAuthorize

</details>

### Tema 3: SAML 2.0 y hardening profesional de secretos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- identificar cuándo usar **SAML 2.0** (`spring-security-saml2-service-provider`) en integraciones SSO corporativas heredadas frente a OIDC;
- gestionar secretos fuera de Git mediante gestores dedicados, variables inyectadas y rotación;
- aplicar endurecimiento (*hardening*): TLS, exposición mínima de Actuator y escaneo automático de secretos en CI.

**Conceptos clave:** `SAML 2.0`, `SSO`, `secret manager`, `hardening`

> **Problema real:** Un equipo guarda la contraseña de base de datos o un secreto JWT dentro de `application.yml` en un repositorio «privado»; meses después el repositorio cambia de permisos o un respaldo filtra las credenciales comprometiendo todos los datos.

> **Modelo mental:** Guardar secretos en un repositorio «privado» es como esconder la llave debajo del tapete porque la calle es tranquila: en cuanto alguien entra una vez, todas las puertas quedan abiertas. Los secretos se inyectan al arrancar desde un gestor aislado (Vault / AWS Secrets Manager / variables de entorno cifradas) y se rotan sin cambiar código.

#### ► CÓMO FUNCIONA

- **SAML 2.0:** valida firma XML de las *assertions*, metadatos del IdP, ventanas temporales (`clock skew`) y audiencia exacta.
- **Hardening de secretos:** cero secretos en `.yml` o historial Git, TLS obligatorio en tránsito, rotación periódica y restricción de endpoints operativos (`/actuator/**`).

> **Trampa común:** Borrar una contraseña en un commit posterior NO la elimina del historial de Git; si alguna vez se subió un secreto, debe **rotarse e invalidarse inmediatamente** en el proveedor.

#### Checkpoint 3.1
Si por accidente subiste una clave privada a una rama remota y luego hiciste otro commit borrándola, ¿basta con ese segundo commit?

Respuesta: No; el secreto sigue visible en el historial anterior de Git, por lo que es obligatorio **revocar y rotar** esa credencial de inmediato.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Revisa tu archivo de configuración
Asegura que `application.yml` use placeholders `${DB_PASSWORD}` sin valores secretos literales por defecto y activa escaneo de secretos en tu pipeline CI.

#### Ejercicio verificable 3
Avanzado. ¿Qué protocolo basado en XML soporta `spring-security-saml2-service-provider` para integraciones de Single Sign-On corporativo legado?

<details>
<summary>Ver solución comentada</summary>

**SAML 2.0** (*Security Assertion Markup Language*) intercambia aserciones XML firmadas entre un Identity Provider y un Service Provider.

</details>

**Respuesta esperada:** SAML

</details>

### Tema 4: Tokenización de datos de tarjeta y reducción de PCI DSS · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- distinguir **tokenización aleatoria en bóveda** frente a cifrado reversible o hashing determinista;
- comprender cómo evitar que tu backend reciba números de tarjeta (PAN) reduce drásticamente el alcance **PCI DSS**;
- construir y probar una bóveda conceptual en Java puro con `SecureRandom`.

**Conceptos clave:** `tokenización`, `bóveda`, `PCI DSS`, `SecureRandom`

> **Problema real:** Una tienda en crecimiento guarda números de tarjeta cifrados en su propia base de datos PostgreSQL. Toda su infraestructura entra en auditoría PCI DSS costosa y el robo de la clave compromete miles de tarjetas.

> **Modelo mental:** Tokenizar es entregar el abrigo en un guardarropa certificado y recibir un boleto numerado aleatorio (`tok_8f3a...`): aunque alguien te robe el boleto en la calle, el número del boleto no tiene relación matemática con tu abrigo, y solo dentro de la bóveda autorizada pueden intercambiarlo para cobrar.

#### Glosario del tema

**tokenización**
- **Definición técnica:** Sustitución de un dato altamente sensible (como un número PAN de tarjeta) por un identificador opaco aleatorio sin derivación matemática, vinculado al valor real únicamente dentro de una bóveda aislada y auditada.
- **En palabras sencillas:** Cambiar el número real de tarjeta por un código aleatorio temporal emitido por la pasarela de pago para que tu tienda nunca almacene ni toque los dígitos reales.
- **Dónde se rompe la comparación:** Usar un hash como `SHA-256(tarjeta)` como «token» es inseguro porque los 16 dígitos de una tarjeta tienen baja entropía conocida (BIN + dígito Luhn) y se revierten por fuerza bruta en minutos.
- **Ejemplo:** El navegador envía la tarjeta al SDK de Stripe/Wompi/Mercado Pago; tu backend recibe `tok_...` y últimos 4 dígitos (`****1111`).
- **Error típico:** Enviar la tarjeta primero a tu backend REST «para reenviarla a la pasarela» o guardar hashes como sustituto de tokens aleatorios.

#### ► CÓMO FUNCIONA

```mermaid
sequenceDiagram
  participant N as Navegador (SDK Pasarela)
  participant P as Pasarela / Bóveda
  participant T as Backend de Tienda
  N->>P: Número real de tarjeta (directo)
  P-->>N: Token opaco tok_...
  N->>T: Pedido + tok_...
  T->>P: Cobrar con tok_...
  P-->>T: Pago aprobado
  T->>T: Guarda pedido + tok_... + últimos 4 dígitos
```

```java
import java.security.SecureRandom;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.Map;

public class Tokenizacion {
  static class Boveda {
    private final Map<String, String> tarjetaPorToken = new HashMap<>();
    private final SecureRandom azar = new SecureRandom();

    String tokenizar(String numeroTarjeta) {
      byte[] bytes = new byte[12];
      azar.nextBytes(bytes);
      String token = "tok_" + HexFormat.of().formatHex(bytes);
      tarjetaPorToken.put(token, numeroTarjeta);
      return token;
    }

    String recuperar(String token) {
      String tarjeta = tarjetaPorToken.get(token);
      if (tarjeta == null) throw new IllegalArgumentException("token desconocido");
      return tarjeta;
    }
  }

  record PedidoGuardado(String id, String tokenTarjeta, String ultimos4) {}

  public static void main(String[] args) {
    var boveda = new Boveda();
    String tarjeta = "4111111111111111";
    String token = boveda.tokenizar(tarjeta);
    var pedido = new PedidoGuardado("P-1", token, tarjeta.substring(12));
    System.out.println("La tienda guarda: " + pedido.id() + ", token de "
      + pedido.tokenTarjeta().length() + " caracteres, tarjeta ****" + pedido.ultimos4());
    System.out.println("¿El token contiene la tarjeta? " + pedido.tokenTarjeta().contains(tarjeta));
    System.out.println("La bóveda la recupera: " + boveda.recuperar(token).equals(tarjeta));
  }
}
```

> **Trampa común:** Nunca derives un token aplicando `SHA-256` sobre el número de tarjeta: usa siempre generación aleatoria criptográfica (`SecureRandom`) o el SDK directo de tu procesador de pagos.

#### Checkpoint 4.1
¿Por qué la generación de tokens debe usar `SecureRandom` en vez de un hash SHA-256 sobre el número PAN?

Respuesta: Porque un número de tarjeta (16 dígitos con prefijo BIN conocido y checksum Luhn) tiene pocas combinaciones reales y un hash determinista puede revertirse por fuerza bruta rápidamente, mientras un token aleatorio no guarda ninguna relación con el número.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta la bóveda mínima en Java
```bash
java Tokenizacion.java
```

```text
La tienda guarda: P-1, token de 28 caracteres, tarjeta ****1111
¿El token contiene la tarjeta? false
La bóveda la recupera: true
```

#### Resumen
- OIDC provee identidad (`ID Token`) sobre OAuth2 (`Access Token`).
- `@PreAuthorize` protege acceso por recurso/dueño en el backend contra IDOR/BOLA.
- Nunca guardes secretos en Git ni recibas tarjetas crudas: tokeniza directamente con el SDK de tu pasarela.

#### Ejercicio verificable 4
Avanzado. En Java estándar, ¿qué clase criptográficamente segura debes usar para generar los bytes aleatorios de un token opaco en lugar de `java.util.Random`?

<details>
<summary>Ver solución comentada</summary>

`java.security.SecureRandom` genera aleatoriedad criptográficamente impredecible apta para tokens y claves de seguridad.

</details>

**Respuesta esperada:** SecureRandom

#### En el trabajo
Combinar delegación en un IdP estándar, verificación de propiedad en cada endpoint (`@PreAuthorize`), gestión de secretos fuera de Git y tokenización directa en el cliente reduce drásticamente tanto la superficie de ataque como el esfuerzo de cumplimiento regulatorio.

</details>
