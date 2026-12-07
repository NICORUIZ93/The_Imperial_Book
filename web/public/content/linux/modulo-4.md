# Módulo 4: Procesos, señales, memoria y monitoreo en tiempo real

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Procesos, señales, memoria y monitoreo en tiempo real**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Procesos, PID, PPID y señales (SIGTERM vs SIGKILL)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Procesos, señales, memoria y monitoreo en tiempo real**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En sistemas tipo UNIX/Linux, «todo se comporta como un archivo» o flujo de bytes (archivos regulares, dispositivos, sockets, tuberías). Los permisos (`rwx` para usuario, grupo y otros), las variables de entorno y la redirección `stdin`/`stdout`/`stderr` permiten componer herramientas pequeñas y predecibles. En este módulo aplicas exactamente ese principio al trabajar con **Procesos, señales, memoria y monitoreo en tiempo real**.

**Ficha conceptual (las 5 preguntas clave para Procesos, señales, memoria y monitoreo en tiempo real):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Procesos, señales, memoria y monitoreo en tiempo real** dentro de `linux`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Procesos, señales, memoria y monitoreo en tiempo real** en proyectos de linux. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `linux`. |
| **Por qué se aplica aquí** | Porque dominar **Procesos, señales, memoria y monitoreo en tiempo real** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Procesos, señales, memoria y monitoreo en tiempo real**. |


### Tema 1: Procesos, PID, PPID y señales (SIGTERM vs SIGKILL) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ver tus procesos con `ps -ef` o `ps aux`: Muestra usuario, PID, %CPU, %MEM y comando
- buscar pids por nombre con `pgrep -fl`: Más limpio que `ps aux | grep`
- lanzar un proceso breve en segundo plano (`sleep 5 &`), ver su pid `$!` y enviarlo a cierre limpio: Práctica segura y verificable

**Problema real:** Un operador siempre usa `kill -9` (`SIGKILL`) por costumbre, corrompiendo archivos abiertos y cortando transacciones.

**Modelo mental:** `kill <PID>` envía **`SIGTERM` (15)** («por favor guarda tus cosas y cierra limpio»); `kill -9 <PID>` envía **`SIGKILL` (9)** (desenchufar el cable de la pared, solo último recurso si el proceso está congelado).

#### Cómo funciona

```mermaid
flowchart LR
  Soft["kill PID (SIGTERM 15)"] -->|"Cierra limpio"| End["Salida ordenada"]
  Hard["kill -9 PID (SIGKILL 9)"] -->|"Último recurso"| Crash["Muerte inmediata"]
```

1. **Ver tus procesos con `ps -ef` o `ps aux`:** Muestra usuario, PID, %CPU, %MEM y comando.
2. **Buscar PIDs por nombre con `pgrep -fl`:** Más limpio que `ps aux | grep`.
3. **Lanzar un proceso breve en segundo plano (`sleep 5 &`), ver su PID `$!` y enviarlo a cierre limpio:** Práctica segura y verificable.

#### Conceptos clave
- **`SIGTERM` (15) vs `SIGKILL` (9):** `SIGTERM` puede ser capturada por el programa para cerrar limpio; `SIGKILL` termina el proceso desde el kernel inmediatamente.
- **`$!`:** Variable especial de Bash que guarda el PID del último proceso lanzado en segundo plano.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/11_proceso_senal.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
sleep 30 &
PID=$!
ps -p "$PID" -o pid,comm
kill -TERM "$PID"
wait "$PID" 2>/dev/null || true
echo "Proceso $PID detenido limpiamente con SIGTERM"
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/11_proceso_senal.sh
```

Creaste un proceso real, leíste su PID exacto, lo detuviste con `SIGTERM` y esperaste su cierre.

**Salida esperada:**
```text
PID  COMM
...  sleep
Proceso ... detenido limpiamente con SIGTERM
```

> **Trampa común:** Usar `kill -9` sobre una base de datos como PostgreSQL: obliga a recuperación de crash al reiniciar.

**Si algo falla:**
- **¿Qué es `SIGHUP` (1)?** Muchos servicios (como Nginx) recargan su configuración sin caerse al recibir `kill -HUP <PID>`.

#### Ejercicio verificable 1
¿Por qué debes intentar `kill -TERM <PID>` antes de recurrir a `kill -9 <PID>`?

**Respuesta esperada:** Porque SIGTERM permite que la aplicación cierre conexiones y guarde estado limpiamente, mientras SIGKILL la mata al instante

</details>

### Tema 2: Diagnóstico rápido de CPU, memoria RAM y espacio en disco (df, du, uptime) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- revisar carga del sistema con `uptime`: Si load average > número de núcleos sostenidamente, hay cola de CPU o I/O
- medir uso de disco legible (`df -h .`) y tamaño de tus carpetas (`du -sh *`): Diagnóstico instantáneo
- recordar revisar inodos (`df -i`) ante errores misteriosos de «sin espacio»: Conocimiento clásico de sysadmin senior

**Problema real:** Un servidor falla con `No space left on device` pero `df -h` muestra 40 % libre: se agotaron los **inodos** (`df -i`) por millones de archivos diminutos.

**Modelo mental:** `uptime` muestra la carga media (*load average*), `df -h` el espacio libre por disco, `df -i` los inodos y `du -sh *` qué carpeta exacta está comiéndose el espacio.

#### Cómo funciona

```mermaid
flowchart LR
  Slow["Servidor lento"] --> C["uptime / top (CPU y carga)"]
  Slow --> D["df -h + df -i (disco e inodos)"]
  Slow --> S["du -sh * (carpeta culpable)"]
```

1. **Revisar carga del sistema con `uptime`:** Si load average > número de núcleos sostenidamente, hay cola de CPU o I/O.
2. **Medir uso de disco legible (`df -h .`) y tamaño de tus carpetas (`du -sh *`):** Diagnóstico instantáneo.
3. **Recordar revisar inodos (`df -i`) ante errores misteriosos de «sin espacio»:** Conocimiento clásico de sysadmin senior.

#### Conceptos clave
- **Load Average:** Promedio de procesos ejecutándose o esperando CPU/I/O en los últimos 1, 5 y 15 minutos.
- **Inodo:** Estructura que almacena los metadatos de cada archivo; si un disco llega al 100 % de inodos no puede crear más archivos aunque sobren GB.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/12_diagnostico_recursos.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
uptime
df -h . | tail -n 1
du -sh datos logs scripts
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/12_diagnostico_recursos.sh
```

Tienes un mini panel de diagnóstico de servidor portable entre Linux y macOS.

**Salida esperada:**
```text
load averages + línea de disco libre + tamaño de datos, logs y scripts
```

> **Trampa común:** Asustarte al ver poca memoria «free» en Linux: Linux usa RAM libre como **caché de disco** (*buff/cache*) y la libera al instante; mira siempre la columna **`available`** en `free -h`.

**Si algo falla:**
- **Encontrar las 10 carpetas más pesadas:** `du -xh --max-depth=1 /var | sort -hr | head -n 10`.

#### Ejercicio verificable 2
En el comando `free -h` de Linux, ¿qué columna indica realmente cuánta RAM está disponible para nuevas aplicaciones sin hacer swap?

**Respuesta esperada:** available (ya que la memoria en buff/cache es recuperable al instante por el kernel)

</details>

### Tema 3: Sesiones persistentes con tmux y lectura de /proc · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conocer los 4 atajos esenciales de `tmux`: `tmux new -s ops`, `Ctrl+b d` (desconectar sin cerrar), `tmux ls`, `tmux attach -t ops`
- conocer el sistema de archivos virtual `/proc` en linux: `/proc/cpuinfo`, `/proc/meminfo` y `/proc/<PID>/fd` exponen el estado vivo del kernel
- documentar la chuleta operativa en `docs/chuleta-procesos.md`: Referencia rápida para emergencias

**Problema real:** Una migración de 20 minutos se corta al minuto 18 porque se desconectó el Wi-Fi del portátil.

**Modelo mental:** `tmux` es una pantalla remota que sigue encendida dentro del servidor aunque apagues tu portátil: te reconectas por SSH, escribes `tmux attach` y sigues exactamente donde estabas.

#### Cómo funciona

```mermaid
flowchart LR
  SSH["Tu portátil (se cae Wi-Fi)"] -.->|"tmux attach"| Tmux["Sesión tmux viva en servidor"]
```

1. **Conocer los 4 atajos esenciales de `tmux`:** `tmux new -s ops`, `Ctrl+b d` (desconectar sin cerrar), `tmux ls`, `tmux attach -t ops`.
2. **Conocer el sistema de archivos virtual `/proc` en Linux:** `/proc/cpuinfo`, `/proc/meminfo` y `/proc/<PID>/fd` exponen el estado vivo del kernel.
3. **Documentar la chuleta operativa en `docs/chuleta-procesos.md`:** Referencia rápida para emergencias.

#### Conceptos clave
- **`tmux`:** Multiplexor de terminal que mantiene sesiones persistentes en el servidor y permite paneles divididos.
- **`/proc`:** Sistema de archivos virtual en RAM donde el kernel de Linux expone información en vivo de procesos y hardware.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p docs
```

**Paso 2 — Escribe `docs/chuleta-procesos.md`** dentro de `~/labs/linux/aurora-sys`:

```markdown
# Chuleta de Procesos y tmux
- `tmux new -s migracion` -> crear sesión persistente
- `Ctrl+b` luego `d` -> desconectar dejando vivo el proceso
- `tmux attach -t migracion` -> volver a conectarse
- `lsof -i :8080` o `ss -tulpn` -> ver qué proceso ocupa el puerto 8080
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
test -f docs/chuleta-procesos.md && echo "Chuleta de procesos lista"
```

Dominar `tmux` y diagnóstico de puertos te salva literalmente en tareas críticas sobre servidores remotos.

**Salida esperada:**
```text
Chuleta de procesos lista
```

**Trampa común:** Lanzar migraciones largas directamente en una sesión SSH normal sin `tmux` ni `nohup`.

**Si algo falla:**
- **Nota:** En Linux moderno usa `ss -tulpn` (sucesor rápido de `netstat`).

#### Ejercicio verificable 3
¿Para qué sirve ejecutar una migración larga dentro de una sesión `tmux` cuando te conectas por SSH a un servidor?

**Respuesta esperada:** Para que el proceso continúe ejecutándose en el servidor incluso si se corta tu conexión SSH y puedas reconectarte después con tmux attach

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Procesos, PID, PPID y señales (SIGTERM vs SIGKILL)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Procesos, señales, memoria y monitoreo en tiempo real** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un servicio falla al arrancar y en lugar de revisar `journalctl -u servicio` o `systemctl status`, se reinicia la máquina a ciegas.

#### Procedimiento recomendado antes de programar (Procesos, señales, memoria y monitoreo en tiempo real)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Procesos, señales, memoria y monitoreo en tiempo real** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Procesos, señales, memoria y monitoreo en tiempo real** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Procesos, señales, memoria y monitoreo en tiempo real** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Procesos, señales, memoria y monitoreo en tiempo real** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Procesos, señales, memoria y monitoreo en tiempo real** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Procesos, señales, memoria y monitoreo en tiempo real** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/linux/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/linux/5).
