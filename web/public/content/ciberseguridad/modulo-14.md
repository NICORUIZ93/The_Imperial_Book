# Módulo 14: Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis

> **De dónde venimos:** Ya sabes detectar ataques en vivo. Ahora trabajarás en la defensa preventiva más rentable: endurecer sistemas para que el ataque ni siquiera prospere.

## Objetivos de aprendizaje
- Aplicar el principio de superficie mínima de ataque: inventario, cierre de puertos y hardening de SSH.
- Conocer la auditoría automática de línea base con **Lynis** y el marco **NIST CSF 2.0** (6 funciones).
- Diseñar controles de defensa en profundidad y principios de arquitectura **Zero Trust**.

## Aprende construyendo

### Tema 1: Superficie mínima, hardening SSH/UFW, Lynis, Zero Trust y NIST CSF 2.0 · Experto · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un servidor recién instalado trae configuraciones pensadas para comodidad, no para seguridad: login root por contraseña, puertos abiertos y actualizaciones manuales.

> **Modelo mental:** **Defensa en profundidad** son las capas de un castillo (foso, muralla, guardia, bóveda). **Zero Trust** añade una regla moderna: *"nunca confíes por estar dentro de la red; verifica cada identidad y cada petición"*.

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

> **En 60 segundos:** Inventaria primero, cierra todo por defecto, usa llaves SSH + MFA, audita con Lynis y aplica Zero Trust + NIST CSF 2.0.

> **Sí vs No:**
> - **Sí:** Probar siempre un nuevo `sshd_config` con `sshd -t` y mantener abierta una sesión SSH activa antes de reiniciar el servicio.
> - **No:** Deshabilitar contraseñas en SSH sin haber verificado antes que tu llave pública funciona correctamente (te quedarías fuera del servidor).

> **Predice antes de ejecutar:** ¿Por qué la regla de backups **3-2-1** (3 copias, 2 medios distintos, 1 fuera de línea/inmutable) es indispensable incluso con buen hardening?
>
> **Respuesta:** Porque ante un ransomware o error catastrófico, un respaldo **inmutable u offline** es la única garantía de poder ejecutar la fase de **Recuperación** sin pagar rescates.

> **Trampa común:** Pensar que un firewall perimetral basta: si un atacante entra por phishing a un equipo interno, sin segmentación ni Zero Trust se mueve lateralmente sin freno.

#### Glosario del tema
- **Hardening (Bastionado):** Proceso de reducir la superficie de ataque eliminando servicios innecesarios y endureciendo configuraciones.
- **Zero Trust:** Arquitectura que elimina la confianza implícita por ubicación de red y autentica/autoriza cada solicitud.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `src/audit_hardening_ssh.py` · Comando de verificación: `python3 src/audit_hardening_ssh.py`.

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


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **Hardening, defensa en profundidad, Zero Trust y auditoría con Lynis** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `python3 src/audit_hardening_ssh.py` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `src/audit_hardening_ssh.py` |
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
printf -- "- [Módulo 14] %s | Artefacto: src/audit_hardening_ssh.py | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 14** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `src/audit_hardening_ssh.py` y a la comprobación reproducible `python3 src/audit_hardening_ssh.py`.

</details>

## Bibliografía recomendada para profundizar
- **Ciberseguridad — Curso práctico** — Cap. 8 (Bastionado de sistemas Linux y redes).
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 9 (Hardening y defensa en profundidad).

> **Hacia dónde vamos:** Solo queda el paso final de maestría: en el [Módulo 15: Respuesta a incidentes, informática forense y Capstone Purple Team](/curso/ciberseguridad/15) cerrarás el ciclo completo.
