# Módulo 2: Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies

> **De dónde venimos:** En el [Módulo 1: Criptografía práctica](/curso/seguridad/1) dejaste listo en `~/labs/seguridad/aurora-sec`: *Utilidades verificables de HMAC-SHA256 y cifrado autenticado AES-256-GCM*. Seguimos trabajando dentro de **la misma carpeta `~/labs/seguridad/aurora-sec`** de **Tienda Aurora Seguridad (aurora-sec)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies**.

## Aprende construyendo

### Tema 1: Por qué las contraseñas requieren Argon2id o scrypt con sal única (nunca SHA-256) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `crypto.scryptsync` / `scrypt` (nativo de node) o `argon2` (argon2id, primera opción owasp): Nunca SHA-256/MD5 para contraseñas
- generar una `salt` aleatoria de 16 bytes distinta para cada usuario: Anula ataques de diccionario precalculado (*rainbow tables*)
- verificar siempre con `crypto.timingsafeequal`: Cero filtración por tiempo

> **Antes de empezar:** Si alguien roba tu tabla `usuarios`, contraseñas guardadas en texto claro o SHA-256 se descifran en minutos usando tablas arcoíris y GPUs.

> **Problema real:** Una filtración de base de datos expone todas las contraseñas porque se guardaron con MD5 o SHA-256 simple.

> **En palabras sencillas:** Los algoritmos de contraseñas (**Argon2id**, **scrypt**, **bcrypt**) son **deliberadamente lentos y costosos en memoria**, y añaden una **sal aleatoria única** por usuario para que dos personas con la misma contraseña produzcan hashes totalmente distintos.

#### Cómo funciona

```mermaid
flowchart LR
  Pass["Contraseña + Salt única 16B"] -->|"scrypt / Argon2id (lento + RAM)"| Hash["salt:hash guardado en BD"]
```

1. **Usar `crypto.scryptSync` / `scrypt` (nativo de Node) o `argon2` (Argon2id, primera opción OWASP):** Nunca SHA-256/MD5 para contraseñas.
2. **Generar una `salt` aleatoria de 16 bytes distinta para CADA usuario:** Anula ataques de diccionario precalculado (*rainbow tables*).
3. **Verificar siempre con `crypto.timingSafeEqual`:** Cero filtración por tiempo.

#### Glosario del tema
- **Salt (sal):** Valor aleatorio único generado por usuario y concatenado a la contraseña antes de hashear para impedir hashes idénticos y rainbow tables.
- **Argon2id / scrypt:** Funciones derivadoras de clave resistentes a fuerza bruta con GPU/ASIC por exigir mucha memoria además de CPU.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `src/06_passwords.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `src/03_timing_safe.mjs` · Comando para probarlo: `node src/06_passwords.mjs`.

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

> **Salida esperada:**
> ```text
> Correcta: true | Incorrecta: false
> ```

> **Trampa común:** Usar una «sal fija global» igual para todos los usuarios o truncar contraseñas cortas por miedo a `bcrypt` (72 bytes).

> **Si algo falla:**
> - **En servidores HTTP de alto tráfico:** Usa la versión asíncrona `crypto.scrypt(...)` (con `util.promisify`) para no bloquear el Event Loop de Node.

> **Dudas frecuentes:**
> - *¿Qué políticas de contraseña recomienda NIST hoy?* Longitud mínima (12+ caracteres, aceptar frases largas), verificar contra listas de contraseñas filtradas y activar MFA, en lugar de forzar cambios cada 30 días.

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

> **Antes de empezar:** Una sesión web comprometida equivale a tener la contraseña del usuario. Blindar la cookie toma solo 4 atributos obligatorios.

> **Problema real:** Un script XSS roba `document.cookie` porque la cookie de sesión no tenía `HttpOnly`.

> **En palabras sencillas:** Los 4 candados de una cookie de sesión: **`HttpOnly`** (JavaScript no puede leerla), **`Secure`** (solo viaja por HTTPS), **`SameSite=Lax`** (o `Strict`, frena CSRF) y prefijo **`__Host-`**.

#### Cómo funciona

```mermaid
flowchart LR
  Ck["Set-Cookie: __Host-sid=...; HttpOnly; Secure; SameSite=Lax; Path=/"] --> Safe["Protegida contra XSS, HTTP plano y CSRF"]
```

1. **Rotar SIEMPRE el ID de sesión al hacer login:** Previene ataques de *Session Fixation*.
2. **Invalidar la sesión en el servidor al cerrar sesión (`logout`):** No basta con borrar la cookie en el navegador.
3. **Aplicar tiempos de inactividad y expiración absoluta:** Acota la ventana de riesgo.

#### Glosario del tema
- **`HttpOnly`:** Atributo de cookie que bloquea su lectura desde `document.cookie` en JavaScript, protegiéndola frente a robos vía XSS.
- **Session Fixation:** Ataque donde el atacante fija un ID de sesión conocido antes del login; se previene regenerando el ID tras autenticar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `src/07_cookie_segura.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `src/01_tokens_seguros.mjs` · Comando para probarlo: `node src/07_cookie_segura.mjs`.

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

> **Salida esperada:**
> ```text
> __Host-aurora_sid=tok_demo_123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600
> ```

> **Trampa común:** Guardar tokens de sesión sensibles en `localStorage`: cualquier librería de terceros con XSS puede leer todo `localStorage` en 1 línea.

> **Si algo falla:**
> - **Nota:** Para SPAs con API en el mismo sitio, las cookies `HttpOnly; Secure; SameSite=Lax` son más resistentes al robo por XSS que `localStorage`.

> **Dudas frecuentes:**
> - *¿Qué es MFA (2FA)?* Autenticación multifactor (TOTP / Passkeys WebAuthn) que exige algo que sabes + algo que tienes.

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

> **Antes de empezar:** Los atacantes prueban millones de pares email/contraseña filtrados de otros sitios (*Credential Stuffing*) contra tu `/login`.

> **Problema real:** Un login responde «Este correo no existe» vs «Contraseña incorrecta», permitiendo a un bot recolectar todos los correos registrados.

> **En palabras sencillas:** Combina 3 defensas: mensaje genérico único («Credenciales inválidas»), rate limiting por IP + por cuenta con retraso progresivo, y soporte de **MFA / Passkeys**.

#### Cómo funciona

```mermaid
flowchart LR
  Login["POST /login"] --> RL["Rate limit IP + cuenta"] --> Gen["Mensaje único: Credenciales inválidas"]
```

1. **Devolver siempre el mismo mensaje y código (`401`) falle el correo o la contraseña:** Evita enumeración de usuarios.
2. **Aplicar rate limiting por cuenta + IP (sin bloquear permanentemente cuentas ajenas con 3 intentos por DoS):** Equilibrio entre seguridad y disponibilidad.
3. **Ofrecer MFA (TOTP / WebAuthn Passkeys) en cuentas de alto valor y administradores:** Bloquea >99 % de robos por contraseñas reutilizadas.

#### Glosario del tema
- **Credential Stuffing:** Ataque automatizado que prueba credenciales filtradas de otros servicios explotando la reutilización de contraseñas.
- **Enumeración de usuarios:** Fuga de información que permite a un atacante averiguar qué correos están registrados en el sistema.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `docs/login-seguro.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `src/06_passwords.mjs` · Comando para probarlo: `test -f docs/login-seguro.md && echo "Checklist login seguro listo"`.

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

> **Salida esperada:**
> ```text
> Checklist login seguro listo
> ```

> **Trampa común:** Bloquear una cuenta permanentemente tras 3 intentos fallidos sin auto-desbloqueo temporal: un atacante puede bloquear a todos tus clientes con un script (*Account Lockout DoS*).

> **Si algo falla:**
> - **Mejor enfoque:** Retraso exponencial / bloqueo temporal breve (5–15 min) + desafío o alerta al usuario.

> **Dudas frecuentes:**
> - *¿Qué ventaja tienen las Passkeys (WebAuthn)?* Son criptográficas por dominio, inmunes al phishing y no requieren recordar contraseñas.

#### Ejercicio verificable 3
¿Por qué el endpoint de `/login` debe responder siempre el mismo error genérico «Credenciales inválidas» tanto si el correo no existe como si la contraseña falla?

**Respuesta esperada:** Para evitar la enumeración de cuentas registradas por parte de atacantes

</details>

> **Hacia dónde vamos:** Ya tienes listo *Módulo verificable src/06_passwords.mjs usando crypto.scrypt con sal aleatoria y tiempo constante* dentro de `~/labs/seguridad/aurora-sec`. En el [Módulo 3: JWT, OAuth2 y BOLA](/curso/seguridad/3) continuaremos sobre estos mismos archivos para avanzar a **Autenticación moderna (JWT, OAuth2, OIDC, PKCE) y Autorización (RBAC/BOLA)**.
