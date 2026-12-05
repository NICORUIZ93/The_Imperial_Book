# Módulo 1: Contraseñas, hashing seguro, sesiones y cookies endurecidas

> **Tu punto de partida real:** Ya sabes que los datos del cliente cruzan un límite de confianza y cómo viajan cifrados por TLS. Ahora toca el primer sistema crítico de casi cualquier aplicación: guardar contraseñas sin poder recuperarlas y mantener sesiones de usuario que resistan robo desde JavaScript o redes compartidas.

> **De dónde venimos:** En el [Módulo 0: Fundamentos y TLS](/curso/seguridad/0) cerraste *Documento de modelo de amenazas STRIDE y trazado verificado de un handshake TLS 1.3*. Ahora abres `~/labs/seguridad/m1` dentro del proyecto **Auditoría de seguridad de una API web** para dar el siguiente paso lógico: **Contraseñas, hashing seguro, sesiones y cookies endurecidas**.

## Aprende construyendo

### Tema 1: Hashing lento con sal (Argon2id y scrypt) frente a cifrado y hashes rápidos · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué una contraseña jamás se guarda en texto plano ni se «cifra» de forma reversible;
- justificar por qué algoritmos rápidos como SHA-256 fallan frente a GPUs modernas y cómo lo resuelven **Argon2id** y **scrypt**;
- aplicar **sal única aleatoria** por usuario y comparación en **tiempo constante**.

> **Antes de seguir:** Si algún día sufres una fuga de tu base de datos, el atacante intentará descifrar las contraseñas offline usando tarjetas gráficas capaces de calcular miles de millones de hashes por segundo.

> **Problema real:** Un servicio guarda `sha256(password)` sin sal. Al filtrarse la tabla `usuarios`, un atacante busca los hashes en tablas precalculadas (*rainbow tables*) y descubre en segundos que dos mil cuentas usan la misma clave.

> **Modelo mental:** Cifrar es guardar una llave en una caja fuerte que tú puedes abrir después; **hashear** es triturar un documento en una picadora irreversible: para verificar si alguien trae el documento original, pasas su copia por la misma picadora y comparas las tiras resultantes. Añadir una **sal** es mezclar polvo de color distinto antes de triturar cada documento, y usar **Argon2id/scrypt** es volver la picadora intencionadamente pesada en memoria para frenar ataques masivos.

#### Cómo funciona

```mermaid
flowchart LR
  Pwd["Contraseña en registro"] --> Salt["Generar sal aleatoria (16 bytes)"]
  Pwd --> KDF["Argon2id / scrypt (coste de memoria + CPU)"]
  Salt --> KDF
  KDF --> Store["Guardar: algoritmo$costes$sal$hash"]
```

1. **Sal única por usuario:** Se generan al menos 16 bytes aleatorios criptográficos (`randomBytes`) para cada contraseña, destruyendo tablas precalculadas y ocultando claves repetidas.
2. **Factor de trabajo (*memory-hard*):** `Argon2id` (recomendado por OWASP) y `scrypt` consumen memoria RAM además de CPU, haciendo carísimo paralelizar ataques en GPU/ASIC.
3. **Verificación en tiempo constante:** Al hacer login, se recalcula el hash con la sal guardada y se compara byte a byte con `timingSafeEqual` para evitar fugas por tiempo de respuesta.

#### Glosario del tema
- **Sal (salt):** Secuencia aleatoria única generada por cada contraseña antes de calcular el hash para impedir ataques con diccionarios precomputados.
- **KDF (Key Derivation Function):** Función lenta diseñada para derivar claves o hashes resistentes a fuerza bruta ajustando CPU y memoria (Argon2id, scrypt, bcrypt).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m1` · Archivo/entorno terminal en `~/labs/seguridad/m1` · Estado previo: arrancas limpio en `~/labs/seguridad/m1` tras completar la preparación inicial del capítulo · Ejecución: `node - << 'EOF'`.

Implementa y ejecuta un flujo completo de registro y verificación segura con `crypto.scryptSync` y `crypto.timingSafeEqual` en Node.js estándar (sin dependencias externas):

```bash
node - << 'EOF'
const crypto = require('node:crypto');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

function verifyPassword(password, stored) {
  const [, salt, originalHex] = stored.split('$');
  const candidate = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  const original = Buffer.from(originalHex, 'hex');
  return candidate.length === original.length && crypto.timingSafeEqual(candidate, original);
}

const hash1 = hashPassword('ClaveSegura!2026');
const hash2 = hashPassword('ClaveSegura!2026');
console.log('Sal distinta -> hashes distintos:', hash1 !== hash2);
console.log('Login correcto:', verifyPassword('ClaveSegura!2026', hash1));
console.log('Login erróneo:', verifyPassword('clave_incorrecta', hash1));
EOF
```

> **Salida esperada:** Imprime `Sal distinta -> hashes distintos: true`, `Login correcto: true` y `Login erróneo: false`.

> **Trampa común:** Comparar hashes con `===` o truncar contraseñas silenciosamente antes de hashear (como ocurría históricamente al superar 72 bytes en bcrypt antiguo sin preaviso).

> **Si algo falla:**
> - **`Error: Invalid scrypt params` o memoria insuficiente en contenedores muy pequeños:** Ajusta `N` a `16384` (consume ~16 MB por cálculo) y evita valores enormes sin medir concurrencia.

> **Dudas frecuentes:**
> - *¿Puedo usar Argon2id en lugar de scrypt?* Sí, Argon2id es la primera recomendación de OWASP; `scrypt` viene incluido en la librería estándar de Node.js y Python (`hashlib.scrypt`), por lo que es una opción sólida sin dependencias externas.

#### Ejercicio verificable 1
¿Qué función de comparación debes usar al validar dos buffers de hash en Node.js (o `hmac.compare_digest` en Python) para no filtrar información por microsegundos de diferencia?

**Respuesta esperada:** timingSafeEqual|crypto.timingSafeEqual
</details>

### Tema 2: Sesiones con estado en servidor vs tokens firmados y ciclo de vida del login · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- comparar sesiones opacas con estado en servidor frente a tokens autocontenidos (JWT);
- evitar el ataque de **fijación de sesión** regenerando el identificador tras autenticarse;
- implementar revocación inmediata al cerrar sesión o cambiar contraseña.

> **Antes de seguir:** HTTP es un protocolo sin estado: sin un identificador persistente entre peticiones, el servidor olvidaría quién eres en cada clic.

> **Problema real:** Un usuario cierra sesión en un ordenador compartido o le roban su dispositivo, pero el token emitido sigue siendo válido durante 24 horas porque el servidor no tiene forma de revocarlo antes de su expiración.

> **Modelo mental:** Una **sesión opaca** es el ticket numerado del guardarropa: el número `847291...` no dice nada por sí solo, pero el encargado mira su cuaderno (Redis/PostgreSQL) y sabe exactamente qué abrigo te pertenece y puede tachar ese número al instante. Un **token autocontenido** es una pulsera sellada con fecha de caducidad: rápida de leer en la puerta, pero difícil de anular si alguien la pierde antes de tiempo.

#### Cómo funciona

```mermaid
flowchart LR
  Login["POST /login válido"] --> NewID["Generar nuevo SID aleatorio (256 bits)"]
  NewID --> Store["Guardar {sid -> userId, expira} en servidor"]
  Store --> Cookie["Enviar solo SID opaco en Cookie"]
  Logout["POST /logout"] --> Del["Borrar SID del almacén (revocación inmediata)"]
```

1. **Entropía criptográfica:** Un ID de sesión debe generarse con al menos 128–256 bits aleatorios seguros (`randomBytes(32)`), jamás con UUID secuenciales ni contadores.
2. **Rotación post-login:** Siempre destruye o reemplaza cualquier identificador previo en el instante en que el usuario inicia sesión o eleva privilegios (*Session Fixation defense*).
3. **Expiración doble:** Define una expiración por inactividad (*idle timeout*) y un máximo absoluto (*absolute timeout*) junto a revocación explícita al cambiar clave.

#### Glosario del tema
- **ID de sesión opaco:** Identificador aleatorio sin significado propio que apunta a un registro guardado en un almacén confiable del servidor.
- **Session Fixation:** Ataque en el que un atacante fuerza a la víctima a usar un ID de sesión conocido antes del login y el servidor no lo renueva tras autenticarla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m1` · Archivo/entorno terminal en `~/labs/seguridad/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/seguridad/m1` · Ejecución: `node - << 'EOF'`.

Simula en Node.js un gestor de sesiones opacas con generación criptográfica, rotación al iniciar sesión y revocación inmediata al cerrar sesión:

```bash
node - << 'EOF'
const crypto = require('node:crypto');
const sesiones = new Map();

function crearSesion(userId, oldSid) {
  if (oldSid) sesiones.delete(oldSid); // Evita fijación de sesión
  const sid = crypto.randomBytes(32).toString('base64url');
  sesiones.set(sid, { userId, expira: Date.now() + 30 * 60_000 });
  return sid;
}

function validarSesion(sid) {
  const s = sesiones.get(sid);
  if (!s || Date.now() > s.expira) return null;
  return s.userId;
}

const sidPrevio = crearSesion('anon');
const sidAutenticado = crearSesion('usr_42', sidPrevio);
console.log('SID previo revocado:', validarSesion(sidPrevio));
console.log('SID nuevo válido para:', validarSesion(sidAutenticado));
sesiones.delete(sidAutenticado);
console.log('Tras logout:', validarSesion(sidAutenticado));
EOF
```

> **Salida esperada:** Imprime `SID previo revocado: null`, `SID nuevo válido para: usr_42` y `Tras logout: null`.

> **Trampa común:** Guardar sesiones únicamente en un `Map` en la memoria RAM del proceso en producción: al reiniciar el servidor o escalar a dos réplicas, todos los usuarios pierden su sesión. Usa un almacén compartido como Redis o PostgreSQL.

> **Si algo falla:**
> - **Errores intermitentes de sesión en múltiples réplicas:** Verifica que todas las instancias lean del mismo almacenamiento centralizado y no de memoria local.

> **Dudas frecuentes:**
> - *¿Cuándo usar sesiones opacas frente a JWT?* Para apps web tradicionales con navegador y un solo dominio, las sesiones opacas en cookie son más simples de revocar y exponen cero metadatos al cliente.

#### Ejercicio verificable 2
¿Qué ataque evitas al generar un identificador de sesión completamente nuevo justo después de que el usuario introduce credenciales válidas?

**Respuesta esperada:** fijación de sesión|session fixation
</details>

### Tema 3: Cookies endurecidas: `HttpOnly`, `Secure`, `SameSite` y prefijo `__Host-` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar los atributos `HttpOnly`, `Secure` y `SameSite` en cabeceras `Set-Cookie`;
- explicar por qué guardar tokens de sesión en `localStorage` los expone a cualquier script XSS;
- blindar el alcance de una cookie usando el prefijo **`__Host-`**.

> **Antes de seguir:** Que un token sea seguro en el backend no sirve si el navegador lo deja tirado donde cualquier script de terceros puede leerlo.

> **Problema real:** Una aplicación guarda su token de autenticación en `localStorage`. Meses después, una librería de analítica comprometida o un fallo XSS lee `localStorage.getItem('token')` y secuestra todas las cuentas activas.

> **Modelo mental:** Guardar la sesión en `localStorage` es dejar la llave de casa debajo del felpudo: cómoda para tu JavaScript, pero visible para cualquier invitado malintencionado (XSS). Una cookie con **`HttpOnly`** guarda la llave dentro de una ranura del navegador que solo viaja automáticamente en peticiones HTTP y permanece invisible para `document.cookie`.

#### Cómo funciona

```mermaid
flowchart LR
  Srv["Set-Cookie: __Host-sid=...; HttpOnly; Secure; SameSite=Lax; Path=/"] --> Nav["Almacén protegido del navegador"]
  JS["JavaScript (document.cookie / XSS)"] -.->|"Bloqueado por HttpOnly"| Nav
  Nav -->|"Solo HTTPS y mismo host"| Req["Petición al origen exacto"]
```

1. **`HttpOnly`:** Impide que JavaScript lea o sobrescriba la cookie, mitigando el robo directo de sesiones vía XSS.
2. **`Secure` y `__Host-`:** `Secure` exige HTTPS; el prefijo **`__Host-`** obliga además a que `Path=/` esté fijado y **no exista atributo `Domain`**, evitando que un subdominio comprometido (`blog.ejemplo.com`) inyecte cookies a `app.ejemplo.com`.
3. **`SameSite=Lax` o `Strict`:** Restringe el envío de la cookie en peticiones iniciadas desde sitios externos (base defensiva contra CSRF).

#### Glosario del tema
- **`HttpOnly`:** Atributo de cookie que prohíbe su acceso desde APIs del navegador como `document.cookie`.
- **Prefijo `__Host-`:** Convención estricta del navegador que rechaza la cookie si no trae `Secure`, `Path=/` y ausencia total de `Domain`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m1` · Archivo/entorno terminal en `~/labs/seguridad/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/seguridad/m1` · Ejecución: `node -e "`.

Levanta un micro-servidor HTTP mínimo en Node.js en localhost y comprueba con `curl -i` la emisión exacta de una cookie endurecida:

```bash
node -e "
const http = require('node:http');
const srv = http.createServer((req, res) => {
  res.setHeader('Set-Cookie', '__Host-sid=demo123; Path=/; HttpOnly; Secure; SameSite=Lax');
  res.end('ok');
});
srv.listen(0, '127.0.0.1', async () => {
  const port = srv.address().port;
  const r = await fetch('http://127.0.0.1:' + port);
  console.log('Set-Cookie:', r.headers.get('set-cookie'));
  srv.close();
});
"
```

> **Salida esperada:** Imprime `Set-Cookie: __Host-sid=demo123; Path=/; HttpOnly; Secure; SameSite=Lax`.

> **Trampa común:** Definir `Domain=ejemplo.com` junto a `__Host-sid`: los navegadores modernos rechazan silenciosamente toda cookie `__Host-` que incluya el atributo `Domain`.

> **Si algo falla:**
> - **En desarrollo HTTP local `http://localhost` el navegador ignora `Secure` o `__Host-`:** Muchos navegadores tratan `127.0.0.1` / `localhost` como contexto seguro, pero en otros entornos locales conviene activar HTTPS local o alternar `Secure` solo según entorno (`NODE_ENV === 'production'`).

> **Dudas frecuentes:**
> - *¿`SameSite=Lax` deja pasar formularios POST desde otro sitio?* No; `Lax` bloquea cookies en `POST`, `fetch` o iframes de terceros y únicamente las envía al navegar con clic normal (`GET` de nivel superior).

#### Ejercicio verificable 3
¿Qué tres condiciones obligatorias exige el prefijo `__Host-` en una cookie para que el navegador la acepte?

**Respuesta esperada:** Secure, Path=/ y sin Domain|Secure, Path=/, ausencia de Domain
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Valida tu sistema de credenciales y sesiones comprobando:
1. Que cada contraseña se almacena con `scrypt` o `Argon2id` más una sal aleatoria distinta en cada usuario.
2. Que al iniciar sesión se genera un `sid` nuevo con entropía criptográfica y se borra al cerrar sesión.
3. Que tus cabeceras `Set-Cookie` incluyen `HttpOnly`, `Secure`, `SameSite=Lax` y el prefijo `__Host-` en producción.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Módulo de autenticación con scrypt, comparación en tiempo constante y cookies endurecidas* en `~/labs/seguridad/m1`. En el [Módulo 2: Inyecciones y XSS](/curso/seguridad/2) tomarás exactamente esta base para construir **Inyecciones (SQLi, Command Injection) y XSS desde la raíz**.
