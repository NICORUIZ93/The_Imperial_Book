# Módulo 0: Linux y shell scripting para DevOps

> **Requisitos de este curso:** [Fundamentos](/curso/foundations). Lo que esos cursos enseñan aquí se usa sin volver a explicarlo; si algo no te suena, vuelve a su capítulo antes de seguir.

## Antes de comenzar: construye un laboratorio seguro

DevOps trabaja intensamente con Linux, incluso si tu computador usa Windows o macOS. Necesitas Git, VS Code, Docker y una shell Bash compatible. Practicaremos en contenedores y directorios locales para no generar costos ni modificar servidores reales.

#### Entorno recomendado por sistema operativo

- **Windows:** habilita **WSL2** (`wsl --install -d Ubuntu`) y ejecuta tus scripts dentro de Bash en Ubuntu; evita CMD clásico para permisos POSIX o pipes.
- **macOS:** usa **Terminal** (o iTerm2) teniendo presentes las diferencias GNU vs BSD (`sed -i ''`, `stat -f`), y usa Docker cuando necesites herramientas GNU exactas.
- **Linux (Ubuntu/Debian):** usa la terminal nativa (`bash`) y verifica pertenecer al grupo `docker` (`id -nG`) antes de lanzar contenedores.

```bash
uname -srm
git --version
docker --version
docker compose version
docker run --rm alpine:3.21 cat /etc/os-release
```

### Tema 1: Sistema de archivos y permisos (chmod/chown) · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Interpretar la notación simbólica (`-rwxr-xr--`) y octal (`754`, `600`) de permisos POSIX en Linux para propietario, grupo y otros.
- Modificar permisos con `chmod` y transferir propiedad con `chown` aplicando el principio de mínimo privilegio.
- Verificar por qué un script sin bit de ejecución (`600`) falla al invocarse directamente con `./script.sh`.

> **Problema real:** Un desarrollador aplicó `chmod -R 777` sobre el directorio de despliegues para "quitar un error de permisos" en un script. Al día siguiente, OpenSSH rechazó las claves privadas almacenadas ahí (`UNPROTECTED PRIVATE KEY FILE`) y cualquier proceso no privilegiado del servidor podía sobrescribir ejecutables de producción.

> **Modelo mental:** Cada archivo en Linux tiene tres cerraduras independientes: dueño (`u`), grupo (`g`) y resto del mundo (`o`). Cada cerradura suma tres bits: lectura (`4`), escritura (`2`) y ejecución (`1`). `754` significa simplemente `4+2+1` para el dueño, `4+1` para el grupo y `4` para los demás.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    P["-rwxr-xr-- 1 nicolas devops script.sh"]
    P --> T["Tipo de archivo: - (archivo regular, d = directorio)"]
    P --> O["Propietario: rwx (lectura+escritura+ejecución)"]
    P --> G["Grupo: r-x (lectura + ejecución)"]
    P --> OT["Otros: r-- (solo lectura)"]
    C["chmod 754 script.sh"]
    C --> C1["7 = rwx (dueño)"]
    C --> C2["5 = r-x (grupo)"]
    C --> C3["4 = r-- (otros)"]
```

Inspeccionar `script.sh` con `ls -l` revela el tipo (`-` archivo regular, `d` directorio) y los nueve bits que gobiernan tres cerraduras sobre su inodo: **propietario** (`nicolas`), **grupo** (`devops`) y **otros**. Al ejecutar `chmod 754 script.sh`, cada dígito suma lectura (`4`), escritura (`2`) y ejecución (`1`) para fijar `rwx`, `r-x` y `r--`, mientras `chown` controla la titularidad. Así se habilita `./script.sh` bajo mínimo privilegio sin caer en `chmod 777`, evitando que procesos ajenos alteren scripts o que OpenSSH rechace claves expuestas.

#### Glosario del tema

- **Notación octal (`chmod 754`):** Representación numérica de permisos donde cada dígito suma lectura (`4`), escritura (`2`) y ejecución (`1`) para dueño, grupo y otros.
- **Bit de ejecución (`x`):** En archivos permite ejecutarlos como programa o script; en directorios permite atravesarlos (`cd`) y acceder a sus inodos internos.
- **`chown`:** Comando que cambia el usuario propietario y/o el grupo dueño de un archivo o directorio (`chown usuario:grupo archivo`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo0/permisos && cd academia-devops/src/modulo0/permisos
```

Crea el archivo `script.sh`:

```bash
#!/bin/bash
echo "hola desde script.sh"
```

```bash
docker run --rm -v "$(pwd)":/work -w /work alpine sh -c \
  'ls -l script.sh; chmod 600 script.sh; ls -l script.sh; chmod 754 script.sh; ls -l script.sh'
```

```bash
docker run --rm -v "$(pwd)":/work -w /work alpine sh -c \
  'chmod 600 script.sh; ls -l script.sh; ./script.sh; echo "codigo de salida: $?"'
```

> **Trampa común:** Usar `chmod 777` como atajo cuando aparece `Permission denied`, o confundir el permiso de lectura en un directorio (`r`, listar nombres) con el de ejecución (`x`, entrar al directorio y abrir archivos por ruta).

#### Ejercicio verificable 1
Al ejecutar el último comando del laboratorio (`chmod 600 script.sh; ... ./script.sh`), ¿por qué falla `./script.sh` aunque el usuario actual sea el propietario del archivo y qué permiso mínimo debes añadirle para que solo el propietario pueda ejecutarlo?

**Respuesta esperada:** Falla con `Permission denied` (código de salida `126`) porque `600` (`rw-------`) no incluye el bit de ejecución `x`. Para que solo el propietario pueda leerlo, editarlo y ejecutarlo, el permiso mínimo adecuado es `700` (`chmod u+x script.sh` o `chmod 700 script.sh`).

</details>

### Tema 2: Procesos, señales y jobs en segundo plano · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Identificar el PID de un proceso (`$$`, `$!`) y controlar tareas en segundo plano (`&`, `jobs`, `wait`).
- Diferenciar `SIGTERM` (apagado ordenado capturable con `trap`) de `SIGKILL` (`kill -9`, terminación inmediata por el kernel).
- Implementar un manejador `trap ... TERM` en Bash para cerrar recursos limpiamente antes de salir.

> **Problema real:** Un script de mantenimiento era detenido en despliegues con `kill -9` en lugar de `SIGTERM`. Al cortarlo abruptamente a mitad de una escritura, dejaba archivos temporales corruptos y bloqueos (`lockfile`) huérfanos que impedían arrancar la siguiente ejecución.

> **Modelo mental:** `SIGTERM` es tocar la puerta y pedir al proceso que guarde su trabajo y salga (puede capturarla con `trap` y cerrar conexiones); `SIGKILL` es cortar la electricidad directamente desde el kernel: el proceso no tiene oportunidad de ejecutar una sola línea de limpieza.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    K1["kill &lt;pid&gt;"] --> S1["SIGTERM"] --> R1["el proceso puede capturarla y cerrar ordenadamente"]
    K2["kill -9 &lt;pid&gt;"] --> S2["SIGKILL"] --> R2["el kernel termina el proceso, sin oportunidad de limpieza"]
    K3["comando &"] --> R3["proceso lanzado en segundo plano, terminal libre"]
    K4["jobs"] --> R4["lista procesos en segundo plano de esta sesión"]
```

Lanzar un proceso con `comando &` lo mueve a segundo plano devolviendo el control de la terminal y guardando su PID en `$!`, lo que permite listarlo luego con `jobs` o esperarlo con `wait`. Para detenerlo, `kill <pid>` envía `SIGTERM` (señal `15`), que el script puede interceptar mediante `trap ... TERM` para cerrar recursos ordenadamente; en cambio, `kill -9 <pid>` entrega `SIGKILL` al kernel para destruirlo al instante sin limpieza. Reservar `SIGKILL` solo para procesos bloqueados evita archivos temporales corruptos y `lockfile` huérfanos.

#### Glosario del tema

- **PID (*Process ID*):** Número entero único que asigna el kernel a cada proceso activo (`$$` en el script actual, `$!` para el último proceso lanzado en segundo plano).
- **`SIGTERM` (señal 15):** Señal por defecto de `kill <pid>` que solicita una terminación ordenada y puede ser interceptada por el proceso.
- **`SIGKILL` (señal 9):** Señal no capturable ni ignorable con la que el kernel termina un proceso de inmediato sin limpieza previa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo0/procesos && cd academia-devops/src/modulo0/procesos
```

Crea el archivo `tarea-larga.sh`:

```bash
#!/bin/bash
trap 'echo "recibi SIGTERM, cerrando ordenadamente"; exit 0' TERM
echo "trabajando... PID: $$"
sleep 300
```

```bash
chmod +x tarea-larga.sh
```

```bash
docker run --rm -v "$(pwd)":/work -w /work alpine sh -c './tarea-larga.sh & sleep 1; kill -TERM $!; wait'
```

> **Trampa común:** Acostumbrarse a usar `kill -9` como primera opción en lugar de intentar primero `kill -TERM`, o olvidar que en Bash un `trap` no interrumpe un `sleep 300` en primer plano hasta que termina (a menos que se lance `sleep 300 & wait $!` en shells donde el hijo bloquea).

#### Ejercicio verificable 2
Si cambias `kill -TERM $!` por `kill -9 $!` en el comando de prueba de `tarea-larga.sh`, ¿aparecerá el mensaje `"recibi SIGTERM, cerrando ordenadamente"`? ¿Por qué?

**Respuesta esperada:** No aparecerá, porque `kill -9` envía `SIGKILL`, que el kernel ejecuta de inmediato sin entregar la señal al proceso ni permitir que corra el `trap`.

</details>

### Tema 3: Pipes, redirección y filtros (grep, awk, sed) · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Componer tuberías (*pipes* `|`) conectando `grep`, `awk`, `sort` y `uniq -c` para analizar logs estructurados en una sola línea.
- Distinguir la redirección de sobrescritura (`>`), anexado (`>>`) y captura de errores (`2>`, `2>&1`) para no perder datos existentes.
- Extraer columnas y resumir frecuencias de errores directamente desde la terminal sin escribir programas pesados.

> **Problema real:** Durante una caída en producción con un log de 4 GB, un operador intentó abrir el archivo en un editor y agotó la RAM del servidor; luego, al guardar el filtro de errores, usó `>` en lugar de `>>` sobre el archivo de auditoría histórico y borró todos los registros del día anterior.

> **Modelo mental:** Los *pipes* (`|`) convierten comandos pequeños en una línea de ensamblaje en flujo continuo: cada herramienta lee líneas por `stdin`, hace una sola tarea (filtrar con `grep`, cortar columnas con `awk`, ordenar con `sort`, contar con `uniq -c`) y entrega el resultado por `stdout` al siguiente eslabón sin cargar todo en memoria.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["cat app.log"] -->|lee el archivo completo| B["grep &quot;ERROR&quot;"]
    B -->|filtra líneas con &quot;ERROR&quot;| C["awk '{print $1}'"]
    C -->|extrae 1ra columna| D["sort"]
    D -->|ordena| E["uniq -c"]
    E -->|cuenta ocurrencias únicas| F["resultado"]
```

1. Las líneas crudas de `app.log` pasan por `stdout` a través de tuberías (`|`) hacia `grep "ERROR"`, que descarta el ruido, y `awk '{print $1}'`, que extrae solo la columna clave sin cargar el archivo entero en RAM.
2. Esa salida filtrada entra en `sort`, paso indispensable para juntar las entradas idénticas antes de que `uniq -c` cuente sus ocurrencias adyacentes.
3. El resultado entrega frecuencias exactas de fallos en segundos y, si lo guardas con `>>` en vez de `>`, conservas el historial sin truncar logs previos ni saturar la memoria.

#### Glosario del tema

- **Pipe (`|`):** Conector del shell que redirige la salida estándar (`stdout`) de un comando a la entrada estándar (`stdin`) del siguiente.
- **Redirección (`>` vs `>>`):** `>` trunca y sobrescribe el archivo destino desde cero; `>>` añade las líneas nuevas al final conservando el contenido previo.
- **Filtro Unix (`grep`, `awk`, `sed`):** Utilidades de procesamiento de texto en flujo: `grep` busca patrones, `awk` extrae y opera sobre columnas, y `sed` transforma líneas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo0/filtros && cd academia-devops/src/modulo0/filtros
```

Crea el archivo `app.log`:

```text
2026-01-01T10:00:00 INFO inicio
2026-01-01T10:00:05 ERROR conexion
2026-01-01T10:00:06 ERROR timeout
2026-01-01T10:00:10 INFO reintento
2026-01-01T10:00:11 ERROR timeout
```

```bash
docker run --rm -v "$(pwd)":/work -w /work alpine sh -c \
  "grep ERROR app.log | awk '{print \$3}' | sort | uniq -c"
```

> **Trampa común:** Usar `uniq -c` sin haber pasado antes por `sort` (`uniq` solo agrupa líneas **adyacentes** iguales, por lo que deja duplicados separados), o usar comillas dobles en `awk "{print $3}"` sin escapar `\$3`, haciendo que el shell expanda `$3` como vacío antes de invocar `awk`.

#### Ejercicio verificable 3
Sobre el archivo `app.log` de este tema, ¿qué salida exacta produce `grep ERROR app.log | awk '{print $3}' | sort | uniq -c` y por qué es indispensable `sort` antes de `uniq -c`?

**Respuesta esperada:** Produce `1 conexion` y `2 timeout`. `sort` es indispensable porque `uniq -c` solo colapsa líneas repetidas que estén consecutivas; si apareciera otro `conexion` al final del log sin ordenar, `uniq -c` lo contaría como un grupo separado.

</details>

### Tema 4: Variables de entorno y scripts bash robustos (set -euo pipefail) · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Proteger scripts Bash con `set -euo pipefail` para detener la ejecución ante errores, variables no definidas o fallos dentro de un pipe.
- Definir valores por defecto seguros para variables de entorno con expansión de parámetros (`${VAR:-default}`).
- Comprobar la idempotencia básica de un script de preparación ejecutándolo varias veces seguidas sin errores.

> **Problema real:** Un script de limpieza de despliegues contenía `rm -rf "$BUILD_DIR/"*` sin `set -u`. En un runner donde `BUILD_DIR` no estaba exportada, Bash la expandió a cadena vacía y ejecutó `rm -rf /*`, destruyendo el sistema de archivos del agente de CI.

> **Modelo mental:** Por defecto Bash es permisivo: si un comando falla o una variable está vacía, sigue adelante como si nada. `set -euo pipefail` activa tres frenos de emergencia: `-e` frena al primer fallo, `-u` prohíbe variables sin definir y `-o pipefail` impide que un error en el primer comando de un pipe quede oculto por el éxito del último.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    S["#!/bin/bash<br/>set -euo pipefail"]
    S --> E["e: el script se detiene en el primer comando que falle"]
    S --> U["u: falla si usas una variable no definida"]
    S --> P["pipefail: un pipe falla si CUALQUIER comando de la cadena falla"]
```

Incluir `set -euo pipefail` justo debajo de `#!/bin/bash` reemplaza el modo permisivo de Bash antes de ejecutar una sola instrucción. La bandera `-e` detiene el script al primer código de salida distinto de `0`, `-u` aborta con `unbound variable` si se expande una variable sin definir (obligando a usar valores seguros como `${ENTORNO:-desarrollo}`) y `-o pipefail` propaga errores desde cualquier tramo de un pipe. Así el script falla rápido y de forma predecible, evitando desastres como expandir una variable vacía dentro de `rm -rf`.

#### Glosario del tema

- **`set -euo pipefail`:** Modo estricto de Bash que aborta ante códigos de salida distintos de cero (`-e`), variables indefinidas (`-u`) y errores en cualquier etapa de un pipe (`-o pipefail`).
- **Expansión con valor por defecto (`${VAR:-valor}`):** Sintaxis POSIX que sustituye `valor` cuando `VAR` no existe o está vacía, compatible con `set -u`.
- **Idempotencia de script:** Capacidad de ejecutar el mismo script repetidas veces (por ejemplo con `mkdir -p`) obteniendo el mismo resultado sin fallar si los artefactos ya existen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo0/robusto && cd academia-devops/src/modulo0/robusto
```

Crea el archivo `preparar.sh`:

```bash
#!/bin/bash
set -euo pipefail
ENTORNO="${ENTORNO:-desarrollo}"
echo "Entorno: $ENTORNO"
mkdir -p salida
echo "preparando..." | tee -a salida/log.txt >/dev/null
```

```bash
chmod +x preparar.sh
```

```bash
docker run --rm -v "$(pwd)":/work -w /work bash:5 sh -c './preparar.sh && ./preparar.sh && echo "AMBAS EJECUCIONES OK"'
```

> **Trampa común:** Ejecutar un script que usa `set -o pipefail` con `/bin/sh` (Dash o Ash) en lugar de `bash`, lo que provoca un error de sintaxis porque `pipefail` no existía en shells POSIX antiguos, o olvidar que `grep` sin coincidencias devuelve código `1` y aborta el script bajo `set -e`.

#### Ejercicio verificable 4
En `preparar.sh`, si eliminas `:-desarrollo` y dejas `ENTORNO="$ENTORNO"` sin exportar `ENTORNO` en el entorno, ¿qué ocurre al ejecutar `./preparar.sh` y qué opción exacta de `set -euo pipefail` provoca ese comportamiento?

**Respuesta esperada:** El script aborta inmediatamente con un error de tipo `ENTORNO: unbound variable` antes de crear el directorio `salida`, gracias a la opción `-u` (`nounset`).

</details>

### Tema 5: Cron y tareas programadas · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Escribir y leer expresiones `crontab` de cinco campos (minuto, hora, día del mes, mes y día de la semana).
- Diagnosticar por qué un script que funciona en tu terminal interactiva falla al ejecutarse bajo `cron` debido a su `PATH` y entorno mínimos.
- Verificar una tarea programada de forma aislada dentro de un contenedor Alpine con `crond`.

> **Problema real:** Un ingeniero programó un respaldo nocturno en `crontab` que invocaba `aws s3 cp` y escribía en `./backup.sql`. Al probarlo manualmente funcionaba, pero bajo `cron` falló silenciosamente durante tres semanas porque `/usr/local/bin` no estaba en el `PATH` mínimo de `cron` y la salida de error no se redirigía a ningún log.

> **Modelo mental:** `cron` ejecuta tus comandos en una habitación vacía: no carga tu `.bashrc`, usa un `PATH` mínimo (`/usr/bin:/bin`) y arranca en tu `$HOME`, no en la carpeta del proyecto. Por eso toda tarea de `cron` debe usar rutas absolutas, fijar su entorno y registrar tanto `stdout` como `stderr`.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    C["*/5 * * * * /ruta/script.sh"]
    C --> M["minuto (0-59, */5 = cada 5 minutos)"]
    C --> H["hora (0-23)"]
    C --> D["día del mes (1-31)"]
    C --> MO["mes (1-12)"]
    C --> W["día de la semana (0-6, 0=domingo)"]
```

Cada minuto, el demonio `crond` compara el reloj del sistema contra los cinco campos de cada entrada en `crontab`: minuto (`0-59`, donde `*/5` equivale a cada 5 minutos), hora (`0-23`), día del mes (`1-31`), mes (`1-12`) y día de la semana (`0-6`). Cuando todos coinciden, lanza `/ruta/script.sh` desde `$HOME` con un `PATH` mínimo (`/usr/bin:/bin`) y sin cargar `.bashrc`. Por eso fijar rutas absolutas y redirigir `stderr` (`2>&1`) garantiza salidas auditables y evita tareas que fallan en silencio fuera de tu terminal interactiva.

#### Glosario del tema

- **`crontab`:** Tabla de programación por usuario donde cada línea combina cinco campos temporales con el comando absoluto a ejecutar.
- **Demonio `crond`:** Servicio residente que despierta cada minuto, evalúa las tablas `crontab` activas y lanza los comandos cuya expresión coincide.
- **Entorno mínimo de cron:** Conjunto reducido de variables (`PATH`, `HOME`, `SHELL`) con el que `cron` lanza tareas, omitiendo perfiles interactivos del usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo0/cron && cd academia-devops/src/modulo0/cron
```

Crea el archivo `tarea.sh`:

```bash
#!/bin/bash
set -euo pipefail
echo "$(date -u +%FT%TZ) tarea ejecutada" >> /work/tarea.log
```

```bash
chmod +x tarea.sh
echo "*/1 * * * * /work/tarea.sh" > mi-crontab
```

```bash
docker run --rm -v "$(pwd)":/work -w /work alpine sh -c \
  "crontab /work/mi-crontab && crond -f -l 2 & sleep 65; cat /work/tarea.log; kill %1"
```

> **Trampa común:** Usar rutas relativas (como `./tarea.sh` o `>> tarea.log`) dentro de una entrada de `crontab`, olvidar el salto de línea final en el archivo crontab o no redirigir `stderr` (`2>&1`), perdiendo los mensajes de error cuando algo falla a las 3:00 a. m.

#### Ejercicio verificable 5
¿Qué expresión `crontab` ejecutaría `/work/tarea.sh` todos los lunes a viernes a las 02:30 y por qué el script de este tema escribe en `/work/tarea.log` en lugar de `tarea.log`?

**Respuesta esperada:** La expresión es `30 2 * * 1-5 /work/tarea.sh`. Usa la ruta absoluta `/work/tarea.log` porque `cron` ejecuta el trabajo desde `$HOME` (no desde `/work`), de modo que una ruta relativa escribiría el log en un directorio distinto al esperado.

</details>

### Tema 6: Hardening básico — SSH sin contraseña, firewalls, SELinux/AppArmor · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Generar un par de claves SSH modernas (`ed25519`) e instalar la clave pública en `authorized_keys` con permisos estrictos (`600`).
- Aplicar defensa en profundidad combinando autenticación SSH por clave (deshabilitando contraseñas), firewall de red (`ufw`/`iptables`) y control de acceso obligatorio (AppArmor/SELinux).
- Explicar qué protege AppArmor/SELinux incluso cuando un servicio comprometido tiene permisos POSIX válidos.

> **Problema real:** Un servidor recién creado quedó expuesto en el puerto 22 con `PasswordAuthentication yes`. En menos de cuatro horas recibió miles de intentos de fuerza bruta y un usuario de pruebas con contraseña débil fue comprometido, permitiendo acceso lateral al resto de la red interna.

> **Modelo mental:** El hardening funciona por capas concéntricas (defensa en profundidad): las claves SSH cierran el acceso por fuerza bruta, el firewall cierra los puertos innecesarios desde la red y AppArmor/SELinux encierran a cada proceso en un perfil estricto del kernel aunque sea vulnerado.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    L1["Capa 1: Autenticación SSH por clave pública"] --> L2["Capa 2: Firewall (ufw/iptables)"] --> L3["Capa 3: SELinux / AppArmor"]
```

1. **Capa 1 (SSH):** exige autenticación criptográfica con clave pública `ed25519` en `~/.ssh/authorized_keys` (`chmod 600`) y desactiva `PasswordAuthentication`, frenando ataques de fuerza bruta sobre el puerto `22`.
2. **Capa 2 (Firewall):** `ufw` o `iptables` aplica denegación entrante por defecto y expone únicamente los puertos indispensables, reduciendo la superficie de red.
3. **Capa 3 (MAC):** AppArmor o SELinux confinan cada binario desde el kernel a un perfil estricto de archivos y puertos, conteniendo daños incluso si un proceso con permisos POSIX válidos es vulnerado.

#### Glosario del tema

- **Autenticación por clave pública (`ed25519`):** Mecanismo criptográfico donde la clave privada permanece en el cliente y solo la pública (`.pub`) se guarda en `~/.ssh/authorized_keys` del servidor.
- **Firewall de host (`ufw` / `nftables`):** Filtro de paquetes que aplica política por defecto de denegación entrante, abriendo únicamente los puertos necesarios (como 22, 80, 443).
- **MAC (*Mandatory Access Control* — AppArmor/SELinux):** Control del kernel que restringe qué archivos, puertos y capacidades puede usar cada programa, independientemente de los permisos `rwx`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo0/hardening && cd academia-devops/src/modulo0/hardening
ssh-keygen -t ed25519 -f clave_demo -N "" -C "demo-academia-devops"
```

```bash
docker run --rm -v "$(pwd)":/work -w /work alpine sh -c \
  "apk add --no-cache openssh >/dev/null 2>&1; mkdir -p /root/.ssh; cat /work/clave_demo.pub > /root/.ssh/authorized_keys; chmod 600 /root/.ssh/authorized_keys; wc -l < /root/.ssh/authorized_keys"
```

> **Trampa común:** Activar `ufw enable` o deshabilitar `PasswordAuthentication` en `/etc/ssh/sshd_config` sin haber permitido antes el puerto 22 ni probado en una segunda terminal que la clave pública funciona, bloqueándose el propio acceso al servidor remoto.

#### Ejercicio verificable 6
En el comando de verificación de este tema, ¿por qué es obligatorio ejecutar `chmod 600 /root/.ssh/authorized_keys` y qué archivo del par generado (`clave_demo` vs `clave_demo.pub`) nunca debe copiarse al servidor remoto?

**Respuesta esperada:** OpenSSH en modo estricto (`StrictModes yes`) ignora `authorized_keys` si otros usuarios o el grupo pueden escribir en él, por eso se restringe a `600`. El archivo que nunca debe salir de tu máquina cliente es la clave privada (`clave_demo`); en el servidor solo se instala `clave_demo.pub`.

</details>

### Tema 7: Redes — modelo OSI, TCP/IP, DNS y balanceadores de carga · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Ubicar herramientas de diagnóstico (`nslookup`, `nc`, `curl`) dentro de las capas del modelo OSI / TCP-IP para aislar fallos de red.
- Resolver un nombre DNS manualmente y comprobar conectividad TCP a un puerto concreto sin depender del navegador.
- Distinguir un balanceador de capa 4 (TCP/UDP por IP y puerto) de uno de capa 7 (HTTP/HTTPS por ruta, cabeceras o host).

> **Problema real:** Una API dejó de responder desde el clúster y el equipo pasó una hora revisando el código de la aplicación. Cuando finalmente ejecutaron `nslookup` y `nc -vz`, descubrieron que el problema era un registro DNS mal actualizado y un puerto 443 bloqueado por el firewall antes de llegar siquiera al servidor HTTP.

> **Modelo mental:** Depurar red es subir una escalera de capas de abajo hacia arriba: primero ¿resuelve el nombre a una IP (`nslookup`)?, luego ¿acepta conexión TCP en ese puerto (`nc -vz`)?, y solo después ¿responde HTTP correctamente? Un balanceador L4 reparte conexiones TCP sin leer HTTP; uno L7 abre el sobre HTTP para enrutar por `/api` o cabeceras.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    Cliente --> DNS["DNS (ejemplo.com → 203.0.113.10)"] --> LB["Balanceador de carga"]
    LB --> I1["Instancia 1"]
    LB --> I2["Instancia 2"]
    LB --> I3["Instancia 3"]
```

1. Cuando el cliente solicita `ejemplo.com`, primero consulta al **DNS** (verificable con `nslookup`) para traducir el nombre en la IP pública `203.0.113.10` (registro `A`/`AAAA`).
2. Con esa IP, abre la conexión TCP (comprobable con `nc -vz <host> 443`) hacia el **balanceador de carga**, que opera en capa 4 (IP y puerto) o en capa 7 (inspeccionando rutas HTTP y terminando TLS).
3. A partir de ahí, el balanceador reparte peticiones entre `Instancia 1`, `Instancia 2` e `Instancia 3`, eliminando puntos únicos de fallo y permitiendo aislar en qué capa exacta se corta la red.

#### Glosario del tema

- **DNS (*Domain Name System*):** Sistema distribuido que traduce nombres legibles (`example.com`) en direcciones IP (registros `A`/`AAAA`).
- **Balanceador Capa 4 (L4):** Distribuye tráfico basándose solo en IP y puerto TCP/UDP, sin inspeccionar cabeceras ni rutas de aplicación.
- **Balanceador Capa 7 (L7):** Inspecciona el protocolo de aplicación (HTTP/HTTPS) para enrutar por ruta (`/api`), dominio (`Host`) o cabeceras y terminar TLS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo0/redes && cd academia-devops/src/modulo0/redes
```

```bash
docker run --rm alpine sh -c \
  "apk add --no-cache bind-tools >/dev/null 2>&1; nslookup example.com; nc -vz example.com 443"
```

> **Trampa común:** Usar `ping` (ICMP) como única prueba de salud de un servicio web: muchos balanceadores y firewalls en la nube bloquean ICMP aunque el puerto TCP 443 esté perfectamente abierto, generando falsos diagnósticos de "servidor caído".

#### Ejercicio verificable 7
Si `nslookup example.com` devuelve una dirección IP válida pero `nc -vz example.com 443` falla por timeout, ¿en qué capa se encuentra el problema y qué descartaste ya?

**Respuesta esperada:** Ya descartaste un fallo de resolución DNS; el problema está en la conectividad de red o transporte (capa 3/4), como un firewall bloqueando el puerto 443, una ruta inaccesible o un servicio que no está escuchando en ese puerto.

</details>

### Tema 8: Cultura DevOps y el ciclo Plan→Code→Build→Test→Release→Deploy→Operate→Monitor · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Explicar el ciclo infinito `Plan → Code → Build → Test → Release → Deploy → Operate → Monitor` y cómo la telemetría realimente la planificación.
- Identificar qué prácticas técnicas y culturales eliminan los traspasos manuales entre desarrollo y operaciones.
- Documentar el flujo DevOps concreto de un proyecto y verificarlo de forma reproducible.

> **Problema real:** Un equipo entregaba paquetes ZIP a operaciones cada viernes por correo electrónico sin pruebas automatizadas ni métricas compartidas. Cuando fallaba un despliegue, desarrollo decía "en mi máquina funciona" y operaciones tardaba horas en reconstruir qué había cambiado, bloqueando nuevas entregas durante semanas.

> **Modelo mental:** DevOps no es un puesto ni una herramienta aislada, sino un bucle de retroalimentación cerrado: lo que observas en `Monitor` y `Operate` (errores, latencia, uso real) alimenta directamente el siguiente `Plan`, y cada fase intermedia se automatiza para hacer entregas pequeñas, frecuentes y reversibles.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    Plan --> Code --> Build --> Test --> Release --> Deploy --> Operate --> Monitor --> Plan
```

El ciclo arranca en **Plan** priorizando cambios pequeños que avanzan por `Code` y una cadena automatizada de `Build`, `Test`, `Release` y `Deploy` para validar cada entrega de forma repetible. Una vez en producción, `Operate` y `Monitor` recogen métricas reales de errores, latencia y disponibilidad que regresan directo a `Plan` cerrando el bucle de retroalimentación. Este lazo continuo elimina los traspasos manuales entre desarrollo y operaciones y evita desplegar rápido pero a ciegas sin aprender de los incidentes.

#### Glosario del tema

- **Bucle de retroalimentación (*feedback loop*):** Conexión directa entre `Monitor`/`Operate` y `Plan` que convierte incidentes y métricas de producción en decisiones priorizadas de ingeniería.
- **Integración y entrega continua (CI/CD):** Automatización de `Build`, `Test`, `Release` y `Deploy` para validar cada cambio pequeño de forma repetible.
- **Responsabilidad compartida (*You build it, you run it*):** Principio cultural donde el mismo equipo que escribe el código participa en su observabilidad y operación en producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo0/cultura && cd academia-devops/src/modulo0/cultura
```

Crea el archivo `ciclo.md`:

```markdown
# Ciclo DevOps del proyecto
- Plan: priorizamos incidentes reportados en Monitor.
- Code -> Build -> Test -> Release -> Deploy -> Operate -> Monitor.
```

```bash
docker run --rm -v "$(pwd)":/work -w /work alpine sh -c "cat /work/ciclo.md; wc -l /work/ciclo.md"
```

> **Trampa común:** Tratar el ciclo DevOps como una cascada lineal que termina en `Deploy`, sin cerrar el lazo `Operate → Monitor → Plan`. Desplegar rápido sin observabilidad ni aprendizaje de incidentes solo acelera la llegada de fallos a producción.

#### Ejercicio verificable 8
¿Por qué la flecha final del diagrama conecta `Monitor` de vuelta con `Plan` en lugar de terminar en `Operate`, y qué ejemplo concreto muestra `ciclo.md` de esa retroalimentación?

**Respuesta esperada:** Porque el ciclo DevOps es continuo y los datos reales de producción guían el siguiente trabajo; en `ciclo.md` se refleja en `Plan: priorizamos incidentes reportados en Monitor`.

</details>

### Tema 9: NGINX y proxies desde cero · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Configurar NGINX como proxy inverso delante de un backend Node.js aislado en Docker Compose sin exponer el puerto interno del backend al host.
- Propagar cabeceras esenciales (`Host`, `X-Request-ID`, `X-Forwarded-For`, `X-Forwarded-Proto`) y emitir logs de acceso en formato JSON con tiempos de upstream.
- Entender la semántica de barra final en `proxy_pass` y diagnosticar respuestas `502 Bad Gateway` o `504 Gateway Timeout`.

> **Problema real:** Un equipo colocó NGINX delante de su API sin configurar `X-Forwarded-For` ni `proxy_read_timeout`. En los logs del backend todas las peticiones parecían venir de la IP interna de NGINX (inutilizando el *rate limiting* por cliente), y cuando una consulta se colgó, las conexiones quedaron abiertas hasta agotar los workers.

> **Modelo mental:** Un proxy inverso es la recepción de un edificio: recibe todas las visitas externas en un único punto (`:8080`), anota cada entrada en el registro (`access_log` JSON con `$request_id`), pasa la tarjeta de identidad del visitante al oficina interna (`X-Forwarded-For`) y devuelve `502` si la oficina de atrás está cerrada.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  C[Cliente :8080] --> E[NGINX edge]
  E -->|/api/health se convierte en /health| B[backend:3000]
  E --> A[access log JSON]
  B -. no publica puerto al host .- E
```

1. Todo el tráfico externo entra por `NGINX edge` en el puerto `:8080`, mientras `backend:3000` usa `expose` en Docker Compose y queda oculto e inaccesible directamente desde el host.
2. En `location /api/`, la barra final de `proxy_pass http://demo_api/;` reescribe `/api/health` a `/health`, propaga `Host`, `X-Request-ID` y `X-Forwarded-For`, y aplica `proxy_connect_timeout` y `proxy_read_timeout`.
3. NGINX registra cada llamada en `access_log` JSON con `$upstream_response_time` y devuelve `502` o `504` si el backend cae o se cuelga, evitando perder la IP del cliente o agotar workers.

#### Glosario del tema

- **Proxy inverso:** Servidor intermedio (como NGINX) que recibe peticiones de clientes externos, las reenvía a servidores internos (`upstream`) y devuelve sus respuestas ocultando la topología interna.
- **`upstream`:** Bloque de NGINX que define uno o varios servidores backend destino junto con políticas de salud (`max_fails`, `fail_timeout`) y reutilización de conexiones (`keepalive`).
- **`502 Bad Gateway` vs `504 Gateway Timeout`:** `502` indica que NGINX no pudo conectarse o recibió una respuesta inválida del backend; `504` indica que el backend aceptó la conexión pero tardó más que `proxy_read_timeout`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir -p academia-devops/src/modulo0/nginx-demo/{nginx,backend}
cd academia-devops/src/modulo0/nginx-demo
touch compose.yaml nginx/default.conf backend/server.js
```

```text
academia-devops/src/modulo0/nginx-demo/
├── compose.yaml
├── nginx/default.conf
└── backend/server.js
```

```js
const http = require('node:http'); // servidor HTTP nativo, sin dependencias externas
const instance = process.env.INSTANCE_NAME ?? 'unknown';

http.createServer((request, response) => {
  if (request.url !== '/health') {
    response.writeHead(404).end('not found');
    return;
  }
  response.writeHead(200, {'content-type': 'application/json'});
  response.end(JSON.stringify({
    status: 'ok',
    instance,
    requestId: request.headers['x-request-id'] ?? null
  }));
}).listen(3000, '0.0.0.0');
```

```nginx
upstream demo_api {
    server backend:3000 max_fails=3 fail_timeout=10s;
    keepalive 16;
}

log_format demo_json escape=json
  '{"time":"$time_iso8601","request_id":"$request_id",'
  '"status":$status,"method":"$request_method","uri":"$uri",'
  '"upstream":"$upstream_addr","upstream_time":"$upstream_response_time"}';

server {
    listen 80;
    access_log /var/log/nginx/access.log demo_json;

    location /api/ {
        proxy_pass http://demo_api/;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Request-ID $request_id;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 2s;
        proxy_read_timeout 5s;
    }
}
```

```yaml
services:
  backend:
    image: node:24-alpine
    working_dir: /app
    command: ["node", "server.js"]
    environment:
      INSTANCE_NAME: backend-a
    volumes:
      - ./backend:/app:ro
    expose: ["3000"]

  edge:
    image: nginx:1.30-alpine
    ports: ["8080:80"]
    volumes:
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on: [backend]
```

> **Trampa común:** Olvidar la barra final `/` en `proxy_pass http://demo_api/;` dentro de `location /api/`. Sin esa barra, NGINX reenvía `/api/health` tal cual al backend (que responde `404` porque solo escucha `/health`); con la barra final, sustituye `/api/` por `/` y envía `/health`.

#### Ejercicio verificable 9
En esta configuración de `compose.yaml` y `nginx/default.conf`, ¿qué código HTTP devuelve `http://localhost:8080/api/health` si detienes el contenedor `backend` con `docker compose stop backend`, y qué ventaja de seguridad aporta usar `expose: ["3000"]` en lugar de `ports: ["3000:3000"]` en `backend`?

**Respuesta esperada:** NGINX devuelve `502 Bad Gateway` al no poder conectar con `backend:3000`. Usar `expose` en lugar de `ports` evita publicar el puerto 3000 al host, forzando a que todo el tráfico pase obligatoriamente por el borde NGINX.

</details>

### Tema 10: Usuarios, grupos, permisos compartidos y sudo con mínimo privilegio · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Crear usuarios y grupos de equipo (`groupadd`, `useradd`) y verificar sus identidades con `id`.
- Configurar un directorio compartido con permisos de grupo y bit `setgid` (`chmod 2770`) para que todos los archivos nuevos hereden automáticamente el grupo del equipo.
- Conceder privilegios `sudo` acotados a un único comando absoluto en `/etc/sudoers.d/` validando siempre la sintaxis con `visudo -cf`.

> **Problema real:** Para que una operadora pudiera reiniciar un único servicio en producción, le otorgaron `ALL=(ALL) NOPASSWD: ALL` en `sudoers`, y en una carpeta compartida sin bit `setgid` cada archivo creado quedaba con el grupo privado del autor, rompiendo el acceso del resto del equipo cada mañana.

> **Modelo mental:** El permiso de grupo + bit `setgid` (`2770`) convierte una carpeta en un espacio de equipo autosostenible (todo archivo nuevo hereda el grupo `despacho`), mientras que una regla granular en `/etc/sudoers.d/` entrega una llave que abre **solo** una cerradura específica (`/usr/bin/systemctl restart despacho.service`) en vez de la llave maestra de `root`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A[ana] --> G[grupo despacho]
    G --> D["/srv/rutaflow/manifiestos 2770"]
    B[beto] -. sin grupo .-> D
    A --> S[sudo: solo systemctl restart despacho]
```

Asignar a `ana` al grupo `despacho` y aplicar `chmod 2770` sobre `/srv/rutaflow/manifiestos` habilita lectura y escritura al equipo mientras el bit `setgid` (`2`, visible como `s`) fuerza a que todo archivo nuevo herede el grupo `despacho`. En paralelo, `beto` queda bloqueado con `Permission denied` por no pertenecer al grupo, y una regla `440` validada con `visudo -cf` en `/etc/sudoers.d/` limita el `sudo` de `ana` únicamente a `/usr/bin/systemctl restart despacho.service`. Así se colabora sin romper permisos diarios ni entregar acceso total de `root`.

#### Glosario del tema

- **Bit `setgid` en directorios (`2` en `2770`, mostrado como `s`):** Fuerza a que todo archivo o subdirectorio creado dentro herede automáticamente el grupo propietario del directorio padre en lugar del grupo primario del usuario.
- **`/etc/sudoers.d/`:** Directorio modular para reglas de elevación de privilegios que deben tener permiso `440` y validarse con `visudo -cf`.
- **Principio de mínimo privilegio:** Otorgar a cada usuario y proceso únicamente los permisos mínimos necesarios (grupos específicos y comandos exactos con ruta absoluta) para cumplir su tarea.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir usuarios-linux && cd usuarios-linux
```

```bash
#!/usr/bin/env bash
# Ejecutar como root dentro de un contenedor Ubuntu desechable
set -euo pipefail

groupadd despacho                                  # grupo del equipo de despacho
useradd --create-home --shell /bin/bash --groups despacho ana
useradd --create-home --shell /bin/bash beto       # beto NO pertenece a despacho

mkdir -p /srv/rutaflow/manifiestos
echo "BO-004512;Chapinero" > /srv/rutaflow/manifiestos/hoy.csv
chown -R root:despacho /srv/rutaflow/manifiestos
chmod 2770 /srv/rutaflow/manifiestos              # setgid: lo nuevo hereda el grupo despacho
chmod 640 /srv/rutaflow/manifiestos/hoy.csv

echo "--- identidades"
id ana
id beto
echo "--- permisos"
ls -ld /srv/rutaflow/manifiestos
ls -l /srv/rutaflow/manifiestos

echo "--- ana lee y crea archivos"
sudo -u ana cat /srv/rutaflow/manifiestos/hoy.csv
sudo -u ana touch /srv/rutaflow/manifiestos/manana.csv
ls -l /srv/rutaflow/manifiestos/manana.csv | awk '{print $3, $4, $9}'

echo "--- beto intenta leer"
sudo -u beto cat /srv/rutaflow/manifiestos/hoy.csv || echo "beto fue rechazado (código $?)"

echo "--- sudo limitado: ana puede reiniciar solo el servicio de despacho"
echo 'ana ALL=(root) NOPASSWD: /usr/bin/systemctl restart despacho.service' > /etc/sudoers.d/despacho
chmod 440 /etc/sudoers.d/despacho
visudo -cf /etc/sudoers.d/despacho
sudo -l -U ana | tail -1
```

```bash
docker run --rm -v "$(pwd)":/work -w /work ubuntu:24.04 bash -c \
  "apt-get update -qq && apt-get install -y -qq sudo >/dev/null && bash usuarios.sh"
```

```text
--- identidades
uid=1001(ana) gid=1002(ana) groups=1002(ana),1001(despacho)
uid=1002(beto) gid=1003(beto) groups=1003(beto)
--- permisos
drwxrws--- 2 root despacho 4096 Oct 28 21:51 /srv/rutaflow/manifiestos
total 4
-rw-r----- 1 root despacho 20 Oct 28 21:51 hoy.csv
--- ana lee y crea archivos
BO-004512;Chapinero
ana despacho /srv/rutaflow/manifiestos/manana.csv
--- beto intenta leer
cat: /srv/rutaflow/manifiestos/hoy.csv: Permission denied
beto fue rechazado (código 1)
--- sudo limitado: ana puede reiniciar solo el servicio de despacho
/etc/sudoers.d/despacho: parsed OK
    (root) NOPASSWD: /usr/bin/systemctl restart despacho.service
```

> **Trampa común:** Editar `/etc/sudoers` o crear archivos en `/etc/sudoers.d/` sin validarlos con `visudo -cf` ni fijar `chmod 440`. Un solo error de sintaxis o permisos demasiado abiertos hace que `sudo` rechace el archivo o deje a todos los administradores sin poder elevar privilegios.

#### Ejercicio verificable 10
En la salida del laboratorio, `ana` tiene grupo primario `ana` (`gid=1002`), pero al ejecutar `sudo -u ana touch /srv/rutaflow/manifiestos/manana.csv` el archivo quedó con grupo `despacho` (`ana despacho`). ¿Qué bit exacto de `chmod 2770` provocó ese comportamiento?

**Respuesta esperada:** El bit `setgid` (`2` en `2770`, visible como `drwxrws---`), que hace que los archivos creados dentro de `/srv/rutaflow/manifiestos` hereden el grupo `despacho` del directorio.

</details>

### Tema 11: systemd: servicios, timers y logs con journalctl · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Escribir una unidad de servicio (`Type=oneshot`) con usuario sin privilegios (`User=ana`) y directivas básicas de endurecimiento (`ProtectHome=true`, `NoNewPrivileges=true`).
- Crear un `timer` de systemd con `OnCalendar` y `Persistent=true` como alternativa moderna y observable a `cron`.
- Validar unidades con `systemd-analyze verify`, predecir futuras ejecuciones con `systemd-analyze calendar` y consultar la salida capturada en el journal con `journalctl`.

> **Problema real:** Un servidor programaba un reporte crítico en `cron`, pero cuando la máquina estuvo apagada por mantenimiento a las 06:30, `cron` saltó la ejecución sin aviso y nadie encontró los errores porque el script no tenía rotación ni log centralizado. Con un timer de `systemd` con `Persistent=true` y `journalctl`, la tarea pendiente se dispara al volver a encender y su `stdout`/`stderr` queda indexado por unidad.

> **Modelo mental:** `systemd` separa **qué** ejecutar (`.service`) de **cuándo** ejecutarlo (`.timer`), aísla el proceso con directivas de seguridad declarativas y captura automáticamente todo lo que el script imprime a `stdout`/`stderr` dentro del `journal` consultable por unidad y fecha.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    T[reporte-despacho.timer] -- 06:30 --> S[reporte-despacho.service]
    S -- User=ana --> P[reporte-despacho.sh]
    P -- stdout --> J[(journal)]
    J --> Q[journalctl -u reporte-despacho]
```

1. A las `06:30`, `reporte-despacho.timer` (`OnCalendar` y `Persistent=true`) activa `reporte-despacho.service` (`Type=oneshot`), recuperando la corrida al encender si el servidor estuvo apagado.
2. El servicio ejecuta `reporte-despacho.sh` como `User=ana` con `ProtectHome=true` y `NoNewPrivileges=true` para acotar sus privilegios.
3. `systemd` captura automáticamente su `stdout` y `stderr` en el **journal**, permitiendo consultar la salida con `journalctl -u reporte-despacho` sin gestionar archivos `.log` manuales ni perder ejecuciones tras mantenimientos.

#### Glosario del tema

- **Unidad `.service` (`Type=oneshot`):** Definición de systemd para tareas que ejecutan un comando hasta completarse y terminan, en lugar de quedar como demonio residente.
- **Unidad `.timer` (`OnCalendar`, `Persistent=true`):** Programador nativo de systemd que activa el servicio homónimo según calendario y recupera ejecuciones perdidas si el equipo estuvo apagado.
- **`journalctl`:** Herramienta para consultar los logs estructurados capturados por `systemd-journald` filtrando por unidad (`-u`), rango temporal (`--since`) o severidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir systemd-despacho && cd systemd-despacho
```

```bash
#!/usr/bin/env bash
set -euo pipefail
# Escribe a stdout: systemd lo envía al journal, sin archivos de log propios
echo "Reporte de despacho generado: $(date --iso-8601=seconds)"
echo "Entregas pendientes: $(wc -l < /srv/rutaflow/pendientes.csv)"
```

```ini
[Unit]
Description=Genera el reporte diario de despacho de RutaFlow
After=network-online.target

[Service]
Type=oneshot
User=ana
ExecStart=/usr/local/bin/reporte-despacho.sh
# Endurecimiento: el servicio no puede escribir en /home ni ganar privilegios
ProtectHome=true
NoNewPrivileges=true
```

```ini
[Unit]
Description=Ejecuta el reporte de despacho de lunes a sábado a las 6:30

[Timer]
OnCalendar=Mon..Sat *-*-* 06:30:00
Persistent=true

[Install]
WantedBy=timers.target
```

```bash
#!/usr/bin/env bash
set -uo pipefail
install -m 755 reporte-despacho.sh /usr/local/bin/reporte-despacho.sh
cp reporte-despacho.service reporte-despacho.timer /etc/systemd/system/

echo "--- verificación de las unidades"
systemd-analyze verify /etc/systemd/system/reporte-despacho.service /etc/systemd/system/reporte-despacho.timer \
  && echo "unidades válidas"

echo "--- próximas ejecuciones del timer"
systemd-analyze calendar --iterations=3 --base-time='2026-10-30 12:00' 'Mon..Sat *-*-* 06:30:00' | grep -E 'Original|Normalized|Next|Iter'
```

> **Trampa común:** Editar archivos en `/etc/systemd/system/` y olvidar ejecutar `systemctl daemon-reload` antes de habilitar o reiniciar el timer, o habilitar (`enable`) el `.service` en lugar del `.timer` cuando la tarea debe correr por calendario.

#### Ejercicio verificable 11
En `reporte-despacho.timer`, ¿qué efecto práctico tiene `Persistent=true` si el servidor está apagado el sábado a las 06:30 y arranca a las 08:00, y por qué `reporte-despacho.sh` no necesita redirigir su salida a un archivo `.log` propio?

**Respuesta esperada:** Con `Persistent=true`, systemd detecta que la ejecución programada de las 06:30 se perdió y la dispara automáticamente al arrancar a las 08:00. El script escribe directo a `stdout` porque systemd captura toda la salida estándar y de error en el journal, consultable con `journalctl -u reporte-despacho`.

</details>
