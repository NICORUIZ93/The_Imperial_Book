# Módulo 9: Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Modelado de amenazas práctico con STRIDE antes de escribir código**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La seguridad en aplicaciones parte de asumir que toda entrada externa es hostil y aplicar **defensa en profundidad**: validación estricta en el servidor, consultas parametrizadas, hashing lento para contraseñas (`Argon2`/`bcrypt`), control de acceso por recurso (evitando IDOR) y gestión segura de secretos. En este módulo aplicas exactamente ese principio al trabajar con **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad**.

**Ficha conceptual (las 5 preguntas clave para Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad** dentro de `seguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad** en proyectos de seguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `seguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad**. |


### Tema 1: Modelado de amenazas práctico con STRIDE antes de escribir código · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aplicar stride en 20 minutos durante el diseño de cualquier feature sensible (pagos, login, archivos): Previene fallos de arquitectura
- mapear cada amenaza a un control verificable (ej. spoofing -> jwt/mtls, tampering -> hmac/aes-gcm, elevation -> bola/rbac): Accionable y concreto
- registrar el modelo en `docs/stride-aurora.md`: Documento vivo del proyecto

**Problema real:** Un equipo diseña una función de cupones o webhooks sin pensar cómo alguien podría abusar de ella.

**Modelo mental:** Ante cada nuevo flujo, hazte las 6 preguntas **STRIDE**: **S**poofing (¿pueden suplantar identidad?), **T**ampering (¿alterar datos?), **R**epudiation (¿negar que lo hicieron -> logs de auditoría?), **I**nformation Disclosure (¿filtrar datos?), **D**oS (¿saturar?) y **E**levation of Privilege (¿hacerse admin?).

#### Cómo funciona

```mermaid
flowchart LR
  Design["Diseño de nueva feature"] --> STRIDE["S · T · R · I · D · E"] --> Mit["Controles concretos antes de programar"]
```

1. **Aplicar STRIDE en 20 minutos durante el diseño de cualquier feature sensible (pagos, login, archivos):** Previene fallos de arquitectura.
2. **Mapear cada amenaza a un control verificable (ej. Spoofing -> JWT/mTLS, Tampering -> HMAC/AES-GCM, Elevation -> BOLA/RBAC):** Accionable y concreto.
3. **Registrar el modelo en `docs/stride-aurora.md`:** Documento vivo del proyecto.

#### Conceptos clave
- **STRIDE:** Metodología de modelado de amenazas creada por Microsoft que clasifica riesgos en 6 categorías: Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service y Elevation of Privilege.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/stride-aurora.md`:

```markdown
# Modelo de amenazas STRIDE — Tienda Aurora
- **S (Spoofing):** OAuth2+PKCE, scrypt/Argon2id, JWT verificado, HMAC webhooks.
- **T (Tampering):** TLS 1.3, AES-256-GCM, consultas parametrizadas, integridad lockfiles.
- **R (Repudiation):** Logs de auditoría inmutables con `clienteId` y `traceId`.
- **I (Info Disclosure):** Redacción PII, bloqueo Path Traversal, anti-SSRF, `HttpOnly`.
- **D (DoS):** Rate limiting, límites de payload y paginación.
- **E (Elevation):** Mínimo privilegio, validación BOLA/RBAC, anti-Mass Assignment.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/stride-aurora.md && echo "Modelo STRIDE listo"
```

Cada letra de STRIDE apunta directamente a un control real que implementaste en este curso.

**Salida esperada:**
```text
Modelo STRIDE listo
```

> **Trampa común:** Tratar el modelado de amenazas como un documento burocrático de 60 páginas una vez al año en vez de una conversación ágil de 20 minutos por feature.

**Si algo falla:**
- **Estándar de referencia:** **OWASP ASVS** (*Application Security Verification Standard*) ofrece checklists concretos nivel 1, 2 y 3.

#### Ejercicio verificable 1
En la metodología STRIDE, ¿qué significa la letra **R** (*Repudiation*) y qué control técnico la mitiga?

**Respuesta esperada:** Significa que un usuario o atacante pueda negar haber realizado una acción crítica; se mitiga con registros de auditoría íntegros y trazables

</details>

### Tema 2: Auditoría automatizada integral de todos tus controles de seguridad · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ejecutar los 14 módulos de `src/` comprobando sus salidas reales: Evidencia 100 % ejecutable
- verificar que todos los documentos stride y checklists existen: Cero archivos fantasma
- confirmar código de salida `0`: Seguridad verificada

**Problema real:** Asumir que los controles de seguridad siguen funcionando después de refactors sin tener pruebas automatizadas sobre ellos.

**Modelo mental:** Tu suite `scripts/auditar_sec_master.sh` comprueba en 1 segundo: tokens CSPRNG, fail-closed, `timingSafeEqual`, HMAC webhooks, AES-256-GCM, `scrypt` passwords, cookie `__Host-`, PKCE, BOLA/RBAC, anti-Path Traversal, anti-SSRF, anti-XSS, cabeceras HTTP y anti-Mass Assignment.

#### Cómo funciona

```mermaid
flowchart LR
  Aud["scripts/auditar_sec_master.sh"] --> All["14 controles reales verificados en verde"]
```

1. **Ejecutar los 14 módulos de `src/` comprobando sus salidas reales:** Evidencia 100 % ejecutable.
2. **Verificar que todos los documentos STRIDE y checklists existen:** Cero archivos fantasma.
3. **Confirmar código de salida `0`:** Seguridad verificada.

#### Conceptos clave
- **Pruebas de seguridad automatizadas:** Tests que verifican explícitamente escenarios de ataque (BOLA, Path Traversal, XSS, Mass Assignment, SSRF) en cada commit.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `scripts/auditar_sec_master.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
node src/01_tokens_seguros.mjs | grep -q "Token CSPRNG"
node src/02_fail_closed.mjs | grep -q "Sin usuario: false"
node src/03_timing_safe.mjs | grep -q "Iguales: true"
node src/04_hmac_webhook.mjs | grep -q "Firma valida: true"
node src/05_aes_gcm.mjs | grep -q "Descifrado:"
node src/06_passwords.mjs | grep -q "Correcta: true | Incorrecta: false"
node src/07_cookie_segura.mjs | grep -q "HttpOnly; Secure"
node src/08_pkce.mjs | grep -q "S256"
node src/09_bola_rbac.mjs | grep -q "Ajeno: false"
node src/10_defensas_inyeccion.mjs | grep -q "Path traversal bloqueado"
node src/11_anti_ssrf.mjs | grep -q "Metadatos: false"
node src/12_seguridad_web.mjs | grep -q "&lt;script&gt;"
node src/13_cabeceras_http.mjs | grep -q "Strict-Transport-Security"
node src/14_anti_mass_assignment.mjs | grep -q "nombre: 'Ana'"
node src/15_audit_log.mjs | grep -q '"tipo":"AUDIT"'
echo "=== PROYECTO MASTER SEGURIDAD AURORA-SEC: 15/15 CONTROLES EN VERDE ==="
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
bash scripts/auditar_sec_master.sh
```

Los 15 controles de seguridad reales que construiste pasan su prueba automatizada en menos de 1 segundo.

**Salida esperada:**
```text
=== PROYECTO MASTER SEGURIDAD AURORA-SEC: 15/15 CONTROLES EN VERDE ===
```

> **Trampa común:** Probar solo los caminos felices de tu app sin escribir pruebas negativas que intenten romper autorización, rutas o entradas.

**Si algo falla:**
- **Nota:** Incorpora estas mismas pruebas negativas en tu CI de Spring Boot, Node o Flutter.

#### Ejercicio verificable 2
¿Por qué es importante incluir pruebas negativas de seguridad (intentos de BOLA, Path Traversal, Mass Assignment) en tu suite de CI?

**Respuesta esperada:** Para garantizar que futuros refactors o nuevas rutas nunca reintroduzcan vulnerabilidades críticas sin romper el build

</details>

### Tema 3: Documentación de cierre README.md y mentalidad de seguridad continua · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `readme.md` documentando los 14 controles y el modelo stride: Referencia rápida para cualquier proyecto futuro
- ejecutar `bash scripts/auditar_sec_master.sh` por última vez: Cierre 100 % verificado
- aplicar estos principios en tus cursos de spring boot, node, flutter, docker y kubernetes: Seguridad transversal real

**Problema real:** Ver la seguridad como un curso aislado que no se aplica al volver a programar APIs o frontends.

**Modelo mental:** La seguridad profesional es un hábito cotidiano: validar en servidor, parametrizar consultas, cifrar en tránsito y reposo, mínimo privilegio y pruebas negativas en CI.

#### Cómo funciona

```mermaid
flowchart LR
  Hab["Hábitos seguros + STRIDE + CI"] --> App["Software confiable para tus usuarios"]
```

1. **Crear `README.md` documentando los 14 controles y el modelo STRIDE:** Referencia rápida para cualquier proyecto futuro.
2. **Ejecutar `bash scripts/auditar_sec_master.sh` por última vez:** Cierre 100 % verificado.
3. **Aplicar estos principios en tus cursos de Spring Boot, Node, Flutter, Docker y Kubernetes:** Seguridad transversal real.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `README.md`:

```markdown
# Tienda Aurora Seguridad (aurora-sec) — Cero a Master
- **Auditoría ejecutable de los 15 controles:** `bash scripts/auditar_sec_master.sh`
- **Modelo de amenazas:** `docs/stride-aurora.md`
- **Cobertura:** CSPRNG, timingSafeEqual, HMAC, AES-256-GCM, scrypt, cookies `__Host-`, PKCE, BOLA/RBAC, Path Traversal, SSRF, XSS/CSP, cabeceras HTTP, Mass Assignment y Audit Logs.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f README.md && bash scripts/auditar_sec_master.sh
```

Completaste Seguridad Aplicada de cero absoluto hasta ingeniería AppSec Master.

**Salida esperada:**
```text
=== PROYECTO MASTER SEGURIDAD AURORA-SEC: 15/15 CONTROLES EN VERDE ===
```

**Trampa común:** Creer que «mi app es pequeña y nadie la va a atacar»: los bots escanean automáticamente toda IP y dominio nuevo en internet a los pocos minutos de publicarse.

**Si algo falla:**
- **Siguientes cursos recomendados:** [CI/CD](/curso/cicd/0), [Kubernetes](/curso/kubernetes/0) y [Microservicios Spring](/curso/spring-microservices/0), [Microservicios Node](/curso/node-microservices/0).

#### Ejercicio verificable 3
¿Qué recurso abierto de OWASP ofrece guías concretas y actualizadas paso a paso para implementar autenticación, sesiones, CSP, contraseñas y APIs seguras?

**Respuesta esperada:** OWASP Cheat Sheet Series (y OWASP ASVS)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Modelado de amenazas práctico con STRIDE antes de escribir código**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un servicio compara contraseñas en texto plano o con `MD5`/`SHA-256` rápido en lugar de `bcrypt`/`Argon2id` con salt único.

#### Procedimiento recomendado antes de programar (Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad de aplicaciones valida entradas por lista blanca, usa consultas parametrizadas contra SQLi, cifra contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`) y exige autenticación/autorización explícita en cada endpoint.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Prueba casos autorizados, no autenticados (`401`) y sin permisos (`403`) verificando que no se filtren detalles internos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/seguridad/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **seguridad**.
