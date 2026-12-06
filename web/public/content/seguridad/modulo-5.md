# Módulo 5: Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas

> **De dónde venimos:** En el [Módulo 4: Inyecciones y SSRF](/curso/seguridad/4) dejaste listo en `~/labs/seguridad/aurora-sec`: *Defensas reales contra Path Traversal y SSRF verificadas en src/10_defensas_inyeccion.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/seguridad/aurora-sec`** de **Tienda Aurora Seguridad (aurora-sec)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas**.

## Aprende construyendo

### Tema 1: XSS (Cross-Site Scripting) y cómo Content-Security-Policy (CSP) detiene scripts inyectados · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar siempre renderizado seguro del framework y `dompurify` si realmente necesitas html enriquecido: Jamás confíes en regex manual para limpiar HTML
- desplegar una csp estricta empezando en modo `content-security-policy-report-only`: Detecta qué scripts legítimos necesita tu web antes de bloquear
- escribir una función de escape html segura en `src/12_seguridad_web.mjs`: Verificación directa

> **Antes de empezar:** Si muestras un comentario de usuario sin escapar HTML (`innerHTML = comentario`), alguien escribe `<img src=x onerror=steal()>` y ejecuta JavaScript en el navegador de todos tus clientes.

> **Problema real:** Un atacante inyecta un script en la reseña de un producto y captura sesiones y tarjetas de compradores.

> **Modelo mental:** Dos capas: 1) **Escape contextual automático** (Angular, React, `textContent`, nunca `innerHTML` ni `dangerouslySetInnerHTML` con datos sin sanitizar con DOMPurify), y 2) una cabecera **`Content-Security-Policy` (CSP)** que prohíbe scripts inline no autorizados.

#### Cómo funciona

```mermaid
flowchart LR
  In["<script>...</script>"] --> Esc["1. Escape automático (textContent / framework)"] --> CSP["2. CSP script-src 'self' (cinturón de seguridad)"]
```

1. **Usar siempre renderizado seguro del framework y `DOMPurify` si realmente necesitas HTML enriquecido:** Jamás confíes en regex manual para limpiar HTML.
2. **Desplegar una CSP estricta empezando en modo `Content-Security-Policy-Report-Only`:** Detecta qué scripts legítimos necesita tu web antes de bloquear.
3. **Escribir una función de escape HTML segura en `src/12_seguridad_web.mjs`:** Verificación directa.

#### Glosario del tema
- **XSS (Cross-Site Scripting):** Inyección de código JavaScript malicioso que se ejecuta en el navegador de otros usuarios bajo el origen de tu sitio.
- **CSP:** Cabecera HTTP que restringe estrictamente desde qué orígenes o nonces puede el navegador cargar y ejecutar scripts, estilos e imágenes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `src/12_seguridad_web.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `package.json` · Comando para probarlo: `node src/12_seguridad_web.mjs`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/12_seguridad_web.mjs`:

```js
export function escaparHtml(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
console.log(escaparHtml('<script>alert("xss")</script>'));
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/12_seguridad_web.mjs
```

Cada carácter peligroso queda neutralizado a su entidad HTML inofensiva.

> **Salida esperada:**
> ```text
> &lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;
> ```

> **Trampa común:** Poner `script-src 'unsafe-inline'` en tu CSP: desactiva la principal protección contra XSS.

> **Si algo falla:**
> - **También cuidado con `href`:** Valida que cualquier enlace de usuario empiece por `https://` o `/` para bloquear `javascript:alert(1)`.

> **Dudas frecuentes:**
> - *¿Cómo evito XSS en Angular/React?* Ambos escapan texto por defecto en `{{ x }}` / `{x}`; el riesgo aparece al usar `bypassSecurityTrustHtml` o `dangerouslySetInnerHTML`.

#### Ejercicio verificable 1
¿Qué ventaja tiene desplegar primero `Content-Security-Policy-Report-Only` antes de activar `Content-Security-Policy` en producción?

**Respuesta esperada:** Permite detectar y corregir scripts o recursos legítimos que serían bloqueados sin romper la aplicación a los usuarios reales

</details>

### Tema 2: CSRF (Cross-Site Request Forgery), SameSite y tokens anti-CSRF · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener métodos `get` estrictamente idempotentes y de solo lectura: Nunca borres ni compres en un `GET`
- configurar `samesite=lax` (o `strict`) en tus cookies de sesión: Bloquea envío automático de cookies en `POST` cross-site
- validar cabecera `origin` / token csrf en mutaciones basadas en cookies: Defensa completa

> **Antes de empezar:** Cuando un navegador guarda cookies de sesión, las adjunta automáticamente a peticiones hacia tu dominio —incluso si el clic ocurrió en una página maliciosa externa.

> **Problema real:** Un usuario logueado en Tienda Aurora visita un blog malicioso que envía silenciosamente un formulario `POST` para cambiar su dirección de entrega.

> **Modelo mental:** Combina cookies `SameSite=Lax` (o `Strict`), nunca hagas cambios de estado con `GET`, exige `Content-Type: application/json` en APIs y usa tokens CSRF sincronizados en formularios clásicos.

#### Cómo funciona

```mermaid
flowchart LR
  Evil["Sitio externo malicioso"] -->|"POST oculto"| Safe{"SameSite=Lax + Token CSRF + Origin check"}
  Safe -->|"Rechazado"| Block["403 Forbidden"]
```

1. **Mantener métodos `GET` estrictamente idempotentes y de solo lectura:** Nunca borres ni compres en un `GET`.
2. **Configurar `SameSite=Lax` (o `Strict`) en tus cookies de sesión:** Bloquea envío automático de cookies en `POST` cross-site.
3. **Validar cabecera `Origin` / token CSRF en mutaciones basadas en cookies:** Defensa completa.

#### Glosario del tema
- **CSRF:** Ataque que engaña al navegador autenticado de la víctima para enviar una petición no deseada a un sitio donde tiene sesión abierta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `docs/csrf-cors.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `src/12_seguridad_web.mjs` · Comando para probarlo: `test -f docs/csrf-cors.md && echo "Guia CSRF y CORS lista"`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/csrf-cors.md`:

```markdown
# Defensa contra CSRF y configuración CORS segura
- **CSRF:** `SameSite=Lax/Strict`, nunca mutar estado en `GET`, validar token CSRF / `Origin`.
- **CORS:** lista blanca exacta de orígenes (`https://tienda.aurora.com`); jamás `*` ni reflejar cualquier `Origin` con `Allow-Credentials: true`.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/csrf-cors.md && echo "Guia CSRF y CORS lista"
```

Entender la diferencia entre CSRF (abuso de cookies) y CORS (política de lectura cross-origin) evita errores clásicos de configuración.

> **Salida esperada:**
> ```text
> Guia CSRF y CORS lista
> ```

> **Trampa común:** Creer que CORS reemplaza a la autenticación del backend o que `Access-Control-Allow-Origin: *` funciona junto con `Access-Control-Allow-Credentials: true`.

> **Si algo falla:**
> - **Nota:** Si tu API usa solo `Authorization: Bearer <jwt>` (sin cookies) no es vulnerable a CSRF clásico, pero SÍ debes proteger el token contra XSS.

> **Dudas frecuentes:**
> - *¿Qué hace `X-Frame-Options: DENY` o `frame-ancestors 'none'` en CSP?* Bloquea **Clickjacking** (incrustar tu sitio invisible en un `<iframe>` malicioso).

#### Ejercicio verificable 2
¿Por qué una petición que modifica datos (como cambiar contraseña o borrar un pedido) jamás debe exponerse como `GET`?

**Respuesta esperada:** Porque GET puede ser disparado sin intención por enlaces, imágenes, prefetches y no está protegido por SameSite=Lax frente a navegación cross-site

</details>

### Tema 3: Cabeceras HTTP defensivas completas y límites de petición · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- añadir las cabeceras estándar con helmet (express), spring security headers o nginx: Consistente en toda la aplicación
- limitar tamaño de body json y timeouts de lectura: Mitiga ataques DoS lentos (Slowloris / payloads gigantes)
- verificar tus cabeceras en staging con `curl -i`: Auditoría en 2 segundos

> **Antes de empezar:** Un puñado de cabeceras estándar en tu proxy o backend cierra Clickjacking, MIME sniffing y fugas de referrer sin afectar funcionalidad.

> **Problema real:** Un servidor responde sin cabeceras defensivas, exponiendo versiones de software y permitiendo ser embebido en iframes externos.

> **Modelo mental:** Aplica en todas las respuestas: `Strict-Transport-Security`, `Content-Security-Policy` (con `frame-ancestors`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y quita `X-Powered-By`.

#### Cómo funciona

```mermaid
flowchart LR
  Resp["Respuesta HTTP"] --> H["HSTS + CSP + nosniff + Referrer-Policy + límite body 100kb"]
```

1. **Añadir las cabeceras estándar con Helmet (Express), Spring Security Headers o Nginx:** Consistente en toda la aplicación.
2. **Limitar tamaño de body JSON y timeouts de lectura:** Mitiga ataques DoS lentos (Slowloris / payloads gigantes).
3. **Verificar tus cabeceras en staging con `curl -I`:** Auditoría en 2 segundos.

#### Glosario del tema
- **MIME Sniffing:** Comportamiento del navegador de adivinar el tipo de un archivo ignorando `Content-Type`; se bloquea con `X-Content-Type-Options: nosniff`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `src/13_cabeceras_http.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `src/12_seguridad_web.mjs` · Comando para probarlo: `node src/13_cabeceras_http.mjs`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/13_cabeceras_http.mjs`:

```js
export const CABECERAS_SEGURIDAD = Object.freeze({
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'",
});
console.log(Object.keys(CABECERAS_SEGURIDAD));
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/13_cabeceras_http.mjs
```

Tienes el diccionario exacto de cabeceras defensivas listo para aplicar en Node, Nginx o Spring.

> **Salida esperada:**
> ```text
> [ 'Strict-Transport-Security', 'X-Content-Type-Options', ... ]
> ```

> **Trampa común:** Dejar `Server: Apache/2.4.49` o `X-Powered-By: Express` anunciando versiones exactas a escáneres automáticos.

> **Si algo falla:**
> - **Herramienta de comprobación:** Mozilla Observatory o `securityheaders.com` califican tus cabeceras públicas de la F a la A+.

> **Dudas frecuentes:**
> - *¿`frame-ancestors` en CSP reemplaza a `X-Frame-Options`?* Sí en navegadores modernos, pero dejar ambos mantiene compatibilidad total.

#### Ejercicio verificable 3
¿Qué evita la cabecera HTTP `X-Content-Type-Options: nosniff`?

**Respuesta esperada:** Impide que el navegador adivine el tipo MIME de un archivo y ejecute accidentalmente como JavaScript un archivo subido como texto o imagen

</details>

> **Hacia dónde vamos:** Ya tienes listo *Escape XSS, políticas CSP y módulo de cabeceras de seguridad en src/12_seguridad_web.mjs* dentro de `~/labs/seguridad/aurora-sec`. En el [Módulo 6: APIs, Secretos y Supply Chain](/curso/seguridad/6) continuaremos sobre estos mismos archivos para avanzar a **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)**.
