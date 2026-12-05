# Módulo 3: Procesos, señales, memoria y servicios `systemd`

> **Tu punto de partida real:** Ya manipulas archivos y flujos de texto. Ahora miras qué está corriendo vivo dentro del sistema operativo: aprendes a inspeccionar procesos con `ps` y `top`, detenerlos ordenadamente mediante señales (`SIGTERM` vs `SIGKILL`) y administrar demonios en segundo plano con `systemd` y `journalctl`.

> **De dónde venimos:** En el [Módulo 2: Pipes, grep, sed y awk](/curso/linux/2) cerraste *Pipeline de análisis de logs en una línea capaz de filtrar, contar y reformatear salidas reales*. Ahora abres `~/labs/linux/m3` dentro del proyecto **Servidor propio endurecido** para dar el siguiente paso lógico: **Procesos, señales, memoria y servicios systemd**.

## Aprende construyendo

### Tema 1: Ciclo de vida de procesos, `PID`, `ps`, `top`/`htop` y trabajos (`&`, `fg`, `bg`) · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- identificar cualquier proceso en ejecución por su **`PID`** y su proceso padre (**`PPID`**) usando `ps` y `pgrep`;
- leer métricas básicas de CPU y memoria en tiempo real con `top` o `htop`;
- lanzar tareas en segundo plano (`&`), pausar con `Ctrl+Z` y recuperarlas con `jobs`, `bg` y `fg`.

> **Antes de seguir:** Cada comando que ejecutas crea al menos un **proceso** temporal en el kernel con un identificador único llamado **PID**. Si ejecutas `ls`, nace, imprime y muere en milisegundos; un servidor web queda vivo esperando conexiones.

> **Problema real:** Lanzaste un script pesado en tu terminal y quedó bloqueada sin prompt; o notas que tu portátil está ardiendo y el ventilador al máximo, pero no sabes qué proceso invisible está devorando el 100 % de la CPU.

> **Modelo mental:** Imagina la tabla de procesos del kernel como un tablero de vuelos en un aeropuerto. Cada vuelo tiene un código único (**`PID`**) y una aerolínea que lo despachó (**`PPID`**). **`ps aux`** saca una foto instantánea de todo el tablero; **`top`** refresca la pantalla en vivo cada pocos segundos; y en tu terminal local **`&` / `bg` / `fg`** manejan tus tareas propias entre primer plano y segundo plano.

#### Cómo funciona

```mermaid
flowchart LR
  Shell["Tu Shell (PPID)"] -->|"comando &"| BG["Trabajo en segundo plano (jobs)"]
  BG -->|"fg %1"| FG["Vuelve a primer plano"]
  FG -->|"Ctrl+Z"| Stop["Pausado (Stopped) -> bg %1 lo reanuda"]
```

1. **Foto instantánea (`ps`):** `ps aux` muestra usuario, `PID`, `%CPU`, `%MEM`, estado (`R` corriendo, `S` durmiendo, `Z` zombi) y comando completo. `pgrep -af nombre` filtra directo sin pasar por `grep`.
2. **Monitor en vivo (`top`):** Muestra arriba carga y memoria, y abajo los procesos ordenados por CPU (`Shift+P`) o por memoria (`Shift+M`); sales con `q`.
3. **Control de jobs del shell:** Añadir `&` al final arranca la tarea sin bloquear el prompt; `Ctrl+Z` pausa un programa vivo para reanudarlo en segundo plano con `bg` o traerlo al frente con `fg`.

#### Glosario del tema
- **`PID` (Process ID):** Número entero único asignado por el kernel para identificar y controlar un proceso activo en el sistema.
- **Proceso Zombi (`Z`):** Proceso que ya terminó de ejecutarse pero cuyo padre aún no ha recogido su código de salida; no consume CPU ni RAM significativa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m3` · Archivo/entorno terminal en `~/labs/linux/m3` · Estado previo: arrancas limpio en `~/labs/linux/m3` tras completar la preparación inicial del capítulo · Ejecución: `sleep 60 &`.

Lanza un proceso durmiente en segundo plano, localiza su `PID` y su `PPID` con `ps`, compruébalo con `jobs` y termínalo limpiamente:

```bash
sleep 60 &
JOB_PID=$!
jobs -l
ps -p "$JOB_PID" -o pid,ppid,stat,comm
kill "$JOB_PID"
wait "$JOB_PID" 2>/dev/null || true
jobs
```

> **Salida esperada:** `jobs -l` muestra `[1]+ <PID> Running sleep 60 &`. `ps -p` imprime el `PID`, el `PPID` (el PID de tu shell actual), el estado (`S`) y el nombre `sleep`. Tras `kill` y `wait`, `jobs` queda limpio.

> **Trampa común:** Cerrar la terminal SSH con un proceso largo arrancado solo con `&`: al cerrarse tu shell envía `SIGHUP` y mata al proceso hijo. Para tareas que deban sobrevivir tras cerrar sesión, usa un servicio `systemd` o `nohup` / `tmux`.

> **Si algo falla:**
> - **`ps aux | grep nginx` incluye en el resultado a la propia línea `grep nginx`:** Usa `pgrep -af nginx` en su lugar, que nunca se lista a sí mismo.
> - **Pulsaste `Ctrl+Z` por error dentro de un editor o script y quedó colgado en memoria:** Escribe `fg` para volver a él o `jobs` para ver qué dejaste pausado.

> **Dudas frecuentes:**
> - *¿Qué almacena `$!` en Bash?* Guarda automáticamente el `PID` del último proceso lanzado en segundo plano con `&`, muy útil dentro de scripts para esperarlo o detenerlo luego.

#### Ejercicio verificable 1
¿Qué variable automática de Bash contiene el `PID` del último comando lanzado en segundo plano mediante `&`?

**Respuesta esperada:** $!
</details>

### Tema 2: Señales reales: `SIGTERM` frente a `SIGKILL` y gestión con `kill` · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir señales elegantes (`SIGTERM`, `SIGINT`, `SIGHUP`) de la terminación abrupta (`SIGKILL`);
- explicar por qué `kill -9` debe ser el **último recurso** y qué riesgos tiene en bases de datos o archivos abiertos;
- enviar señales por `PID` (`kill`) o por nombre (`pkill`).

> **Antes de seguir:** Pese a su nombre agresivo, el comando `kill` **no mata directamente**: simplemente envía una notificación numerada (**señal**) al proceso para pedirle que actúe.

> **Problema real:** Un operador ejecuta habitualmente `kill -9 <pid>` para apagar una base de datos o un servidor web en mantenimiento; el proceso no alcanza a vaciar sus buffers a disco ni cerrar conexiones activas, dejando archivos de bloqueo huérfanos o tablas corruptas al arrancar de nuevo.

> **Modelo mental:** **`SIGTERM` (señal 15, la que envía `kill` por defecto)** es tocar el timbre y pedir educadamente *"por favor apágate en orden"*: el programa la captura, guarda archivos pendientes, cierra sockets y termina limpio. **`SIGKILL` (señal 9, `kill -9`)** es cortar el cable de la pared en el acto: el kernel destruye el proceso sin dejarle ejecutar ni una línea más de limpieza.

#### Cómo funciona

```mermaid
flowchart LR
  Term["kill PID (SIGTERM / 15)"] -->|"Proceso captura la señal"| Clean["Cierra conexiones, guarda disco y sale limpio"]
  Kill["kill -9 PID (SIGKILL / 9)"] -->|"Kernel interviene directo"| Force["Muerte instantánea sin limpieza (último recurso)"]
```

1. **Orden correcto de escalado:** Intenta primero `kill <PID>` (`SIGTERM` 15), espera unos segundos comprobando con `ps` y recurre a `kill -9 <PID>` (`SIGKILL` 9) solo si el proceso está totalmente colgado e ignora `SIGTERM`.
2. **Otras señales cotidianas:** `SIGINT` (2) equivale a pulsar `Ctrl+C`; `SIGHUP` (1) se usa en demonios como NGINX para recargar su configuración sin cortar conexiones activas (`kill -HUP`).
3. **Verificación previa:** Nunca ejecutes `pkill -9 patron` sin probar antes `pgrep -af patron` para confirmar qué procesos exactos coinciden con ese nombre.

#### Glosario del tema
- **`SIGTERM` (15):** Señal estándar y capturable que solicita a un proceso finalizar ordenadamente liberando recursos.
- **`SIGKILL` (9):** Señal inapelable manejada directamente por el kernel que termina un proceso de inmediato sin permitirle limpieza previa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m3` · Archivo/entorno terminal en `~/labs/linux/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/linux/m3` · Ejecución: `bash -c 'trap "echo Saliendo_limpio_por_SIGTERM; exit 0" TERM; while true; do sleep 1; done' &`.

Escribe un pequeño script Bash que capture `SIGTERM` con `trap` para mostrar cómo se despide ordenadamente antes de salir, y comprueba la diferencia frente a `SIGKILL`:

```bash
bash -c 'trap "echo Saliendo_limpio_por_SIGTERM; exit 0" TERM; while true; do sleep 1; done' &
TPID=$!
sleep 1
kill -TERM "$TPID"
wait "$TPID"
echo "Código de salida tras SIGTERM: $?"
```

> **Salida esperada:** Al enviar `kill -TERM`, el proceso imprime `Saliendo_limpio_por_SIGTERM` y termina con código `0`. Si hubieras enviado `kill -KILL`, nunca imprimiría ese mensaje y saldría abruptamente con código `137` (`128 + 9`).

> **Trampa común:** En algunos procesos hijos o contenedores donde PID 1 es un shell sin `exec`, `SIGTERM` puede quedar ignorado por defecto y provocar esperas largas hasta que el orquestador envía `SIGKILL`.

> **Si algo falla:**
> - **`kill: Operation not permitted`:** Estás intentando señalar un proceso que pertenece a otro usuario o a `root`; verifica el dueño con `ps -o user,pid,comm -p <PID>` y usa `sudo` solo si corresponde administrarlo.
> - **El código de salida fue `137` en logs de CI/CD:** Siempre significa `128 + 9` = el proceso murió por `SIGKILL` (muchas veces disparado por falta de memoria OOM Killer).

> **Dudas frecuentes:**
> - *¿Cómo veo todas las señales soportadas en mi sistema?* Ejecuta `kill -l` para listar los nombres y números completos.

#### Ejercicio verificable 2
Si un proceso de producción quedó totalmente congelado y no respondió tras esperar después de enviarle `SIGTERM` (15), ¿qué señal y número se envían como último recurso para que el kernel lo termine de inmediato?

**Respuesta esperada:** SIGKILL|9|kill -9
</details>

### Tema 3: Servicios y temporizadores con `systemd` (`systemctl`) y logs en `journalctl` · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- gestionar demonios del sistema usando `systemctl` (`status`, `start`, `stop`, `restart`, `enable`);
- redactar un archivo de unidad `.service` claro con reinicio automático y límites básicos;
- consultar, filtrar por servicio y seguir en tiempo real los logs del sistema mediante `journalctl`.

> **Antes de seguir:** En prácticamente todas las distribuciones Linux modernas (Ubuntu, Debian, RHEL, Arch), **`systemd` es el PID 1**: el primer proceso que arranca el kernel y el encargado de vigilar que tus servicios levanten en orden y vuelvan a arrancar si se caen.

> **Problema real:** Arrancas tu aplicación manualmente dentro de una sesión SSH con `node server.js &`; cuando el servidor se reinicia por una actualización de seguridad o la app sufre una excepción fatal a las 3 AM, nadie la vuelve a levantar hasta la mañana siguiente.

> **Modelo mental:** Una unidad `.service` en `/etc/systemd/system/mi-app.service` es la **ficha de trabajo oficial** del empleado: define qué usuario sin privilegios ejecuta el programa (`User=app`), desde qué carpeta (`WorkingDirectory=`), qué comando arranca (`ExecStart=`), qué hacer si falla (`Restart=on-failure`) y dónde enviar automáticamente toda su salida (`journalctl`). Además, un **`.timer`** de `systemd` reemplaza a `cron` con logs integrados y control de dependencias.

#### Cómo funciona

```mermaid
flowchart LR
  Unit["/etc/systemd/system/api.service"] -->|"systemctl daemon-reload + enable --now"| Sys["systemd (PID 1)"]
  Sys -->|"Ejecuta ExecStart con User=app"| Proc["Proceso api vivo"]
  Proc -->|"stdout + stderr"| J["journalctl -u api -f"]
  Proc -->|"Si falla (exit != 0) + Restart=on-failure"| Sys
```

1. **Ciclo de unidad:** `systemctl enable --now api.service` hace dos cosas a la vez: la habilita para arrancar en futuros reinicios del servidor y la inicia ya mismo.
2. **Recarga obligatoria:** Cada vez que editas un `.service`, debes avisar a `systemd` con `sudo systemctl daemon-reload` antes de reiniciar el servicio.
3. **Logs centralizados (`journalctl`):** `journalctl -u api -n 50 --no-pager` muestra las últimas 50 líneas de ese servicio; `-f` sigue en vivo y `-b -1` consulta el arranque previo tras un cuelgue.

#### Glosario del tema
- **`systemd`:** Sistema de inicio (*init*) y gestor de servicios moderno de Linux que corre como `PID 1`.
- **`journalctl`:** Herramienta para consultar y filtrar los registros binarios estructurados recopilados por el demonio `systemd-journald`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m3` · Archivo/entorno terminal en `~/labs/linux/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/linux/m3` · Ejecución: `[Unit]`.

Escribe una plantilla limpia de servicio `systemd` en `/tmp` y verifica su estructura y sintaxis (y en un host con `systemd` activo, cómo consultarla con `systemctl` y `journalctl`):

```bash
cat << 'EOF' > /tmp/mi-worker.service
[Unit]
Description=Worker de ejemplo en Linux
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/mi-worker
ExecStart=/usr/bin/python3 -m http.server 8080
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
cat /tmp/mi-worker.service
command -v systemd-analyze >/dev/null 2>&1 && systemd-analyze verify /tmp/mi-worker.service || echo "Plantilla revisada (systemd-analyze no presente en este entorno)"
rm -f /tmp/mi-worker.service
```

En un servidor Linux con `systemd` funcionando, los comandos diarios de operación son:

```bash
# sudo systemctl daemon-reload
# sudo systemctl enable --now mi-worker.service
# systemctl status mi-worker.service
# journalctl -u mi-worker.service -n 50 -f
```

> **Salida esperada:** Muestra la estructura completa `[Unit]`, `[Service]` e `[Install]`, y si `systemd-analyze` está disponible en el host valida la unidad (avisando si falta el usuario o binario local en esa máquina de prueba).

> **Trampa común:** Poner rutas relativas en `ExecStart=node app.js` dentro de un `.service`: `systemd` exige **rutas absolutas completas** en `ExecStart=` (por ejemplo `/usr/bin/node /opt/app/server.js`), de lo contrario rechaza arrancar la unidad.

> **Si algo falla:**
> - **Editaste el archivo `.service` pero `systemctl restart` sigue ejecutando el comando viejo:** Olvidaste ejecutar primero `sudo systemctl daemon-reload`.
> - **Estás dentro de un contenedor Docker o macOS y `systemctl` dice `System has not been booted with systemd`:** Los contenedores estándar no corren `systemd` como PID 1 y macOS usa `launchd`; practica unidades reales en una VM Linux o WSL2 con systemd habilitado.

> **Dudas frecuentes:**
> - *¿Por qué `systemd` timers suelen preferirse sobre `cron` hoy en día?* Porque cada ejecución queda automáticamente registrada en `journalctl -u tarea`, soporta dependencias de red, evita solapamientos por defecto y hereda límites de memoria/CPU de cgroups.

#### Ejercicio verificable 3
Después de modificar manualmente el contenido de `/etc/systemd/system/api.service`, ¿qué subcomando de `systemctl` debes ejecutar antes de reiniciar el servicio para que `systemd` lea los cambios del archivo?

**Respuesta esperada:** daemon-reload|systemctl daemon-reload
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el control de procesos y servicios verificando:
1. Lanza un proceso temporal con `sleep 30 &`, consulta su `PID` y `PPID` con `ps -o pid,ppid,stat,comm -p $!` y termínalo enviando `SIGTERM` (`kill`).
2. Comprueba con `bash -c 'trap ... TERM'` que `SIGTERM` permite limpieza antes de salir mientras `SIGKILL` (`-9`) interrumpe al instante.
3. Redacta en `/tmp` un archivo `.service` de ejemplo usando ruta absoluta en `ExecStart=` y `Restart=on-failure`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Unidad systemd configurada con reinicio automático y dominio del ciclo de procesos y señales* en `~/labs/linux/m3`. En el [Módulo 4: Bash profesional](/curso/linux/4) tomarás exactamente esta base para construir **Bash scripting robusto y automatización diaria**.
