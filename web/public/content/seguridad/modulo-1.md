# Módulo 1: Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Codificación (Base64) vs Hashing (SHA-256) vs Cifrado vs Firma (HMAC)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La seguridad en aplicaciones parte de asumir que toda entrada externa es hostil y aplicar **defensa en profundidad**: validación estricta en el servidor, consultas parametrizadas, hashing lento para contraseñas (`Argon2`/`bcrypt`), control de acceso por recurso (evitando IDOR) y gestión segura de secretos. En este módulo aplicas exactamente ese principio al trabajar con **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS**.

**Ficha conceptual (las 5 preguntas clave para Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS** dentro de `seguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS** en proyectos de seguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `seguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS**. |


### Tema 1: Codificación (Base64) vs Hashing (SHA-256) vs Cifrado vs Firma (HMAC) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar hmac-sha256 para firmar webhooks entre servicios: Asegura que el mensaje viene del emisor legítimo y no fue alterado
- verificar la firma con `compararseguro` (tiempo constante): Reutiliza tu módulo anterior
- nunca usar md5 ni sha-1 para seguridad (están rotos): Usa SHA-256 o SHA-3

**Problema real:** Alguien «cifra» datos con Base64 o guarda contraseñas con SHA-256 puro sin sal.

#### Cómo funciona

```mermaid
flowchart LR
  B["Base64 (formato, 0 seguridad)"] --- H["SHA-256 (integridad)"] --- HM["HMAC (integridad + autenticidad)"] --- E["AES-256-GCM (confidencialidad + integridad)"]
```

1. **Usar HMAC-SHA256 para firmar webhooks entre servicios:** Asegura que el mensaje viene del emisor legítimo y no fue alterado.
2. **Verificar la firma con `compararSeguro` (tiempo constante):** Reutiliza tu módulo anterior.
3. **Nunca usar MD5 ni SHA-1 para seguridad (están rotos):** Usa SHA-256 o SHA-3.

#### Conceptos clave
- **HMAC:** Código de autenticación de mensaje basado en hash + clave secreta que garantiza integridad y origen.

![Flujo animado OAuth 2.0 + PKCE](content/figures/animados/oauth2-pkce.svg)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Firma valida: true
```

> **Trampa común:** Usar `sha256(secreto + payload)` en vez de `createHmac`: vulnerable a ataques de extensión de longitud.

**Si algo falla:**
- **Prevención de replay en webhooks:** Incluye además un `timestamp` firmado y rechaza webhooks con más de 5 minutos de antigüedad.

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

**Problema real:** Usar el antiguo modo `AES-ECB` (deja ver patrones) o reutilizar el mismo `IV`/nonce en AES-GCM rompe completamente la confidencialidad.

#### Cómo funciona

```mermaid
flowchart LR
  Plain["Dato + Clave 32B + IV único 12B"] -->|"AES-256-GCM"| Pack["iv + authTag + ciphertext"]
```

1. **Generar un `iv` nuevo de 12 bytes con `crypto.randomBytes(12)` en CADA cifrado:** Jamás reutilices un IV con la misma clave.
2. **Guardar `iv`, `authTag` y `ciphertext` juntos:** El `iv` no es secreto, pero debe ser único.
3. **Probar cifrado y descifrado real en `src/05_aes_gcm.mjs`:** Verifica que alterar 1 byte hace fallar el descifrado.

#### Conceptos clave
- **AEAD (AES-256-GCM):** Cifrado autenticado que garantiza simultáneamente confidencialidad e integridad mediante una etiqueta de autenticación (`authTag`).
- **IV / Nonce:** Vector de inicialización aleatorio de un solo uso que hace que cifrar dos veces el mismo texto produzca resultados completamente distintos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Descifrado: Direccion entrega: Calle Aurora 123
```

> **Trampa común:** Reutilizar un IV fijo (`Buffer.alloc(12, 0)`) en AES-GCM: permite recuperar la clave de autenticación y romper el cifrado.

**Si algo falla:**
- **En la nube:** Para producción usa *Envelope Encryption* con AWS KMS / GCP KMS (la llave maestra nunca sale del HSM).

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

**Problema real:** Una API acepta `http://` sin redirigir o desactiva la verificación de certificados en clientes internos.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Cliente"] <-->|"TLS 1.3 Handshake (certificado + clave efímera)"| Srv["Servidor HTTPS (:443)"]
```

1. **Exigir TLS 1.2+ (preferible TLS 1.3) y desactivar SSL/TLS 1.0/1.1 obsoletos:** Cero protocolos débiles.
2. **Enviar cabecera `Strict-Transport-Security: max-age=31536000; includeSubDomains` (HSTS):** Impide ataques de degradación a HTTP.
3. **Jamás desactivar validación de certificados (`NODE_TLS_REJECT_UNAUTHORIZED=0`):** Anula toda protección contra suplantación.

#### Conceptos clave
- **Perfect Forward Secrecy (PFS):** Propiedad de TLS 1.3 donde incluso si alguien roba la llave privada del servidor mañana, no puede descifrar tráfico grabado hoy.
- **HSTS:** Cabecera HTTP que ordena al navegador conectarse exclusivamente por HTTPS durante el tiempo indicado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Checklist TLS listo
```

**Trampa común:** Habilitar `HSTS` con `includeSubDomains` sin verificar antes que todos tus subdominios tienen HTTPS válido.

**Si algo falla:**
- **Nota:** Empieza con `max-age=300` para probar y luego sube a `31536000` (1 año).

#### Ejercicio verificable 3
¿Qué propiedad de TLS 1.3 garantiza que robar hoy la llave privada de un servidor NO permita descifrar tráfico HTTPS capturado en el pasado?

**Respuesta esperada:** Perfect Forward Secrecy (PFS)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Codificación (Base64) vs Hashing (SHA-256) vs Cifrado vs Firma (HMAC)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El backend confía en el `userId` enviado en el cuerpo JSON del cliente sin verificarlo contra el usuario autenticado del token (IDOR).

#### Procedimiento recomendado antes de programar (Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad de aplicaciones valida entradas por lista blanca, usa consultas parametrizadas contra SQLi, cifra contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`) y exige autenticación/autorización explícita en cada endpoint.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Prueba casos autorizados, no autenticados (`401`) y sin permisos (`403`) verificando que no se filtren detalles internos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/seguridad/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/seguridad/2).
