# Módulo 13: Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK

> **De dónde venimos:** Ya sabes cazar ataques en archivos de logs individuales. Ahora darás el salto al centro de mando de un SOC real: IDS, SIEM y reglas mapeadas a MITRE ATT&CK.

## Objetivos de aprendizaje
- Diferenciar IDS pasivo, IPS activo y SIEM centralizado (Suricata, Wazuh, ELK).
- Mapear comportamientos de ataque al catálogo estándar **MITRE ATT&CK** (`T1046`, `T1110`, `T1190`, `T1059`).
- Construir un correlador de reglas de detección y comprender el bloqueo automático con Fail2ban.

## Aprende construyendo

### Tema 1: IDS vs IPS vs SIEM, reglas Sigma y lenguaje común MITRE ATT&CK · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Si cada alerta se describe de forma libre y sin correlación, el equipo SOC sufre fatiga de alertas y deja pasar un ataque real entre miles de avisos.

> **Modelo mental:** Un **IDS** es el vigilante que avisa cuando ve algo raro en el tráfico; un **IPS** además cierra la puerta; el **SIEM** es la sala de control que cruza cámaras, puertas y alarmas en una sola pantalla; **MITRE ATT&CK** es el diccionario universal de técnicas enemigas.

#### Cómo funciona

Correlacionar significa unir eventos separados en el tiempo: 1 fallo SSH no es nada, pero 20 fallos seguidos de 1 éxito y la creación de un usuario nuevo en 60 segundos es una alerta crítica. Mapear cada regla a MITRE ATT&CK (`T1046` Network Service Discovery, `T1110` Brute Force, `T1059` Command Interpreter) permite medir qué partes de la matriz tienes cubiertas y dónde estás ciego.

```mermaid
flowchart LR
  E1["Host Linux / Windows"] --> SIEM["SIEM (Wazuh / ELK)"]
  E2["Red (Suricata IDS)"] --> SIEM
  E3["Firewall / WAF"] --> SIEM
  SIEM --> Rules["Reglas de correlación (Sigma + MITRE ATT&CK)"]
  Rules --> Resp["Alerta SOC + Bloqueo (Fail2ban / SOAR)"]
```

| Técnica MITRE ATT&CK | Táctica | Señal en telemetría |
|---|---|---|
| **T1046** Network Service Discovery | Discovery | Múltiples SYN a puertos distintos en segundos |
| **T1110** Brute Force | Credential Access | Ráfaga de Event ID 4625 o `Failed password` |
| **T1190** Exploit Public-Facing App | Initial Access | Payloads SQLi/RCE y picos de HTTP 500 |
| **T1059** Command & Scripting Interpreter | Execution | Servidor web lanzando `/bin/sh` o `powershell` |

> **En 60 segundos:** IDS observa red, IPS bloquea, SIEM correlaciona todo y MITRE ATT&CK estandariza qué técnica ocurrió.

> **Sí vs No:**
> - **Sí:** Ajustar umbrales y listas blancas para mantener baja la tasa de falsos positivos.
> - **No:** Activar reglas IPS agresivas en producción sin probar primero en modo detección (IDS), arriesgando bloquear tráfico legítimo.

> **Predice antes de ejecutar:** Un servidor web (`www-data`) lanza de repente un proceso hijo `/bin/bash -c "curl ..."`. ¿Qué técnica MITRE ATT&CK describe esto?
>
> **Respuesta:** **T1059 (Command and Scripting Interpreter)**: un proceso de servidor web normalmente no debería invocar shells interactivas ni descargar scripts externos.

> **Trampa común:** Medir el éxito de un SOC por "cuántas alertas genera" en lugar de cuántas alertas son precisas, accionables y resueltas a tiempo.

#### Glosario del tema
- **SIEM:** Security Information and Event Management: plataforma que recopila, normaliza y correlaciona logs de toda la organización.
- **MITRE ATT&CK:** Base de conocimiento pública de tácticas y técnicas reales usadas por adversarios, estándar en Red y Blue Team.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `src/correlador_siem.py` · Comando de verificación: `python3 src/correlador_siem.py`.

**Paso 1 — Crea un mini motor de correlación SIEM mapeado a MITRE ATT&CK en `src/correlador_siem.py`:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > src/correlador_siem.py
eventos = [
    {"src": "198.51.100.42", "tipo": "http_404", "ruta": "/.env"},
    {"src": "198.51.100.42", "tipo": "http_500", "ruta": "/api/ping?host=127.0.0.1;id"},
    {"src": "198.51.100.42", "tipo": "proc_spawn", "cmd": "www-data -> /bin/sh"},
]

reglas = [
    ("T1595", "Enumeración de archivos sensibles", lambda e: e["tipo"] == "http_404" and ".env" in e.get("ruta", "")),
    ("T1190", "Posible inyección en app pública", lambda e: ";" in e.get("ruta", "")),
    ("T1059", "Webserver invocando shell", lambda e: e["tipo"] == "proc_spawn" and "/bin/sh" in e.get("cmd", "")),
]

alertas = []
for ev in eventos:
    for tid, desc, cond in reglas:
        if cond(ev):
            alertas.append((tid, ev["src"], desc))
            print(f"[SIEM ALERTA] {tid} | IP={ev['src']} | {desc}")

if len(alertas) >= 3:
    print(">>> CORRELACIÓN CRÍTICA: cadena completa Recon -> Exploit -> Shell detectada.")
EOF
python3 src/correlador_siem.py
```

#### Ejercicio verificable 1

Ejecuta `python3 src/correlador_siem.py`. ¿Qué tres códigos MITRE ATT&CK se encadenan para disparar la correlación crítica?

**Respuesta esperada:** `T1595` (escaneo de `.env`), `T1190` (inyección en aplicación pública) y `T1059` (proceso web invocando `/bin/sh`).

</details>


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `python3 src/correlador_siem.py` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `src/correlador_siem.py` |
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
printf -- "- [Módulo 13] %s | Artefacto: src/correlador_siem.py | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 13** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `src/correlador_siem.py` y a la comprobación reproducible `python3 src/correlador_siem.py`.

</details>

## Bibliografía recomendada para profundizar
- **Hackear al hacker** — Roger Grimes (Mentalidad defensiva y detección continua).
- **Ciberseguridad — Curso práctico** — Cap. 7 (SOC, SIEM y correlación de alertas).

> **Hacia dónde vamos:** Con detección y correlación en marcha, en el [Módulo 14: Hardening, Zero Trust y Lynis](/curso/ciberseguridad/14) reducirás la superficie de ataque para evitar incidentes antes de que ocurran.
