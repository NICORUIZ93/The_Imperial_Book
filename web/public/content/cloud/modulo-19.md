# Módulo 19: Autenticación de usuarios con Cognito

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Autenticación de usuarios con Cognito**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué no construir tu propio sistema de autenticación**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Autenticación de usuarios con Cognito**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Autenticación de usuarios con Cognito**.

**Ficha conceptual (las 5 preguntas clave para Autenticación de usuarios con Cognito):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Autenticación de usuarios con Cognito** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Autenticación de usuarios con Cognito** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Autenticación de usuarios con Cognito** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Autenticación de usuarios con Cognito**. |


### Tema 1: Por qué no construir tu propio sistema de autenticación · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: registrar un conductor real de RutaFlow en un User Pool de Amazon Cognito, distinguiendo entre el directorio de usuarios (`UserPool`) y las aplicaciones cliente (`UserPoolClient`) en lugar de construir un sistema de autenticación propio. Prerrequisitos: Módulo 6 completo.

**Problema real:** Un equipo implementa su propia tabla `usuarios` con contraseñas en PostgreSQL usando hashes rápidos (SHA-256 sin salt o bcrypt mal configurado), tokens JWT firmados con un secreto hardcoded y flujos caseros de "olvidé mi contraseña". Al primer pentest aparecen vulnerabilidades críticas: enumeración de cuentas, tokens imposibles de rotar o revocar, ausencia de MFA y exposición de datos sensibles ante una brecha. Delegar identidad a Cognito (o Auth0 / Firebase Auth / Microsoft Entra External ID) externaliza hashing, verificación por correo, MFA, bloqueo ante fuerza bruta y estándares OIDC/OAuth 2.0.

**Modelo mental:** En Cognito, un **User Pool** es el directorio gestionado de identidades (donde viven los usuarios, atributos como `email`, políticas de contraseña y ciclo de confirmación `UNCONFIRMED` -> `CONFIRMED`), mientras que un **App Client** (`UserPoolClient`) representa cada aplicación concreta que se conecta a ese directorio (ej. `app-conductor` móvil sin secreto, o backend confidencial con secreto), controlando qué flujos de autenticación permite. (Aparte existen los **Identity Pools**, que intercambian un token ya autenticado por credenciales IAM temporales de AWS si una app móvil necesita acceder directo a S3/DynamoDB).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    U["Conductor"] -->|sign-up + password| CP["Cognito User Pool
(hashing, verificación, códigos)"]
    CP -->|UserConfirmed:false + UserSub| U
    U -->|confirm-sign-up con código| CP
    CP -->|usuario confirmado, listo para initiate-auth| U
```

1. **Registro delegado al Cognito User Pool:** Cuando el conductor envía `sign-up` con su contraseña, Cognito se encarga del hashing seguro, las políticas de complejidad y el envío del código de verificación, devolviendo `UserConfirmed: false` junto al identificador estable `UserSub`.
2. **Confirmación de identidad:** El usuario presenta el código recibido mediante `confirm-sign-up`, demostrando control real del correo o teléfono registrado.
3. **Cuenta lista para autenticar:** Una vez confirmado, Cognito habilita `initiate-auth` para emitir tokens estándar, evitando que tu equipo mantenga código propio propenso a vulnerabilidades de criptografía o recuperación de cuentas.

#### Conceptos clave
- **User Pool:** Directorio gestionado de usuarios en Cognito que almacena cuentas, valida contraseñas, gestiona verificación de email/teléfono, MFA y emite tokens JWT tras el login.
- **App Client (`UserPoolClient`):** Configuración registrada dentro de un User Pool que identifica a una app específica (web, móvil, CLI) y define sus flujos OAuth/auth permitidos y expiración de tokens.
- **Identity Pool vs User Pool:** El User Pool resuelve *autenticación* (quién es el usuario y emitir JWT); el Identity Pool resuelve *autorización hacia APIs de AWS* (canjear un JWT por credenciales temporales IAM STS).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Crear un `UserPoolClient` con secreto habilitado (el valor por defecto en consola si no pasas `--no-generate-secret`) para una app móvil o SPA de navegador: un cliente público no puede proteger el `ClientSecret`, y todas las llamadas `sign-up` o `initiate-auth` fallarán si no envían el `SECRET_HASH` calculado. Asimismo, intentar iniciar sesión inmediatamente tras `sign-up` sin confirmar al usuario (`confirm-sign-up` o `admin-confirm-sign-up`) falla con `UserNotConfirmedException`.

```bash
aws cognito-idp create-user-pool --pool-name MiApp --auto-verified-attributes email
aws cognito-idp sign-up --client-id <client-id> --username alice@ejemplo.com --password "Segura123!" --user-attributes Name=email,Value=alice@ejemplo.com
```

```bash
aws cognito-idp create-user-pool --pool-name MiApp --auto-verified-attributes email
aws cognito-idp create-user-pool-client --user-pool-id <pool-id> --client-name web-client --no-generate-secret
```

```bash
POOL_ID=$(aws cognito-idp create-user-pool --pool-name RutaFlowConductores --auto-verified-attributes email --query UserPool.Id --output text)
CLIENT_ID=$(aws cognito-idp create-user-pool-client --user-pool-id "$POOL_ID" --client-name app-conductor --no-generate-secret --query UserPoolClient.ClientId --output text)
aws cognito-idp sign-up --client-id "$CLIENT_ID" --username conductor-c891@rutaflow.com --password "Segura123!" \
  --user-attributes Name=email,Value=conductor-c891@rutaflow.com
```

#### Ejercicio verificable 1
Tras ejecutar `sign-up` para `conductor-c891@rutaflow.com` en `RutaFlowConductores`, confirma al usuario administrativamente desde la CLI con `aws cognito-idp admin-confirm-sign-up --user-pool-id "$POOL_ID" --username conductor-c891@rutaflow.com` y verifica su estado actual con `admin-get-user`.

**Respuesta esperada:** El comando `sign-up` inicial devuelve `"UserConfirmed": false` y un UUID `"UserSub"`. Tras ejecutar `admin-confirm-sign-up`, `aws cognito-idp admin-get-user --user-pool-id "$POOL_ID" --username conductor-c891@rutaflow.com` reporta `"UserStatus": "CONFIRMED"`, habilitando al conductor para autenticarse en el siguiente tema.

</details>

### Tema 2: Access Token, ID Token y Refresh Token · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: autenticar al conductor del Tema 1 con Cognito, inspeccionar los tres tokens JWT devueltos (`AccessToken`, `IdToken`, `RefreshToken`) y justificar cuál debe enviarse en la cabecera `Authorization: Bearer` al llamar a `POST /entregas`. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Un desarrollador frontend guarda los tokens tras el login y envía el **ID Token** en todas las llamadas hacia el backend (`POST /entregas`), o bien guarda el **Access Token** indefinidamente sin usar el **Refresh Token**. Cuando la API migra a autorización por scopes OAuth 2.0 (`entregas:write`) o exige verificar `token_use === "access"` en API Gateway / backend, todas las peticiones con ID Token son rechazadas porque un ID Token describe quién es el usuario para la UI, no qué permisos delegados tiene ante una API de recursos.

**Modelo mental:** Los tres tokens cumplen roles estrictamente separados según OpenID Connect y OAuth 2.0: (1) el **ID Token** (JWT) es una credencial de *identidad* para la aplicación cliente (`email`, `sub`, `cognito:groups`), nunca un pase para autorizar microservicios de backend cuando hay scopes; (2) el **Access Token** (JWT) es el pase de *autorización* que se envía en `Authorization: Bearer` al Resource Server (`POST /entregas`) porque incluye `scope` y `token_use: "access"`; y (3) el **Refresh Token** (opaco, de vida larga: días) permanece guardado de forma segura para obtener nuevos Access/ID Tokens de vida corta (minutos/1 h) sin pedir la contraseña otra vez.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["Access Token"] --> A1["autoriza acceso a APIs (permisos, scopes)"]
    B["ID Token"] --> B1["identidad del usuario (sub, email, grupos)"]
    C["Refresh Token"] --> C1["renueva Access/ID Token sin reingresar credenciales"]
```

1. **Access Token (qué puede hacer):** Transporta permisos y *scopes* para que tu API Gateway o backend decida si autoriza una llamada a un endpoint; suele expirar rápido (minutos u hora) para acotar el riesgo si se intercepta.
2. **ID Token (quién es el usuario):** Contiene los atributos de identidad (`sub`, `email`, grupos) que usa el cliente para personalizar la interfaz y mostrar el perfil autenticado, no para autorizar llamadas internas.
3. **Refresh Token (continuidad de sesión):** Tiene mayor duración y se guarda de forma segura para pedir nuevos Access e ID Tokens cuando caducan, manteniendo la sesión abierta sin pedir la contraseña cada hora.

#### Conceptos clave
- **Access Token (JWT):** Token portador de corta duración con `token_use: "access"` y `scope`, diseñado para autorizar peticiones hacia APIs protegidas (`Authorization: Bearer <AccessToken>`).
- **ID Token (JWT):** Token firmado con `token_use: "id"` y claims de perfil (`sub`, `email`, `name`) consumido por la aplicación cliente para mostrar la identidad del usuario logueado.
- **Refresh Token:** Credencial de larga duración que permite invocar el flujo `REFRESH_TOKEN_AUTH` para emitir nuevos Access e ID Tokens sin reautenticar al usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Olvidar habilitar `ALLOW_USER_PASSWORD_AUTH` en `--explicit-auth-flows` al crear el `UserPoolClient` en AWS real: `initiate-auth` con `--auth-flow USER_PASSWORD_AUTH` fallará con `InvalidParameterException: Auth flow not enabled for this client`. Igualmente peligroso es confiar en el payload de un JWT decodificándolo solo con Base64 en el backend sin verificar criptográficamente su firma (`kid` contra el endpoint JWKS del User Pool), `iss`, `exp` y `token_use`.

```bash
aws cognito-idp initiate-auth --client-id <client-id> --auth-flow USER_PASSWORD_AUTH --auth-parameters USERNAME=alice@ejemplo.com,PASSWORD="Segura123!"
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
aws cognito-idp initiate-auth --client-id "$CLIENT_ID" --auth-flow USER_PASSWORD_AUTH \
  --auth-parameters USERNAME=conductor-c891@rutaflow.com,PASSWORD="Segura123!" \
  --query 'AuthenticationResult.{Access:AccessToken,Id:IdToken,Refresh:RefreshToken}'
```

#### Ejercicio verificable 2
Ejecuta `initiate-auth` para `conductor-c891@rutaflow.com`, toma el `Access` e `Id` devueltos (cadenas separadas por dos puntos `header.payload.signature`), decodifica el segmento central (`payload`) de ambos en Base64 y verifica el valor del claim `token_use` en cada uno; luego explica cuál enviarías en `POST /entregas`.

**Respuesta esperada:** El payload decodificado del `AccessToken` muestra `"token_use": "access"` (y `scope` / `client_id`), mientras el del `IdToken` muestra `"token_use": "id"` (y `email`, `sub`, `aud`). Para llamar `POST /entregas` se debe enviar el **AccessToken** en la cabecera `Authorization: Bearer <AccessToken>`.

</details>

### Tema 3: OAuth 2.0 y PKCE · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

![Flujo OAuth 2.0 con PKCE: la app genera verifier y challenge, el usuario se autentica y la app cambia código más verifier por tokens](content/figures/animados/oauth2-pkce.svg)

*Figura animada. El código de autorización solo sirve junto al verifier que nunca salió de la app.*

#### Objetivos
Al finalizar este tema podrás: armar los parámetros criptográficos del flujo **OAuth 2.0 Authorization Code con PKCE** que la app móvil del conductor necesita para autenticarse de forma segura sin almacenar ningún secreto de cliente en el binario ni en el navegador. Prerrequisitos: Temas 1-2 de este módulo.

**Problema real:** Una app móvil de conductores o una SPA en React implementa el flujo clásico de OAuth *Implicit Grant* (recibiendo el token directo en el fragmento `#access_token=` de la URL) o incrusta un `client_secret` dentro del paquete APK/IPA para usar *Authorization Code*. Cualquiera que descompile la app extrae el secreto en segundos, y si otra app maliciosa instalada en el teléfono intercepta el esquema de redirección (`rutaflow://callback`), roba el código de autorización y lo canjea por tokens del conductor.

**Modelo mental:** **PKCE** (*Proof Key for Code Exchange*, RFC 7636) sustituye el secreto estático compartido por un secreto dinámico *por cada intento de login*: (1) la app genera localmente un `code_verifier` aleatorio de alta entropía que **nunca sale del dispositivo** durante la redirección; (2) deriva su hash SHA-256 en Base64URL (`code_challenge`) y lo envía al abrir `/oauth2/authorize`; (3) cuando Cognito devuelve el `code` tras el login, aunque un atacante intercepte ese `code`, no puede canjearlo en `/oauth2/token` porque Cognito exige el `code_verifier` original para comprobar `SHA256(code_verifier) == code_challenge`.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant Cliente
    participant Servidor
    Note over Cliente: genera verificador aleatorio → deriva un challenge
    Cliente->>Servidor: inicia flujo de autorización con el challenge
    Servidor->>Cliente: emite código de autorización
    Cliente->>Servidor: presenta el código + el verificador ORIGINAL
    Servidor->>Cliente: valida y emite el token
```

1. **Compromiso criptográfico inicial:** Antes de abrir el login, el cliente genera un secreto aleatorio (*code verifier*) en memoria, calcula su hash (*code challenge*) y envía solo ese *challenge* al servidor de autorización.
2. **Intercambio con prueba de posesión:** El servidor responde con un código de autorización temporal; para canjearlo por tokens, el cliente debe presentar tanto ese código como el *verifier* original.
3. **Defensa contra intercepción:** El servidor vuelve a aplicar el hash al *verifier* y comprueba que coincide con el *challenge* inicial; si un atacante robó el código de autorización en tránsito pero no posee el *verifier*, no puede obtener el token.

#### Conceptos clave
- **`code_verifier`:** Cadena aleatoria criptográficamente segura (43–128 caracteres) generada por el cliente al iniciar el login y conservada solo en memoria/sesión local hasta el canje del código.
- **`code_challenge` (`S256`):** Transformación unidireccional `BASE64URL(SHA256(code_verifier))` enviada en la petición de autorización para vincular el código emitido a ese cliente específico.
- **Cliente público (Public Client):** Aplicación (móvil nativa o SPA) incapaz de custodiar secretos confidenciales; debe usar Authorization Code + PKCE en lugar de Implicit Flow o `client_secret`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Usar `base64` estándar en lugar de **Base64URL sin relleno (`=`)** al derivar `code_verifier` y `code_challenge`: caracteres como `+`, `/` o `=` rompen la validación `S256` en `/oauth2/token` con error `invalid_grant` (por eso el script transforma `+/` en `-_` y elimina `=`). Otra trampa frecuente en Cognito es olvidar registrar exactamente la URL de retorno (`rutaflow://callback`) en `CallbackURLs` y habilitar `code` en `AllowedOAuthFlows` del `UserPoolClient`, lo que provoca `redirect_mismatch` en el navegador.

```bash
aws cognito-idp describe-user-pool-client --user-pool-id "$POOL_ID" --client-id "$CLIENT_ID" \
  --query 'UserPoolClient.AllowedOAuthFlows'
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
CODE_VERIFIER=$(openssl rand -base64 48 | tr '+/' '-_' | tr -d '=')
CODE_CHALLENGE=$(printf '%s' "$CODE_VERIFIER" | openssl dgst -sha256 -binary | base64 | tr '+/' '-_' | tr -d '=')
echo "verifier: ${#CODE_VERIFIER} caracteres, challenge: ${#CODE_CHALLENGE} caracteres"
echo "Abre en el navegador: http://localhost:4566/oauth2/authorize?client_id=$CLIENT_ID&response_type=code&code_challenge=$CODE_CHALLENGE&code_challenge_method=S256&redirect_uri=rutaflow://callback"
```

#### Ejercicio verificable 3
Genera un par `CODE_VERIFIER` y `CODE_CHALLENGE` ejecutando el bloque de comandos anterior, comprueba que ninguno contenga caracteres `+`, `/` ni `=`, y actualiza el cliente de Cognito (o verifica con `describe-user-pool-client`) comprobando que `AllowedOAuthFlows` incluya `"code"` y que `CallbackURLs` incluya `"rutaflow://callback"`.

**Respuesta esperada:** El comando imprime longitudes válidas (`verifier: 64 caracteres, challenge: 43 caracteres`, ambos dentro del rango RFC 7636 de 43–128 chars y sin `+/=`), y `aws cognito-idp describe-user-pool-client` refleja `"AllowedOAuthFlows": ["code"]` junto con el `redirect_uri` autorizado (tras configurarlo con `update-user-pool-client`).

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué no construir tu propio sistema de autenticación**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Autenticación de usuarios con Cognito** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se otorga permiso `AdministratorAccess` (`*:*`) a una función o instancia cuando solo necesitaba leer un bucket concreto (violando mínimo privilegio).

#### Procedimiento recomendado antes de programar (Autenticación de usuarios con Cognito)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Autenticación de usuarios con Cognito** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Autenticación de usuarios con Cognito** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Autenticación de usuarios con Cognito** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Autenticación de usuarios con Cognito** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Autenticación de usuarios con Cognito** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Autenticación de usuarios con Cognito** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 18](/curso/cloud/18) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 20](/curso/cloud/20).
