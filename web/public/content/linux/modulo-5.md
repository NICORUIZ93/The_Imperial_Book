# Módulo 5: Discos, sistemas de archivos, inodos y LVM

> **Tu punto de partida real:** Ya automatizas tareas con scripts seguros. Ahora resuelves los fallos de almacenamiento más engañosos de producción: discos que parecen llenos sin archivos grandes visibles, agotamiento silencioso de inodos (`df -i`), archivos borrados retenidos por procesos (`lsof +L1`) y crecimiento flexible de particiones con LVM.

> **De dónde venimos:** En el [Módulo 4: Bash profesional](/curso/linux/4) cerraste *Script Bash idempotente tolerante a fallos con limpieza garantizada, argumentos claros y lock anti-solapamiento*. Ahora abres `~/labs/linux/m5` dentro del proyecto **Servidor propio endurecido** para dar el siguiente paso lógico: **Discos, sistemas de archivos, inodos y LVM**.

## Aprende construyendo

### Tema 1: Particiones, montaje, `df -h` y agotamiento silencioso de inodos (`df -i`) · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- interpretar correctamente las columnas de `df -h` (capacidad, punto de montaje y `%Use`);
- diagnosticar el agotamiento de **inodos** con `df -i` cuando el disco aún tiene gigabytes libres;
- explicar qué es un punto de montaje y cómo el kernel reserva el 5 % de bloques para `root` en `ext4`.

> **Antes de seguir:** Un sistema de archivos Linux no solo tiene límite de **bytes totales**: también tiene un límite fijo de **inodos** (fichas de metadatos, uno por cada archivo o carpeta). Millones de archivos tiny de `100 bytes` pueden agotar todos los inodos dejando el disco bloqueado aunque sobre espacio en gigabytes.

> **Problema real:** Una aplicación falla en producción con `No space left on device`. Ejecutas `df -h` y ves que todavía quedan **35 GB libres** en `/var`, quedando totalmente desconcertado hasta que revisas `df -i` y descubres `100% IUse` por culpa de dos millones de archivos de sesión olvidados.

> **Modelo mental:** Imagina un estacionamiento con superficie asfaltada (**bloques de disco**) y un talonario finito de tickets impresos en la caseta (**inodos**). Si entran mil motos pequeñitas (archivos de 1 KB), todavía queda medio estacionamiento vacío en metros cuadrados (`df -h`), pero en cuanto se acaba el talonario de tickets (`df -i` al 100 %), **no puede entrar ni un vehículo más**.

#### Cómo funciona

```mermaid
flowchart LR
  Err["Error: No space left on device"] --> B["1. df -h (¿Faltan bytes/bloques?)"]
  Err --> I["2. df -i (¿Se agotaron los inodos?)"]
  B -->|"Montajes"| Mnt["/ , /var , /boot (sistemas de archivos separados)"]
  I -->|"100% IUse"| Clean["Buscar carpetas con millones de archivos pequeños"]
```

1. **Espacio en bloques (`df -h`):** Muestra tamaño humano (`-h`), usado, disponible, porcentaje y en qué directorio está montado (`Mounted on`) cada sistema de archivos.
2. **Espacio en inodos (`df -i`):** Muestra cuántos archivos más pueden crearse en cada partición (`IUsed`, `IFree`, `IUse%`).
3. **Reserva de `ext4`:** En sistemas `ext4`, verás que `Size - Used` es algo mayor que `Avail`: Linux reserva un 5 % de margen para que `root` y servicios críticos puedan seguir arrancando aunque un usuario normal llene la partición.

#### Glosario del tema
- **Inodo (inode):** Estructura de datos del sistema de archivos que almacena los metadatos de un archivo (tamaño, permisos, dueño, marcas de tiempo y punteros a sus bloques de datos), excepto su nombre.
- **Punto de montaje:** Directorio del árbol único (`/`, `/mnt/datos`, `/var/log`) donde el kernel acopla un sistema de archivos o disco para hacerlo accesible.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m5` · Archivo/entorno terminal en `~/labs/linux/m5` · Estado previo: arrancas limpio en `~/labs/linux/m5` tras completar la preparación inicial del capítulo · Ejecución: `df -hT -x tmpfs -x devtmpfs 2>/dev/null || df -h`.

Audita simultáneamente el espacio en bytes y en inodos de tus sistemas de archivos reales excluyendo pseudo-sistemas en memoria (`tmpfs`, `devtmpfs`), e inspecciona el inodo exacto de un archivo con `stat`:

```bash
df -hT -x tmpfs -x devtmpfs 2>/dev/null || df -h
df -i 2>/dev/null | head -n 10
touch /tmp/test_inodo.txt
stat /tmp/test_inodo.txt
rm -f /tmp/test_inodo.txt
```

> **Salida esperada:** `df -hT` lista particiones físicas con su tipo (`ext4`, `xfs`, `apfs`), tamaño y punto de montaje; `df -i` muestra conteo e `IUse%`; y `stat` imprime el número exacto de `Inode`, bloque, dueño y marcas de tiempo del archivo de prueba.

> **Trampa común:** Mirar únicamente `df -h` sin verificar dónde está montada la ruta que falló: si `/var/log` es una partición separada pequeña de `2 GB` y está al 100 %, no importa que `/` tenga `100 GB` libres, todo lo que escriba en `/var/log` seguirá fallando.

> **Si algo falla:**
> - **Encontraste `IUse% = 100%` y necesitas hallar qué carpeta acumuló millones de archivos:** Ejecuta `find /ruta -xdev -printf '%h\n' | sort | uniq -c | sort -nr | head -n 10` (Linux GNU) para detectar el directorio culpable sin cruzar a otros discos (`-xdev`).
> - **Un usuario normal dice disco lleno en `96%` pero `root` aún puede escribir:** Es la reserva del 5 % de `ext4`; libera espacio de usuario antes de llegar al 100 % real.

> **Dudas frecuentes:**
> - *¿Qué hace un hard link (`ln a b`) frente a un symlink (`ln -s a b`) respecto a los inodos?* Un hard link crea otro nombre apuntando exactamente **al mismo número de inodo** dentro del mismo disco; un enlace simbólico (`ln -s`) tiene su propio inodo nuevo que guarda texto apuntando a una ruta.

#### Ejercicio verificable 1
¿Qué bandera debes pasarle al comando `df` para inspeccionar el porcentaje de **inodos** consumidos en cada sistema de archivos en lugar del espacio en bytes?

**Respuesta esperada:** -i|df -i
</details>

### Tema 2: Archivos abiertos borrados (`lsof +L1`) y uso de disco con `du`/`ncdu` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- localizar qué carpetas consumen más gigabytes sin salir del mismo sistema de archivos (`du -xhd1`);
- explicar por qué `df -h` puede marcar 100 % ocupado mientras `du -sh /` suma mucho menos;
- detectar archivos gigantes eliminados con `rm` que siguen retenidos en disco por un proceso vivo mediante `lsof +L1`.

> **Antes de seguir:** En Linux, borrar un archivo con `rm` mientras un servidor lo tiene abierto **no libera sus bloques en disco**: simplemente elimina el nombre visible del directorio, pero el contenido sigue ocupando gigabytes invisibles hasta que el proceso cierre el descriptor de archivo.

> **Problema real:** Un disco se llena por culpa de `/var/log/app.log` de `20 GB`. Un compañero ejecuta `rm /var/log/app.log` para salvar el servidor, hace `ls` y ve que desapareció, pero `df -h` sigue al 100 % y la aplicación sigue cayéndose por falta de espacio.

> **Modelo mental:** Un archivo vivo en disco desaparece realmente cuando se cumplen **dos condiciones**: su contador de nombres llega a `0` (`rm`) **y** ningún proceso mantiene abierto su descriptor (`FD`). Si solo haces `rm` sobre un log abierto, el archivo queda como un fantasma invisible (**link count = 0**, `deleted` en `lsof +L1`): `du` ya no lo ve en las carpetas, pero el kernel sigue guardando sus gigabytes hasta que reinicies el proceso o envíes una señal de reapertura de logs (`SIGHUP`/`SIGUSR1`).

#### Cómo funciona

```mermaid
flowchart LR
  App["Proceso activo (FD abierto a app.log de 20 GB)"] -->|"rm app.log"| Ghost["Archivo sin nombre (deleted, link=0)"]
  Ghost -->|"du -sh"| Miss["No aparece en carpetas"]
  Ghost -->|"df -h"| Full["Sigue ocupando 20 GB"]
  Ghost -->|"lsof +L1 (o reiniciar proceso)"| Free["Detecta PID -> cierra FD -> libera 20 GB"]
```

1. **Mapa rápido con `du`:** `du -xh --max-depth=1 /ruta | sort -hr | head -n 15` (en macOS `du -hd 1 /ruta`) encuentra al instante qué subdirectorio creció sin cruzar a otros puntos de montaje (`-x`).
2. **Regla de oro antes de borrar un log activo:** Nunca uses `rm` sobre un log que un proceso está escribiendo si no vas a reiniciar o recargar ese proceso; en caso de emergencia, **trunca** el archivo con `: > /ruta/activo.log` para vaciarlo a `0 bytes` conservando el descriptor vivo.
3. **Caza de fantasmas (`lsof +L1`):** Lista únicamente archivos abiertos cuyo número de enlaces en disco es menor que `1` (`0`), mostrando el `PID`, el tamaño y el comando culpable.

#### Glosario del tema
- **`du` (Disk Usage):** Comando que recorre directorios sumando el tamaño de los archivos visibles en el árbol de carpetas.
- **`lsof +L1`:** Invocación de `lsof` (*List Open Files*) que filtra archivos abiertos cuyo contador de enlaces duros cayó por debajo de `1` (borrados con `rm` pero aún abiertos en memoria).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m5` · Archivo/entorno terminal en `~/labs/linux/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/linux/m5` · Ejecución: `mkdir -p /tmp/lab-linux-m5/subA /tmp/lab-linux-m5/subB`.

Audita el tamaño por subcarpetas en `/tmp` o tu proyecto con `du`, y simula en vivo un archivo abierto cuyo nombre borras mientras otro proceso lo mantiene vivo, comprobando cómo `lsof` o `truncate` actúan:

```bash
mkdir -p /tmp/lab-linux-m5/subA /tmp/lab-linux-m5/subB
dd if=/dev/zero of=/tmp/lab-linux-m5/subA/grande.bin bs=1024 count=2048 2>/dev/null
printf "pequeño\n" > /tmp/lab-linux-m5/subB/chico.txt
du -sh /tmp/lab-linux-m5/* | sort -hr
# Forma segura de vaciar un archivo vivo sin romper su descriptor (truncado a 0 bytes):
: > /tmp/lab-linux-m5/subA/grande.bin
ls -lh /tmp/lab-linux-m5/subA/grande.bin
rm -rf /tmp/lab-linux-m5
```

Y en un servidor Linux con un incidente real de `df` vs `du`:

```bash
# sudo lsof +L1
# (Muestra archivos "(deleted)" con su SIZE/OFF y el PID culpable)
```

> **Salida esperada:** `du -sh ... | sort -hr` coloca `2.0M /tmp/lab-linux-m5/subA` arriba y `subB` abajo. Tras `: > ...grande.bin`, `ls -lh` confirma que su tamaño pasó inmediatamente a `0B` conservando el mismo inodo y archivo abierto.

> **Trampa común:** Ejecutar `sudo truncate -s 0 archivo.log` usando redirección `sudo echo "" > /var/log/privado.log`: en `sudo cmd > archivo`, la redirección `>` la abre **tu shell actual sin `sudo`**, fallando con `Permission denied`. Usa `sudo truncate -s 0 /var/log/privado.log` o `printf "" | sudo tee /var/log/privado.log >/dev/null`.

> **Si algo falla:**
> - **`du: unrecognized option '--max-depth'` en macOS/BSD:** Usa `-d 1` (`du -hd 1 ruta`), que además funciona en GNU Linux moderno.
> - **`lsof +L1` requiere `sudo` para ver archivos de otros usuarios:** Si lo corres sin `sudo` solo verás tus propios procesos.

> **Dudas frecuentes:**
> - *¿Cómo evito para siempre que los logs llenen el disco?* Configurando **`logrotate`** con rotación diaria/por tamaño (`maxsize`, `rotate`, `compress`, `copytruncate` o `postrotate` con señal de reapertura).

#### Ejercicio verificable 2
Si un disco marca 100 % lleno en `df -h`, pero `du -sh /` muestra 30 GB menos porque alguien usó `rm` sobre un log gigante abierto por NGINX, ¿qué comando revela qué proceso sigue reteniendo ese archivo eliminado?

**Respuesta esperada:** lsof +L1|sudo lsof +L1
</details>

### Tema 3: Volúmenes dinámicos con LVM (`PV`, `VG`, `LV`) y extensión en caliente · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar las tres capas del modelo **LVM** (*Physical Volume*, *Volume Group*, *Logical Volume*);
- distinguir ventajas prácticas de LVM frente a particiones rígidas tradicionales (`fdisk`/`parted`);
- describir la secuencia exacta para extender un volumen lógico y su sistema de archivos **en caliente** sin desmontar.

> **Antes de seguir:** En particiones clásicas fijas, si `/var` se queda pequeño y al lado hay otra partición, mover fronteras exige paradas de servicio riesgosas. **LVM** (*Logical Volume Manager*) añade una capa de abstracción elástica entre los discos físicos y tus sistemas de archivos.

> **Problema real:** Configuraste un servidor de base de datos con `100 GB` en `/var/lib/postgresql`. Seis meses después crece al 95 %, añades un nuevo disco de `200 GB` en la nube o hipervisor, pero con particiones fijas no puedes unir el disco nuevo a `/var/lib/postgresql` sin copiar todo fuera y reiniciar el servicio.

> **Modelo mental:** LVM funciona como convertir bloques físicos de Lego en piscinas de espacio moldeables. Primero registras tus discos o particiones crudas como ladrillos base (**`PV` — Physical Volume**). Luego juntas uno o más `PV` dentro de un único depósito grande (**`VG` — Volume Group**). Finalmente cortas desde ese depósito volúmenes flexibles listos para formatear (**`LV` — Logical Volume**). Si mañana añades otro disco físico al `VG`, puedes estirar cualquier `LV` al instante sin reiniciar.

#### Cómo funciona

```mermaid
flowchart LR
  D1["/dev/sdb (100 GB) -> pvcreate"] --> VG["Volume Group: vg_datos (300 GB total)"]
  D2["/dev/sdc (200 GB) -> pvcreate"] --> VG
  VG -->|"lvcreate"| LV1["Logical Volume: lv_pg (/var/lib/postgresql)"]
  VG -->|"lvcreate"| LV2["Logical Volume: lv_logs (/var/log)"]
```

1. **Tres capas (`PV` -> `VG` -> `LV`):** `pvcreate /dev/sdb` prepara discos físicos; `vgcreate vg_datos /dev/sdb` crea el pool combinado; `lvcreate -L 80G -n lv_pg vg_datos` recorta el volumen lógico que formateas con `mkfs.ext4` o `mkfs.xfs`.
2. **Extensión en caliente (`lvextend -r`):** Cuando agregas capacidad (`vgextend vg_datos /dev/sdc`), ejecutar `lvextend -r -L +100G /dev/vg_datos/lv_pg` agranda **tanto el volumen lógico como el sistema de archivos** (`-r`, `--resizefs`) en una sola orden mientras el servicio sigue activo.
3. **Snapshots LVM:** Permite congelar una vista instantánea consistente (*copy-on-write*) de un volumen lógico para tomar backups coherentes sin detener lecturas normales.

#### Glosario del tema
- **LVM (Logical Volume Manager):** Gestor de volúmenes del kernel Linux que desacopla los sistemas de archivos lógicos de la geometría fija de los discos físicos.
- **`PV`, `VG`, `LV`:** Las tres capas jerárquicas de LVM: *Physical Volume* (discos/particiones base), *Volume Group* (almacén agrupado) y *Logical Volume* (dispositivos lógicos formateables y redimensionables).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m5` · Archivo/entorno terminal en `~/labs/linux/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/linux/m5` · Ejecución: `lsblk -f`.

Revisa el flujo completo de creación, inspección y extensión en caliente en un servidor Linux con LVM (inspecciona primero con comandos de solo lectura si estás en tu máquina local):

```bash
lsblk -f
command -v pvs >/dev/null 2>&1 && sudo pvs || echo "LVM (lvm2) listo para usar en hosts Linux con discos dedicados"
```

Flujo estándar en un host Linux al añadir un disco `/dev/sdc` para ampliar `/var/lib/postgresql` sin downtime:

```bash
# 1. Crear disco físico LVM y sumarlo al Volume Group existente:
# sudo pvcreate /dev/sdc
# sudo vgextend vg_datos /dev/sdc

# 2. Inspeccionar espacio libre disponible en el VG:
# sudo vgs

# 3. Extender el LV y el sistema de archivos (-r) en un solo paso en caliente:
# sudo lvextend -r -l +100%FREE /dev/vg_datos/lv_pg
# df -h /var/lib/postgresql
```

> **Salida esperada:** `lsblk -f` muestra la topología actual de dispositivos de bloque, puntos de montaje y sistemas de archivos (`ext4`, `xfs`, `LVM2_member`). En un entorno con LVM, `vgs` confirma los gigabytes libres sumados y `lvextend -r` refleja inmediatamente el nuevo tamaño en `df -h`.

> **Trampa común:** Ejecutar `lvextend -L +50G ...` **olvidando la bandera `-r` (`--resizefs`)**: el volumen lógico crece en `lvs`, pero el sistema de archivos `ext4`/`xfs` interior sigue viendo el tamaño antiguo hasta que corras `resize2fs` o `xfs_growfs` (o uses `-r` desde el principio).

> **Si algo falla:**
> - **Intentas encoger un sistema de archivos `xfs`:** Atención crítica: `ext4` soporta reducirse desmontado, pero **`XFS` no soporta reducirse jamás**, solo crecer. Asigna tamaños iniciales conservadores en LVM y amplía bajo demanda.
> - **No ves un disco recién ampliado en la nube dentro de `lsblk`:** Reescanea el bus o usa `growpart` si agrandaste un disco virtual existente antes de `pvresize`.

> **Dudas frecuentes:**
> - *¿Por qué usar `lvextend -r` en vez de recordar `resize2fs` vs `xfs_growfs`?* Porque la bandera `-r` detecta automáticamente qué sistema de archivos vive dentro del `LV` y llama a la herramienta correcta por ti.

#### Ejercicio verificable 3
Dentro de LVM, ¿qué bandera clave añades a `lvextend` para que redimensione automáticamente el sistema de archivos interno (`ext4` o `xfs`) además del volumen lógico?

**Respuesta esperada:** -r|--resizefs
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Consolida tu capacidad de diagnóstico en almacenamiento Linux:
1. Ejecuta `df -h` y `df -i` y anota qué partición tiene mayor porcentaje de bloques usados y cuál tiene mayor porcentaje de inodos usados.
2. Verifica con `du -hd 1` (o `-d 1`) qué carpeta ocupa más dentro de tu directorio de trabajo actual, ordenando de mayor a menor con `sort -hr`.
3. Explica en tus notas la secuencia exacta de tres capas `pvcreate -> vgcreate -> lvcreate` y por qué `lvextend -r` evita desincronización entre `LV` y `ext4`/`xfs`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Diagnóstico completo de capacidad en disco/inodos y esquema de crecimiento dinámico con LVM* en `~/labs/linux/m5`. En el [Módulo 6: Redes y SSH](/curso/linux/6) tomarás exactamente esta base para construir **Redes en Linux, SSH seguro, firewall y diagnóstico TCP**.
