# Módulo 12: Logs y telemetría (Blue Team): el diario del sistema Linux y Windows

> **De dónde venimos:** Ahora que sabes cómo piensa el atacante (Volumen 2), pasas al lado **Defensivo (Blue Team)**, el área con mayor demanda laboral: detectar, contener y blindar.

## Objetivos de aprendizaje
- Ubicar los registros críticos en Linux (`/var/log/auth.log`, `journalctl`, nginx) y Windows (Event IDs 4624, 4625, 4688).
- Usar tuberías UNIX (`grep`, `awk`, `sort`, `uniq -c`) y Python para cazar fuerza bruta y escaneos 404.
- Resolver la misión de caza de logs SOC en el laboratorio interactivo.

## Aprende construyendo

### Tema 1: Dónde viven los logs, Event IDs clave y caza de ataques con tuberías · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un atacante puede estar probando miles de contraseñas SSH o buscando archivos `.env` durante días y nadie se entera si nadie revisa ni agrega los logs.

> **Modelo mental:** Los logs son las **cámaras de seguridad y bitácora de portería** del edificio: sin ellos estás ciego; con ellos y un buen filtro, el atacante deja huellas en cada paso.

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

> **En 60 segundos:** Sin logs estás ciego. Centraliza registros, sincroniza relojes con NTP y caza patrones anómalos (ráfagas 4625, `Failed password`, olas de 404).

> **Sí vs No:**
> - **Sí:** Enviar copia de los logs en tiempo real a un servidor central de solo anexado (SIEM/Syslog).
> - **No:** Dejar los logs únicamente en el disco local del servidor expuesto donde un atacante con `root` puede borrarlos.

> **Predice antes de ejecutar:** En `/var/log/auth.log` ves 847 líneas `Failed password for root from 203.0.113.77` en 2 minutos y luego 1 línea `Accepted password`. ¿Qué ocurrió?
>
> **Respuesta:** Un ataque de **fuerza bruta SSH exitoso**: el atacante adivinó la contraseña y ya está dentro. Hay que aislar el equipo e iniciar respuesta a incidentes de inmediato.

> **Trampa común:** Tener servidores en zonas horarias distintas sin NTP: hace casi imposible reconstruir la línea temporal exacta de una intrusión.

#### Glosario del tema
- **Event ID 4625:** Código del registro de seguridad de Windows que registra un intento fallido de inicio de sesión.
- **NTP:** Network Time Protocol; sincroniza los relojes de todos los servidores para correlacionar logs con precisión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `src/cazar_logs_soc.py` · Comando de verificación: `python3 src/cazar_logs_soc.py`.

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


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *Logs y telemetría (Blue Team): el diario del sistema Linux y Windows* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **Logs y telemetría (Blue Team): el diario del sistema Linux y Windows** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `python3 src/cazar_logs_soc.py` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `src/cazar_logs_soc.py` |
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
printf -- "- [Módulo 12] %s | Artefacto: src/cazar_logs_soc.py | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 12** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `src/cazar_logs_soc.py` y a la comprobación reproducible `python3 src/cazar_logs_soc.py`.

</details>

## Bibliografía recomendada para profundizar
- **Informática Forense** — Ortiz, Cap. 3 (Análisis de registros de eventos y auditoría).
- **Ciberseguridad — Curso práctico** — Cap. 6 (Monitorización y análisis de logs).

> **Hacia dónde vamos:** Cuando tienes decenas de servidores, leer logs a mano ya no escala. En el [Módulo 13: IDS, SIEM y MITRE ATT&CK](/curso/ciberseguridad/13) centralizarás alertas y correlaciones.
