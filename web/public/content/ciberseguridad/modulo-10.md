# Módulo 10: Post-explotación y escalada de privilegios en Linux

> **De dónde venimos:** Ya comprendes cómo ocurre un acceso inicial limitado. Ahora auditarás qué debilidades internas permiten pasar de un usuario estándar (`www-data`) a administrador (`root`).

## Objetivos de aprendizaje
- Realizar enumeración local ordenada (usuario, grupos, `sudo -l`, procesos, red interna y tareas `cron`).
- Identificar vectores clásicos de escalada de privilegios en Linux: SUID innecesario, `sudo` permisivo y permisos débiles.
- Aplicar el principio de mínimo privilegio para cerrar cada vector auditado.

## Aprende construyendo

### Tema 1: Enumeración local y auditoría de vectores SUID, sudoers y cron · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un fallo web en un servidor a menudo solo da acceso como usuario sin privilegios, pero una mala configuración de `sudo` o un script `cron` editable por todos convierte ese fallo en control total del servidor.

> **Modelo mental:** Entrar al edificio por la recepción (`www-data`) no te da acceso a la bóveda (`root`), salvo que alguien haya dejado la llave maestra colgada en el pasillo (`sudo NOPASSWD` o binario SUID).

#### Cómo funciona

La auditoría post-explotación revisa cinco frentes en orden: 1) identidad (`id`, grupos como `docker`/`sudo`), 2) permisos `sudo -l`, 3) binarios con bit SUID (`-perm -4000`), 4) tareas programadas (`/etc/crontab`) con archivos modificables y 5) credenciales en variables de entorno o archivos `.env` con permisos abiertos.

```mermaid
flowchart TD
  Low["Usuario limitado (www-data)"] --> Check1["sudo -l (¿comandos NOPASSWD?)"]
  Low --> Check2["Binarios SUID innecesarios"]
  Low --> Check3["Cron de root editable por otros"]
  Low --> Check4["Grupo docker / llaves SSH legibles"]
  Check1 & Check2 & Check3 & Check4 --> Fix["Remediación: mínimo privilegio"]
```

> **En 60 segundos:** Audita siempre `id`, `sudo -l`, SUID, `cron` y permisos de `.env`. El mínimo privilegio contiene un fallo web antes de que escale a `root`.

> **Sí vs No:**
> - **Sí:** Revisar periódicamente qué binarios tienen SUID y restringir `sudo` a comandos específicos con ruta absoluta y sin escapes de shell.
> - **No:** Añadir usuarios de aplicación al grupo `docker` o dar `NOPASSWD: ALL` a cuentas de despliegue.

> **Predice antes de ejecutar:** ¿Por qué pertenecer al grupo `docker` en Linux equivale prácticamente a tener permisos de `root`?
>
> **Respuesta:** Porque permite montar el sistema de archivos raíz `/` del host dentro de un contenedor privilegiado y leer o modificar `/etc/shadow` o `/etc/sudoers`.

> **Trampa común:** Olvidar revisar archivos ocultos (`.env`, `.bash_history`, `~/.ssh`) con permisos `644` legibles por cualquier cuenta local.

#### Glosario del tema
- **Bit SUID:** Permiso especial en Linux que ejecuta un binario con los privilegios de su propietario (a menudo `root`).
- **Mínimo privilegio:** Principio de otorgar a cada usuario y proceso únicamente los permisos mínimos necesarios para su tarea.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `src/audit_permisos_local.py` · Comando de verificación: `python3 src/audit_permisos_local.py`.

**Paso 1 — Crea un auditor seguro de archivos con permisos peligrosos dentro de tu carpeta de laboratorio:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
echo "DB_PASS=demo_local" > docs/ejemplo.env
chmod 644 docs/ejemplo.env

cat << 'EOF' > src/audit_permisos_local.py
import os, stat

base = "docs"
for nombre in os.listdir(base):
    ruta = os.path.join(base, nombre)
    if not os.path.isfile(ruta): continue
    modo = stat.S_IMODE(os.stat(ruta).st_mode)
    otros_leen = bool(modo & stat.S_IROTH)
    otros_escriben = bool(modo & stat.S_IWOTH)
    if nombre.endswith(".env") and (otros_leen or otros_escriben):
        print(f"[RIESGO] {ruta} tiene permisos {oct(modo)} -> corregir con: chmod 600 {ruta}")
    else:
        print(f"[OK]     {ruta} permisos {oct(modo)}")
EOF
python3 src/audit_permisos_local.py
chmod 600 docs/ejemplo.env
python3 src/audit_permisos_local.py
```

#### Ejercicio verificable 1

Ejecuta el bloque completo y observa el antes y después. ¿Qué cambio de permisos cerró la alerta sobre `docs/ejemplo.env`?

**Respuesta esperada:** Cambiar de `0o644` (legible por otros usuarios) a `0o600` (`chmod 600 docs/ejemplo.env`), dejando lectura/escritura solo al propietario.

</details>


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *Post-explotación y escalada de privilegios en Linux* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **Post-explotación y escalada de privilegios en Linux** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `python3 src/audit_permisos_local.py` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `src/audit_permisos_local.py` |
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
printf -- "- [Módulo 10] %s | Artefacto: src/audit_permisos_local.py | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 10** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `src/audit_permisos_local.py` y a la comprobación reproducible `python3 src/audit_permisos_local.py`.

</details>

## Bibliografía recomendada para profundizar
- **Kali Linux para hackers** — Cap. 7 (Post-explotación y escalada de privilegios en sistemas Linux).
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 8 (Escalada y control de privilegios).

> **Hacia dónde vamos:** Con todo el ciclo técnico ofensivo dominado, en el [Módulo 11: Informe profesional de pentest](/curso/ciberseguridad/11) aprenderás a comunicar hallazgos con impacto real.
