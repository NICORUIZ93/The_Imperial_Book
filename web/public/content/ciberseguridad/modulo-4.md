# Módulo 4: Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Comprobar el efecto avalancha de un hash SHA-256 y su uso en integridad y forense.
- Demostrar por qué Base64 es solo codificación (reversible sin clave) y nunca seguridad.
- Diferenciar cifrado simétrico (AES-GCM), asimétrico (RSA/Ed25519) y códigos HMAC.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **SHA-256, Base64 (falsa seguridad), HMAC y clave simétrica vs asimétrica**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas**.

**Ficha conceptual (las 5 preguntas clave para Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas**. |


### Tema 1: SHA-256, Base64 (falsa seguridad), HMAC y clave simétrica vs asimétrica · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Un error clásico en equipos junior es "ocultar" credenciales en Base64 o guardar contraseñas con MD5/SHA-256 puro sin sal ni factor de coste.

**Modelo mental:** **Base64** es escribir en clave Morse (cualquiera lo traduce). **Hash (SHA-256)** es una huella digital de una sola vía. **Cifrado (AES)** es una caja fuerte con llave. **Asimétrico (RSA/Ed25519)** es un buzón: cualquiera mete sobres con la clave pública, pero solo el dueño abre con la clave privada.

#### Cómo funciona

Un cambio mínimo de un carácter en un archivo transforma por completo su hash SHA-256 (efecto avalancha). Para contraseñas de usuarios se usan funciones lentas con sal (`Argon2id`, `scrypt` o `PBKDF2`), y para autenticar mensajes con clave compartida se usa **HMAC-SHA256**.

```mermaid
flowchart LR
  Data["Dato original"] --> B64["Base64: reversible SIN clave (NO es seguridad)"]
  Data --> Hash["SHA-256: irreversible (integridad / evidencia)"]
  Data --> AES["AES-GCM: reversible CON clave secreta (confidencialidad)"]
```

| Técnica | ¿Reversible? | ¿Usa clave? | Uso correcto |
|---|---|---|---|
| **Base64** | Sí, cualquiera | No | Transportar bytes en texto (JWT, emails) |
| **SHA-256** | No | No | Verificar integridad de archivos y evidencias |
| **HMAC-SHA256** | No | Sí (secreta) | Firmar webhooks y detectar manipulación |
| **AES-256-GCM** | Sí | Sí (simétrica) | Cifrar discos, respaldos y tráfico de sesión |
| **RSA / Ed25519** | Según operación | Pública + Privada | Intercambio de claves TLS y firmas digitales |

> **Trampa común:** Usar SHA-256 directo para almacenar contraseñas de usuarios: una GPU moderna calcula miles de millones de SHA-256 por segundo; usa `scrypt` o `Argon2id`.

#### Conceptos clave
- **Efecto avalancha:** Propiedad criptográfica donde un cambio mínimo en la entrada cambia radicalmente el hash de salida.
- **HMAC:** Código de autenticación de mensajes que combina una función hash con una clave secreta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea y ejecuta `src/cripto_demo.py` (Casos reales SHA-256, Base64 y HMAC):**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > src/cripto_demo.py
import base64, hashlib, hmac

for texto in ["hola", "Hola"]:
    h = hashlib.sha256(texto.encode()).hexdigest()
    print(f"SHA-256('{texto}') = {h}")

secreto = "MiClaveSuperSecreta"
b64 = base64.b64encode(secreto.encode()).decode()
print(f"Base64: {b64} -> revertido sin clave: {base64.b64decode(b64).decode()}")

clave = b"clave-compartida-lab"
firma = hmac.new(clave, b"transferencia=500", hashlib.sha256).hexdigest()
ok = hmac.compare_digest(firma, hmac.new(clave, b"transferencia=500", hashlib.sha256).hexdigest())
print(f"HMAC válido: {ok} | firma={firma[:24]}...")
EOF
python3 src/cripto_demo.py
```

#### Ejercicio verificable 1

Ejecuta `python3 src/cripto_demo.py`. ¿Qué sucede con `ok` si alguien altera `transferencia=500` a `transferencia=900` sin conocer `clave`?

**Respuesta esperada:** `hmac.compare_digest()` devuelve `False` porque el HMAC cambia por completo y el atacante no puede recalcularlo sin la clave secreta.

</details>

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

## Bibliografía recomendada para profundizar
- **Criptografía** — Cap. 1–4 (Funciones hash, cifrado simétrico, clave pública y firmas digitales).
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 4 (Criptografía aplicada).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/ciberseguridad/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/ciberseguridad/5).