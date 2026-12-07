# Módulo 0: Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `foundations` y `linux`.
> - **Resultado verificable:** Aplicar criptografía práctica, **JWT/OAuth2/OIDC**, prevención OWASP (SQLi, XSS, CSRF, BOLA) y DevSecOps.
> - **Qué NO cubre (Fuente Única de Verdad):** **Es dueño único de JWT, OAuth2 y AppSec.** Los cursos de backend (`spring-boot`, `node-microservices`, `spring-microservices`) referencian aquí.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Confidencialidad, Integridad y Disponibilidad (Tríada CIA) explicadas fácil**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La seguridad en aplicaciones parte de asumir que toda entrada externa es hostil y aplicar **defensa en profundidad**: validación estricta en el servidor, consultas parametrizadas, hashing lento para contraseñas (`Argon2`/`bcrypt`), control de acceso por recurso (evitando IDOR) y gestión segura de secretos. En este módulo aplicas exactamente ese principio al trabajar con **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad**.

**Ficha conceptual (las 5 preguntas clave para Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad** dentro de `seguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad** en proyectos de seguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `seguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad**. |


### Tema 1: Confidencialidad, Integridad y Disponibilidad (Tríada CIA) explicadas fácil · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender defensa en profundidad (múltiples capas independientes): Si falla una puerta, otra detiene el ataque
- crear tu carpeta viva `~/labs/seguridad/aurora-sec`: Todos los laboratorios correrán con `node:crypto` real
- generar identificadores aleatorios criptográficamente seguros (`crypto.randombytes`): Nunca uses `Math.random()` para tokens ni contraseñas

**Problema real:** Equipos agregan seguridad «al final antes de lanzar» y descubren fallos de diseño profundos imposibles de parchar en un día.

#### Cómo funciona

```mermaid
flowchart LR
  Sec["Seguridad"] --> C["Confidencialidad (solo autorizados leen)"]
  Sec --> I["Integridad (nadie altera sin ser detectado)"]
  Sec --> A["Disponibilidad (resiste caídas y abusos)"]
```

1. **Entender Defensa en Profundidad (múltiples capas independientes):** Si falla una puerta, otra detiene el ataque.
2. **Crear tu carpeta viva `~/labs/seguridad/aurora-sec`:** Todos los laboratorios correrán con `node:crypto` real.
3. **Generar identificadores aleatorios criptográficamente seguros (`crypto.randomBytes`):** Nunca uses `Math.random()` para tokens ni contraseñas.

#### Conceptos clave
- **Tríada CIA:** Los tres pilares de la seguridad de la información: Confidencialidad, Integridad y Disponibilidad.
- **CSPRNG:** Generador de números aleatorios criptográficamente seguro (`crypto.randomBytes`), impredecible para atacantes.

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Node.js 22 LTS (incluye node:crypto), curl y Git** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id OpenJS.NodeJS.LTS Git.Git` |
| **macOS** (Terminal + Homebrew) | `brew install node curl git` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y nodejs npm curl git` |

**Verificación rápida en tu terminal:**
```bash
node -v && curl --version | head -n 1
```

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

#### Caso práctico de protección de datos: Tokenización de tarjetas (PCI-DSS)
- **Por qué no basta cifrar una tarjeta en tu propia tabla:** si guardas números de tarjeta (PAN de 16 dígitos), toda tu base de datos y aplicación caen bajo auditoría completa **PCI-DSS**.
- **Cómo funciona la tokenización:** al capturar la tarjeta en un iframe seguro del proveedor de pagos, una **bóveda aislada** reemplaza el PAN por un **token no reversible** (ej. `tok_live_9f3a...`) que solo tiene valor dentro de tu comercio. Así tu backend cobra recurrencias sin jamás almacenar el número real de la tarjeta.

[Laboratorio visual interactivo: OAuth 2.0 + PKCE contra robo de código](/visuals/temas/seguridad/oauth2-pkce-hmac.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p ~/labs/seguridad/aurora-sec/src ~/labs/seguridad/aurora-sec/docs ~/labs/seguridad/aurora-sec/scripts && cd ~/labs/seguridad/aurora-sec && echo '{"name":"aurora-sec","type":"module"}' > package.json
```

**Paso 2 — Escribe `src/01_tokens_seguros.mjs`** dentro de `~/labs/seguridad/aurora-sec`:

```js
import crypto from 'node:crypto';

export function generarTokenSeguro(bytes = 32) {
  return crypto.randomBytes(bytes).toString('base64url');
}

console.log('Token CSPRNG (256 bits):', generarTokenSeguro());
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/01_tokens_seguros.mjs
```

Generaste un token de 256 bits criptográficamente impredecible usando `node:crypto`.

**Salida esperada:**
```text
Token CSPRNG (256 bits): <43 caracteres base64url>
```

> **Trampa común:** Usar `Math.random().toString(36)` para tokens de recuperación de contraseña o sesiones: es predecible matemáticamente.

**Si algo falla:**
- **Nota:** Usa siempre `crypto.randomBytes` (Node), `SecureRandom` (Java) o `secrets` (Python).

#### Ejercicio verificable 1
¿Por qué nunca debes usar `Math.random()` para generar tokens de sesión o enlaces de recuperación de contraseña?

**Respuesta esperada:** Porque Math.random() no es criptográficamente seguro y sus valores futuros pueden predecirse; debe usarse un CSPRNG como crypto.randomBytes

</details>

### Tema 2: Principio de Mínimo Privilegio y Never Trust Client Input · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- nunca confiar en precios, roles o `clienteid` enviados desde el cliente: El servidor busca el precio en BD y lee `clienteId` del token verificado
- rechazar por defecto (*fail closed*) ante errores de autenticación: Si falla la validación, se niega el acceso
- limitar permisos de bd, iam y tokens al mínimo indispensable: Reduce el daño si un componente cae

**Problema real:** Un frontend valida que el precio sea positivo, pero un atacante envía `precio: -500` directamente a la API con `curl`.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Cliente (NO confiable)"] -->|"POST /pedidos"| Srv["Servidor: valida TODO + mínimo privilegio"]
```

1. **Nunca confiar en precios, roles o `clienteId` enviados desde el cliente:** El servidor busca el precio en BD y lee `clienteId` del token verificado.
2. **Rechazar por defecto (*fail closed*) ante errores de autenticación:** Si falla la validación, se niega el acceso.
3. **Limitar permisos de BD, IAM y tokens al mínimo indispensable:** Reduce el daño si un componente cae.

#### Conceptos clave
- **Fail Closed:** Comportamiento seguro donde ante un error inesperado el sistema deniega acceso por defecto en lugar de dejar pasar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/02_fail_closed.mjs`:

```js
export function autorizarRol(usuario, rolRequerido) {
  if (!usuario || !Array.isArray(usuario.roles)) return false;
  return usuario.roles.includes(rolRequerido);
}
console.log('Sin usuario:', autorizarRol(null, 'ADMIN'), '| Con rol:', autorizarRol({ roles: ['ADMIN'] }, 'ADMIN'));
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/02_fail_closed.mjs
```

Ante cualquier entrada nula o malformada, la función niega el acceso (`false`) por defecto.

**Salida esperada:**
```text
Sin usuario: false | Con rol: true
```

> **Trampa común:** Escribir un bloque `catch` en el middleware de autorización que llama a `next()` dejando pasar la petición (*fail open*).

**Si algo falla:**
- **Regla:** En seguridad, si dudas o algo falla, devuelve `false` / `401` / `403`.

#### Ejercicio verificable 2
¿Qué significa el principio *Fail Closed* al diseñar controles de autenticación o autorización?

**Respuesta esperada:** Que ante cualquier error, excepción o dato faltante el sistema deniega el acceso por defecto en lugar de permitirlo

</details>

### Tema 3: Comparación en tiempo constante (timingSafeEqual) contra Timing Attacks · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `crypto.timingsafeequal` para comparar firmas hmac, api keys o tokens: Comprueba primero que ambos buffers tengan la misma longitud
- probar una comparación segura en `src/03_timing_safe.mjs`: Verificación real con `node:crypto`
- usar siempre librerías estándar en vez de inventar criptografía propia: Regla #1 de criptografía aplicada

**Problema real:** Un webhook de pagos compara la firma con `firmaRecibida === firmaEsperada` exponiéndose a ataques de temporización.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["a === b (filtra tiempo por byte)"] -.-> Good["crypto.timingSafeEqual(bufA, bufB) (tiempo constante)"]
```

1. **Usar `crypto.timingSafeEqual` para comparar firmas HMAC, API keys o tokens:** Comprueba primero que ambos buffers tengan la misma longitud.
2. **Probar una comparación segura en `src/03_timing_safe.mjs`:** Verificación real con `node:crypto`.
3. **Usar siempre librerías estándar en vez de inventar criptografía propia:** Regla #1 de criptografía aplicada.

#### Conceptos clave
- **Timing Attack:** Ataque de canal lateral que deduce secretos midiendo pequeñas diferencias de tiempo en comparaciones de cadenas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/03_timing_safe.mjs`:

```js
import crypto from 'node:crypto';
export function compararSeguro(a, b) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}
console.log('Iguales:', compararSeguro('abc', 'abc'), '| Distintos:', compararSeguro('abc', 'abd'));
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/03_timing_safe.mjs
```

La comprobación de longitud previa evita que `timingSafeEqual` lance excepción ante buffers de distinto tamaño.

**Salida esperada:**
```text
Iguales: true | Distintos: false
```

**Trampa común:** Olvidar validar `ba.length === bb.length` antes de llamar a `crypto.timingSafeEqual`: lanza `RangeError`.

**Si algo falla:**
- **Truco aún más seguro:** Si las longitudes varían, compara el hash SHA-256 de ambos (`sha256(a)` vs `sha256(b)`), que siempre miden exactamente 32 bytes.

#### Ejercicio verificable 3
¿Por qué debes usar `crypto.timingSafeEqual` en lugar de `===` al validar firmas HMAC de webhooks o API keys?

**Respuesta esperada:** Para evitar ataques de temporización (timing attacks) que deducen el secreto midiendo cuánto tarda en fallar la comparación

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Confidencialidad, Integridad y Disponibilidad (Tríada CIA) explicadas fácil**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un servicio compara contraseñas en texto plano o con `MD5`/`SHA-256` rápido en lugar de `bcrypt`/`Argon2id` con salt único.

#### Procedimiento recomendado antes de programar (Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad de aplicaciones valida entradas por lista blanca, usa consultas parametrizadas contra SQLi, cifra contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`) y exige autenticación/autorización explícita en cada endpoint.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Prueba casos autorizados, no autenticados (`401`) y sin permisos (`403`) verificando que no se filtren detalles internos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/seguridad/1).
