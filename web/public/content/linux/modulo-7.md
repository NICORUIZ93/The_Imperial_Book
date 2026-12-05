# Módulo 7: Diagnóstico de sistema: `strace`, `perf`, límites kernel y automatización

> **Tu punto de partida real:** Llegaste al nivel experto de administración Linux. Aquí aprendes a diagnosticar servidores lentos o colgados en 60 segundos con evidencia real (`vmstat`, `iostat`, `free`), espiar llamadas al sistema con `strace` y perfiles CPU con `perf`, acotar procesos con `ulimit`/`cgroups` y persistir ajustes del kernel en `sysctl`.

> **De dónde venimos:** En el [Módulo 6: Redes y SSH](/curso/linux/6) cerraste *Auditoría completa de conectividad TCP/DNS y perfil endurecido de SSH y firewall validado*. Ahora abres `~/labs/linux/m7` dentro del proyecto **Servidor propio endurecido** para dar el siguiente paso lógico: **Diagnóstico de sistema: strace, perf, límites kernel y automatización**.

## Aprende construyendo

### Tema 1: Triage de 60 segundos: `load average`, `vmstat`, `iostat` y presión de RAM · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- ejecutar un diagnóstico ordenado en 60 segundos antes de reiniciar un servidor en crisis;
- interpretar **`load average`** frente al número de núcleos (`nproc`) y leer `r`, `b`, `wa` en `vmstat`;
- distinguir **`free` frente a `available`** en `free -h`, revisar eventos del **OOM Killer** y detectar disco saturado con `iostat`.

> **Antes de seguir:** Reiniciar a ciegas cuando un servidor va lento destruye la evidencia del fallo y garantiza que vuelva a caer mañana. Sesenta segundos de triage metódico revelan si el cuello es **CPU**, **Memoria/OOM**, **Disco I/O** o **Red**.

> **Problema real:** Un servidor de 16 núcleos marca `load average: 12.0` y el equipo entra en pánico pensando que la CPU está saturada; o ven `free: 200 MB` en `free -h` y creen que la máquina se quedó sin RAM cuando Linux simplemente la está aprovechando como caché de disco recuperable.

> **Modelo mental:** **`load average`** mide cuántos procesos están listos para usar CPU **o esperando disco ininterrumpible** (`D` state): un load de `12` en `16` núcleos aún tiene margen, mientras un load de `12` en `2` núcleos significa cola gigante. En **`free -h`**, la columna **`available`** es la verdad real (RAM libre más caché que el kernel puede liberar al instante), no **`free`**. Y en **`vmstat 1`**, mirar `r` (esperando CPU), `b` (bloqueados esperando I/O) y `wa` (% tiempo esperando disco) separa en tres segundos un problema de cómputo de un disco lento.

#### Cómo funciona

```mermaid
flowchart LR
  Start["Alerta: Servidor lento"] --> Load["1. uptime + nproc (load vs núcleos)"]
  Load --> Mem["2. free -h (mirar 'available') + dmesg OOM"]
  Mem --> CPU_IO["3. vmstat 1 (r=CPU, b/wa=Disco)"]
  CPU_IO --> Disk["4. iostat -xz 1 (await y %util)"]
```

1. **CPU vs I/O (`vmstat 1 5`):** Si `r > nproc` y `us + sy` rozan 100 %, falta CPU; si `b > 0` y `wa` es alto, las aplicaciones están paradas esperando al disco lento.
2. **Memoria real y OOM Killer:** Si `available` cae cerca de cero y comienza el swapping (`si`/`so` en `vmstat`), el kernel dispara el **OOM Killer** (`dmesg -T | grep -i oom` o `journalctl -k`) matando al proceso más pesado con `SIGKILL`.
3. **Disco real (`iostat -xz 1`):** Observa `r_await`/`w_await` (milisegundos por petición I/O) y `%util` para confirmar saturación de almacenamiento.

#### Glosario del tema
- **Load average:** Promedio móvil (1, 5 y 15 minutos) de procesos en cola ejecutable (`R`) o esperando I/O ininterrumpible (`D`); debe compararse siempre contra el total de núcleos (`nproc`).
- **`available` vs `free` (RAM):** `free` es memoria completamente sin usar; `available` incluye además cachés de disco que Linux libera automáticamente cuando una app necesita memoria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m7` · Archivo/entorno terminal en `~/labs/linux/m7` · Estado previo: arrancas limpio en `~/labs/linux/m7` tras completar la preparación inicial del capítulo · Ejecución: `uname -srm`.

Ejecuta un bloque de triage rápido compatible con tu máquina actual para recopilar núcleo, carga, memoria y estado de procesos sin alterar nada del sistema:

```bash
uname -srm
nproc 2>/dev/null || sysctl -n hw.ncpu
uptime
if command -v free >/dev/null 2>&1; then
  free -h
  vmstat 1 3
else
  vm_stat | head -n 8
fi
```

En un servidor Linux con `sysstat` instalado, la secuencia completa de 60 segundos ante un incidente incluye:

```bash
# uptime && nproc
# dmesg -T | grep -i -E 'oom|killed process' | tail -n 10
# vmstat 1 5
# pidstat -u 1 3
# iostat -xz 1 3
```

> **Salida esperada:** Muestra arquitectura del kernel, cantidad exacta de CPUs lógicas, promedios de carga de 1/5/15 min y desglose de memoria/actividad por segundo en `vmstat`.

> **Trampa común:** Alarmarse porque la primera línea de `vmstat 1 5` muestra promedios acumulados desde que arrancó la máquina hace meses; ignora siempre la primera fila y lee desde la **segunda línea en adelante**, que mide el intervalo real de 1 segundo.

> **Si algo falla:**
> - **`vmstat: command not found` o `iostat: command not found` en Ubuntu/Debian:** Instala `procps` y `sysstat` (`sudo apt install -y sysstat`).
> - **`dmesg: read kernel buffer failed: Operation not permitted`:** En kernels modernos restringidos para usuarios sin privilegios, ejecuta `sudo dmesg -T` o `sudo journalctl -k`.

> **Dudas frecuentes:**
> - *¿Puede un proceso causar carga alta con `CPU` al 0 %?* Sí: procesos atascados en estado `D` (esperando disco roto o NFS caído) suman al `load average` aunque consuman 0 % de CPU.

#### Ejercicio verificable 1
En `free -h`, ¿qué columna indica cuánta memoria RAM real tiene disponible el sistema para nuevas aplicaciones sin caer en swap (incluyendo caché recuperable)?

**Respuesta esperada:** available
</details>

### Tema 2: Inspección profunda con `strace`, `perf` y límites con `ulimit`/`cgroups` · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- interceptar y leer llamadas al sistema (*syscalls*) de cualquier binario usando **`strace`** para hallar archivos perdidos, permisos o bloqueos de red sin ver el código fuente;
- perfilar dónde consume CPU un proceso en caliente con **`perf`**;
- acotar descriptores abiertos (`ulimit -n`) y memoria/CPU de servicios mediante **`cgroups v2` (`MemoryMax`, `CPUQuota`)**.

> **Antes de seguir:** Cuando un binario compilado falla con un mensaje genérico como `"Error al iniciar"` sin logs útiles, **`strace`** te enseña exactamente qué archivo intentó abrir (`openat`), qué red tocó (`connect`) y qué error exacto devolvió el kernel (`ENOENT`, `EACCES`, `ECONNREFUSED`).

> **Problema real:** Un servicio falla al arrancar diciendo `"Config not found"` pero no dice qué ruta buscó; mientras otro servicio con una fuga de memoria crece sin control hasta activar el OOM Killer y tumbar la base de datos vecina en el mismo servidor.

> **Modelo mental:** Todo programa en espacio de usuario está aislado: cada vez que quiere leer un archivo, abrir un socket o pedir memoria, tiene que cruzar la frontera tocando la ventanilla del kernel (**syscall**). **`strace`** coloca un micrófono en esa ventanilla y anota cada petición y respuesta. Por su parte, **`cgroups v2`** construye una jaula con techo de cemento alrededor de un servicio (`MemoryMax=1G`) para que si tiene una fuga, muera solo dentro de su jaula sin derrumbar al vecino.

#### Cómo funciona

```mermaid
flowchart LR
  App["Proceso en espacio de usuario"] -->|"Syscall: openat('/etc/app.conf')"| Mic["strace (escribe log de syscalls)"]
  Mic --> Kernel["Kernel Linux -> ENOENT / EACCES / 0"]
  Service["Servicio systemd"] -->|"cgroup v2: MemoryMax=512M"| Cage["Aislamiento de RAM/CPU garantizado"]
```

1. **Rastreo quirúrgico (`strace`):** Nunca corras `strace` sin filtros en un proceso ruidoso; filtra con `-e trace=file` (archivos), `-e trace=network` (red) o `-c` (tabla resumen de en qué syscalls perdió más tiempo), y usa `-f` para seguir procesos hijos.
2. **Perfilado de CPU (`perf`):** `sudo perf top -p <PID>` o `perf record -F 99 -g -p <PID>` muestrea qué funciones exactas consumen el 99 % del procesador sin recompilar el binario.
3. **Límites reales (`ulimit` vs `cgroups`):** `ulimit -n` controla límites por proceso (como `Too many open files` al superar 1024 descriptores); en unidades `systemd` modernas se configura `LimitNOFILE=65536` junto a `MemoryMax=512M` y `CPUQuota=150%` respaldados por `cgroups v2`.

#### Glosario del tema
- **Syscall (llamada al sistema):** Interfaz oficial mediante la cual un programa solicita un servicio privilegiado al kernel Linux (`openat`, `read`, `write`, `connect`, `clone`).
- **`cgroups v2` (Control Groups):** Mecanismo del kernel Linux que agrupa procesos jerárquicamente para medir y limitar su consumo máximo de CPU, memoria y I/O.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m7` · Archivo/entorno terminal en `~/labs/linux/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/linux/m7` · Ejecución: `ulimit -n`.

Consulta tus límites actuales de shell (`ulimit -a`), prueba un ejemplo de inspección de syscalls con `strace` (en Linux) o `dtruss`/estado de límites, y verifica cómo se configuran cuotas en una unidad `systemd`:

```bash
ulimit -n
ulimit -a | head -n 12
if command -v strace >/dev/null 2>&1; then
  strace -f -e trace=openat ls /tmp/no_existe_strace 2>&1 | tail -n 8
else
  echo "En hosts Linux instala strace (apt install strace) para inspeccionar syscalls"
fi
```

Ejemplo de blindaje con `cgroups v2` y descriptores en un servicio `systemd`:

```ini
[Service]
LimitNOFILE=65536
MemoryHigh=400M
MemoryMax=512M
CPUQuota=150%
```

> **Salida esperada:** `ulimit -n` imprime el límite de descriptores de archivos abiertos por proceso. En Linux, `strace -e trace=openat` muestra las rutas exactas que intentó abrir el binario y el error `ENOENT (No such file or directory)` devuelto por el kernel.

> **Trampa común:** Adjuntar `strace -p <PID>` sin filtros sobre una base de datos o servidor bajo tráfico pesado en producción: `strace` detiene brevemente el proceso en cada syscall ida y vuelta, pudiendo multiplicar su latencia por 10 mientras está adjunto. Para medir latencia o CPU en producción bajo carga real, prefiere **`perf`** o herramientas **eBPF** de bajo impacto.

> **Si algo falla:**
> - **`strace: attach: ptrace(PTRACE_SEIZE, ...): Operation not permitted`:** El parámetro de seguridad `kernel.yama.ptrace_scope` bloquea adjuntarse a procesos existentes sin `sudo`; usa `sudo strace -p <PID>`.
> - **Tu API lanza `EMFILE: Too many open files`:** El límite `ulimit -n` está en `1024`; súbelo en la unidad `systemd` con `LimitNOFILE=65536`.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre `MemoryHigh` y `MemoryMax` en `systemd`?* `MemoryHigh` es un umbral suave que frena y presiona al proceso para que libere caché; `MemoryMax` es el muro estricto tras el cual el OOM Killer mata al proceso dentro de su cgroup antes de afectar al resto del host.

#### Ejercicio verificable 2
Si una aplicación compilada de la que no tienes código fuente falla al arrancar porque busca un archivo de configuración en una ruta desconocida, ¿qué herramienta usas en Linux para ver cada llamada `openat` que realiza al kernel?

**Respuesta esperada:** strace
</details>

### Tema 3: Parámetros del kernel con `sysctl` y automatización reproducible sin sorpresas · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- leer y ajustar parámetros vivos del kernel Linux mediante **`sysctl`**;
- persistir configuraciones limpiamente dentro de `/etc/sysctl.d/99-custom.conf` sin editar el archivo base del sistema;
- integrar diagnóstico, validación y cambios reproducibles sin depender de ediciones manuales olvidadas.

> **Antes de seguir:** Ejecutar `sudo sysctl -w ...` cambia el parámetro en la memoria viva del kernel ahora mismo, pero **se borra al reiniciar el servidor** a menos que lo persistas en `/etc/sysctl.d/*.conf`.

> **Problema real:** Un equipo ajusta en caliente `somaxconn`, `swappiness` o `ip_forward` con `sysctl -w` para resolver un incidente de red en producción. Todo funciona durante cuatro meses hasta que ocurre una actualización del kernel, el servidor reinicia y vuelve a caer exactamente igual porque nadie guardó los ajustes de forma persistente ni los versionó.

> **Modelo mental:** `/proc/sys/` es el tablero de perillas en vivo del kernel Linux (cada archivo ahí adentro es un parámetro vivo). **`sysctl`** es el destornillador oficial para leer o girar esas perillas con seguridad (`sysctl -a` lee todo; `sysctl -w clave=valor` gira en vivo). Para que esos giros sobrevivan a cualquier reinicio y queden versionados como código, creas un archivo numerado en **`/etc/sysctl.d/99-mi-perfil.conf`** y lo recargas con `sysctl --system`.

#### Cómo funciona

```mermaid
flowchart LR
  Conf["/etc/sysctl.d/99-prod.conf (versionado)"] -->|"sudo sysctl --system"| Kernel["Kernel Linux (/proc/sys/*)"]
  Kernel -->|"sysctl -w (temporal)"| Mem["Solo vive hasta reiniciar"]
  Conf -->|"Sobre-vive reinicios + Ansible/cloud-init"| Prod["Estado reproducible"]
```

1. **Lectura precisa:** `sysctl net.ipv4.ip_forward` o `sysctl vm.swappiness` muestra el valor exacto activo en el kernel ahora mismo.
2. **Persistencia modular:** Nunca edites directo `/etc/sysctl.conf` si el paquete del sistema puede actualizarlo; crea `/etc/sysctl.d/99-app.conf` (los números altos como `99-` aplican al final y ganan precedencia).
3. **Automatización reproducible:** Todo ajuste de límites (`99-app.conf`, unidades `systemd`, scripts con `set -euo pipefail`) debe poder desplegarse desde cero con cloud-init o Ansible de modo idempotente (`--check --diff` antes de aplicar).

#### Glosario del tema
- **`sysctl`:** Utilidad para leer y modificar en tiempo de ejecución parámetros del kernel Linux expuestos bajo `/proc/sys`.
- **`/etc/sysctl.d/`:** Directorio modular donde cada archivo `.conf` persiste ajustes de kernel cargados automáticamente en cada arranque del sistema.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m7` · Archivo/entorno terminal en `~/labs/linux/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/linux/m7` · Ejecución: `net.core.somaxconn = 4096`.

Redacta un perfil `sysctl` limpio en `/tmp` con tres ajustes reales habituales en servidores (cola de sockets, protección contra agotamiento de puertos efímeros y tendencia moderada de swap), y consulta parámetros del kernel en tu entorno:

```bash
cat << 'EOF' > /tmp/99-server-tuning.conf
# Aumentar cola de conexiones pendientes para servidores web con picos de tráfico
net.core.somaxconn = 4096

# Reducir uso agresivo de swap cuando hay RAM disponible
vm.swappiness = 10

# Proteger contra enlaces simbólicos inseguros en directorios compartidos
fs.protected_symlinks = 1
EOF
cat /tmp/99-server-tuning.conf
if [ -d /proc/sys ]; then
  sysctl net.core.somaxconn vm.swappiness
else
  sysctl -a 2>/dev/null | head -n 5
fi
rm -f /tmp/99-server-tuning.conf
```

En un servidor Linux en producción, la aplicación persistente y verificación se realiza así:

```bash
# sudo cp 99-server-tuning.conf /etc/sysctl.d/99-server-tuning.conf
# sudo sysctl --system
# sysctl net.core.somaxconn vm.swappiness
```

> **Salida esperada:** Muestra el perfil comentado listo para `/etc/sysctl.d/99-server-tuning.conf` e imprime los valores actuales del kernel en ejecución.

> **Trampa común:** Copiar decenas de parámetros `net.ipv4.tcp_*` encontrados en blogs antiguos sin entender qué hacen ni medir antes; parámetros obsoletos o `tcp_tw_recycle` (eliminado en kernels modernos) provocan fallos de conexión detrás de NAT o errores al recargar `sysctl --system`.

> **Si algo falla:**
> - **`sysctl: cannot stat /proc/sys/...: No such file or directory`:** El parámetro pertenece a un módulo del kernel que no está cargado (por ejemplo `br_netfilter` o `ip_conntrack`), o fue eliminado en tu versión de kernel.
> - **Cambió el parámetro tras reiniciar a pesar de ponerlo en `/etc/sysctl.d/`:** Otro archivo con número mayor o script tardío lo pisó; lista el orden completo de carga con `sudo sysctl --system 2>&1 | grep -E 'Applying|clave'`.

> **Dudas frecuentes:**
> - *¿Qué orden siguen los archivos dentro de `/etc/sysctl.d/`?* Se aplican en orden lexicográfico (`10-...`, `50-...`, `99-...`), ganando el último en aplicarse.

#### Ejercicio verificable 3
Si modificaste parámetros del kernel en `/etc/sysctl.d/99-prod.conf` y quieres aplicarlos ahora mismo sin reiniciar el servidor (cargando todos los directorios estándar en orden), ¿qué comando ejecutas?

**Respuesta esperada:** sudo sysctl --system|sysctl --system
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Completa tu runbook de diagnóstico y ajuste de sistema Linux:
1. Ejecuta en orden tu triage de 60 segundos (`nproc`, `uptime`, `free -h` o `vm_stat`, y `vmstat 1 3` si estás en Linux) anotando si hay presión de CPU, memoria o disco.
2. Revisa `ulimit -n` y documenta cómo limitarías memoria y CPU de un servicio `systemd` con `cgroups v2` (`MemoryMax`, `CPUQuota`).
3. Crea un borrador comentado `/tmp/99-app.conf` con `net.core.somaxconn` y `vm.swappiness` listo para `/etc/sysctl.d/`.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Runbook reproducible de diagnóstico kernel/rendimiento y configuración persistente en /etc/sysctl.d/* cierras el proyecto integral **Servidor propio endurecido** en `~/labs/linux`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
