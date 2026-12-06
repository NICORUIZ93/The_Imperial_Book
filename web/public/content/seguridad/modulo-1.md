# Módulo 1: Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS

> **De dónde venimos:** En el [Módulo 0: Fundamentos Seguridad](/curso/seguridad/0) dejaste listo en `~/labs/seguridad/aurora-sec`: *Carpeta viva ~/labs/seguridad/aurora-sec con utilidades criptográficas iniciales*. Seguimos trabajando dentro de **la misma carpeta `~/labs/seguridad/aurora-sec`** de **Tienda Aurora Seguridad (aurora-sec)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS**.

## Aprende construyendo

### Tema 1: Codificación (Base64) vs Hashing (SHA-256) vs Cifrado vs Firma (HMAC) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar hmac-sha256 para firmar webhooks entre servicios: Asegura que el mensaje viene del emisor legítimo y no fue alterado
- verificar la firma con `compararseguro` (tiempo constante): Reutiliza tu módulo anterior
- nunca usar md5 ni sha-1 para seguridad (están rotos): Usa SHA-256 o SHA-3

> **Antes de empezar:** Mezclar estas 4 palabras es una de las mayores fuentes de vulnerabilidades en software.

> **Problema real:** Alguien «cifra» datos con Base64 o guarda contraseñas con SHA-256 puro sin sal.

> **En palabras sencillas:** **Base64** solo cambia formato (cualquiera lo revierte); **SHA-256** es una huella de un solo sentido para integridad; **HMAC** es una huella firmada con llave secreta para autenticar webhooks; **Cifrado** (AES-GCM) es reversible solo con la llave.

#### Cómo funciona

```mermaid
flowchart LR
  B["Base64 (formato, 0 seguridad)"] --- H["SHA-256 (integridad)"] --- HM["HMAC (integridad + autenticidad)"] --- E["AES-256-GCM (confidencialidad + integridad)"]
```

1. **Usar HMAC-SHA256 para firmar webhooks entre servicios:** Asegura que el mensaje viene del emisor legítimo y no fue alterado.
2. **Verificar la firma con `compararSeguro` (tiempo constante):** Reutiliza tu módulo anterior.
3. **Nunca usar MD5 ni SHA-1 para seguridad (están rotos):** Usa SHA-256 o SHA-3.

#### Glosario del tema
- **HMAC:** Código de autenticación de mensaje basado en hash + clave secreta que garantiza integridad y origen.


![Flujo animado OAuth 2.0 + PKCE](content/figures/animados/oauth2-pkce.svg)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `src/04_hmac_webhook.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `src/03_timing_safe.mjs` · Comando para probarlo: `node src/04_hmac_webhook.mjs`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/04_hmac_webhook.mjs`:

```js
import crypto from 'node:crypto';
import { compararSeguro } from './03_timing_safe.mjs';

export function firmarWebhook(payload, secreto) {
  return crypto.createHmac('sha256', secreto).update(payload).digest('hex');
}
export function verificarWebhook(payload, firma, secreto) {
  return compararSeguro(firmarWebhook(payload, secreto), firma);
}
const body = '{"pedido":"P-1","pagado":true}';
const firma = firmarWebhook(body, 'clave-webhook-demo');
console.log('Firma valida:', verificarWebhook(body, firma, 'clave-webhook-demo'));
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/04_hmac_webhook.mjs
```

Combinas HMAC-SHA256 + `timingSafeEqual` exactamente como Stripe o GitHub verifican sus webhooks.

> **Salida esperada:**
> ```text
> Firma valida: true
> ```

> **Trampa común:** Usar `sha256(secreto + payload)` en vez de `createHmac`: vulnerable a ataques de extensión de longitud.

> **Si algo falla:**
> - **Prevención de replay en webhooks:** Incluye además un `timestamp` firmado y rechaza webhooks con más de 5 minutos de antigüedad.

> **Dudas frecuentes:**
> - *¿Puedo usar SHA-256 directo para contraseñas de usuarios?* NO: SHA-256 es demasiado rápido (GPU prueba miles de millones/s); para contraseñas usa Argon2id o scrypt (Módulo 2).

#### Ejercicio verificable 1
¿Por qué `HMAC-SHA256` sirve para validar webhooks pero `SHA-256` simple sin clave no?

**Respuesta esperada:** Porque sin clave secreta cualquier atacante podría modificar el payload y recalcular un SHA-256 válido

</details>

### Tema 2: Cifrado simétrico autenticado (AES-256-GCM) con IV único por mensaje · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- generar un `iv` nuevo de 12 bytes con `crypto.randombytes(12)` en cada cifrado: Jamás reutilices un IV con la misma clave
- guardar `iv`, `authtag` y `ciphertext` juntos: El `iv` no es secreto, pero debe ser único
- probar cifrado y descifrado real en `src/05_aes_gcm.mjs`: Verifica que alterar 1 byte hace fallar el descifrado

> **Antes de empezar:** Cuando sí necesitas guardar un dato confidencial y poder recuperarlo después (cifrado en reposo), usa SIEMPRE cifrado autenticado (**AES-256-GCM** o **ChaCha20-Poly1305**).

> **Problema real:** Usar el antiguo modo `AES-ECB` (deja ver patrones) o reutilizar el mismo `IV`/nonce en AES-GCM rompe completamente la confidencialidad.

> **En palabras sencillas:** AES-256-GCM entrega 3 piezas: un **`iv` aleatorio nuevo** en cada cifrado (12 bytes), el **texto cifrado** y una **`authTag`** (sello que detecta cualquier manipulación antes de descifrar).

#### Cómo funciona

```mermaid
flowchart LR
  Plain["Dato + Clave 32B + IV único 12B"] -->|"AES-256-GCM"| Pack["iv + authTag + ciphertext"]
```

1. **Generar un `iv` nuevo de 12 bytes con `crypto.randomBytes(12)` en CADA cifrado:** Jamás reutilices un IV con la misma clave.
2. **Guardar `iv`, `authTag` y `ciphertext` juntos:** El `iv` no es secreto, pero debe ser único.
3. **Probar cifrado y descifrado real en `src/05_aes_gcm.mjs`:** Verifica que alterar 1 byte hace fallar el descifrado.

#### Glosario del tema
- **AEAD (AES-256-GCM):** Cifrado autenticado que garantiza simultáneamente confidencialidad e integridad mediante una etiqueta de autenticación (`authTag`).
- **IV / Nonce:** Vector de inicialización aleatorio de un solo uso que hace que cifrar dos veces el mismo texto produzca resultados completamente distintos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `src/05_aes_gcm.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `package.json` · Comando para probarlo: `node src/05_aes_gcm.mjs`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/05_aes_gcm.mjs`:

```js
import crypto from 'node:crypto';
const clave = crypto.randomBytes(32);
export function cifrar(texto) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', clave, iv);
  const enc = Buffer.concat([cipher.update(texto, 'utf8'), cipher.final()]);
  return { iv: iv.toString('hex'), tag: cipher.getAuthTag().toString('hex'), data: enc.toString('hex') };
}
export function descifrar(paquete) {
  const decipher = crypto.createDecipheriv('aes-256-gcm', clave, Buffer.from(paquete.iv, 'hex'));
  decipher.setAuthTag(Buffer.from(paquete.tag, 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(paquete.data, 'hex')), decipher.final()]).toString('utf8');
}
const p = cifrar('Direccion entrega: Calle Aurora 123');
console.log('Descifrado:', descifrar(p));
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/05_aes_gcm.mjs
```

Cifrado real AEAD con clave de 256 bits, IV aleatorio de 96 bits y verificación de integridad `authTag`.

> **Salida esperada:**
> ```text
> Descifrado: Direccion entrega: Calle Aurora 123
> ```

> **Trampa común:** Reutilizar un IV fijo (`Buffer.alloc(12, 0)`) en AES-GCM: permite recuperar la clave de autenticación y romper el cifrado.

> **Si algo falla:**
> - **En la nube:** Para producción usa *Envelope Encryption* con AWS KMS / GCP KMS (la llave maestra nunca sale del HSM).

> **Dudas frecuentes:**
> - *¿Qué es cifrado asimétrico?* Par de clave pública/privada (RSA/ECDSA/Ed25519), usado en TLS, SSH y firmas JWT.

#### Ejercicio verificable 2
¿Qué consecuencia crítica tiene reutilizar el mismo `IV` (nonce) con la misma clave en AES-256-GCM?

**Respuesta esperada:** Rompe gravemente la seguridad del cifrado permitiendo filtrar información del texto claro y falsificar etiquetas de autenticación

</details>

### Tema 3: Cifrado en tránsito: cómo funciona HTTPS / TLS 1.3 y HSTS · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- exigir tls 1.2+ (preferible tls 1.3) y desactivar ssl/tls 1.0/1.1 obsoletos: Cero protocolos débiles
- enviar cabecera `strict-transport-security: max-age=31536000; includesubdomains` (hsts): Impide ataques de degradación a HTTP
- jamás desactivar validación de certificados (`node_tls_reject_unauthorized=0`): Anula toda protección contra suplantación

> **Antes de empezar:** En internet pública (Wi-Fi de cafés, routers) cualquiera en medio puede leer o alterar tráfico HTTP sin cifrar (*Man-in-the-Middle*).

> **Problema real:** Una API acepta `http://` sin redirigir o desactiva la verificación de certificados en clientes internos.

> **En palabras sencillas:** En **TLS 1.3**, el servidor demuestra su identidad con un certificado firmado por una CA, acuerdan una llave de sesión efímera con Diffie-Hellman (garantizando *Perfect Forward Secrecy*) y cifran todo el canal con AES-GCM/ChaCha20.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Cliente"] <-->|"TLS 1.3 Handshake (certificado + clave efímera)"| Srv["Servidor HTTPS (:443)"]
```

1. **Exigir TLS 1.2+ (preferible TLS 1.3) y desactivar SSL/TLS 1.0/1.1 obsoletos:** Cero protocolos débiles.
2. **Enviar cabecera `Strict-Transport-Security: max-age=31536000; includeSubDomains` (HSTS):** Impide ataques de degradación a HTTP.
3. **Jamás desactivar validación de certificados (`NODE_TLS_REJECT_UNAUTHORIZED=0`):** Anula toda protección contra suplantación.

#### Glosario del tema
- **Perfect Forward Secrecy (PFS):** Propiedad de TLS 1.3 donde incluso si alguien roba la llave privada del servidor mañana, no puede descifrar tráfico grabado hoy.
- **HSTS:** Cabecera HTTP que ordena al navegador conectarse exclusivamente por HTTPS durante el tiempo indicado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `docs/tls-hsts.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `docs/` · Comando para probarlo: `test -f docs/tls-hsts.md && echo "Checklist TLS listo"`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/tls-hsts.md`:

```markdown
# Checklist TLS de producción
- Protocolos permitidos: TLS 1.3 (y TLS 1.2 moderno).
- Renovación automática ACME (Let's Encrypt / cloud ACM).
- Cabecera `Strict-Transport-Security: max-age=31536000; includeSubDomains`.
- Nunca usar `NODE_TLS_REJECT_UNAUTHORIZED=0` ni `curl -k`.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/tls-hsts.md && echo "Checklist TLS listo"
```

Proteges el 100 % del tráfico en tránsito contra escuchas y suplantación.

> **Salida esperada:**
> ```text
> Checklist TLS listo
> ```

> **Trampa común:** Habilitar `HSTS` con `includeSubDomains` sin verificar antes que todos tus subdominios tienen HTTPS válido.

> **Si algo falla:**
> - **Nota:** Empieza con `max-age=300` para probar y luego sube a `31536000` (1 año).

> **Dudas frecuentes:**
> - *¿Qué es mTLS?* TLS mutuo donde tanto el servidor como el cliente presentan certificados válidos (muy usado entre microservicios internos).

#### Ejercicio verificable 3
¿Qué propiedad de TLS 1.3 garantiza que robar hoy la llave privada de un servidor NO permita descifrar tráfico HTTPS capturado en el pasado?

**Respuesta esperada:** Perfect Forward Secrecy (PFS)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Utilidades verificables de HMAC-SHA256 y cifrado autenticado AES-256-GCM* dentro de `~/labs/seguridad/aurora-sec`. En el [Módulo 2: Contraseñas y Sesiones](/curso/seguridad/2) continuaremos sobre estos mismos archivos para avanzar a **Contraseñas seguras (Argon2/scrypt) y gestión de sesiones/cookies**.
