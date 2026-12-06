# Módulo 4: Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas

> **De dónde venimos:** Tienes ya tu primera caja de herramientas en Python. Antes de pasar al volumen ofensivo, necesitas distinguir sin titubeos codificación, hash, cifrado y firma.

## Objetivos de aprendizaje
- Comprobar el efecto avalancha de un hash SHA-256 y su uso en integridad y forense.
- Demostrar por qué Base64 es solo codificación (reversible sin clave) y nunca seguridad.
- Diferenciar cifrado simétrico (AES-GCM), asimétrico (RSA/Ed25519) y códigos HMAC.

## Aprende construyendo

### Tema 1: SHA-256, Base64 (falsa seguridad), HMAC y clave simétrica vs asimétrica · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un error clásico en equipos junior es "ocultar" credenciales en Base64 o guardar contraseñas con MD5/SHA-256 puro sin sal ni factor de coste.

> **Modelo mental:** **Base64** es escribir en clave Morse (cualquiera lo traduce). **Hash (SHA-256)** es una huella digital de una sola vía. **Cifrado (AES)** es una caja fuerte con llave. **Asimétrico (RSA/Ed25519)** es un buzón: cualquiera mete sobres con la clave pública, pero solo el dueño abre con la clave privada.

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

> **En 60 segundos:** Base64 ≠ cifrado. Usa SHA-256 para integridad, Argon2id/scrypt para contraseñas, HMAC para autenticidad y AES-GCM + TLS para confidencialidad.

> **Sí vs No:**
> - **Sí:** Verificar siempre con `hmac.compare_digest()` en tiempo constante al validar firmas o tokens.
> - **No:** Usar Base64 para proteger secretos ni comparar hashes/firmas con `==` en rutas críticas.

> **Predice antes de ejecutar:** Si cambias `"hola"` por `"Hola"` (solo la mayúscula inicial), ¿se parecerán los hashes SHA-256 de ambas cadenas?
>
> **Respuesta:** No: por el **efecto avalancha**, cambiar un solo bit altera aproximadamente el 50 % de los bits del hash resultante.

> **Trampa común:** Usar SHA-256 directo para almacenar contraseñas de usuarios: una GPU moderna calcula miles de millones de SHA-256 por segundo; usa `scrypt` o `Argon2id`.

#### Glosario del tema
- **Efecto avalancha:** Propiedad criptográfica donde un cambio mínimo en la entrada cambia radicalmente el hash de salida.
- **HMAC:** Código de autenticación de mensajes que combina una función hash con una clave secreta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `src/cripto_demo.py` · Comando de verificación: `python3 src/cripto_demo.py`.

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


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **Criptografía aplicada: hashes SHA-256, cifrado simétrico/asimétrico y firmas** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `python3 src/cripto_demo.py` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `src/cripto_demo.py` |
| **Purple Team (Cierre)** | Repite la prueba tras aplicar el parche (retest) para confirmar mitigación | Checklist firmado en bitácora del laboratorio |

> **En 60 segundos:** Nunca cierres un tema solo leyendo: reproduce la prueba en tu laboratorio local, anota el resultado real y confirma qué defensa lo bloquea.

> **Sí vs No:**
> - **Sí:** Guardar la salida exacta de tus comandos en `evidencias/` o `docs/` para poder auditar el antes y el después.
> - **No:** Dar por seguro un sistema sin repetir la prueba de verificación tras cambiar una configuración.

> **Trampa común:** Asumir que un control funciona porque "se cambió el archivo de configuración", sin reiniciar el servicio ni re-ejecutar la prueba verificable.

#### Glosario del tema
- **Retest de verificación:** Repetición controlada de la prueba técnica después de aplicar una corrección para confirmar que el riesgo quedó cerrado.
- **Evidencia reproducible:** Comando exacto, fecha UTC y salida capturada que permite a cualquier compañero obtener el mismo resultado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que actualizas ahora: `docs/bitacora-progreso.md` · Comando de verificación: `tail -n 6 docs/bitacora-progreso.md`.

**Paso 1 — Registra la evidencia verificable de este módulo en tu bitácora viva:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
printf -- "- [Módulo 4] %s | Artefacto: src/cripto_demo.py | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 4** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `src/cripto_demo.py` y a la comprobación reproducible `python3 src/cripto_demo.py`.

</details>

## Bibliografía recomendada para profundizar
- **Criptografía** — Cap. 1–4 (Funciones hash, cifrado simétrico, clave pública y firmas digitales).
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 4 (Criptografía aplicada).

> **Hacia dónde vamos:** Terminaste los fundamentos (Volumen 1). En el [Módulo 5: Preparación de un pentest profesional](/curso/ciberseguridad/5) arrancas el bloque Ofensivo (Red Team) levantando tu propia víctima aislada.
