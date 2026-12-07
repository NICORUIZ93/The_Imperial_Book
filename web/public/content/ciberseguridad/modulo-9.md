# Módulo 9: Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Comprender las tres puertas de entrada reales: credenciales débiles, fallos de código web y servicios desactualizados.
- Reproducir de forma segura una inyección de comandos en una mini app local y corregirla con lista blanca.
- Entender la diferencia entre bind shell y reverse shell frente a firewalls perimetrales.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Command Injection reproducible, corrección segura y anatomía de shells**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells**.

**Ficha conceptual (las 5 preguntas clave para Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells**. |


### Tema 1: Command Injection reproducible, corrección segura y anatomía de shells · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Concatenar texto del usuario dentro de un comando del sistema (`os.system`, `shell=True`) convierte una simple herramienta de diagnóstico en ejecución remota de código (RCE).

**Modelo mental:** Si una cocina deja que el cliente escriba directamente las órdenes al chef en un papel sin filtro, el cliente puede pedir *"café; y dame la caja registradora"*.

#### Cómo funciona

Cuando un endpoint ejecuta `ping -c 1 <entrada>` pasando la cadena por una shell, caracteres como `;`, `&&`, `|` o `$()` encadenan un segundo comando arbitrario. La corrección definitiva combina **lista blanca estricta** (solo formato IP válido) y ejecución **sin shell** (`subprocess.run(["ping", "-c", "1", ip], shell=False)`). En explotación real, una **reverse shell** hace que la víctima inicie la conexión saliente hacia el atacante (atravesando firewalls que bloquean puertos entrantes).

```mermaid
flowchart LR
  In["Entrada: 127.0.0.1; whoami"] --> Bad["shell=True (VULNERABLE: ejecuta whoami)"]
  In --> Good["Regex IP + shell=False (SEGURO: rechaza entrada)"]
```

> **Trampa común:** Creer que escapar comillas a mano es suficiente para evitar inyecciones de comandos o SQL: siempre usa APIs parametrizadas sin intérprete intermedio.

#### Conceptos clave
- **Command Injection:** Vulnerabilidad donde datos del usuario se interpretan como comandos del sistema operativo.
- **Reverse shell:** Sesión donde el equipo comprometido inicia la conexión saliente hacia el oyente controlado en laboratorio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea `src/cmd_injection_lab.py` que demuestra el riesgo en modo seguro (simulado) y la corrección real:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > src/cmd_injection_lab.py
import ipaddress

payload = "127.0.0.1; whoami"

# Versión vulnerable (simulada, solo muestra qué recibiría /bin/sh)
cmd_inseguro = f"ping -c 1 {payload}"
print("[VULNERABLE] Shell interpretaría DOS comandos:", cmd_inseguro)

# Versión segura: validación estricta + argumentos separados (shell=False)
def preparar_ping_seguro(host: str) -> list[str]:
    ip = str(ipaddress.ip_address(host.strip()))  # rechaza cualquier carácter extra
    return ["ping", "-c", "1", ip]

for prueba in ["127.0.0.1", payload]:
    try:
        print("[SEGURO] OK ->", preparar_ping_seguro(prueba))
    except ValueError:
        print(f"[SEGURO] BLOQUEADO payload malicioso -> {prueba!r}")
EOF
python3 src/cmd_injection_lab.py
```

#### Ejercicio verificable 1

Ejecuta `python3 src/cmd_injection_lab.py`. ¿Por qué `ipaddress.ip_address()` bloquea tanto `; whoami` como `$(id)` o `| ls` sin necesitar lista negra?

**Respuesta esperada:** Porque aplica una **lista blanca estricta**: solo acepta direcciones IP sintácticamente válidas y rechaza cualquier otro carácter o metacaracter de shell.

</details>

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

## Bibliografía recomendada para profundizar
- **Kali Linux para hackers** — Cap. 5–6 (Explotación web controlada y manejo de sesiones).
- **Seguridad en aplicaciones Web Java** — Cap. 4–5 (Inyecciones y validación segura).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/ciberseguridad/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/ciberseguridad/10).