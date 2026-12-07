# Módulo 4: Inyecciones (SQLi, Command Injection, SSRF) y validación estricta

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **SQL Injection y Command Injection: separar siempre código de datos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La seguridad en aplicaciones parte de asumir que toda entrada externa es hostil y aplicar **defensa en profundidad**: validación estricta en el servidor, consultas parametrizadas, hashing lento para contraseñas (`Argon2`/`bcrypt`), control de acceso por recurso (evitando IDOR) y gestión segura de secretos. En este módulo aplicas exactamente ese principio al trabajar con **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta**.

**Ficha conceptual (las 5 preguntas clave para Inyecciones (SQLi, Command Injection, SSRF) y validación estricta):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta** dentro de `seguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta** en proyectos de seguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `seguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta**. |


### Tema 1: SQL Injection y Command Injection: separar siempre código de datos · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- parametrizar 100 % de consultas sql (incluso en reportes y filtros): Cero concatenación de strings SQL
- prohibir `exec` con shell interpolado; usar `execfile(bin, [args])`: Neutraliza Command Injection de raíz
- validar entradas con lista blanca estricta (regex de formato y longitud máxima): Defensa en profundidad

**Problema real:** Ejecutar `exec("convert " + nombreArchivo)` permite al atacante subir un archivo llamado `a.png; cat /etc/passwd`.

**Modelo mental:** Para SQL usa siempre **consultas parametrizadas** (`?` / `$1`); para procesos del sistema evita el shell (`exec`) y usa **`execFile`/`spawn` con arreglo de argumentos** (`["convert", archivo]`) donde los metacaracteres (`;`, `|`, `$()`) son texto inofensivo.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["exec('cmd ' + input) -> Shell ejecuta ; rm"] -.-> Good["execFile('cmd', [input]) -> Sin shell, 0 inyección"]
```

1. **Parametrizar 100 % de consultas SQL (incluso en reportes y filtros):** Cero concatenación de strings SQL.
2. **Prohibir `exec` con shell interpolado; usar `execFile(bin, [args])`:** Neutraliza Command Injection de raíz.
3. **Validar entradas con lista blanca estricta (regex de formato y longitud máxima):** Defensa en profundidad.

#### Conceptos clave
- **Command Injection:** Ejecución arbitraria de comandos del sistema operativo provocada por concatenar entrada de usuario en una cadena pasada a un shell.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/anti-inyeccion.md`:

```markdown
# Reglas definitivas anti-inyección
- **SQL:** Prepared Statements (`$1` / `?`) siempre; identificadores dinámicos (`ORDER BY`) solo contra lista blanca cerrada.
- **OS Commands:** `execFile(bin, [arg1, arg2])` sin `shell: true`.
- **NoSQL:** validar que los parámetros sean strings/números primitivos, nunca objetos `{$ne: ...}`.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/anti-inyeccion.md && echo "Reglas anti-inyeccion listas"
```

Estas 3 reglas cierran toda la familia clásica de inyecciones en backend.

**Salida esperada:**
```text
Reglas anti-inyeccion listas
```

> **Trampa común:** Intentar «sanitizar» una inyección quitando comillas o `;` con un `replace` manual (*blacklist*): siempre hay formas de evadirlo; usa APIs parametrizadas.

**Si algo falla:**
- **Nota:** Si usas `spawn`, nunca pongas `{ shell: true }` con argumentos provenientes del usuario.

#### Ejercicio verificable 1
¿Por qué `execFile("ls", [carpeta])` previene Command Injection mientras `exec("ls " + carpeta)` es vulnerable?

**Respuesta esperada:** Porque execFile pasa los argumentos directo al binario sin invocar un shell que interprete ;, |, && o sustituciones

</details>

### Tema 2: Prevenir Path Traversal (../../etc/passwd) al servir o guardar archivos · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- normalizar con `path.resolve` y verificar prefijo con separador `path.sep`: Ojo: sin `path.sep`, `/srv/uploads2` engañaría a `startsWith("/srv/uploads")`!
- guardar archivos subidos renombrados con uuid en almacenamiento de objetos (s3/gcs): Evita colisiones y ejecución accidental
- probar la función segura en `src/10_defensas_inyeccion.mjs`: Verifica bloqueo real de `../../.env`

**Problema real:** Un atacante descarga `.env` o `/etc/passwd` manipulando `../` en el nombre del archivo.

**Modelo mental:** Resuelve siempre la ruta absoluta (`path.resolve(baseDir, nombre)`) y verifica que empiece estrictamente por `path.resolve(baseDir) + path.sep` (además de preferir IDs UUID en BD en vez de nombres de archivo del usuario).

#### Cómo funciona

```mermaid
flowchart LR
  In["'../../.env'"] --> Res["path.resolve(base, input)"] --> Chk{"¿Empieza por base + '/'?"}
  Chk -->|"No"| Deny["Rechazado (Path Traversal)"]
```

1. **Normalizar con `path.resolve` y verificar prefijo con separador `path.sep`:** Ojo: sin `path.sep`, `/srv/uploads2` engañaría a `startsWith("/srv/uploads")`!
2. **Guardar archivos subidos renombrados con UUID en almacenamiento de objetos (S3/GCS):** Evita colisiones y ejecución accidental.
3. **Probar la función segura en `src/10_defensas_inyeccion.mjs`:** Verifica bloqueo real de `../../.env`.

#### Conceptos clave
- **Path Traversal:** Vulnerabilidad que permite leer o sobrescribir archivos fuera de la carpeta autorizada usando secuencias como `../`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/10_defensas_inyeccion.mjs`:

```js
import path from 'node:path';

export function resolverRutaSegura(baseDir, nombreRelativo) {
  const raiz = path.resolve(baseDir);
  const destino = path.resolve(raiz, nombreRelativo);
  if (!destino.startsWith(raiz + path.sep)) throw new Error('Path traversal bloqueado');
  return destino;
}

console.log('Valida:', resolverRutaSegura('/srv/facturas', 'f-01.pdf'));
try { resolverRutaSegura('/srv/facturas', '../../.env'); } catch (e) { console.log('Bloqueo:', e.message); }
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/10_defensas_inyeccion.mjs
```

Bloquea cualquier intento de escape con `../` y también evita el fallo clásico de prefijo parcial añadiendo `path.sep`.

**Salida esperada:**
```text
Valida: /srv/facturas/f-01.pdf
Bloqueo: Path traversal bloqueado
```

> **Trampa común:** Validar `destino.startsWith(raiz)` sin sumar `path.sep`: permitiría acceder a una carpeta vecina `/srv/facturas_privadas/...`.

**Si algo falla:**
- **Nota adicional:** Si permites descargas de archivos subidos por usuarios, sirve `Content-Disposition: attachment` y un dominio separado (como S3 presigned URL).

#### Ejercicio verificable 2
Al validar Path Traversal con `destino.startsWith(...)`, ¿por qué es crucial comprobar `raiz + path.sep` y no solo `raiz`?

**Respuesta esperada:** Para evitar que un directorio hermano con el mismo prefijo (como /srv/facturas_secretas frente a /srv/facturas) evada la comprobación

</details>

### Tema 3: SSRF (Server-Side Request Forgery): proteger tu red interna y metadatos cloud · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- permitir únicamente protocolo `https:` y lista blanca de dominios cuando sea posible: Cierra `file://`, `gopher://`, `http://`
- bloquear rangos privados/link-local y desactivar redirecciones automáticas no validadas: Una URL pública puede responder `302 -> http://169.254.169.254/`
- activar **imdsv2** obligatorio en aws ec2: Bloquea la mayoría de robos de metadatos por SSRF

**Problema real:** Un atacante usa una función de vista previa de enlaces para escanear Redis interno (`http://127.0.0.1:6379`) y robar metadatos de la nube.

**Modelo mental:** Defensa contra **SSRF**: permitir solo `https://`, bloquear IPs privadas/loopback/link-local (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, `::1`) **después de resolver DNS** (evitando DNS rebinding) y exigir IMDSv2 en AWS.

#### Cómo funciona

```mermaid
flowchart LR
  URL["URL usuario"] --> Val{"Solo HTTPS + IP pública tras DNS?"}
  Val -->|"169.254.169.254 / 127.0.0.1"| Block["Bloqueado (Anti-SSRF)"]
  Val -->|"IP pública"| Fetch["Fetch con timeout y sin redirects ciegos"]
```

1. **Permitir únicamente protocolo `https:` y lista blanca de dominios cuando sea posible:** Cierra `file://`, `gopher://`, `http://`.
2. **Bloquear rangos privados/link-local y desactivar redirecciones automáticas no validadas:** Una URL pública puede responder `302 -> http://169.254.169.254/`.
3. **Activar **IMDSv2** obligatorio en AWS EC2:** Bloquea la mayoría de robos de metadatos por SSRF.

#### Conceptos clave
- **SSRF:** Vulnerabilidad donde el atacante induce al servidor a hacer peticiones HTTP hacia direcciones internas o servicios de metadatos cloud inaccesibles desde internet.
- **IMDSv2:** Servicio de metadatos de AWS basado en sesiones PUT con cabecera que bloquea ataques SSRF simples vía GET.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/11_anti_ssrf.mjs`:

```js
export function esUrlExternaPermitida(rawUrl, dominiosPermitidos) {
  const u = new URL(rawUrl);
  if (u.protocol !== 'https:') return false;
  return dominiosPermitidos.includes(u.hostname);
}
console.log('Permitida:', esUrlExternaPermitida('https://cdn.aurora.com/img.png', ['cdn.aurora.com']));
console.log('Metadatos:', esUrlExternaPermitida('http://169.254.169.254/latest/meta-data', ['cdn.aurora.com']));
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/11_anti_ssrf.mjs
```

Una lista blanca estricta de dominios HTTPS es la defensa más sólida posible contra SSRF.

**Salida esperada:**
```text
Permitida: true
Metadatos: false
```

**Trampa común:** Validar solo el string inicial de la URL pero dejar `fetch(..., { redirect: "follow" })`: un servidor malicioso puede redirigir con `302` hacia `127.0.0.1`.

**Si algo falla:**
- **Regla:** Usa `redirect: "error"` (o revalida cada destino de redirección) y un proxy de salida aislado si aceptas URLs arbitrarias.

#### Ejercicio verificable 3
¿Por qué una redirección HTTP `302` puede burlar un filtro anti-SSRF si `fetch` sigue redirecciones automáticamente?

**Respuesta esperada:** Porque la URL inicial puede ser pública y válida, pero redirigir al servidor hacia una IP interna privada o 169.254.169.254 sin volver a validarse

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **SQL Injection y Command Injection: separar siempre código de datos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El backend confía en el `userId` enviado en el cuerpo JSON del cliente sin verificarlo contra el usuario autenticado del token (IDOR).

#### Procedimiento recomendado antes de programar (Inyecciones (SQLi, Command Injection, SSRF) y validación estricta)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Inyecciones (SQLi, Command Injection, SSRF) y validación estricta** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/seguridad/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/seguridad/5).
