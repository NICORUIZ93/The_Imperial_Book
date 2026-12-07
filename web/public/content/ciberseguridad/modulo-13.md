# Módulo 13: Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Diferenciar IDS pasivo, IPS activo y SIEM centralizado (Suricata, Wazuh, ELK).
- Mapear comportamientos de ataque al catálogo estándar **MITRE ATT&CK** (`T1046`, `T1110`, `T1190`, `T1059`).
- Construir un correlador de reglas de detección y comprender el bloqueo automático con Fail2ban.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **IDS vs IPS vs SIEM, reglas Sigma y lenguaje común MITRE ATT&CK**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK**.

**Ficha conceptual (las 5 preguntas clave para Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK**. |


### Tema 1: IDS vs IPS vs SIEM, reglas Sigma y lenguaje común MITRE ATT&CK · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Si cada alerta se describe de forma libre y sin correlación, el equipo SOC sufre fatiga de alertas y deja pasar un ataque real entre miles de avisos.

**Modelo mental:** Un **IDS** es el vigilante que avisa cuando ve algo raro en el tráfico; un **IPS** además cierra la puerta; el **SIEM** es la sala de control que cruza cámaras, puertas y alarmas en una sola pantalla; **MITRE ATT&CK** es el diccionario universal de técnicas enemigas.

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

> **Trampa común:** Medir el éxito de un SOC por "cuántas alertas genera" en lugar de cuántas alertas son precisas, accionables y resueltas a tiempo.

#### Conceptos clave
- **SIEM:** Security Information and Event Management: plataforma que recopila, normaliza y correlaciona logs de toda la organización.
- **MITRE ATT&CK:** Base de conocimiento pública de tácticas y técnicas reales usadas por adversarios, estándar en Red y Blue Team.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **Detección moderna: IDS, SIEM, reglas de correlación y MITRE ATT&CK**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

## Bibliografía recomendada para profundizar
- **Hackear al hacker** — Roger Grimes (Mentalidad defensiva y detección continua).
- **Ciberseguridad — Curso práctico** — Cap. 7 (SOC, SIEM y correlación de alertas).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 12](/curso/ciberseguridad/12) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 14](/curso/ciberseguridad/14).