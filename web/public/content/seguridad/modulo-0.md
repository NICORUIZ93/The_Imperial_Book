# Módulo 0: Pensar en seguridad desde cero: CIA Triad, amenazas y defensa en profundidad

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/seguridad/aurora-sec` construyendo paso a paso **Tienda Aurora Seguridad (aurora-sec)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Confidencialidad, Integridad y Disponibilidad (Tríada CIA) explicadas fácil · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender defensa en profundidad (múltiples capas independientes): Si falla una puerta, otra detiene el ataque
- crear tu carpeta viva `~/labs/seguridad/aurora-sec`: Todos los laboratorios correrán con `node:crypto` real
- generar identificadores aleatorios criptográficamente seguros (`crypto.randombytes`): Nunca uses `Math.random()` para tokens ni contraseñas

> **Antes de empezar:** La seguridad no es solo «poner una contraseña»: significa proteger tus datos para que nadie no autorizado los lea, nadie los altere y siempre funcionen cuando el usuario los necesite.

> **Problema real:** Equipos agregan seguridad «al final antes de lanzar» y descubren fallos de diseño profundos imposibles de parchar en un día.

> **En palabras sencillas:** Piensa en una carta bancaria: **Confidencialidad** (va en sobre sellado para que solo el destinatario la lea), **Integridad** (lleva sello de cera para notar si alguien cambió un número) y **Disponibilidad** (el correo llega a tiempo aunque haya tráfico).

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

#### Glosario del tema
- **Tríada CIA:** Los tres pilares de la seguridad de la información: Confidencialidad, Integridad y Disponibilidad.
- **CSPRNG:** Generador de números aleatorios criptográficamente seguro (`crypto.randomBytes`), impredecible para atacantes.


[Laboratorio visual interactivo: OAuth 2.0 + PKCE contra robo de código](/visuals/temas/seguridad/oauth2-pkce-hmac.html)


> **En 60 segundos:** **Qué resuelve:** proteger confidencialidad, integridad y disponibilidad desde el diseño (criptografía aplicada, auth moderna, OWASP Top 10 y Zero Trust). **Úsalo** en cada endpoint desde el primer día. **Evita** «añadir seguridad la última semana antes de lanzar».

> **Sí vs No:**
> - Sí — Valida TODO en el servidor, verifica propiedad del recurso (anti-BOLA), hashea contraseñas con Argon2id/scrypt y parametriza el 100 % de consultas.
> - No — Confiar en validaciones solo del frontend, guardar contraseñas con SHA-256 sin sal ni comparar firmas HMAC con `===`.

> **Predice antes de ejecutar:** Si un usuario autenticado con JWT válido cambia `/api/facturas/104` a `/api/facturas/105` y puede ver la factura de otro cliente, ¿falló la Autenticación o la Autorización?
>
> Respuesta: Falló la **Autorización** (vulnerabilidad **BOLA/IDOR**, #1 del OWASP API Top 10): el servidor comprobó quién era, pero olvidó comprobar si esa factura le pertenece.

> **Consejo de comunidad y producción:** Consejo clave de OWASP y especialistas AppSec: escribe **pruebas negativas** en CI (un usuario ajeno intentando leer/borrar un recurso que no es suyo debe recibir `403`/`404`). Eso blinda tu API frente a futuros refactors.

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

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.


#### Caso práctico de protección de datos: Tokenización de tarjetas (PCI-DSS)
- **Por qué no basta cifrar una tarjeta en tu propia tabla:** si guardas números de tarjeta (PAN de 16 dígitos), toda tu base de datos y aplicación caen bajo auditoría completa **PCI-DSS**.
- **Cómo funciona la tokenización:** al capturar la tarjeta en un iframe seguro del proveedor de pagos, una **bóveda aislada** reemplaza el PAN por un **token no reversible** (ej. `tok_live_9f3a...`) que solo tiene valor dentro de tu comercio. Así tu backend cobra recurrencias sin jamás almacenar el número real de la tarjeta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `src/01_tokens_seguros.mjs` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/seguridad/aurora-sec` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `node src/01_tokens_seguros.mjs`.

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

> **Salida esperada:**
> ```text
> Token CSPRNG (256 bits): <43 caracteres base64url>
> ```

> **Trampa común:** Usar `Math.random().toString(36)` para tokens de recuperación de contraseña o sesiones: es predecible matemáticamente.

> **Si algo falla:**
> - **Nota:** Usa siempre `crypto.randomBytes` (Node), `SecureRandom` (Java) o `secrets` (Python).

> **Dudas frecuentes:**
> - *¿Qué es «seguridad por oscuridad»?* Creer que ocultar una URL (`/admin-secreto-99`) sustituye la autenticación real; nunca confíes solo en eso.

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

> **Antes de empezar:** Dos reglas simples previenen más de la mitad de las brechas reales en la industria.

> **Problema real:** Un frontend valida que el precio sea positivo, pero un atacante envía `precio: -500` directamente a la API con `curl`.

> **En palabras sencillas:** El navegador o app móvil está en manos del atacante: **el servidor SIEMPRE valida identidad, permisos, tipos y precios**, y cada usuario o servicio recibe solo los permisos mínimos estrictamente necesarios.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Cliente (NO confiable)"] -->|"POST /pedidos"| Srv["Servidor: valida TODO + mínimo privilegio"]
```

1. **Nunca confiar en precios, roles o `clienteId` enviados desde el cliente:** El servidor busca el precio en BD y lee `clienteId` del token verificado.
2. **Rechazar por defecto (*fail closed*) ante errores de autenticación:** Si falla la validación, se niega el acceso.
3. **Limitar permisos de BD, IAM y tokens al mínimo indispensable:** Reduce el daño si un componente cae.

#### Glosario del tema
- **Fail Closed:** Comportamiento seguro donde ante un error inesperado el sistema deniega acceso por defecto en lugar de dejar pasar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `src/02_fail_closed.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `src/01_tokens_seguros.mjs` · Comando para probarlo: `node src/02_fail_closed.mjs`.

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

> **Salida esperada:**
> ```text
> Sin usuario: false | Con rol: true
> ```

> **Trampa común:** Escribir un bloque `catch` en el middleware de autorización que llama a `next()` dejando pasar la petición (*fail open*).

> **Si algo falla:**
> - **Regla:** En seguridad, si dudas o algo falla, devuelve `false` / `401` / `403`.

> **Dudas frecuentes:**
> - *¿Sirve validar en el frontend?* Sí, para buena experiencia de usuario, pero jamás como control de seguridad.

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

> **Antes de empezar:** Si comparas dos secretos con `===`, JavaScript se detiene en la primera letra distinta y tarda nanosegundos menos: un atacante puede medir ese tiempo para adivinar firmas HMAC letra por letra.

> **Problema real:** Un webhook de pagos compara la firma con `firmaRecibida === firmaEsperada` exponiéndose a ataques de temporización.

> **En palabras sencillas:** `crypto.timingSafeEqual(bufA, bufB)` siempre recorre TODOS los bytes en el mismo tiempo constante sin revelar dónde ocurrió la diferencia.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["a === b (filtra tiempo por byte)"] -.-> Good["crypto.timingSafeEqual(bufA, bufB) (tiempo constante)"]
```

1. **Usar `crypto.timingSafeEqual` para comparar firmas HMAC, API keys o tokens:** Comprueba primero que ambos buffers tengan la misma longitud.
2. **Probar una comparación segura en `src/03_timing_safe.mjs`:** Verificación real con `node:crypto`.
3. **Usar siempre librerías estándar en vez de inventar criptografía propia:** Regla #1 de criptografía aplicada.

#### Glosario del tema
- **Timing Attack:** Ataque de canal lateral que deduce secretos midiendo pequeñas diferencias de tiempo en comparaciones de cadenas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `src/03_timing_safe.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `src/01_tokens_seguros.mjs` · Comando para probarlo: `node src/03_timing_safe.mjs`.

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

> **Salida esperada:**
> ```text
> Iguales: true | Distintos: false
> ```

> **Trampa común:** Olvidar validar `ba.length === bb.length` antes de llamar a `crypto.timingSafeEqual`: lanza `RangeError`.

> **Si algo falla:**
> - **Truco aún más seguro:** Si las longitudes varían, compara el hash SHA-256 de ambos (`sha256(a)` vs `sha256(b)`), que siempre miden exactamente 32 bytes.

> **Dudas frecuentes:**
> - *¿Dónde se usa esto en la vida real?* Al verificar firmas de webhooks de Stripe, GitHub y API keys internas.

#### Ejercicio verificable 3
¿Por qué debes usar `crypto.timingSafeEqual` en lugar de `===` al validar firmas HMAC de webhooks o API keys?

**Respuesta esperada:** Para evitar ataques de temporización (timing attacks) que deducen el secreto midiendo cuánto tarda en fallar la comparación

</details>

> **Hacia dónde vamos:** Ya tienes listo *Carpeta viva ~/labs/seguridad/aurora-sec con utilidades criptográficas iniciales* dentro de `~/labs/seguridad/aurora-sec`. En el [Módulo 1: Criptografía práctica](/curso/seguridad/1) continuaremos sobre estos mismos archivos para avanzar a **Criptografía práctica: Hashing, HMAC, cifrado autenticado (AES-GCM) y TLS**.
