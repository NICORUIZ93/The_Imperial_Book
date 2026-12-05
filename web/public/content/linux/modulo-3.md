# Módulo 3: Diagnóstico de rendimiento, memoria, I/O y forense en producción

> Aplica el método USE (Utilization, Saturation, Errors) para identificar en minutos si un sistema lento sufre por CPU, presión de memoria, disco saturado o un hilo bloqueado en código.

## Aprende construyendo

### Tema 1: Diagnóstico de CPU, *load average* y procesos con `vmstat` y `pidstat` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- interpretar correctamente *load average* frente a la cantidad real de núcleos (`nproc`);
- distinguir uso de CPU en espacio de usuario (`%us`), kernel (`%sy`), espera de I/O (`%wa`) y robo de hipervisor (`%st`);
- aislar el proceso o hilo específico causante de la saturación con `pidstat`.

> **Problema real:** `uptime` muestra `load average: 12.40` y todos asumen que "la CPU está al 100 %"; miras `top` y la CPU está 75 % inactiva (`id`). En realidad hay doce procesos atascados esperando respuestas lentas de disco (`D` / uninterruptible sleep), no computando instrucciones.

> **Modelo mental:** el *load average* en Linux no mide uso de CPU, mide longitud de cola de tareas ejecutables **más** tareas bloqueadas en I/O ininterrumpible. En una máquina de 8 núcleos, carga `8.0` sostenida indica saturación completa si es CPU, pero puede tener CPU libre si proviene de espera de disco (`iowait`).

#### Cómo funciona

```mermaid
flowchart LR
  Load["Load Average alto"] --> Vmstat["vmstat 1: columna r vs b"]
  Vmstat -->|"r > nproc y us alto"| CPU["Cuello en CPU de usuario (pidstat -u)"]
  Vmstat -->|"b > 0 y wa alto"| Disk["Cuello en disco / NFS (iostat -xz)"]
  Vmstat -->|"st alto"| Cloud["Vecino ruidoso / CPU credits agotados"]
```

1. Ante un **load average** elevado, ejecutar `vmstat 1` separa dos cuellos muy distintos comparando `r` (procesos listos para CPU) frente a `b` (procesos bloqueados en I/O ininterrumpible).
2. Si `r > nproc` con `%us` alto, la saturación es de cómputo y `pidstat -u -w 1` señala al proceso culpable; si `b > 0` y sube `%wa`, el atasco está en disco o NFS y toca medir latencia con `iostat -xz`.
3. Un `%st` (*steal*) alto delata contención en el hipervisor cloud o créditos de CPU agotados, evitando escalar o reiniciar a ciegas el recurso equivocado.

#### Glosario del tema
- **`iowait` (`wa`):** porcentaje de tiempo en que la CPU estuvo ociosa mientras existía al menos una operación pendiente de disco.
- **`steal` (`st`):** porcentaje de tiempo que tu VM quería usar CPU pero el hipervisor se la asignó a otra instancia física.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Ejecuta la secuencia de triage de 60 segundos sin reiniciar el servidor:

```bash
# Núcleos reales disponibles
nproc

# Vista cada 1s: colas r (runnable) y b (blocked), swap si/so, cpu us/sy/id/wa/st
vmstat 1 5

# Top procesos por CPU y cambios de contexto voluntarios/involuntarios
pidstat -u -w 1 3
```

> **Trampa común:** reiniciar el servicio en pánico antes de tomar dos muestras (`vmstat`, `ss`, `ps`, `journalctl`). Si reinicias primero, borras el estado de memoria, los sockets abiertos y los hilos bloqueados, condenándote a sufrir el mismo incidente otra vez al día siguiente.

#### Ejercicio verificable 1
En la salida de `vmstat`, ¿qué columna indica cuántos procesos están bloqueados esperando I/O ininterrumpible (por ejemplo disco)?

**Respuesta esperada:** b
</details>

### Tema 2: Presión de memoria, page cache, swap y OOM Killer · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- leer `free -h` sin confundir caché recuperable (`buff/cache`) con memoria comprometida;
- revisar eventos del *OOM Killer* cuando el kernel mata un proceso por falta de RAM;
- aplicar límites duros de memoria por unidad de `systemd` o `cgroups v2`.

> **Problema real:** ves `free -h` marcando solo `180 MiB` en la columna `free` y abres un ticket de emergencia para duplicar RAM; sin embargo la columna `available` marca `6.2 GiB` porque Linux usa gustosamente la RAM libre como caché de disco y la entrega instantáneamente si una app la necesita.

> **Modelo mental:** Linux detesta desperdiciar RAM ociosa. Lo importante para saber cuánta memoria te queda antes de sufrir *swapping* o *OOM* no es `free`, sino `available` junto con `si`/`so` (tráfico real hacia swap en `vmstat`) y RSS de procesos.

#### Cómo funciona

```mermaid
flowchart LR
  RAM["RAM libre real"] --> Cache["Page Cache (recuperable al instante)"]
  App["App solicita memoria"] --> Check{"¿available suficiente?"}
  Check -->|"Sí"| Reclaim["Libera Page Cache sin parar"]
  Check -->|"No ni swap"| OOM["OOM Killer termina proceso con mayor oom_score"]
```

El kernel aprovecha la RAM ociosa como **Page Cache** para acelerar lecturas de disco, de modo que `free` puede verse mínimo mientras la columna `available` de `free -h` sigue saludable. Cuando una app solicita memoria, Linux verifica si queda `available` suficiente: si alcanza, libera Page Cache al instante sin detener procesos; solo cuando se agotan memoria recuperable y swap actúa el **OOM Killer** (rastreable en `dmesg -T`) terminando el proceso con mayor `oom_score`. Acotar `MemoryHigh` y `MemoryMax` en `systemd` evita que un leak de un worker mate a la base de datos.

#### Glosario del tema
- **Page Cache:** copias de bloques recientes de archivos en RAM mantenidas por el kernel para acelerar lecturas y devueltas automáticamente ante presión de memoria.
- **OOM Killer:** mecanismo de emergencia del kernel que mata procesos seleccionados por `oom_score` cuando la memoria disponible se agota por completo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Verifica la salud real de memoria, detecta si el kernel mató procesos y acota memoria con `systemd`:

```bash
# Diferencia entre free y available
free -h

# Buscar si el OOM Killer actuó recientemente en el kernel ring buffer
sudo dmesg -T | grep -iE "out of memory|oom-killer|killed process" | tail -n 10

# Top 10 procesos por consumo real de RAM física (RSS)
ps aux --sort=-%mem | head -n 11
```

En `/etc/systemd/system/mi-app.service`, fija cotas de cgroups v2 para que un leak no tire toda la máquina:

```ini
[Service]
MemoryHigh=768M
MemoryMax=1G
```

> **Trampa común:** configurar un servidor sin `MemoryMax` por servicio junto a una base de datos en el mismo host. Un pico de memoria del worker termina disparando al OOM Killer contra PostgreSQL por tener alto consumo acumulado (`oom_score`).

#### Ejercicio verificable 2
En `free -h`, ¿qué columna representa mejor cuánta memoria puede asignarse a nuevas aplicaciones sin empezar a paginar en swap?

**Respuesta esperada:** available
</details>

### Tema 3: Análisis de discos con `iostat`, descriptores (`lsof`) y logs con `journalctl` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- medir latencia real (`await`) y saturación (`%util`) de dispositivos de bloque con `iostat`;
- inspeccionar archivos y sockets abiertos de un PID concreto con `lsof -p`;
- consultar logs estructurados de `systemd` filtrando por unidad, prioridad y ventana temporal.

> **Problema real:** un servicio falla aleatoriamente con `Too many open files` y `journalctl -f` imprime miles de líneas mezcladas de treinta servicios a la vez; necesitas aislar el servicio culpable y contar sus descriptores abiertos en 15 segundos.

> **Modelo mental:** en UNIX todo es un descriptor de archivo (archivos locales, pipes, sockets TCP). Cuando el límite `RLIMIT_NOFILE` de un proceso se agota, falla igual al abrir un socket nuevo que al leer un certificado del disco.

#### Cómo funciona

```mermaid
flowchart LR
  Fail["Error o lentitud reportada"] --> Journal["journalctl -u servicio -p err..crit --since '15 min ago'"]
  Fail --> Iostat["iostat -xz 1 (await y %util)"]
  Fail --> Lsof["lsof -p &lt;PID&gt; | wc -l vs /proc/&lt;PID&gt;/limits"]
```

1. Frente a un error o lentitud reportada, el diagnóstico se abre en tres frentes paralelos comenzando por `journalctl -u servicio -p err..crit --since '15 min ago'` (o `-b -1` tras un reinicio) para aislar fallos sin ruido de otras unidades.
2. En disco, `iostat -xz 1` revela si la latencia media (`await`) o la saturación (`%util`) explican el cuello de botella.
3. En simultáneo, comparar `lsof -p <PID> | wc -l` (o `/proc/<PID>/fd`) contra `Max open files` en `/proc/<PID>/limits` detecta fugas de sockets antes de que el proceso colapse por `Too many open files`.

#### Glosario del tema
- **`await`:** tiempo medio total en milisegundos (cola + servicio) que tarda una petición I/O de disco en completarse.
- **Descriptor de archivo (FD):** entero por proceso administrado por el kernel que apunta a archivos, directorios, pipes o sockets abiertos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Ejecuta consultas forenses rápidas sobre logs, límites de descriptores y latencia de almacenamiento:

```bash
# Logs de errores recientes de un servicio y del arranque previo
sudo journalctl -u nginx.service --since "30 minutes ago" -p warning..emerg --no-pager

# Inspeccionar límites efectivos de un proceso en ejecución
PID=$(pgrep -n nginx || echo $$)
cat /proc/$PID/limits | grep "Max open files"
ls /proc/$PID/fd | wc -l

# Estadísticas extendidas de disco cada segundo (requiere paquete sysstat)
iostat -xz 1 3
```

> **Trampa común:** revisar solo el log general `/var/log/syslog` ignorando que las unidades modernas escriben en binario indexado al *journal* y que muchas veces tras un reinicio inesperado el error fatal quedó al final del arranque previo (`journalctl -b -1`).

#### Ejercicio verificable 3
¿Qué opción de `journalctl` muestra los logs pertenecientes específicamente al arranque anterior del sistema (útil tras un cuelgue o reboot inesperado)?

**Respuesta esperada:** -b -1
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Redacta un pequeño runbook de incidente (`triage-60s.sh`) y ejecútalo en entorno de laboratorio:
- Debe recopilar en un solo archivo de reporte: `uptime`, `vmstat 1 3`, `free -h`, `df -hT -x tmpfs`, `ss -tan` agrupado por estado y las últimas 20 líneas de `dmesg -T`;
- Comprueba que respeta `set -euo pipefail` sin abortar si alguna línea opcional no devuelve coincidencias.
