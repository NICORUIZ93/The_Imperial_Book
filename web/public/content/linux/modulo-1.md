# Módulo 1: Usuarios, permisos POSIX y propiedad de archivos

> **Tu punto de partida real:** Ya navegas por archivos en Linux. Ahora entiendes por qué Linux impide tocar archivos del sistema sin permiso, cómo leer de un vistazo cadenas como `-rwxr-xr--`, cómo asignar permisos exactos con `chmod` y propiedad con `chown` aplicando el principio de mínimo privilegio.

> **De dónde venimos:** En el [Módulo 0: Terminal y archivos](/curso/linux/0) cerraste *Jerarquía de directorios creada y manipulada desde terminal con lectura fluida de páginas man*. Ahora abres `~/labs/linux/m1` dentro del proyecto **Servidor propio endurecido** para dar el siguiente paso lógico: **Usuarios, permisos POSIX y propiedad de archivos**.

## Aprende construyendo

### Tema 1: Usuarios, grupos, `root` y ejecución segura con `sudo` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- inspeccionar tu identidad real (`UID`, `GID` y grupos) usando `id` y `whoami`;
- explicar la diferencia entre trabajar como usuario normal, escalar puntualmente con `sudo` y conectarse como `root`;
- aplicar el principio de **mínimo privilegio** en la administración diaria.

> **Antes de seguir:** En Linux **cada archivo y cada proceso pertenece a un usuario y a un grupo**. El superusuario `root` (`UID 0`) tiene poder absoluto y puede borrar el sistema entero con un comando mal escrito.

> **Problema real:** Un equipo inicia sesión directamente como `root` para trabajar más rápido; un script con un bug borra `/etc` por accidente y, además, cualquier servicio web comprometido hereda privilegios totales sobre toda la máquina.

> **Modelo mental:** Trabajar todo el día como `root` equivale a caminar por casa llevando siempre la llave maestra de la bóveda bancaria del edificio. Lo profesional es entrar con tu usuario normal limitado para el 99 % del trabajo y usar **`sudo`** únicamente como un pase puntual auditado para ejecutar un comando administrativo concreto.

#### Cómo funciona

```mermaid
flowchart LR
  User["Usuario normal (UID 1000)"] -->|"Lee/edita su /home"| Safe["Zona segura"]
  User -->|"sudo comando (autorizado en sudoers)"| Root["Ejecuta solo ese comando con UID 0"]
```

1. **Identidad numérica (`id`):** El kernel no mira tu nombre de usuario sino tu número `UID` y tu lista de `GID` (grupos); `root` es siempre `UID 0`.
2. **Grupos colaborativos:** Un usuario puede pertenecer a varios grupos (por ejemplo `sudo`, `www-data`, `docker`) para compartir acceso a carpetas o sockets sin abrir permisos al público.
3. **Auditoría con `sudo`:** Cada invocación de `sudo` queda registrada en los logs del sistema (`/var/log/auth.log` o `journalctl`) indicando qué usuario ejecutó qué acción.

#### Glosario del tema
- **`UID` / `GID`:** Identificadores numéricos únicos que el kernel Linux asigna a cada usuario (*User ID*) y grupo (*Group ID*).
- **`sudo`:** Herramienta que permite a un usuario autorizado ejecutar temporalmente un comando específico con privilegios de otro usuario (normalmente `root`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m1` · Archivo/entorno terminal en `~/labs/linux/m1` · Estado previo: arrancas limpio en `~/labs/linux/m1` tras completar la preparación inicial del capítulo · Ejecución: `whoami`.

Consulta tu identidad completa, tus grupos actuales y comprueba qué usuarios del sistema tienen shell interactivo mirando `/etc/passwd` (solo lectura):

```bash
whoami
id
id -u
id -g
grep -E 'sh$' /etc/passwd | head -n 5
```

> **Salida esperada:** `whoami` imprime tu usuario actual; `id` muestra `uid=...(...) gid=...(...) groups=...`; `id -u` e `id -g` devuelven los enteros numéricos exactos, y `grep` lista las cuentas de `/etc/passwd` que terminan en `sh` (sin contraseñas, ya que los hashes viven protegidos en `/etc/shadow`).

> **Trampa común:** Ejecutar `sudo su` o `sudo -i` al abrir la terminal y quedarse horas trabajando como `root`; cada script, archivo creado o servidor arrancado quedará propiedad de `root`, bloqueando luego a tu propio usuario normal.

> **Si algo falla:**
> - **`usuario is not in the sudoers file`:** Tu usuario actual no pertenece al grupo administrativo (`sudo` en Debian/Ubuntu, `wheel` en RHEL/Fedora); un administrador debe agregarte con `usermod -aG sudo usuario`.
> - **Te pide contraseña `sudo` en terminal y parece no escribir nada:** Es normal por seguridad; Linux oculta incluso los asteriscos. Escribe tu contraseña y pulsa `Enter`.

> **Dudas frecuentes:**
> - *¿Por qué `/etc/passwd` es legible por cualquier usuario?* Porque solo guarda información pública del directorio (nombre, UID, ruta home, shell). Los hashes de contraseñas reales están aislados en `/etc/shadow` legible únicamente por `root`.

#### Ejercicio verificable 1
¿Qué número de `UID` identifica siempre al superusuario `root` en sistemas Linux/Unix?

**Respuesta esperada:** 0
</details>

### Tema 2: Permisos POSIX `rwx`, notación octal (`754`/`600`) y `chmod` · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- decodificar al instante las 10 posiciones de `ls -l` (por ejemplo `-rwxr-xr--`);
- calcular y aplicar permisos tanto en modo **octal** (`755`, `644`, `600`) como **simbólico** (`u+x`, `go-w`) con `chmod`;
- distinguir qué significa `r`, `w` y `x` aplicado a un **archivo** frente a aplicado a un **directorio**.

> **Antes de seguir:** En Linux un archivo de texto que contiene un script Bash **no se ejecuta con `./script.sh`** a menos que tenga encendido el bit de ejecución `x`, sin importar qué extensión `.sh` le pongas en el nombre.

> **Problema real:** Un desarrollador aplica `chmod -R 777` sobre su proyecto para quitar un `"Permission denied"`. Al instante siguiente, SSH deja de funcionar con el error `UNPROTECTED PRIVATE KEY FILE` y cualquier cuenta local del servidor puede modificar sus binarios.

> **Modelo mental:** Cada archivo tiene **tres cerraduras independientes**: Dueño (**`u`**), Grupo (**`g`**) y Otros (**`o`**). Cada cerradura suma tres interruptores con valor binario fijo: Lectura (**`r = 4`**), Escritura (**`w = 2`**) y Ejecución (**`x = 1`**). Sumando los tres números obtienes un dígito entre `0` y `7` por cada grupo (`754` = dueño `4+2+1`, grupo `4+1`, otros `4`).

#### Cómo funciona

```mermaid
flowchart LR
  Str["- rwx r-x r--"] --> U["u (Dueño): rwx = 4+2+1 = 7"]
  Str --> G["g (Grupo): r-x = 4+0+1 = 5"]
  Str --> O["o (Otros): r-- = 4+0+0 = 4"]
```

1. **Archivo vs Directorio:** En un archivo, `r` permite leerlo, `w` modificar su contenido y `x` ejecutarlo como programa. En un **directorio**, `r` permite listar su contenido (`ls`), `w` crear o borrar archivos dentro, y `x` permite **entrar o atravesarlo** (`cd`).
2. **Modificación puntual (`chmod u+x`):** El modo simbólico (`+`, `-`, `=`) altera únicamente un permiso sin tocar los demás, ideal para hacer ejecutable un script sin alterar permisos de grupo u otros.
3. **Permisos estándar seguros:** `600` (`rw-------`) para llaves privadas y `.env`; `644` (`rw-r--r--`) para archivos normales; `755` (`rwxr-xr-x`) para scripts ejecutables y directorios compartidos.

#### Glosario del tema
- **Permisos octales:** Representación numérica de los tres tríos de permisos donde lectura vale `4`, escritura vale `2` y ejecución vale `1`.
- **`chmod`:** Comando (*change mode*) que modifica los bits de permiso de archivos y directorios en modo simbólico o numérico.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m1` · Archivo/entorno `./script.sh` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/linux/m1` · Ejecución: `echo "Hola desde script ejecutable"`.

Crea un script Bash en `/tmp`, observa cómo falla al intentar ejecutarlo con permisos `600`, activa ejecución con `chmod u+x` y comprueba la equivalencia octal:

```bash
cat << 'EOF' > /tmp/hola.sh
#!/usr/bin/env bash
echo "Hola desde script ejecutable"
EOF
chmod 600 /tmp/hola.sh
ls -l /tmp/hola.sh
/tmp/hola.sh || echo "Bloqueado sin bit +x"
chmod u+x /tmp/hola.sh
ls -l /tmp/hola.sh
/tmp/hola.sh
rm -f /tmp/hola.sh
```

> **Salida esperada:** Con `chmod 600`, `ls -l` muestra `-rw-------` y ejecutar `/tmp/hola.sh` falla con `Permission denied`. Tras `chmod u+x`, `ls -l` pasa a `-rwx------` (octal `700`) y el script imprime `Hola desde script ejecutable`.

> **Trampa común:** Usar `chmod 777` como solución mágica para errores de permisos: darle escritura (`w`) y ejecución (`x`) a **Otros** (`o`) abre la puerta a alteración de archivos por cualquier proceso no privilegiado y hace que herramientas estrictas como `ssh` o `sudo` bloqueen el archivo.

> **Si algo falla:**
> - **Tienes bit `x` pero sale `bad interpreter` o `No such file or directory`:** El archivo tiene saltos de línea Windows (`CRLF`) en la primera línea `#!/usr/bin/env bash` o el intérprete no existe en esa ruta.
> - **No puedes borrar un archivo aunque tengas `w` en el archivo:** Borrar o renombrar un archivo depende del permiso `w` sobre el **directorio padre** que lo contiene, no sobre el archivo mismo.

> **Dudas frecuentes:**
> - *¿Por qué un script ejecutado con `bash script.sh` funciona aunque no tenga permiso `x`?* Porque ahí el programa ejecutable es `/bin/bash` y `script.sh` solo se lee como datos de entrada (`r`). En cambio `./script.sh` exige bit `x` en el script.

#### Ejercicio verificable 2
¿Qué código octal de 3 dígitos representa permisos de lectura y escritura para el dueño (`rw-`), solo lectura para el grupo (`r--`) y ningún permiso para los demás (`---`)?

**Respuesta esperada:** 640
</details>

### Tema 3: Propiedad (`chown`), `umask` y permisos especiales (`SUID` y `sticky bit`) · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- transferir el usuario o grupo propietario de archivos y carpetas con `chown` y `chgrp`;
- explicar cómo **`umask`** determina con qué permisos nacen por defecto los archivos nuevos;
- reconocer qué significan las letras especiales **`s` (`SUID/SGID`)** y **`t` (`sticky bit`)** en directorios como `/tmp`.

> **Antes de seguir:** Si copias archivos o descomprimes backups como `root`, heredan dueño `root`; cuando arranque luego tu servicio web bajo un usuario limitado (`www-data`, `nginx`, `node`), no podrá escribir logs ni caché hasta que corrijas la propiedad con `chown`.

> **Problema real:** Un servidor compartido necesita que todos puedan crear sus propios archivos temporales dentro de `/tmp`, pero si cualquiera tuviera permiso `w` en `/tmp` sin protección extra, el usuario B podría borrar los archivos creados por el usuario A dentro de `/tmp`.

> **Modelo mental:** **`umask`** es la máscara de sustracción al nacer: parte de `666` (archivos) o `777` (carpetas) y resta los bits de `umask` (con `umask 022`, los archivos nacen `644` y las carpetas `755`). Por su parte, el **sticky bit (`1777`, la `t` final en `drwxrwxrwt`)** actúa como una taquilla de gimnasio compartida: todos pueden meter sus propias cosas en la sala, pero **solo el dueño del archivo (o `root`) puede borrar o renombrar lo suyo**.

#### Cómo funciona

```mermaid
flowchart LR
  Create["Archivo nuevo (base 666)"] -->|"Resta umask 022"| Perm["Nace con 644 (rw-r--r--)"]
  Tmp["/tmp (drwxrwxrwt - sticky bit)"] --> Rule["Usuario A crea A.txt -> Usuario B NO puede borrar A.txt"]
```

1. **Propiedad (`chown`):** `chown usuario:grupo archivo` cambia dueño y grupo a la vez (normalmente requiere `sudo` al ceder un archivo a otro usuario).
2. **`umask`:** Define qué bits se quitan por defecto al crear archivos/carpetas nuevos en tu sesión (`umask 027` crea archivos más privados `640` sin lectura para otros).
3. **Bits especiales (`SUID`, `SGID`, `Sticky`):** `SUID` (`4xxx`, `s` en dueño) ejecuta un binario con permisos de su dueño (como `passwd` o `sudo`); `SGID` (`2xxx`, `s` en grupo) hace que archivos creados dentro de una carpeta hereden el grupo de la carpeta; `Sticky` (`1xxx`, `t` al final) protege `/tmp`.

#### Glosario del tema
- **`chown`:** Comando (*change owner*) que modifica el usuario y/o grupo propietario de archivos y directorios (`-R` para hacerlo recursivo).
- **Sticky bit:** Bit de permiso especial (`1000`, visible como `t` al final) aplicado a directorios compartidos como `/tmp` para impedir que usuarios borren archivos que no les pertenecen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m1` · Archivo/entorno terminal en `~/labs/linux/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/linux/m1` · Ejecución: `umask`.

Observa tu `umask` actual, verifica con qué permisos nacen archivos y carpetas nuevos tras ajustarlo temporalmente en un subshell e inspecciona el sticky bit real de `/tmp`:

```bash
umask
(umask 027 && touch /tmp/privado.txt && mkdir /tmp/carpeta_priv && ls -ld /tmp/privado.txt /tmp/carpeta_priv)
ls -ld /tmp
ls -l /usr/bin/passwd 2>/dev/null || true
rm -rf /tmp/privado.txt /tmp/carpeta_priv
```

> **Salida esperada:** Dentro del subshell con `umask 027`, `/tmp/privado.txt` nace con `-rw-r-----` (`640`) y `/tmp/carpeta_priv` con `drwxr-x---` (`750`). `ls -ld /tmp` muestra `drwxrwxrwt` con la `t` del sticky bit al final.

> **Trampa común:** Ejecutar `chown -R usuario:grupo / var/www` con un espacio después de `/` o sin verificar symlinks: cambiar la propiedad de directorios del sistema deja inoperativo `sudo` y rompe servicios enteros.

> **Si algo falla:**
> - **`chown: operation not permitted`:** En sistemas POSIX un usuario normal no puede regalar archivos suyos a otro usuario para evitar evadir cuotas de disco; antepone `sudo chown ...`.
> - **Confundiste `umask` en tu terminal actual:** Como arriba lo probamos dentro de paréntesis `( ... )`, el cambio murió al cerrar el subshell y tu terminal conservó su `umask` original intacta.

> **Dudas frecuentes:**
> - *¿Qué significa la `T` mayúscula en lugar de `t` minúscula al final de los permisos?* Indica que el sticky bit está activado pero el bit normal `x` de otros está apagado (`t` = sticky + `x`; `T` = sticky sin `x`).

#### Ejercicio verificable 3
En los permisos de `/tmp` (`drwxrwxrwt`), ¿cómo se llama el permiso especial representado por la `t` final que impide que un usuario borre archivos de otro usuario dentro de ese directorio compartido?

**Respuesta esperada:** sticky bit
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Valida tu control sobre usuarios y permisos POSIX:
1. Consulta tu `UID`, `GID` y grupos reales usando `id` y confirma qué permisos tiene tu directorio personal con `ls -ld ~`.
2. Crea un archivo `secreto.key` en `/tmp`, protégelo con `chmod 600 /tmp/secreto.key` y verifica con `ls -l` que nadie fuera de ti tiene lectura.
3. Crea un script pequeño en `/tmp`, otórgale ejecución únicamente a tu usuario con `chmod u+x`, ejecútalo y limpia tus archivos de prueba.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Scripts y archivos de configuración protegidos con mínimo privilegio y permisos POSIX correctos* en `~/labs/linux/m1`. En el [Módulo 2: Pipes, grep, sed y awk](/curso/linux/2) tomarás exactamente esta base para construir **Flujos de texto, pipes y filtros esenciales**.
