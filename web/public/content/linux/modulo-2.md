# Módulo 2: Flujos de texto, pipes y filtros esenciales

> **Tu punto de partida real:** Ya dominas archivos y permisos. Ahora aprendes la filosofía central de Unix/Linux: conectar comandos pequeños e independientes mediante flujos estándar y tuberías (`|`) para buscar archivos, filtrar logs con `grep` y transformar datos al instante con `sed` y `awk`.

> **De dónde venimos:** En el [Módulo 1: Permisos y usuarios](/curso/linux/1) cerraste *Scripts y archivos de configuración protegidos con mínimo privilegio y permisos POSIX correctos*. Ahora abres `~/labs/linux/m2` dentro del proyecto **Servidor propio endurecido** para dar el siguiente paso lógico: **Flujos de texto, pipes y filtros esenciales**.

## Aprende construyendo

### Tema 1: Entrada/salida estándar (`stdin`, `stdout`, `stderr`) y redirecciones · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir los tres descriptores estándar de todo proceso Unix (**`0: stdin`**, **`1: stdout`**, **`2: stderr`**);
- redirigir resultados normales (`>`) y errores (`2>`) hacia archivos sin mezclarlos ni perder diagnósticos;
- combinar `stdout` y `stderr` correctamente (`> log.txt 2>&1`) entendiendo el orden de evaluación del shell.

> **Antes de seguir:** Cuando un comando imprime texto en tu pantalla, en realidad está escribiendo por **dos tuberías distintas**: los datos útiles van por el canal `1` (`stdout`) y los mensajes de error van por el canal `2` (`stderr`).

> **Problema real:** Ejecutas `find /etc -name "*.conf" > resultados.txt` creyendo que guardaste todo, pero la pantalla sigue llenándose de líneas `Permission denied`, o peor aún: intentas buscar un error dentro de `salida.log` y está vacío porque el error viajó por `stderr` y no por `stdout`.

> **Modelo mental:** Todo programa en Linux tiene un embudo de entrada (**`0: stdin`**) y dos grifos de salida independientes: un grifo azul de datos normales (**`1: stdout`**) y un grifo rojo de alarmas (**`2: stderr`**). Redirigir con `>` solo conecta el grifo azul a un archivo; el grifo rojo sigue goteando directo a la pantalla a menos que uses `2>` o los unas con `2>&1`.

#### Cómo funciona

```mermaid
flowchart LR
  In["stdin (0): Teclado o archivo <"] --> Proc["Proceso Linux"]
  Proc -->|"stdout (1): > sobrescribe, >> añade"| Out["Archivo salida.log"]
  Proc -->|"stderr (2): 2> errores.log"| Err["Archivo errores.log o /dev/null"]
```

1. **Sobrescribir vs Añadir:** `>` crea o vacía el archivo destino antes de escribir; `>>` añade líneas nuevas al final conservando el historial previo.
2. **Separar canales (`1>` y `2>`):** Puedes enviar datos limpios a `datos.csv` y guardar advertencias en `errores.log`, o silenciar errores esperados enviando `2>/dev/null`.
3. **Orden estricto en `2>&1`:** El shell lee las redirecciones de izquierda a derecha: `cmd > todo.log 2>&1` primero apunta `1` al archivo y luego apunta `2` adonde apunta `1`. Invertir el orden (`2>&1 > todo.log`) deja los errores en pantalla.

#### Glosario del tema
- **`stdout` y `stderr`:** Descriptores de archivo `1` (salida estándar de datos) y `2` (salida estándar de errores y diagnósticos) abiertos automáticamente para cada proceso.
- **`/dev/null`:** Dispositivo virtual especial del kernel ("agujero negro") que descarta silenciosamente todo byte escrito en él.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m2` · Archivo/entorno `mi_script.sh` · Estado previo: arrancas limpio en `~/labs/linux/m2` tras completar la preparación inicial del capítulo · Ejecución: `ls /tmp /ruta_inexistente_demo > /tmp/ok.log 2> /tmp/err.log`.

Ejecuta un comando que genere simultáneamente salida normal y error real, sepáralos en dos archivos y luego únelos limpiamente en un único log:

```bash
ls /tmp /ruta_inexistente_demo > /tmp/ok.log 2> /tmp/err.log
cat /tmp/ok.log | head -n 5
cat /tmp/err.log
ls /tmp /ruta_inexistente_demo > /tmp/todo.log 2>&1
grep -i "inexistente" /tmp/todo.log
rm -f /tmp/ok.log /tmp/err.log /tmp/todo.log
```

> **Salida esperada:** `/tmp/ok.log` contiene únicamente el listado de `/tmp`; `/tmp/err.log` contiene únicamente el mensaje `No such file or directory`; y `/tmp/todo.log` reúne ambos flujos permitiendo encontrar la línea con `grep`.

> **Trampa común:** Escribir `comando > archivo.txt < archivo.txt` o `cat archivo | ... > archivo` intentando leer y sobrescribir el mismo archivo en una sola línea: el shell trunca `archivo.txt` a `0 bytes` **antes** de que el comando alcance a leerlo, borrando tus datos. Usa siempre un archivo temporal o `tee`.

> **Si algo falla:**
> - **`ls: ...: No such file or directory` siguió apareciendo en pantalla aunque usaste `>`:** Porque olvidaste `2>` o `2>&1`; `>` sin número solo redirige el canal `1`.
> - **Necesitas ver la salida en pantalla Y guardarla en archivo al mismo tiempo:** Usa tubería hacia `tee`: `comando 2>&1 | tee salida.log` (añade `-a` a `tee` para anexar sin sobrescribir).

> **Dudas frecuentes:**
> - *¿Qué significa `&>` en Bash?* Es una abreviatura cómoda de Bash moderno equivalente a `> archivo 2>&1`, aunque la forma explícita `> archivo 2>&1` funciona en todas las shells POSIX (`sh`, `dash`, `bash`, `zsh`).

#### Ejercicio verificable 1
Si quieres ejecutar `mi_script.sh` guardando tanto su salida estándar (`stdout`) como sus errores (`stderr`) dentro del mismo archivo `run.log` de forma portable, ¿qué sintaxis usas al final del comando?

**Respuesta esperada:** > run.log 2>&1
</details>

### Tema 2: Pipes y búsqueda exacta con `grep`, `find` y `sort`/`uniq` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- encadenar varios comandos mediante tuberías (`|`) pasando `stdout` de uno al `stdin` del siguiente;
- buscar archivos por nombre, tamaño o antigüedad con `find` y contenido dentro de archivos con `grep`;
- contar frecuencias y eliminar duplicados ordenando correctamente con `sort | uniq -c`.

> **Antes de seguir:** El comando **`uniq`** solo detecta líneas repetidas que estén **adyacentes** (una pegada debajo de la otra). Si no pasas `sort` antes de `uniq`, los duplicados separados no se agruparán jamás.

> **Problema real:** Tienes un log de accesos con 50.000 líneas y necesitas saber en cinco segundos cuáles son las 3 direcciones IP o códigos de error que más se repiten, sin abrir Python ni Excel.

> **Modelo mental:** Una tubería **`|`** conecta la boca de salida (`stdout`) de una herramienta especializada directo al embudo de entrada (`stdin`) de la siguiente, procesando línea a línea en flujo continuo sin guardar archivos intermedios. Primero **`grep`** filtra paja, luego **`sort`** agrupa iguales juntos, **`uniq -c`** cuenta cada grupo y **`sort -nr`** ordena de mayor a menor frecuencia.

#### Cómo funciona

```mermaid
flowchart LR
  Log["access.log"] -->|"grep 'ERROR'"| G["Solo errores"]
  G -->|"sort"| S["Iguales juntos"]
  S -->|"uniq -c"| U["Cuenta repetidos"]
  U -->|"sort -nr | head -n 5"| Top["Top 5 errores"]
```

1. **Búsqueda de contenido (`grep`):** `grep -rn "patron" carpeta/` busca recursivamente mostrando archivo y número de línea; `-i` ignora mayúsculas y `-E` activa expresiones regulares extendidas.
2. **Búsqueda de archivos (`find`):** A diferencia de `grep` (que busca **dentro** del texto), `find ruta -name "*.log" -mtime -1` localiza archivos en disco por nombre, tipo (`-type f`), tamaño (`-size +10M`) o fecha de modificación.
3. **Agregación rápida (`sort | uniq -c`):** Ordena alfabéticamente para juntar repetidos, cuenta con `uniq -c` y vuelve a ordenar numéricamente al revés (`-nr`) para ver el ranking superior.

#### Glosario del tema
- **Pipe (`|`):** Operador del shell que conecta la salida estándar (`stdout`) del comando izquierdo directamente con la entrada estándar (`stdin`) del comando derecho.
- **`find` vs `grep`:** `find` localiza archivos y directorios por sus metadatos (nombre, tamaño, permisos, fecha); `grep` busca líneas coincidentes dentro de un flujo o archivo de texto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m2` · Archivo/entorno terminal en `~/labs/linux/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/linux/m2` · Ejecución: `mkdir -p /tmp/lab-linux-m2`.

Genera un archivo de logs simulado con distintos códigos HTTP y construye un pipeline que cuente qué códigos fallaron más veces de mayor a menor, además de ubicar el archivo con `find`:

```bash
mkdir -p /tmp/lab-linux-m2
cat << 'EOF' > /tmp/lab-linux-m2/api.log
200 /users
500 /checkout
200 /health
404 /favicon
500 /checkout
502 /payments
500 /checkout
404 /favicon
EOF
grep -E '^(4|5)[0-9]{2}' /tmp/lab-linux-m2/api.log | sort | uniq -c | sort -nr
find /tmp/lab-linux-m2 -type f -name "*.log"
rm -rf /tmp/lab-linux-m2
```

> **Salida esperada:** El pipeline imprime `3 500 /checkout` arriba, seguido de `2 404 /favicon` y `1 502 /payments`, omitiendo los `200`. `find` imprime la ruta `/tmp/lab-linux-m2/api.log`.

> **Trampa común:** Ejecutar `uniq -c api.log` directamente sin `sort` previo: cuando los eventos vienen intercalados en el tiempo, `uniq` los cuenta por separado en lugar de sumar sus totales.

> **Si algo falla:**
> - **`grep` devuelve líneas parciales que no querías:** Añade `-w` para palabras completas o ancla con `^` (inicio de línea) y `$` (fin de línea).
> - **`find` muestra cientos de líneas `Permission denied` buscando desde `/`:** Filtra el ruido añadiendo `2>/dev/null` al final o restringe la búsqueda a la ruta concreta (`/var/log`).

> **Dudas frecuentes:**
> - *¿Cómo veo también 3 líneas antes y después de cada coincidencia en `grep`?* Usa `-C 3` (*context*), `-B 3` (*before*) o `-A 3` (*after*).

#### Ejercicio verificable 2
¿Por qué es obligatorio ejecutar `sort` justo antes de `uniq -c` cuando cuentas ocurrencias de errores dispersos a lo largo de un archivo de log?

**Respuesta esperada:** Porque uniq solo agrupa y cuenta líneas repetidas que están adyacentes|porque uniq requiere entrada ordenada
</details>

### Tema 3: Transformar texto y logs en línea con `sed` y `awk` · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- realizar sustituciones de texto limpias en flujos o archivos con `sed`;
- extraer columnas específicas y calcular sumas o promedios sobre texto estructurado con `awk`;
- combinar `grep`, `awk` y `sed` sin necesidad de escribir scripts largos para tareas operativas.

> **Antes de seguir:** No necesitas dominar todo el lenguaje completo de `sed` ni `awk`. Con conocer `s/viejo/nuevo/g` en `sed` y la extracción de campos `$1, $2, $NF` con delimitador `-F` en `awk` resuelves el 90 % del trabajo diario en servidores.

> **Problema real:** Tienes una lista de líneas tipo `2026-12-05T10:15:00Z INFO user=ana latency=140ms` y necesitas extraer únicamente la columna de usuario y el número de latencia limpio (sin `ms`) para calcular el promedio o filtrar los lentos.

> **Modelo mental:** **`sed`** (*stream editor*) es unas tijeras y pegamento para editar línea por línea según patrones (`s/buscar/reemplazar/g` cambia todas las ocurrencias en cada línea). **`awk`** es una hoja de cálculo programable en terminal: divide cada línea automáticamente en columnas (`$1`, `$2`, `$3`...) usando espacios o el separador `-F','` que indiques, permitiéndote filtrar filas y acumular totales en `END { ... }`.

#### Cómo funciona

```mermaid
flowchart LR
  Raw["linea: 200 /api latency=120ms"] -->|"sed 's/ms//'"| Clean["200 /api latency=120"]
  Clean -->|"awk '{print $2, $3}'"| Cols["/api latency=120"]
```

1. **Sustitución con `sed`:** `sed 's/http:/https:/g'` reemplaza todas las apariciones (`g` global) sin tocar el archivo original salvo que uses `-i` (*in-place*).
2. **Columnas con `awk`:** `$0` representa la línea completa, `$1` la primera columna, `$NF` la última columna. Con `-F:` cambias el separador (ideal para `/etc/passwd` o CSV simples).
3. **Agregación con `awk`:** Bloques como `awk '$1 >= 500 {sum += $3; n++} END {print sum/n}'` permiten filtrar y calcular estadísticas en un solo paso sin archivos temporales.

#### Glosario del tema
- **`sed`:** Editor de flujos no interactivo diseñado para buscar, borrar o sustituir patrones en texto línea a línea.
- **`awk`:** Herramienta y mini-lenguaje orientado a procesar texto estructurado por columnas/campos y calcular resúmenes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m2` · Archivo/entorno terminal en `~/labs/linux/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/linux/m2` · Ejecución: `producto,categoria,precio`.

Procesa un archivo CSV delimitado por comas usando `sed` para normalizar texto y `awk` para filtrar filas y sumar un total en una sola tubería:

```bash
cat << 'EOF' > /tmp/ventas.csv
producto,categoria,precio
teclado,hw,45usd
cable,hw,10usd
licencia,sw,120usd
raton,hw,25usd
EOF
sed 's/usd//' /tmp/ventas.csv | awk -F',' 'NR>1 && $2=="hw" {total += $3; count++} END {print "Items HW:", count, "Total USD:", total}'
rm -f /tmp/ventas.csv
```

> **Salida esperada:** `sed` elimina el sufijo `usd`, y `awk` salta la cabecera (`NR>1`), filtra únicamente categoría `hw` (`$2=="hw"`) e imprime `Items HW: 3 Total USD: 80`.

> **Trampa común:** Usar `sed -i 's/a/b/' archivo` en macOS sin recordar que BSD `sed` exige argumento de backup (`sed -i ''` o `sed -i.bak`), mientras GNU `sed` en Linux acepta `-i` directo. Usar `sed -i.bak ... && rm -f archivo.bak` funciona de forma portable en ambos sistemas.

> **Si algo falla:**
> - **`awk` falla en zsh/bash al usar `$1` dentro de comillas dobles:** El shell intenta expandir `$1` como argumento del script antes de que `awk` lo vea! Envuelve siempre el programa de `awk` entre **comillas simples** `'...'`.
> - **Tu texto contiene barras `/` en la sustitución de `sed` (como URLs o rutas):** Cambia el delimitador `/` por `|` o `#`: `sed 's|http://|https://|g'`.

> **Dudas frecuentes:**
> - *¿Qué significa `NR>1` en `awk`?* `NR` es *Number of Record* (número de línea actual). `NR>1` omite la primera línea (la cabecera del CSV).

#### Ejercicio verificable 3
Dentro de un bloque `awk -F','`, ¿qué variable representa el valor de la tercera columna de cada línea y qué variable representa el número total de columnas (`last field`)?

**Respuesta esperada:** $3 y $NF
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Construye un pipeline de diagnóstico real de texto:
1. Crea un archivo `/tmp/eventos.log` con 6 líneas mezclando niveles `INFO`, `WARN` y `ERROR`.
2. Separa únicamente los `ERROR` con `grep`, cuenta repeticiones con `sort | uniq -c` y ordénalos de mayor a menor.
3. Prueba una sustitución con `sed` y extrae una columna específica con `awk` encerrando la expresión entre comillas simples.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Pipeline de análisis de logs en una línea capaz de filtrar, contar y reformatear salidas reales* en `~/labs/linux/m2`. En el [Módulo 3: Procesos y systemd](/curso/linux/3) tomarás exactamente esta base para construir **Procesos, señales, memoria y servicios systemd**.
