# Módulo 9: Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad

> **De dónde venimos:** En el [Módulo 8: DevSecOps e Incidentes](/curso/seguridad/8) dejaste listo en `~/labs/seguridad/aurora-sec`: *Registrador de auditoría seguro src/15_audit_log.mjs y playbook de respuesta a incidentes*. Seguimos trabajando dentro de **la misma carpeta `~/labs/seguridad/aurora-sec`** de **Tienda Aurora Seguridad (aurora-sec)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad**.

## Aprende construyendo

### Tema 1: Modelado de amenazas práctico con STRIDE antes de escribir código · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aplicar stride en 20 minutos durante el diseño de cualquier feature sensible (pagos, login, archivos): Previene fallos de arquitectura
- mapear cada amenaza a un control verificable (ej. spoofing -> jwt/mtls, tampering -> hmac/aes-gcm, elevation -> bola/rbac): Accionable y concreto
- registrar el modelo en `docs/stride-aurora.md`: Documento vivo del proyecto

> **Antes de empezar:** Encontrar un fallo de seguridad en un diagrama de arquitectura cuesta 10 minutos; encontrarlo tras una brecha en producción cuesta la reputación de la empresa.

> **Problema real:** Un equipo diseña una función de cupones o webhooks sin pensar cómo alguien podría abusar de ella.

> **Modelo mental:** Ante cada nuevo flujo, hazte las 6 preguntas **STRIDE**: **S**poofing (¿pueden suplantar identidad?), **T**ampering (¿alterar datos?), **R**epudiation (¿negar que lo hicieron -> logs de auditoría?), **I**nformation Disclosure (¿filtrar datos?), **D**oS (¿saturar?) y **E**levation of Privilege (¿hacerse admin?).

#### Cómo funciona

```mermaid
flowchart LR
  Design["Diseño de nueva feature"] --> STRIDE["S · T · R · I · D · E"] --> Mit["Controles concretos antes de programar"]
```

1. **Aplicar STRIDE en 20 minutos durante el diseño de cualquier feature sensible (pagos, login, archivos):** Previene fallos de arquitectura.
2. **Mapear cada amenaza a un control verificable (ej. Spoofing -> JWT/mTLS, Tampering -> HMAC/AES-GCM, Elevation -> BOLA/RBAC):** Accionable y concreto.
3. **Registrar el modelo en `docs/stride-aurora.md`:** Documento vivo del proyecto.

#### Glosario del tema
- **STRIDE:** Metodología de modelado de amenazas creada por Microsoft que clasifica riesgos en 6 categorías: Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service y Elevation of Privilege.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `docs/stride-aurora.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `docs/playbook-incidentes.md` · Comando para probarlo: `test -f docs/stride-aurora.md && echo "Modelo STRIDE listo"`.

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

> **Salida esperada:**
> ```text
> Modelo STRIDE listo
> ```

> **Trampa común:** Tratar el modelado de amenazas como un documento burocrático de 60 páginas una vez al año en vez de una conversación ágil de 20 minutos por feature.

> **Si algo falla:**
> - **Estándar de referencia:** **OWASP ASVS** (*Application Security Verification Standard*) ofrece checklists concretos nivel 1, 2 y 3.

> **Dudas frecuentes:**
> - *¿Quién participa en STRIDE?* Idealmente 1 dev + 1 persona de producto/arquitectura dibujando el diagrama de flujo de datos y sus fronteras de confianza.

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

> **Antes de empezar:** Ejecutamos una verificación end-to-end de todos los módulos criptográficos y defensivos que construiste en `~/labs/seguridad/aurora-sec`.

> **Problema real:** Asumir que los controles de seguridad siguen funcionando después de refactors sin tener pruebas automatizadas sobre ellos.

> **Modelo mental:** Tu suite `scripts/auditar_sec_master.sh` comprueba en 1 segundo: tokens CSPRNG, fail-closed, `timingSafeEqual`, HMAC webhooks, AES-256-GCM, `scrypt` passwords, cookie `__Host-`, PKCE, BOLA/RBAC, anti-Path Traversal, anti-SSRF, anti-XSS, cabeceras HTTP y anti-Mass Assignment.

#### Cómo funciona

```mermaid
flowchart LR
  Aud["scripts/auditar_sec_master.sh"] --> All["14 controles reales verificados en verde"]
```

1. **Ejecutar los 14 módulos de `src/` comprobando sus salidas reales:** Evidencia 100 % ejecutable.
2. **Verificar que todos los documentos STRIDE y checklists existen:** Cero archivos fantasma.
3. **Confirmar código de salida `0`:** Seguridad verificada.

#### Glosario del tema
- **Pruebas de seguridad automatizadas:** Tests que verifican explícitamente escenarios de ataque (BOLA, Path Traversal, XSS, Mass Assignment, SSRF) en cada commit.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `scripts/auditar_sec_master.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `src/01_tokens_seguros.mjs`, `src/02_fail_closed.mjs`, `src/03_timing_safe.mjs`, `src/04_hmac_webhook.mjs`, `src/05_aes_gcm.mjs`, `src/06_passwords.mjs`, `src/07_cookie_segura.mjs`, `src/08_pkce.mjs`, `src/09_bola_rbac.mjs`, `src/10_defensas_inyeccion.mjs`, `src/11_anti_ssrf.mjs`, `src/12_seguridad_web.mjs`, `src/13_cabeceras_http.mjs`, `src/14_anti_mass_assignment.mjs`, `src/15_audit_log.mjs`, `docs/stride-aurora.md` · Comando para probarlo: `bash scripts/auditar_sec_master.sh`.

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

> **Salida esperada:**
> ```text
> === PROYECTO MASTER SEGURIDAD AURORA-SEC: 15/15 CONTROLES EN VERDE ===
> ```

> **Trampa común:** Probar solo los caminos felices de tu app sin escribir pruebas negativas que intenten romper autorización, rutas o entradas.

> **Si algo falla:**
> - **Nota:** Incorpora estas mismas pruebas negativas en tu CI de Spring Boot, Node o Flutter.

> **Dudas frecuentes:**
> - *¿Cómo se complementa esto con Pentesting?* Las pruebas automatizadas cubren regresiones continuas; un pentest periódico externo descubre cadenas creativas de negocio.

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

> **Antes de empezar:** Cierra tu laboratorio `~/labs/seguridad/aurora-sec` con un `README.md` claro y el compromiso de integrar seguridad en cada etapa del desarrollo.

> **Problema real:** Ver la seguridad como un curso aislado que no se aplica al volver a programar APIs o frontends.

> **Modelo mental:** La seguridad profesional es un hábito cotidiano: validar en servidor, parametrizar consultas, cifrar en tránsito y reposo, mínimo privilegio y pruebas negativas en CI.

#### Cómo funciona

```mermaid
flowchart LR
  Hab["Hábitos seguros + STRIDE + CI"] --> App["Software confiable para tus usuarios"]
```

1. **Crear `README.md` documentando los 14 controles y el modelo STRIDE:** Referencia rápida para cualquier proyecto futuro.
2. **Ejecutar `bash scripts/auditar_sec_master.sh` por última vez:** Cierre 100 % verificado.
3. **Aplicar estos principios en tus cursos de Spring Boot, Node, Flutter, Docker y Kubernetes:** Seguridad transversal real.

#### Glosario del tema
- **Seguridad por diseño (*Secure by Design*):** Incorporar controles de seguridad desde la arquitectura inicial en vez de parchar vulnerabilidades después del lanzamiento.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `README.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `scripts/auditar_sec_master.sh` · Comando para probarlo: `test -f README.md && bash scripts/auditar_sec_master.sh`.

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

> **Salida esperada:**
> ```text
> === PROYECTO MASTER SEGURIDAD AURORA-SEC: 15/15 CONTROLES EN VERDE ===
> ```

> **Trampa común:** Creer que «mi app es pequeña y nadie la va a atacar»: los bots escanean automáticamente toda IP y dominio nuevo en internet a los pocos minutos de publicarse.

> **Si algo falla:**
> - **Siguientes cursos recomendados:** [CI/CD](/curso/cicd/0), [Kubernetes](/curso/kubernetes/0) y [Microservicios Spring](/curso/spring-microservices/0), [Microservicios Node](/curso/node-microservices/0).

> **Dudas frecuentes:**
> - *¿Qué referencia oficial consultar siempre?* Las **OWASP Cheat Sheet Series** (gratuitas, actualizadas y prácticas).

#### Ejercicio verificable 3
¿Qué recurso abierto de OWASP ofrece guías concretas y actualizadas paso a paso para implementar autenticación, sesiones, CSP, contraseñas y APIs seguras?

**Respuesta esperada:** OWASP Cheat Sheet Series (y OWASP ASVS)

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Tienda Aurora Seguridad (aurora-sec)** dentro de `~/labs/seguridad/aurora-sec` con *Modelo de amenazas STRIDE de Tienda Aurora y suite verificadora scripts/auditar_sec_master.sh* verificado y listo para portafolio o producción.
