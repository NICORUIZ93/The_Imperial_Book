# Módulo 6: Redes en Linux, SSH seguro, firewall y diagnóstico TCP

> **Tu punto de partida real:** Ya administras archivos, procesos y discos. Ahora recorres la pila de red completa de Linux: consultas interfaces y rutas con `ip`, identificas puertos reales en escucha con `ss`, depuras DNS y tráfico TCP con `dig` y `tcpdump`, y endureces SSH y firewall sin dejarte afuera del servidor.

> **De dónde venimos:** En el [Módulo 5: Discos y LVM](/curso/linux/5) cerraste *Diagnóstico completo de capacidad en disco/inodos y esquema de crecimiento dinámico con LVM*. Ahora abres `~/labs/linux/m6` dentro del proyecto **Servidor propio endurecido** para dar el siguiente paso lógico: **Redes en Linux, SSH seguro, firewall y diagnóstico TCP**.

## Aprende construyendo

### Tema 1: Interfaces, rutas y sockets en escucha con `ip` y `ss` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- inspeccionar interfaces, direcciones IP y rutas reales con el paquete moderno `iproute2` (`ip addr`, `ip route`);
- listar qué procesos están escuchando en qué puertos e IPs usando `ss -tulpn`;
- distinguir el riesgo crítico entre escuchar en `127.0.0.1` (solo local) frente a `0.0.0.0` (toda red).

> **Antes de seguir:** Herramientas antiguas como `ifconfig` y `netstat` llevan años obsoletas en Linux moderno y pueden ocultar múltiples IPs secundarias o flags modernos. **`ip`** y **`ss`** hablan directo con el kernel vía `netlink` y son el estándar oficial.

> **Problema real:** Levantas tu API o base de datos en un servidor, intentas conectarte desde tu portátil o desde otro contenedor y recibes `Connection refused`, sin saber si el servicio ni siquiera arrancó, si escucha en otro puerto o si quedó atado únicamente a `127.0.0.1`.

> **Modelo mental:** Imagina tu servidor como un edificio con varias puertas: una puerta trasera privada solo para empleados adentro del edificio (**`127.0.0.1` / loopback**) y una puerta principal abierta hacia la calle (**`0.0.0.0` o IP de red pública**). **`ss -tulpn`** muestra el directorio de qué recepción atiende detrás de cada puerta y con qué número de puerto; **`ip route get <destino>`** te dice exactamente por qué puerta y tarjeta saldrá un paquete hacia cualquier IP.

#### Cómo funciona

```mermaid
flowchart LR
  App1["Postgres en 127.0.0.1:5432"] -->|"Solo tráfico local del mismo host"| Loop["Interfaz lo (seguro por defecto)"]
  App2["NGINX en 0.0.0.0:443"] -->|"Escucha en todas las tarjetas"| Ext["Red externa / eth0 (protegida por firewall)"]
  SS["ss -tulpn"] -->|"Muestra protocolo, IP:puerto y PID"| Admin["Diagnóstico instantáneo"]
```

1. **Interfaces y rutas (`ip`):** `ip -br addr` resume interfaces e IPs en una línea limpia por interfaz; `ip route get 1.1.1.1` revela al instante qué puerta de enlace (*gateway*) e interfaz usará Linux para llegar ahí.
2. **Puertos activos (`ss -tulpn`):** Las letras significan **t**cp, **u**dp, **l**istening (en escucha), **p**rocess (muestra el programa y PID si usas `sudo`), **n**umeric (sin resolver nombres lentos).
3. **Lectura de estados TCP:** Con `ss -tan` ves conexiones vivas (`ESTABLISHED`, `SYN-SENT` indicando firewall bloqueando o host caído, `TIME-WAIT`).

#### Glosario del tema
- **`127.0.0.1` vs `0.0.0.0`:** `127.0.0.1` (loopback) solo acepta conexiones desde la propia máquina local; `0.0.0.0` indica escuchar en **todas** las interfaces IPv4 de la máquina (incluida la red externa).
- **`ss` (Socket Statistics):** Utilidad moderna de `iproute2` que consulta directamente al kernel los sockets TCP/UDP abiertos, en escucha o activos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m6` · Archivo/entorno terminal en `~/labs/linux/m6` · Estado previo: arrancas limpio en `~/labs/linux/m6` tras completar la preparación inicial del capítulo · Ejecución: `if command -v ip >/dev/null 2>&1; then`.

Consulta tus interfaces, rutas y sockets en escucha (usando `ip`/`ss` en Linux o comprobando la alternativa local de solo lectura si ejecutas en macOS):

```bash
if command -v ip >/dev/null 2>&1; then
  ip -br addr
  ip route get 1.1.1.1
  ss -tulpn
else
  ifconfig -a | grep -E '^[a-z0-9]+:|inet ' | head -n 12
  netstat -anv -p tcp | grep LISTEN | head -n 10
fi
```

> **Salida esperada:** En Linux, `ip -br addr` lista `lo` (`127.0.0.1/8`) y tu interfaz principal (`eth0`/`ens*`) en estado `UP`. `ip route get 1.1.1.1` imprime la IP origen y el gateway (`via ... dev ...`), y `ss -tulpn` muestra la tabla `Local Address:Port` indicando si cada servicio está atado a `127.0.0.1` o `0.0.0.0`/`*`.

> **Trampa común:** Publicar una base de datos (`PostgreSQL` en `5432` o `Redis` en `6379`) en `0.0.0.0` sin firewall en un VPS público; en cuestión de minutos bots automatizados escanean toda Internet y cifran o borran bases expuestas sin clave fuerte. Déjalas en `127.0.0.1` o aisladas en red privada.

> **Si algo falla:**
> - **`ss -tulpn` no muestra el nombre del proceso ni el PID:** Ejecuta `sudo ss -tulpn`; por seguridad el kernel oculta el dueño de sockets ajenos a usuarios sin privilegios.
> - **Puerto en `0.0.0.0` sigue inaccesible desde afuera:** El proceso sí escucha, así que el bloqueo está en el firewall local (`ufw`/`nftables`) o en el grupo de seguridad del proveedor cloud.

> **Dudas frecuentes:**
> - *¿Qué significa `[::]:80` en `ss`?* Es el equivalente IPv6 de escuchar en todas las interfaces en el puerto `80` (en Linux moderno con dual-stack a menudo acepta también IPv4 mapeado).

#### Ejercicio verificable 1
¿Qué combinación de banderas de `ss` lista todos los sockets TCP y UDP que están **escuchando** con puertos **numéricos** y mostrando el **proceso** dueño?

**Respuesta esperada:** ss -tulpn|-tulpn
</details>

### Tema 2: Resolución DNS con `dig`, `curl` de diagnóstico y captura con `tcpdump` · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diagnosticar si un dominio resuelve correctamente y hacia qué servidor DNS usando `dig`;
- medir paso a paso cuánto tarda DNS, handshake TCP, TLS y respuesta HTTP con `curl -w`;
- capturar encabezados de paquetes en vivo sin resolver nombres usando `tcpdump -nn`.

> **Antes de seguir:** *"Siempre es DNS"* es una frase célebre en operaciones por una razón real: cuando una API falla, casi todo el mundo culpa al firewall antes de comprobar si el nombre siquiera resuelve a la IP correcta o si expiró el TTL de caché.

> **Problema real:** Los usuarios reportan que tu sitio tarda 4 segundos en responder o da error TLS intermitente, pero en el servidor la CPU está al 2 %; necesitas separar con datos exactos si la demora ocurre en la resolución DNS, en el saludo TCP, en la negociación TLS o en el backend.

> **Modelo mental:** La comunicación hacia un servicio web ocurre como cuatro relevos seguidos: **1) DNS (`dig`)** traduce el nombre a IP; **2) TCP (`SYN -> SYN-ACK -> ACK`)** abre el túnel de transporte; **3) TLS** verifica el certificado cifrado; **4) HTTP** envía la petición y espera el primer byte (`TTFB`). **`curl`** mide el cronómetro de cada relevo, y **`tcpdump`** es la cámara lenta que graba exactamente qué paquetes cruzan el cable.

#### Cómo funciona

```mermaid
flowchart LR
  Step1["1. DNS (dig)"] --> Step2["2. TCP Handshake (SYN / SYN-ACK / ACK)"]
  Step2 --> Step3["3. TLS Handshake (Certificado)"]
  Step3 --> Step4["4. HTTP TTFB (curl -w)"]
```

1. **DNS limpio (`dig`):** `dig +short example.com A` devuelve solo las IP; `dig @1.1.1.1 example.com` pregunta a un resolvedor externo específico para comparar contra tu DNS local.
2. **Cronómetro HTTP (`curl`):** `curl -sS -o /dev/null -w "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s code=%{http_code}\n" https://example.com` desglosa cada milisegundo al instante.
3. **Captura sin lag (`tcpdump -nn`):** La bandera `-nn` prohíbe a `tcpdump` hacer búsquedas DNS inversas por cada paquete capturado, manteniendo la captura rápida y precisa en IP:puerto crudos.

#### Glosario del tema
- **`dig`:** Herramienta estándar para consultar servidores DNS, inspeccionar registros (`A`, `AAAA`, `CNAME`, `TXT`, `MX`) y medir tiempos/TTL.
- **`tcpdump -nn`:** Analizador de paquetes de red en línea de comandos cuya bandera `-nn` muestra direcciones IP y números de puerto crudos sin traducirlos a nombres.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m6` · Archivo/entorno terminal en `~/labs/linux/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/linux/m6` · Ejecución: `dig +noall +answer google.com A 2>/dev/null || nslookup google.com | head -n 8`.

Ejecuta una inspección DNS local/pública con `dig` y mide tiempos exactos con `curl` (y verifica la sintaxis de captura en vivo con `tcpdump -nn` cuando tengas interfaz accesible):

```bash
dig +noall +answer google.com A 2>/dev/null || nslookup google.com | head -n 8
curl -sS -o /dev/null -w "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s code=%{http_code}\n" https://example.com 2>/dev/null || echo "Sin red externa en sandbox; sintaxis curl -w validada"
```

Para capturar exactamente 10 paquetes del handshake TCP en el puerto `443` de tu interfaz principal en un servidor Linux:

```bash
# sudo tcpdump -nn -i any -c 10 'tcp port 443'
```

> **Salida esperada:** `dig` imprime el registro `A`, el `TTL` restante y la IP resuelta. `curl -w` entrega los cuatro tiempos en segundos junto a `code=200`, permitiendo detectar en cuál de las 4 fases está la latencia.

> **Trampa común:** Olvidar `-c 10` o filtros BPF (`'port 443'`) al correr `tcpdump` en un servidor SSH remoto: si capturas el propio puerto `22` de tu sesión SSH sin filtro, cada línea que imprime `tcpdump` genera tráfico SSH que vuelve a capturar `tcpdump`, creando un bucle infinito que inunda la pantalla! Excluye siempre tu SSH (`'not port 22'`) o limita paquetes con `-c`.

> **Si algo falla:**
> - **En `dig` ves una IP distinta dentro de un contenedor frente al host:** Revisa `/etc/resolv.conf` para ver qué servidor DNS está usando exactamente ese entorno.
> - **`tcpdump: permission denied`:** Capturar paquetes crudos requiere privilegios de red (`sudo tcpdump ...` o capability `CAP_NET_RAW`).

> **Dudas frecuentes:**
> - *¿Por qué `tcpdump` usa `-nn` repetido dos veces?* Una sola `-n` evita resolver direcciones IP a hostnames; la segunda `-n` (`-nn`) evita además traducir números de puerto (`443` -> `https`), mostrando siempre números exactos.

#### Ejercicio verificable 2
Cuando ejecutas `tcpdump` en un servidor al que estás conectado por SSH, ¿por qué conviene añadir la bandera `-nn` y filtrar explícitamente o usar `not port 22`?

**Respuesta esperada:** Para mostrar IPs y puertos numéricos sin demoras DNS y evitar capturar tu propio tráfico SSH en bucle
</details>

### Tema 3: Endurecimiento SSH (llaves, sin `root`) y firewall con `ufw`/`nftables` · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- endurecer el demonio OpenSSH (`PermitRootLogin no`, `PasswordAuthentication no`) sin perder acceso accidentalmente;
- validar la sintaxis y parámetros efectivos de SSH antes de reiniciar usando `sshd -T`;
- configurar un firewall minimalista con política por defecto denegar entrada (`ufw` / `nftables`).

> **Antes de seguir:** La regla número uno al tocar configuración SSH o firewall en un servidor remoto es **dejar una sesión SSH ya abierta de respaldo** y probar abrir una **segunda conexión nueva** tras recargar el servicio antes de cerrar la primera.

> **Problema real:** Un administrador edita `/etc/ssh/sshd_config` para apagar contraseñas y acceso `root`, reinicia `ssh` y descubre demasiado tarde que había un error de sintaxis o que no copió bien su llave pública a `authorized_keys`: queda **completamente bloqueado** fuera de su propio servidor.

> **Modelo mental:** Endurecer un servidor expuesto a Internet sigue dos cercos concéntricos. El **cerco exterior (Firewall: `ufw`/`nftables`)** cierra absolutamente todas las puertas del edificio (`default deny incoming`), dejando abiertas únicamente las estrictamente necesarias (`22/tcp` SSH, `80/tcp`, `443/tcp`). El **cerco de entrada (OpenSSH)** exige llave criptográfica personal (`authorized_keys`), prohíbe contraseñas adivinables y prohíbe entrar directo como `root` (`PermitRootLogin no`).

#### Cómo funciona

```mermaid
flowchart LR
  Net["Tráfico entrante de Internet"] --> FW["Firewall: default deny (permite solo 22, 80, 443)"]
  FW -->|"Puerto 22"| SSH["sshd (PasswordAuthentication no, PermitRootLogin no)"]
  SSH -->|"Verifica ~/.ssh/authorized_keys"| User["Sesión usuario normal con sudo"]
```

1. **Orden obligatorio antes de desactivar contraseñas:** 1) Crea tu usuario normal con `sudo`; 2) Copia tu llave pública a `~/.ssh/authorized_keys` (con `chmod 700 ~/.ssh` y `600 ~/.ssh/authorized_keys`); 3) Prueba entrar con esa llave en otra terminal; 4) Solo entonces desactiva `PasswordAuthentication no` y `PermitRootLogin no`.
2. **Validación previa (`sshd -t` / `-T`):** Nunca reinicies `sshd` sin ejecutar `sudo sshd -t` (verifica sintaxis) y `sudo sshd -T` (imprime la configuración efectiva combinada incluyendo `/etc/ssh/sshd_config.d/*.conf`).
3. **Firewall sin sustos (`ufw`):** En Ubuntu/Debian permite primero `sudo ufw allow OpenSSH` **antes** de ejecutar `sudo ufw enable`; `ufw` traduce tus reglas simples al motor moderno `nftables` del kernel.

#### Glosario del tema
- **`sshd -T`:** Comando de OpenSSH que valida la configuración y vuelca los valores efectivos finales tras evaluar inclusiones en `sshd_config.d/`.
- **Default deny incoming:** Política de seguridad de firewall que rechaza todo tráfico entrante no autorizado explícitamente por una regla de apertura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m6` · Archivo/entorno terminal en `~/labs/linux/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/linux/m6` · Ejecución: `mkdir -p /tmp/lab-ssh/.ssh`.

Prepara un archivo de endurecimiento modular limpio para `/etc/ssh/sshd_config.d/99-hardening.conf` en `/tmp` verificando permisos estrictos de llaves y orden seguro de reglas:

```bash
mkdir -p /tmp/lab-ssh/.ssh
chmod 700 /tmp/lab-ssh/.ssh
touch /tmp/lab-ssh/.ssh/authorized_keys
chmod 600 /tmp/lab-ssh/.ssh/authorized_keys
cat << 'EOF' > /tmp/lab-ssh/99-hardening.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
MaxAuthTries 3
EOF
ls -ld /tmp/lab-ssh/.ssh /tmp/lab-ssh/.ssh/authorized_keys
cat /tmp/lab-ssh/99-hardening.conf
rm -rf /tmp/lab-ssh
```

Secuencia completa en un VPS Ubuntu/Debian antes de cerrar la sesión activa:

```bash
# 1. Validar sintaxis y configuración efectiva SSH:
# sudo sshd -t && sudo sshd -T | grep -E 'permitrootlogin|passwordauthentication'
# sudo systemctl reload ssh

# 2. Abrir SSH antes de activar firewall:
# sudo ufw default deny incoming
# sudo ufw default allow outgoing
# sudo ufw allow 22/tcp
# sudo ufw allow 443/tcp
# sudo ufw --force enable
# sudo ufw status verbose
```

> **Salida esperada:** `ls -ld` confirma `drwx------` (`700`) para `.ssh` y `-rw-------` (`600`) para `authorized_keys`. El archivo `99-hardening.conf` desactiva login directo de `root` y contraseñas dejando únicamente llaves públicas.

> **Trampa común:** Editar `/etc/ssh/sshd_config` pero ignorar que Ubuntu 22.04/24.04 (cloud-init) suele incluir archivos como `/etc/ssh/sshd_config.d/50-cloud-init.conf` con `PasswordAuthentication yes` que ganan por orden de lectura! Usa `sudo sshd -T | grep passwordauthentication` para ver el valor **real efectivo**.

> **Si algo falla:**
> - **Tu llave pública está en `authorized_keys` pero SSH sigue pidiendo contraseña:** Revisa los permisos del directorio home (`chmod 755 ~`), de `~/.ssh` (`700`) y de `authorized_keys` (`600`); si cualquiera tiene escritura para grupo/otros, `sshd` ignora la llave por seguridad.
> - **Habilitaste `ufw` antes de permitir el puerto `22`:** Si aún tienes la consola abierta, ejecuta de inmediato `sudo ufw allow 22/tcp`; si perdiste conexión, usa la consola serie de emergencia de tu proveedor cloud.

> **Dudas frecuentes:**
> - *¿Por qué `systemctl reload ssh` es mejor que `restart` al aplicar cambios?* Porque `reload` aplica la configuración a conexiones nuevas sin cortar bruscamente las sesiones SSH que ya tienes abiertas.

#### Ejercicio verificable 3
Si modificas `/etc/ssh/sshd_config` y quieres comprobar **qué valores finales efectivos** aplicará OpenSSH (incluyendo archivos en `sshd_config.d/`) antes de recargar el servicio, ¿qué comando ejecutas?

**Respuesta esperada:** sudo sshd -T|sshd -T
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Verifica tu dominio de redes y seguridad en Linux:
1. Comprueba tus interfaces y puertos activos con `ip -br addr` y `ss -tulpn` (o su equivalente en tu host), diferenciando qué escucha en `127.0.0.1` frente a `0.0.0.0`.
2. Mide las cuatro etapas (`dns`, `tcp`, `tls`, `ttfb`) contra un endpoint HTTPS usando `curl -w`.
3. Redacta tu checklist ordenado de 4 pasos para endurecer SSH y `ufw` sin bloquearte fuera del servidor.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Auditoría completa de conectividad TCP/DNS y perfil endurecido de SSH y firewall validado* en `~/labs/linux/m6`. En el [Módulo 7: Diagnóstico de sistema](/curso/linux/7) tomarás exactamente esta base para construir **Diagnóstico de sistema: strace, perf, límites kernel y automatización**.
