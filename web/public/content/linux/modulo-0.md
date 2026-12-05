# Módulo 0: Terminal y archivos desde cero

> **Tu punto de partida real:** Empiezas desde cero absoluto sin haber usado antes la línea de comandos. Aquí entiendes qué es el shell, cómo se organiza el sistema de archivos único de Linux, cómo moverte sin perderte y cómo manipular archivos con seguridad.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Servidor propio endurecido**. Crea tu espacio de trabajo con `mkdir -p ~/labs/linux/m0 && cd ~/labs/linux/m0` (herramientas base: Linux, Bash); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: El shell, rutas absolutas y relativas y navegación básica · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el **kernel** (núcleo del sistema) del **shell** (`bash`/`zsh` que interpreta tus comandos);
- ubicarte en cualquier punto del árbol de directorios usando `pwd`, `ls` y `cd`;
- escribir con seguridad **rutas absolutas** (desde `/`) y **rutas relativas** (desde tu carpeta actual).

> **Antes de seguir:** En Linux no existen letras de unidad como `C:\` o `D:\`. Todo el sistema, incluso discos externos y dispositivos, cuelga de una única raíz llamada `/` (*root directory*).

> **Problema real:** Abres una terminal por primera vez en un servidor remoto, intentas entrar a `Documentos` con `cd /Documentos` y Linux responde `No such file or directory` porque olvidaste la diferencia entre empezar desde la raíz `/` y empezar desde tu carpeta actual.

> **Modelo mental:** Imagina un edificio invertido cuya entrada principal arriba del todo es `/`. Una **ruta absoluta** da la dirección postal completa desde la puerta principal (`/home/ana/proyectos`). Una **ruta relativa** da indicaciones desde la habitación donde estás parado ahora mismo (`./proyectos` o `../descargas`, donde `.` es "aquí" y `..` es "un piso arriba").

#### Cómo funciona

```mermaid
flowchart LR
  Root["/ (Raíz única)"] --> Home["/home/usuario (~)"]
  Root --> Etc["/etc (Configuraciones)"]
  Root --> Var["/var/log (Registros)"]
  Home --> Proj["proyectos/ (ruta relativa desde ~)"]
```

1. **Dónde estás (`pwd`):** Imprime tu directorio de trabajo actual completo para que nunca ejecutes comandos a ciegas.
2. **Qué hay aquí (`ls -la`):** Lista archivos normales y ocultos (los que empiezan por punto como `.bashrc`), junto con permisos y tamaños.
3. **Moverte (`cd`):** `cd /var/log` salta por ruta absoluta; `cd ..` sube al directorio padre; `cd ~` (o simplemente `cd`) te devuelve a tu carpeta personal.

#### Glosario del tema
- **Shell:** Programa intérprete de comandos (como `bash` o `zsh`) que lee lo que escribes en la terminal y pide al sistema operativo que lo ejecute.
- **Ruta absoluta vs relativa:** La ruta absoluta siempre comienza por `/` y es válida desde cualquier lugar; la ruta relativa depende de tu ubicación actual (`pwd`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m0` · Archivo/entorno terminal en `~/labs/linux/m0` · Estado previo: arrancas limpio en `~/labs/linux/m0` tras completar la preparación inicial del capítulo · Ejecución: `pwd`.

Explora tu ubicación inicial, salta entre directorios usando rutas relativas y absolutas, y observa archivos ocultos:

```bash
pwd
ls -la
cd /tmp
pwd
cd -
pwd
```

> **Salida esperada:** `pwd` muestra primero tu carpeta personal, luego `/tmp`, y `cd -` te devuelve exactamente al directorio anterior imprimiendo su ruta. `ls -la` muestra entradas que empiezan por `.` (actual) y `..` (padre).

> **Trampa común:** Escribir espacios sin escapar o sin comillas (`cd Mi Carpeta`), haciendo que el shell interprete `Mi` y `Carpeta` como dos argumentos distintos y falle con `too many arguments`. Envuelve siempre nombres con espacios entre comillas: `cd "Mi Carpeta"`.

> **Si algo falla:**
> - **`cd: ...: No such file or directory`:** Verifica mayúsculas y minúsculas (Linux distingue `Datos` de `datos`) y usa la tecla `Tab` para autocompletar nombres sin errores de tipeo.
> - **Estás perdido en una ruta profunda:** Ejecuta `cd` sin argumentos para volver al instante a tu carpeta personal `~`.

> **Dudas frecuentes:**
> - *¿Por qué algunos archivos desaparecen con `ls` normal?* En Linux todo nombre que empieza por `.` (como `.gitignore` o `.env`) está oculto por convención; pasa `-a` (`ls -la`) para verlos siempre.

#### Ejercicio verificable 1
¿Qué símbolo representa siempre el directorio padre (un nivel arriba de tu carpeta actual) en una ruta relativa?

**Respuesta esperada:** ..
</details>

### Tema 2: Crear, copiar, mover y borrar archivos y carpetas sin accidentes · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- crear árboles de carpetas en un solo paso (`mkdir -p`) y archivos vacíos (`touch`);
- copiar (`cp -r`) y mover o renombrar (`mv`) archivos y directorios completos;
- borrar de forma controlada evitando desastres irreversibles con `rm`.

> **Antes de seguir:** En la terminal de Linux **no hay Papelera de Reciclaje**. Cuando ejecutas `rm`, el archivo se desvincula del sistema de archivos al instante.

> **Problema real:** Intentas limpiar una carpeta temporal escribiendo `rm -rf $CARPETA/*` cuando `$CARPETA` no estaba definida, el comando se evalúa como `rm -rf /*` o borra tu carpeta de trabajo actual sin pedir confirmación.

> **Modelo mental:** `mkdir -p` construye pasillos completos con todas las habitaciones intermedias de golpe; `cp` saca una fotocopia dejando intacto el original (necesita `-r` para copiar carpetas enteras); `mv` cambia de estante o de etiqueta al objeto original sin duplicar bytes en el mismo disco; y `rm` tritura el papel definitivamente.

#### Cómo funciona

```mermaid
flowchart LR
  Mk["mkdir -p app/src/tests"] --> Touch["touch app/src/main.sh"]
  Touch --> Cp["cp -r app app_backup"]
  Touch --> Mv["mv app/src/main.sh app/src/cli.sh"]
  Cp --> Rm["rm -r app_backup (irrevocable)"]
```

1. **Creación segura (`mkdir -p`):** La bandera `-p` crea directorios padres faltantes y no da error si la carpeta ya existe.
2. **Copia y renombrado (`cp` y `mv`):** `mv` sirve tanto para mover a otra carpeta como para cambiar el nombre de un archivo o directorio en el mismo sitio.
3. **Borrado consciente:** Antes de usar `rm -r`, ejecuta primero `ls` sobre el mismo patrón o ruta para confirmar qué vas a eliminar, y usa `-i` si quieres confirmación por archivo.

#### Glosario del tema
- **`mkdir -p`:** Comando para crear directorios anidados completos en una sola instrucción sin fallar si alguno ya existe.
- **`rm -r`:** Eliminación recursiva que borra un directorio junto con todo su contenido interno de forma permanente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m0` · Archivo/entorno terminal en `~/labs/linux/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/linux/m0` · Ejecución: `mkdir -p /tmp/lab-linux-m0/app/logs`.

Crea un laboratorio limpio en `/tmp`, construye carpetas anidadas, copia, renombra y limpia únicamente la carpeta de práctica verificando primero su ruta:

```bash
mkdir -p /tmp/lab-linux-m0/app/logs
touch /tmp/lab-linux-m0/app/notas.txt
cp /tmp/lab-linux-m0/app/notas.txt /tmp/lab-linux-m0/app/notas.bak
mv /tmp/lab-linux-m0/app/notas.bak /tmp/lab-linux-m0/app/logs/respaldo.txt
ls -R /tmp/lab-linux-m0
rm -r /tmp/lab-linux-m0
```

> **Salida esperada:** `ls -R /tmp/lab-linux-m0` muestra `app/` con `notas.txt` y `app/logs/` con `respaldo.txt`. Al terminar `rm -r /tmp/lab-linux-m0`, la carpeta temporal queda eliminada limpiamente.

> **Trampa común:** Escribir un espacio accidental entre `/` y la ruta en `rm -rf / tmp/algo`: borrarás `/` en lugar de `/tmp/algo`. Nunca dejes espacios tras una barra `/` y verifica siempre dos veces antes de pulsar `Enter`.

> **Si algo falla:**
> - **`cp: -r not specified; omitting directory`:** Intentaste copiar una carpeta sin la bandera recursiva `-r`; añade `cp -r origen destino`.
> - **`rmdir: Directory not empty`:** `rmdir` solo borra carpetas completamente vacías; usa `rm -r carpeta` cuando contenga archivos.

> **Dudas frecuentes:**
> - *¿Por qué Linux no tiene un comando `rename` básico universal y usa `mv`?* Porque mover un archivo dentro de la misma carpeta cambiando su nombre final es exactamente renombrarlo en el sistema de archivos.

#### Ejercicio verificable 2
¿Qué comando y bandera utilizas para crear de una sola vez la ruta anidada `proyecto/src/utils` aunque `proyecto` y `src` todavía no existan?

**Respuesta esperada:** mkdir -p proyecto/src/utils|mkdir -p
</details>

### Tema 3: Leer archivos y buscar ayuda real con `man`, `--help` y `less` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- inspeccionar archivos pequeños y gigantes sin colgar tu terminal usando `cat`, `head`, `tail` y `less`;
- consultar la documentación oficial instalada sin conexión mediante `man` y `--help`;
- moverte y buscar texto dentro de páginas largas en `less` (`/palabra`, `n`, `q`).

> **Antes de seguir:** Ningún ingeniero Linux memoriza las cuarenta banderas de `tar` o `rsync`. La verdadera habilidad es saber leer `--help` y `man` en diez segundos.

> **Problema real:** Ejecutas `cat servidor.log` sobre un archivo de 400 MB; la terminal se congela escupiendo millones de líneas ilegibles durante dos minutos y pierdes lo que estabas mirando arriba.

> **Modelo mental:** `cat` vuelca todo el vaso de agua de golpe sobre la mesa (útil solo para archivos cortos). **`head` y `tail`** toman únicamente la espuma superior o el fondo reciente (`tail -f` observa caer gotas nuevas en tiempo real). **`less`** abre un visor paginado que carga únicamente la pantalla visible, permitiéndote buscar hacia adelante con `/` y salir limpio con `q`.

#### Cómo funciona

```mermaid
flowchart LR
  File["Archivo grande o manual"] -->|"Pocas líneas"| Cat["cat / head -n 20 / tail -n 20"]
  File -->|"Miles de líneas"| Less["less (navega con flechas, /busca, q sale)"]
  Cmd["Cualquier comando"] -->|"--help / man"| Help["Documentación oficial offline"]
```

1. **Vista rápida (`head` y `tail`):** `head -n 15 archivo` muestra las primeras 15 líneas; `tail -n 30` las últimas 30; `tail -f` sigue creciendo en vivo mientras llegan logs nuevos.
2. **Paginador `less`:** Tanto `less archivo` como `man comando` usan las mismas teclas: `Espacio` avanza página, `/texto` + `Enter` busca texto, `n` salta a la siguiente coincidencia y `q` cierra y vuelve al prompt.
3. **Ayuda inmediata (`--help` vs `man`):** `comando --help` da un resumen rápido de banderas; `man comando` abre el manual completo con ejemplos y códigos de retorno.

#### Glosario del tema
- **`less`:** Visor paginado de terminal que permite leer y buscar dentro de archivos enormes sin cargarlos enteros en pantalla ni modificarlos.
- **`man` (Manual pages):** Sistema de documentación integrado en Unix/Linux organizado por secciones que explica sintaxis, opciones y comportamiento exacto de cada comando.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m0` · Archivo/entorno terminal en `~/labs/linux/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/linux/m0` · Ejecución: `seq 1 100 > /tmp/numeros.txt`.

Genera un archivo de 100 líneas en `/tmp`, lee únicamente sus extremos, búscale contenido con `head`/`tail` y consulta la ayuda rápida de `ls`:

```bash
seq 1 100 > /tmp/numeros.txt
head -n 5 /tmp/numeros.txt
tail -n 5 /tmp/numeros.txt
wc -l /tmp/numeros.txt
ls --help 2>&1 | head -n 12 || man -P cat ls | head -n 12
rm -f /tmp/numeros.txt
```

> **Salida esperada:** `head -n 5` imprime del `1` al `5`; `tail -n 5` imprime del `96` al `100`; `wc -l` confirma `100 /tmp/numeros.txt`, y la última línea muestra las primeras líneas de documentación de `ls`.

> **Trampa común:** Quedarse atrapado dentro de `man` o `less` pulsando `Ctrl+C` sin efecto y cerrando toda la ventana de terminal; dentro de ambos visores simplemente pulsa la tecla **`q`** (*quit*) para regresar limpio al shell.

> **Si algo falla:**
> - **`ls: illegal option -- -` en macOS:** Las utilidades BSD de macOS usan `man ls` en lugar de `--help` (las utilidades GNU de Linux sí incluyen `--help` en casi todos los binarios).
> - **`No manual entry for ...`:** Si estás dentro de un contenedor minimalista (`alpine`), las páginas `man` se recortan para ahorrar espacio; consulta `--help` o `man7.org`.

> **Dudas frecuentes:**
> - *¿Para qué sirve `wc -l`?* Cuenta cuántas líneas tiene un archivo o una salida de texto; es comodísimo para saber el tamaño de un log antes de abrirlo.

#### Ejercicio verificable 3
Cuando estás leyendo una página larga con `man` o `less`, ¿qué tecla pulsas para iniciar una búsqueda de texto y qué tecla pulsas para salir del visor?

**Respuesta esperada:** / para buscar y q para salir|/ y q
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Consolida tu manejo básico de la terminal:
1. Crea la estructura `/tmp/practica-m0/docs` y `/tmp/practica-m0/src` con un único comando `mkdir -p`.
2. Genera dentro un archivo con 50 líneas usando `seq 1 50`, muévelo de `docs` a `src` con `mv` y muestra únicamente sus últimas 10 líneas con `tail`.
3. Elimina `/tmp/practica-m0` limpiamente verificando con `ls` que ya no existe.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Jerarquía de directorios creada y manipulada desde terminal con lectura fluida de páginas man* en `~/labs/linux/m0`. En el [Módulo 1: Permisos y usuarios](/curso/linux/1) tomarás exactamente esta base para construir **Usuarios, permisos POSIX y propiedad de archivos**.
