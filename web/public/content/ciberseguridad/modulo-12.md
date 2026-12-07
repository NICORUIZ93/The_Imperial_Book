# Módulo 12: Logs y telemetría (Blue Team): el diario del sistema Linux y Windows

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Ubicar los registros críticos en Linux (`/var/log/auth.log`, `journalctl`, nginx) y Windows (Event IDs 4624, 4625, 4688).
- Usar tuberías UNIX (`grep`, `awk`, `sort`, `uniq -c`) y Python para cazar fuerza bruta y escaneos 404.
- Resolver la misión de caza de logs SOC en el laboratorio interactivo.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Dónde viven los logs, Event IDs clave y caza de ataques con tuberías**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows**.

**Ficha conceptual (las 5 preguntas clave para Logs y telemetría (Blue Team): el diario del sistema Linux y Windows):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows**. |


### Tema 1: Dónde viven los logs, Event IDs clave y caza de ataques con tuberías · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Un atacante puede estar probando miles de contraseñas SSH o buscando archivos `.env` durante días y nadie se entera si nadie revisa ni agrega los logs.

**Modelo mental:** Los logs son las **cámaras de seguridad y bitácora de portería** del edificio: sin ellos estás ciego; con ellos y un buen filtro, el atacante deja huellas en cada paso.

#### Cómo funciona

En Linux, los accesos y fallos SSH se registran en `/var/log/auth.log` (Debian/Ubuntu) o `/var/log/secure` (RHEL) y `journalctl -u ssh`. En Windows Security Log, memoriza tres IDs de oro: **4624** (login exitoso), **4625** (login fallido) y **4688** (creación de proceso). Encadenando `grep | awk | sort | uniq -c | sort -rn` detectas fuerza bruta en una sola línea.

```mermaid
flowchart LR
  Logs["auth.log / access.log / Win Event"] --> Pipe["Filtro: grep + sort + uniq -c"]
  Pipe --> Alert["IP 203.0.113.77 -> 847 fallos SSH"]
  Alert --> Action["Bloquear IP + Revisar cuentas"]
```

| Fuente | Ubicación / ID | Qué ataque revela |
|---|---|---|
| Linux SSH | `/var/log/auth.log` (`Failed password`) | Fuerza bruta SSH (MITRE T1110) |
| Nginx / Apache | `/var/log/nginx/access.log` (ráfagas `404`) | Enumeración de directorios (`.env`, `/admin`) |
| Windows Security | **Event ID 4625** | Intentos fallidos de inicio de sesión |
| Windows Security | **Event ID 4688** | Ejecución sospechosa de PowerShell/cmd |

[Laboratorio visual interactivo: Misión Cazador de Logs SOC (Pestaña 3)](/visuals/temas/ciberseguridad/pentest-soc-lab.html)

> **Trampa común:** Tener servidores en zonas horarias distintas sin NTP: hace casi imposible reconstruir la línea temporal exacta de una intrusión.

#### Conceptos clave
- **Event ID 4625:** Código del registro de seguridad de Windows que registra un intento fallido de inicio de sesión.
- **NTP:** Network Time Protocol; sincroniza los relojes de todos los servidores para correlacionar logs con precisión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea un archivo de logs de práctica `logs/auth_sample.log` y tu detector `src/cazar_logs_soc.py`:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > logs/auth_sample.log
Dec 06 09:01:01 srv sshd[101]: Failed password for root from 203.0.113.77 port 51001
Dec 06 09:01:02 srv sshd[102]: Failed password for root from 203.0.113.77 port 51002
Dec 06 09:01:03 srv sshd[103]: Failed password for admin from 203.0.113.77 port 51003
Dec 06 09:01:04 srv sshd[104]: Failed password for root from 203.0.113.77 port 51004
Dec 06 09:01:05 srv sshd[105]: Failed password for root from 203.0.113.77 port 51005
Dec 06 09:01:12 srv sshd[106]: Accepted publickey for devops from 10.0.0.12 port 49210
EOF

cat << 'EOF' > src/cazar_logs_soc.py
import re
from collections import Counter

umbral = 5
ip_re = re.compile(r"Failed password .* from ([0-9.]+)")
conteo = Counter()

with open("logs/auth_sample.log", encoding="utf-8") as f:
    for linea in f:
        m = ip_re.search(linea)
        if m:
            conteo[m.group(1)] += 1

for ip, total in conteo.most_common():
    estado = "ALERTA FUERZA BRUTA (T1110)" if total >= umbral else "bajo umbral"
    print(f"IP {ip:15s} -> {total} fallos | {estado}")
EOF
python3 src/cazar_logs_soc.py
```

#### Ejercicio verificable 1

Ejecuta `python3 src/cazar_logs_soc.py`. ¿Qué IP dispara la alerta `T1110` y qué comando de tubería Bash produciría el mismo conteo?

**Respuesta esperada:** La IP `203.0.113.77` con 5 fallos. En Bash: `grep "Failed password" logs/auth_sample.log | grep -oE "[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+" | sort | uniq -c | sort -rn`.

</details>

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

## Bibliografía recomendada para profundizar
- **Informática Forense** — Ortiz, Cap. 3 (Análisis de registros de eventos y auditoría).
- **Ciberseguridad — Curso práctico** — Cap. 6 (Monitorización y análisis de logs).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/ciberseguridad/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/ciberseguridad/13).