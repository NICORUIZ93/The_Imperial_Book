# Módulo 2: Almacenamiento, LVM, redes avanzadas y diagnóstico de sockets

> Administra discos sin reiniciar servicios usando LVM, domina la pila moderna `iproute2` y `ss`, y analiza tráfico real con `tcpdump` para separar fallos de red de bugs de aplicación.

## Aprende construyendo

### Tema 1: Discos, particiones, inodos y volúmenes lógicos (LVM) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diagnosticar disco lleno tanto por espacio (`df -h`) como por agotamiento de inodos (`df -i`);
- entender la jerarquía PV (Physical Volume) → VG (Volume Group) → LV (Logical Volume);
- extender un volumen lógico y su sistema de archivos en caliente sin perder datos.

> **Problema real:** el servicio falla con `No space left on device`, pero `df -h` indica apenas un 42 % de uso. Reinicias la máquina inútilmente porque el disco no está lleno en bytes: una cola rota creó millones de archivos vacíos de 0 bytes y agotó el 100 % de los inodos.

> **Modelo mental:** un sistema de archivos separa contenido (bloques de datos) de metadatos (inodos). LVM añade una capa virtual debajo del sistema de archivos para unir varios discos en una sola piscina (`VG`) y repartir volúmenes elásticos (`LV`) que crecen sin tocar tablas rígidas de particiones.

#### Cómo funciona

```mermaid
flowchart LR
  Disk["Discos (/dev/sdb, /dev/sdc)"] --> PV["Physical Volumes (PV)"]
  PV --> VG["Volume Group (VG pool)"]
  VG --> LV["Logical Volume (/dev/vg_data/lv_app)"]
  LV --> FS["ext4 / xfs montado en /var/lib/app"]
```

Recuerda también revisar procesos con archivos borrados pero aún abiertos (`lsof +L1`): hasta que el proceso no cierre el descriptor o se reinicie, el kernel no libera esos bloques.

#### Glosario del tema
- **Inodo:** estructura que almacena permisos, dueño, marcas de tiempo y punteros a los bloques de un archivo (todo excepto su nombre).
- **LVM (Logical Volume Manager):** capa del kernel que desacopla volúmenes lógicos del tamaño físico fijo de cada disco o partición.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Inspecciona capacidad real en bloques e inodos, archivos grandes y descriptores abiertos huérfanos:

```bash
# Uso por espacio e inodos en sistemas de archivos reales
df -hT -x tmpfs -x devtmpfs
df -i -x tmpfs -x devtmpfs

# Localiza los 10 directorios más pesados dentro de /var sin cruzar particiones
du -xhd2 /var | sort -hr | head -n 10

# Detecta archivos borrados que siguen ocupando espacio por estar abiertos
sudo lsof +L1 | awk 'NR==1 || $7 > 10485760'

# En LVM, para crecer un volumen +10G y redimensionar ext4/xfs en un solo paso:
# sudo lvextend -r -L +10G /dev/vg_datos/lv_app
```

> **Trampa común:** ejecutar `lvextend` sin la bandera `-r` (`--resizefs`). El volumen lógico crece, pero `df -h` sigue mostrando el tamaño viejo porque el sistema de archivos `ext4`/`xfs` interno nunca se enteró del nuevo espacio.

#### Ejercicio verificable 1
¿Qué bandera de `df` muestra el uso de metadatos/inodos en lugar de espacio en bytes?

**Respuesta esperada:** -i
</details>

### Tema 2: Pila de red Linux con `iproute2`, sockets con `ss` y resolución DNS · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- inspeccionar interfaces, rutas y vecinos ARP/NDP usando `ip` (`iproute2`);
- listar puertos en escucha y estados TCP (`LISTEN`, `TIME-WAIT`, `SYN-RECV`) con `ss`;
- depurar resolución DNS y latencias de ruta con `dig` y `resolvectl`.

> **Problema real:** tu backend no alcanza a la base de datos y alguien dice "el firewall está bloqueando". Sin distinguir si falló el DNS, si no existe ruta hacia la subred, si el servidor ni siquiera escucha en `0.0.0.0:5432` o si está en `127.0.0.1`, pierdes horas tocando reglas equivocadas.

> **Modelo mental:** diagnosticar conectividad en Linux sigue un ascensor de abajo hacia arriba: enlace e IP (`ip addr`) → enrutamiento (`ip route`) → resolución de nombres (`dig`) → socket abierto (`ss -tulpn`) → captura de paquetes (`tcpdump`).

#### Cómo funciona

```mermaid
flowchart LR
  Link["1. ip link / ip addr"] --> Route["2. ip route get &lt;ip&gt;"]
  Route --> DNS["3. dig +short host"]
  DNS --> Socket["4. ss -tulpn"]
  Socket --> Pkt["5. tcpdump puerto"]
```

Diagnosticar un fallo de conectividad recorre la pila de red de abajo hacia arriba: `ip link` e `ip -br addr` confirman interfaz activa e IP local, `ip route get <ip>` revela qué interfaz y gateway elegirá el kernel y `dig +short` verifica la resolución DNS. Después, `ss -tulpn` consulta al kernel vía `netlink` para confirmar que el servicio escuche en `0.0.0.0` y no solo en `127.0.0.1`, y `tcpdump` inspecciona los paquetes reales en tránsito. Seguir esta secuencia evita tocar reglas de firewall cuando el problema es un DNS desactualizado, una ruta ausente o un bind local.

#### Glosario del tema
- **`ss` (Socket Statistics):** reemplazo moderno y rápido de `netstat` que consulta directamente al kernel vía `netlink`.
- **Bind address (`127.0.0.1` vs `0.0.0.0`):** interfaz sobre la que escucha un socket; `127.0.0.1` rechaza todo tráfico entrante desde fuera de la propia máquina.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Ejecuta la batería de verificación de red paso a paso en consola:

```bash
# Interfaces, direcciones y rutas activas hacia una IP externa
ip -br addr
ip route get 1.1.1.1

# Sockets TCP/UDP en escucha con nombre de proceso
sudo ss -tulpn

# Conteo de conexiones TCP por estado (detectar tormentas TIME_WAIT o CLOSE_WAIT)
ss -tan | awk 'NR>1 {print $1}' | sort | uniq -c | sort -nr

# Resolución DNS autoritativa y tiempo de respuesta
dig +noall +answer +stats github.com A
```

> **Trampa común:** dejar un servicio escuchando en `127.0.0.1:8080` esperando que responda desde otro contenedor o servidor de la red. Mientras `ss -tulpn` muestre `127.0.0.1`, ninguna regla de firewall podrá hacerlo accesible externamente.

#### Ejercicio verificable 2
¿Qué comando muestra qué interfaz física e IP origen usará el kernel exactamente para enviar paquetes hacia `10.20.0.5`?

**Respuesta esperada:** ip route get 10.20.0.5
</details>

### Tema 3: Captura de paquetes con `tcpdump` y ajustes de kernel con `sysctl` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- capturar tráfico filtrado por interfaz, host y puerto con `tcpdump`;
- leer el handshake TCP de 3 vías (`SYN`, `SYN-ACK`, `ACK`) y detectar rechazos inmediatos (`RST`) o silencios;
- ajustar parámetros del kernel en `/etc/sysctl.d/` de forma persistente (como `somaxconn` o `ip_local_port_range`).

> **Problema real:** un cliente reporta errores intermitentes `Connection reset by peer` cada pocos minutos; los logs de tu app no registran el intento porque las conexiones ni siquiera llegan a aceptarse al saturarse la cola `listen backlog` del kernel.

> **Modelo mental:** cuando ves un `SYN` repetido sin respuesta, hay un paquete perdido o un firewall silencioso; cuando recibes `RST` inmediato, la máquina destino respondió que no hay nada escuchando en ese puerto o rechazó la conexión; cuando ocurre el handshake pero cierra tras X segundos, el problema está en la capa de aplicación o balanceador.

#### Cómo funciona

```mermaid
sequenceDiagram
  Cliente->>Servidor: SYN
  Note right of Servidor: Si backlog lleno o cerrado -> RST / Drop
  Servidor-->>Cliente: SYN-ACK
  Cliente->>Servidor: ACK (Conexión establecida)
```

Capturar tráfico con `tcpdump -i any -nn` permite seguir el handshake TCP desde el `SYN` inicial del cliente, respondido con `SYN-ACK` por el servidor y cerrado con `ACK` para abrir la conexión. Cuando el puerto no tiene proceso en escucha o la cola `listen backlog` del kernel se llena, el servidor contesta con `RST` inmediato o descarta el `SYN` en silencio, produciendo `Connection reset by peer` sin dejar rastro en la app. Ajustar parámetros como `net.core.somaxconn` en `/etc/sysctl.d/` y recargar con `sysctl --system` evita descartes bajo picos de tráfico.

#### Glosario del tema
- **Flag `RST`:** paquete TCP de reinicio abrupto que cierra una conexión sin cierre ordenado ni espera.
- **`sysctl`:** interfaz para leer y modificar parámetros en vivo bajo `/proc/sys/` (red, memoria virtual, descriptores).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Filtra únicamente el tráfico relevante sin inundar tu terminal y aplica un perfil básico de red persistente:

```bash
# Captura solo tráfico TCP al puerto 5432 sin resolver DNS ni puertos (-nn)
sudo tcpdump -i any -nn "tcp port 5432" -c 20

# Guardar captura para analizar en local con Wireshark
sudo tcpdump -i eth0 -nn -s 0 -w /tmp/diagnostico.pcap "host 10.0.1.20 and port 443"

# Perfil básico persistente en /etc/sysctl.d/99-server-tuning.conf
cat <<'EOF' | sudo tee /etc/sysctl.d/99-server-tuning.conf
net.core.somaxconn = 4096
net.ipv4.tcp_fin_timeout = 15
vm.swappiness = 10
EOF
sudo sysctl --system
```

> **Trampa común:** ejecutar `tcpdump` sin `-nn` durante un incidente de red. Al intentar resolver nombres DNS reversos para cada paquete, el propio `tcpdump` genera tráfico DNS adicional y retrasa enormemente la salida por pantalla.

#### Ejercicio verificable 3
¿Qué flag de `tcpdump` desactiva la resolución tanto de nombres de host como de nombres de puerto para mostrar IPs y números puros?

**Respuesta esperada:** -nn
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Ejecuta una auditoría completa en una máquina virtual o contenedor privilegiado de práctica:
- Reporta particiones con `df -hT` y `df -i` descartando `tmpfs`;
- Verifica que tu servicio escucha en el puerto esperado con `ss -tulpn`;
- Captura un handshake TCP completo con `tcpdump -nn` hacia un puerto local y verifica los flags `[S]`, `[S.]` y `[.]`.
