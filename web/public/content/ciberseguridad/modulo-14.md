# Módulo 14: Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Aplicar el principio de superficie mínima de ataque: inventario, cierre de puertos y hardening de SSH.
- Conocer la auditoría automática de línea base con **Lynis** y el marco **NIST CSF 2.0** (6 funciones).
- Diseñar controles de defensa en profundidad y principios de arquitectura **Zero Trust**.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Superficie mínima, hardening SSH/UFW, Lynis, Zero Trust y NIST CSF 2.0**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis**.

**Ficha conceptual (las 5 preguntas clave para Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis**. |


### Tema 1: Superficie mínima, hardening SSH/UFW, Lynis, Zero Trust y NIST CSF 2.0 · Experto · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Un servidor recién instalado trae configuraciones pensadas para comodidad, no para seguridad: login root por contraseña, puertos abiertos y actualizaciones manuales.

**Modelo mental:** **Defensa en profundidad** son las capas de un castillo (foso, muralla, guardia, bóveda). **Zero Trust** añade una regla moderna: *"nunca confíes por estar dentro de la red; verifica cada identidad y cada petición"*.

#### Cómo funciona

El marco **NIST CSF 2.0** organiza tu programa defensivo en seis funciones: **Gobernar (Govern), Identificar, Proteger, Detectar, Responder y Recuperar**. En Linux, cinco medidas dan el 80 % de la protección real: 1) llaves SSH Ed25519 + `PermitRootLogin no` + `PasswordAuthentication no`, 2) firewall por defecto denegar (`ufw default deny incoming`), 3) actualizaciones automáticas de seguridad, 4) mínimo privilegio y 5) auditoría continua con **Lynis** (`sudo lynis audit system`).

```mermaid
flowchart LR
  G["Govern"] --> ID["Identify"]
  ID --> PR["Protect (Hardening + Zero Trust)"]
  PR --> DE["Detect (SIEM / IDS)"]
  DE --> RS["Respond (PICERL)"]
  RS --> RC["Recover (Backups 3-2-1)"]
```

| Directriz `sshd_config` | Valor inseguro | Valor endurecido |
|---|---|---|
| `PermitRootLogin` | `yes` | `no` |
| `PasswordAuthentication` | `yes` | `no` (solo llaves Ed25519) |
| `MaxAuthTries` | `6` | `3` |
| `AllowUsers` | (todos) | Lista explícita (ej. `devops`) |

> **Trampa común:** Pensar que un firewall perimetral basta: si un atacante entra por phishing a un equipo interno, sin segmentación ni Zero Trust se mueve lateralmente sin freno.

#### Conceptos clave
- **Hardening (Bastionado):** Proceso de reducir la superficie de ataque eliminando servicios innecesarios y endureciendo configuraciones.
- **Zero Trust:** Arquitectura que elimina la confianza implícita por ubicación de red y autentica/autoriza cada solicitud.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea un archivo `docs/sshd_config.demo` y un auditor de línea base estilo Lynis en `src/audit_hardening_ssh.py`:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > docs/sshd_config.demo
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
MaxAuthTries 3
EOF

cat << 'EOF' > src/audit_hardening_ssh.py
esperado = {
    "PermitRootLogin": "no",
    "PasswordAuthentication": "no",
    "PubkeyAuthentication": "yes",
    "MaxAuthTries": "3",
}
actual = {}
with open("docs/sshd_config.demo", encoding="utf-8") as f:
    for line in f:
        s = line.strip()
        if s and not s.startswith("#"):
            k, v = s.split(None, 1)
            actual[k] = v

puntos = 0
for k, v in esperado.items():
    ok = actual.get(k) == v
    puntos += 25 if ok else 0
    print(f"[{'PASS' if ok else 'FAIL'}] {k} = {actual.get(k)} (esperado: {v})")
print(f"Puntuación de línea base SSH: {puntos}/100")
EOF
python3 src/audit_hardening_ssh.py
```

#### Ejercicio verificable 1

Ejecuta `python3 src/audit_hardening_ssh.py` y verifica la puntuación. ¿Qué seis funciones definen el marco NIST CSF 2.0?

**Respuesta esperada:** La puntuación debe ser `100/100`. Las seis funciones de NIST CSF 2.0 son: **Gobernar, Identificar, Proteger, Detectar, Responder y Recuperar**.

</details>

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

## Bibliografía recomendada para profundizar
- **Ciberseguridad — Curso práctico** — Cap. 8 (Bastionado de sistemas Linux y redes).
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 9 (Hardening y defensa en profundidad).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 13](/curso/ciberseguridad/13) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 15](/curso/ciberseguridad/15).