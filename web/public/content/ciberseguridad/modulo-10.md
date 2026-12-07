# Módulo 10: Post-explotación y escalada de privilegios en Linux

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Post-explotación y escalada de privilegios en Linux**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Realizar enumeración local ordenada (usuario, grupos, `sudo -l`, procesos, red interna y tareas `cron`).
- Identificar vectores clásicos de escalada de privilegios en Linux: SUID innecesario, `sudo` permisivo y permisos débiles.
- Aplicar el principio de mínimo privilegio para cerrar cada vector auditado.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Enumeración local y auditoría de vectores SUID, sudoers y cron**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Post-explotación y escalada de privilegios en Linux**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Post-explotación y escalada de privilegios en Linux**.

**Ficha conceptual (las 5 preguntas clave para Post-explotación y escalada de privilegios en Linux):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Post-explotación y escalada de privilegios en Linux** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Post-explotación y escalada de privilegios en Linux** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Post-explotación y escalada de privilegios en Linux** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Post-explotación y escalada de privilegios en Linux**. |


### Tema 1: Enumeración local y auditoría de vectores SUID, sudoers y cron · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Un fallo web en un servidor a menudo solo da acceso como usuario sin privilegios, pero una mala configuración de `sudo` o un script `cron` editable por todos convierte ese fallo en control total del servidor.

**Modelo mental:** Entrar al edificio por la recepción (`www-data`) no te da acceso a la bóveda (`root`), salvo que alguien haya dejado la llave maestra colgada en el pasillo (`sudo NOPASSWD` o binario SUID).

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

> **Trampa común:** Olvidar revisar archivos ocultos (`.env`, `.bash_history`, `~/.ssh`) con permisos `644` legibles por cualquier cuenta local.

#### Conceptos clave
- **Bit SUID:** Permiso especial en Linux que ejecuta un binario con los privilegios de su propietario (a menudo `root`).
- **Mínimo privilegio:** Principio de otorgar a cada usuario y proceso únicamente los permisos mínimos necesarios para su tarea.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **Post-explotación y escalada de privilegios en Linux**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **Post-explotación y escalada de privilegios en Linux**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Post-explotación y escalada de privilegios en Linux** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Post-explotación y escalada de privilegios en Linux** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **Post-explotación y escalada de privilegios en Linux**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **Post-explotación y escalada de privilegios en Linux**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

## Bibliografía recomendada para profundizar
- **Kali Linux para hackers** — Cap. 7 (Post-explotación y escalada de privilegios en sistemas Linux).
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 8 (Escalada y control de privilegios).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/ciberseguridad/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/ciberseguridad/11).