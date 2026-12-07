# Módulo 5: Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **XSS (Cross-Site Scripting) y cómo Content-Security-Policy (CSP) detiene scripts inyectados**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La seguridad en aplicaciones parte de asumir que toda entrada externa es hostil y aplicar **defensa en profundidad**: validación estricta en el servidor, consultas parametrizadas, hashing lento para contraseñas (`Argon2`/`bcrypt`), control de acceso por recurso (evitando IDOR) y gestión segura de secretos. En este módulo aplicas exactamente ese principio al trabajar con **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas**.

**Ficha conceptual (las 5 preguntas clave para Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas** dentro de `seguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas** en proyectos de seguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `seguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas**. |


### Tema 1: XSS (Cross-Site Scripting) y cómo Content-Security-Policy (CSP) detiene scripts inyectados · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar siempre renderizado seguro del framework y `dompurify` si realmente necesitas html enriquecido: Jamás confíes en regex manual para limpiar HTML
- desplegar una csp estricta empezando en modo `content-security-policy-report-only`: Detecta qué scripts legítimos necesita tu web antes de bloquear
- escribir una función de escape html segura en `src/12_seguridad_web.mjs`: Verificación directa

**Problema real:** Un atacante inyecta un script en la reseña de un producto y captura sesiones y tarjetas de compradores.

**Modelo mental:** Dos capas: 1) **Escape contextual automático** (Angular, React, `textContent`, nunca `innerHTML` ni `dangerouslySetInnerHTML` con datos sin sanitizar con DOMPurify), y 2) una cabecera **`Content-Security-Policy` (CSP)** que prohíbe scripts inline no autorizados.

#### Cómo funciona

```mermaid
flowchart LR
  In["<script>...</script>"] --> Esc["1. Escape automático (textContent / framework)"] --> CSP["2. CSP script-src 'self' (cinturón de seguridad)"]
```

1. **Usar siempre renderizado seguro del framework y `DOMPurify` si realmente necesitas HTML enriquecido:** Jamás confíes en regex manual para limpiar HTML.
2. **Desplegar una CSP estricta empezando en modo `Content-Security-Policy-Report-Only`:** Detecta qué scripts legítimos necesita tu web antes de bloquear.
3. **Escribir una función de escape HTML segura en `src/12_seguridad_web.mjs`:** Verificación directa.

#### Conceptos clave
- **XSS (Cross-Site Scripting):** Inyección de código JavaScript malicioso que se ejecuta en el navegador de otros usuarios bajo el origen de tu sitio.
- **CSP:** Cabecera HTTP que restringe estrictamente desde qué orígenes o nonces puede el navegador cargar y ejecutar scripts, estilos e imágenes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;
```

> **Trampa común:** Poner `script-src 'unsafe-inline'` en tu CSP: desactiva la principal protección contra XSS.

**Si algo falla:**
- **También cuidado con `href`:** Valida que cualquier enlace de usuario empiece por `https://` o `/` para bloquear `javascript:alert(1)`.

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

**Problema real:** Un usuario logueado en Tienda Aurora visita un blog malicioso que envía silenciosamente un formulario `POST` para cambiar su dirección de entrega.

**Modelo mental:** Combina cookies `SameSite=Lax` (o `Strict`), nunca hagas cambios de estado con `GET`, exige `Content-Type: application/json` en APIs y usa tokens CSRF sincronizados en formularios clásicos.

#### Cómo funciona

```mermaid
flowchart LR
  Evil["Sitio externo malicioso"] -->|"POST oculto"| Safe{"SameSite=Lax + Token CSRF + Origin check"}
  Safe -->|"Rechazado"| Block["403 Forbidden"]
```

1. **Mantener métodos `GET` estrictamente idempotentes y de solo lectura:** Nunca borres ni compres en un `GET`.
2. **Configurar `SameSite=Lax` (o `Strict`) en tus cookies de sesión:** Bloquea envío automático de cookies en `POST` cross-site.
3. **Validar cabecera `Origin` / token CSRF en mutaciones basadas en cookies:** Defensa completa.

#### Conceptos clave
- **CSRF:** Ataque que engaña al navegador autenticado de la víctima para enviar una petición no deseada a un sitio donde tiene sesión abierta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia CSRF y CORS lista
```

> **Trampa común:** Creer que CORS reemplaza a la autenticación del backend o que `Access-Control-Allow-Origin: *` funciona junto con `Access-Control-Allow-Credentials: true`.

**Si algo falla:**
- **Nota:** Si tu API usa solo `Authorization: Bearer <jwt>` (sin cookies) no es vulnerable a CSRF clásico, pero SÍ debes proteger el token contra XSS.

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

**Problema real:** Un servidor responde sin cabeceras defensivas, exponiendo versiones de software y permitiendo ser embebido en iframes externos.

**Modelo mental:** Aplica en todas las respuestas: `Strict-Transport-Security`, `Content-Security-Policy` (con `frame-ancestors`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y quita `X-Powered-By`.

#### Cómo funciona

```mermaid
flowchart LR
  Resp["Respuesta HTTP"] --> H["HSTS + CSP + nosniff + Referrer-Policy + límite body 100kb"]
```

1. **Añadir las cabeceras estándar con Helmet (Express), Spring Security Headers o Nginx:** Consistente en toda la aplicación.
2. **Limitar tamaño de body JSON y timeouts de lectura:** Mitiga ataques DoS lentos (Slowloris / payloads gigantes).
3. **Verificar tus cabeceras en staging con `curl -I`:** Auditoría en 2 segundos.

#### Conceptos clave
- **MIME Sniffing:** Comportamiento del navegador de adivinar el tipo de un archivo ignorando `Content-Type`; se bloquea con `X-Content-Type-Options: nosniff`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
[ 'Strict-Transport-Security', 'X-Content-Type-Options', ... ]
```

**Trampa común:** Dejar `Server: Apache/2.4.49` o `X-Powered-By: Express` anunciando versiones exactas a escáneres automáticos.

**Si algo falla:**
- **Herramienta de comprobación:** Mozilla Observatory o `securityheaders.com` califican tus cabeceras públicas de la F a la A+.

#### Ejercicio verificable 3
¿Qué evita la cabecera HTTP `X-Content-Type-Options: nosniff`?

**Respuesta esperada:** Impide que el navegador adivine el tipo MIME de un archivo y ejecute accidentalmente como JavaScript un archivo subido como texto o imagen

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **XSS (Cross-Site Scripting) y cómo Content-Security-Policy (CSP) detiene scripts inyectados**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un JWT se acepta sin validar la firma o permitiendo `alg: none` en bibliotecas mal configuradas.

#### Procedimiento recomendado antes de programar (Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad de aplicaciones valida entradas por lista blanca, usa consultas parametrizadas contra SQLi, cifra contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`) y exige autenticación/autorización explícita en cada endpoint.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Prueba casos autorizados, no autenticados (`401`) y sin permisos (`403`) verificando que no se filtren detalles internos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Seguridad Web: XSS, CSP, CSRF, CORS y cabeceras HTTP defensivas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/seguridad/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/seguridad/6).
