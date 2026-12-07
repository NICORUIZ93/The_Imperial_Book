# Módulo 2: Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué las contraseñas requieren Argon2id o scrypt con sal única (nunca SHA-256)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La seguridad en aplicaciones parte de asumir que toda entrada externa es hostil y aplicar **defensa en profundidad**: validación estricta en el servidor, consultas parametrizadas, hashing lento para contraseñas (`Argon2`/`bcrypt`), control de acceso por recurso (evitando IDOR) y gestión segura de secretos. En este módulo aplicas exactamente ese principio al trabajar con **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies**.

**Ficha conceptual (las 5 preguntas clave para Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies** dentro de `seguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies** en proyectos de seguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `seguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies**. |


### Tema 1: Por qué las contraseñas requieren Argon2id o scrypt con sal única (nunca SHA-256) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `crypto.scryptsync` / `scrypt` (nativo de node) o `argon2` (argon2id, primera opción owasp): Nunca SHA-256/MD5 para contraseñas
- generar una `salt` aleatoria de 16 bytes distinta para cada usuario: Anula ataques de diccionario precalculado (*rainbow tables*)
- verificar siempre con `crypto.timingsafeequal`: Cero filtración por tiempo

**Problema real:** Una filtración de base de datos expone todas las contraseñas porque se guardaron con MD5 o SHA-256 simple.

#### Cómo funciona

```mermaid
flowchart LR
  Pass["Contraseña + Salt única 16B"] -->|"scrypt / Argon2id (lento + RAM)"| Hash["salt:hash guardado en BD"]
```

1. **Usar `crypto.scryptSync` / `scrypt` (nativo de Node) o `argon2` (Argon2id, primera opción OWASP):** Nunca SHA-256/MD5 para contraseñas.
2. **Generar una `salt` aleatoria de 16 bytes distinta para CADA usuario:** Anula ataques de diccionario precalculado (*rainbow tables*).
3. **Verificar siempre con `crypto.timingSafeEqual`:** Cero filtración por tiempo.

#### Conceptos clave
- **Salt (sal):** Valor aleatorio único generado por usuario y concatenado a la contraseña antes de hashear para impedir hashes idénticos y rainbow tables.
- **Argon2id / scrypt:** Funciones derivadoras de clave resistentes a fuerza bruta con GPU/ASIC por exigir mucha memoria además de CPU.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/06_passwords.mjs`:

```js
import crypto from 'node:crypto';

export function hashearPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verificarPassword(password, guardado) {
  const [salt, hashHex] = guardado.split(':');
  const derivado = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(Buffer.from(hashHex, 'hex'), derivado);
}

const h = hashearPassword('AuroraSegura#2026');
console.log('Correcta:', verificarPassword('AuroraSegura#2026', h), '| Incorrecta:', verificarPassword('otra', h));
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/06_passwords.mjs
```

Hasheo real de contraseñas con sal de 128 bits, `scrypt` resistente a GPU y comparación en tiempo constante.

**Salida esperada:**
```text
Correcta: true | Incorrecta: false
```

> **Trampa común:** Usar una «sal fija global» igual para todos los usuarios o truncar contraseñas cortas por miedo a `bcrypt` (72 bytes).

**Si algo falla:**
- **En servidores HTTP de alto tráfico:** Usa la versión asíncrona `crypto.scrypt(...)` (con `util.promisify`) para no bloquear el Event Loop de Node.

#### Ejercicio verificable 1
¿Por qué dos usuarios que eligen la misma contraseña generan hashes completamente distintos cuando usas `scrypt` o `Argon2id` correctamente?

**Respuesta esperada:** Porque cada usuario recibe su propia sal (salt) aleatoria única antes de calcular el hash

</details>

### Tema 2: Cookies de sesión seguras (HttpOnly, Secure, SameSite) y prevención de Session Fixation · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- rotar siempre el id de sesión al hacer login: Previene ataques de *Session Fixation*
- invalidar la sesión en el servidor al cerrar sesión (`logout`): No basta con borrar la cookie en el navegador
- aplicar tiempos de inactividad y expiración absoluta: Acota la ventana de riesgo

**Problema real:** Un script XSS roba `document.cookie` porque la cookie de sesión no tenía `HttpOnly`.

#### Cómo funciona

```mermaid
flowchart LR
  Ck["Set-Cookie: __Host-sid=...; HttpOnly; Secure; SameSite=Lax; Path=/"] --> Safe["Protegida contra XSS, HTTP plano y CSRF"]
```

1. **Rotar SIEMPRE el ID de sesión al hacer login:** Previene ataques de *Session Fixation*.
2. **Invalidar la sesión en el servidor al cerrar sesión (`logout`):** No basta con borrar la cookie en el navegador.
3. **Aplicar tiempos de inactividad y expiración absoluta:** Acota la ventana de riesgo.

#### Conceptos clave
- **`HttpOnly`:** Atributo de cookie que bloquea su lectura desde `document.cookie` en JavaScript, protegiéndola frente a robos vía XSS.
- **Session Fixation:** Ataque donde el atacante fija un ID de sesión conocido antes del login; se previene regenerando el ID tras autenticar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/07_cookie_segura.mjs`:

```js
export function construirCookieSesion(token, maxAgeSeg = 3600) {
  return `__Host-aurora_sid=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAgeSeg}`;
}
console.log(construirCookieSesion('tok_demo_123'));
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/07_cookie_segura.mjs
```

El prefijo `__Host-` exige además al navegador que la cookie tenga `Secure`, `Path=/` y sin atributo `Domain` amplio.

**Salida esperada:**
```text
__Host-aurora_sid=tok_demo_123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600
```

> **Trampa común:** Guardar tokens de sesión sensibles en `localStorage`: cualquier librería de terceros con XSS puede leer todo `localStorage` en 1 línea.

**Si algo falla:**
- **Nota:** Para SPAs con API en el mismo sitio, las cookies `HttpOnly; Secure; SameSite=Lax` son más resistentes al robo por XSS que `localStorage`.

#### Ejercicio verificable 2
¿Qué ataque específico impide el atributo `HttpOnly` en una cookie de sesión?

**Respuesta esperada:** Impide que código JavaScript malicioso (XSS) lea la cookie de sesión a través de document.cookie

</details>

### Tema 3: Protección contra fuerza bruta, Credential Stuffing y enumeración de cuentas · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- devolver siempre el mismo mensaje y código (`401`) falle el correo o la contraseña: Evita enumeración de usuarios
- aplicar rate limiting por cuenta + ip (sin bloquear permanentemente cuentas ajenas con 3 intentos por dos): Equilibrio entre seguridad y disponibilidad
- ofrecer mfa (totp / webauthn passkeys) en cuentas de alto valor y administradores: Bloquea >99 % de robos por contraseñas reutilizadas

**Problema real:** Un login responde «Este correo no existe» vs «Contraseña incorrecta», permitiendo a un bot recolectar todos los correos registrados.

#### Cómo funciona

```mermaid
flowchart LR
  Login["POST /login"] --> RL["Rate limit IP + cuenta"] --> Gen["Mensaje único: Credenciales inválidas"]
```

1. **Devolver siempre el mismo mensaje y código (`401`) falle el correo o la contraseña:** Evita enumeración de usuarios.
2. **Aplicar rate limiting por cuenta + IP (sin bloquear permanentemente cuentas ajenas con 3 intentos por DoS):** Equilibrio entre seguridad y disponibilidad.
3. **Ofrecer MFA (TOTP / WebAuthn Passkeys) en cuentas de alto valor y administradores:** Bloquea >99 % de robos por contraseñas reutilizadas.

#### Conceptos clave
- **Credential Stuffing:** Ataque automatizado que prueba credenciales filtradas de otros servicios explotando la reutilización de contraseñas.
- **Enumeración de usuarios:** Fuga de información que permite a un atacante averiguar qué correos están registrados en el sistema.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/login-seguro.md`:

```markdown
# Checklist de autenticación robusta
1. Argon2id o `scrypt` con sal única de 16+ bytes.
2. Mensajes uniformes en login y recuperación de contraseña.
3. Rate limit progresivo por IP y cuenta + MFA / Passkeys.
4. Rotar ID de sesión al autenticar e invalidar sesiones al cambiar contraseña.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/login-seguro.md && echo "Checklist login seguro listo"
```

Estas 4 medidas bloquean los ataques automatizados más frecuentes contra portales de acceso.

**Salida esperada:**
```text
Checklist login seguro listo
```

**Trampa común:** Bloquear una cuenta permanentemente tras 3 intentos fallidos sin auto-desbloqueo temporal: un atacante puede bloquear a todos tus clientes con un script (*Account Lockout DoS*).

**Si algo falla:**
- **Mejor enfoque:** Retraso exponencial / bloqueo temporal breve (5–15 min) + desafío o alerta al usuario.

#### Ejercicio verificable 3
¿Por qué el endpoint de `/login` debe responder siempre el mismo error genérico «Credenciales inválidas» tanto si el correo no existe como si la contraseña falla?

**Respuesta esperada:** Para evitar la enumeración de cuentas registradas por parte de atacantes

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué las contraseñas requieren Argon2id o scrypt con sal única (nunca SHA-256)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un JWT se acepta sin validar la firma o permitiendo `alg: none` en bibliotecas mal configuradas.

#### Procedimiento recomendado antes de programar (Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad de aplicaciones valida entradas por lista blanca, usa consultas parametrizadas contra SQLi, cifra contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`) y exige autenticación/autorización explícita en cada endpoint.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Prueba casos autorizados, no autenticados (`401`) y sin permisos (`403`) verificando que no se filtren detalles internos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/seguridad/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/seguridad/3).
