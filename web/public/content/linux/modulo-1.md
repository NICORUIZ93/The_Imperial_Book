# Módulo 1: Tuberías (pipes), redirecciones y la filosofía Unix

> **De dónde venimos:** En el [Módulo 0: Terminal desde cero](/curso/linux/0) dejaste listo en `~/labs/linux/aurora-sys`: *Carpeta viva ~/labs/linux/aurora-sys inicializada con estructura base de trabajo*. Seguimos trabajando dentro de **la misma carpeta `~/labs/linux/aurora-sys`** de **Servidor Tienda Aurora Sys (aurora-sys)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Tuberías (pipes), redirecciones y la filosofía Unix**.

## Aprende construyendo

### Tema 1: stdin (0), stdout (1) y stderr (2): redirigir salidas y errores · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- diferenciar `>` (sobrescribe) de `>>` (añade al final): Evita perder archivos existentes
- descartar ruido enviándolo a `/dev/null`: El «agujero negro» oficial de Linux
- guardar un reporte en `logs/resumen.txt`: Redirección limpia verificada

> **Antes de empezar:** Todo programa en Linux tiene 3 canales estándar: entrada (`0`), salida normal (`1`) y salida de errores (`2`).

> **Problema real:** Un script redirige con `>` pensando que guarda los errores, pero los errores se escapan por pantalla o sobrescriben el archivo anterior.

> **En palabras sencillas:** `>` borra y escribe desde cero; `>>` añade al final sin borrar; `2>` captura solo errores; y `2>&1` junta errores y salida normal en el mismo canal.

#### Cómo funciona

```mermaid
flowchart LR
  Cmd["Comando"] -->|"1> salida.txt"| Out["stdout"]
  Cmd -->|"2> errores.txt"| Err["stderr"]
```

1. **Diferenciar `>` (sobrescribe) de `>>` (añade al final):** Evita perder archivos existentes.
2. **Descartar ruido enviándolo a `/dev/null`:** El «agujero negro» oficial de Linux.
3. **Guardar un reporte en `logs/resumen.txt`:** Redirección limpia verificada.

#### Glosario del tema
- **`stdout` / `stderr`:** Canales estándar de salida normal (descriptor 1) y mensajes de error (descriptor 2).
- **`/dev/null`:** Dispositivo especial que descarta silenciosamente todo lo que se le escribe.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `scripts/02_redirecciones.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `datos/productos.csv`, `scripts/` · Comando para probarlo: `bash scripts/02_redirecciones.sh`.

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/02_redirecciones.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
echo "Reporte generado:" > logs/resumen.txt
wc -l datos/productos.csv >> logs/resumen.txt
cat logs/resumen.txt
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/02_redirecciones.sh
```

La primera línea crea limpio `logs/resumen.txt` con `>` y la segunda añade el conteo debajo con `>>`.

> **Salida esperada:**
> ```text
> Reporte generado:
> 5 datos/productos.csv
> ```

> **Trampa común:** Hacer `sort datos.txt > datos.txt` sobre el mismo archivo: el shell trunca `datos.txt` a 0 bytes ANTES de que `sort` lo lea, vaciándolo por completo.

> **Si algo falla:**
> - **Solución segura al ordenar un archivo sobre sí mismo:** Usa `sort -o datos.txt datos.txt` o un archivo temporal.

> **Dudas frecuentes:**
> - *¿Qué hace `tee archivo.log`?* Muestra la salida en pantalla Y la guarda en un archivo a la vez.

#### Ejercicio verificable 1
¿Qué diferencia hay entre `echo hola > a.txt` y `echo hola >> a.txt`?

**Respuesta esperada:** > sobrescribe completamente el archivo desde cero, mientras >> añade la línea al final conservando el contenido anterior

</details>

### Tema 2: Conectar herramientas en cadena con pipes (|), cut, sort y uniq · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- saltar la cabecera csv con `tail -n +2`: Evita contar la palabra `categoria` como dato
- extraer la columna 3 con `cut -d, -f3`: Separador coma, campo 3
- ordenar siempre antes de `uniq -c`: `uniq` solo agrupa líneas adyacentes iguales

> **Antes de empezar:** La filosofía Unix es brillante: en vez de un programa gigante, conectas piezas diminutas con `|` donde la salida de una alimenta la entrada de la siguiente.

> **Problema real:** Alguien intenta usar `uniq` directamente sobre un archivo desordenado y se pregunta por qué siguen apareciendo duplicados.

> **En palabras sencillas:** Una tubería (`|`) es una cinta transportadora de fábrica: `cut` extrae la columna categoría -> `sort` las ordena juntas -> `uniq -c` cuenta cuántas veces aparece cada una.

#### Cómo funciona

```mermaid
flowchart LR
  CSV["productos.csv"] -->|"tail -n +2"| Cut["cut -d, -f3"] -->|"|"| Sort["sort"] -->|"|"| Uniq["uniq -c"]
```

1. **Saltar la cabecera CSV con `tail -n +2`:** Evita contar la palabra `categoria` como dato.
2. **Extraer la columna 3 con `cut -d, -f3`:** Separador coma, campo 3.
3. **Ordenar siempre antes de `uniq -c`:** `uniq` solo agrupa líneas adyacentes iguales.

#### Glosario del tema
- **Pipe (`|`):** Conecta `stdout` de un comando directamente al `stdin` del siguiente en memoria sin archivos temporales.
- **`sort | uniq -c`:** Combinación clásica para contar frecuencias de valores en texto o logs.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `scripts/03_pipeline_categorias.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `datos/productos.csv` · Comando para probarlo: `bash scripts/03_pipeline_categorias.sh`.

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/03_pipeline_categorias.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
tail -n +2 datos/productos.csv | cut -d, -f3 | sort | uniq -c | sort -nr
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/03_pipeline_categorias.sh
```

En una sola línea sin programar nada obtuviste el conteo de productos por categoría ordenado de mayor a menor.

> **Salida esperada:**
> ```text
> 2 Tecnologia
> 1 Hogar
> 1 Bebidas
> ```

> **Trampa común:** Olvidar `sort` antes de `uniq`: si `Tecnologia` aparece en la línea 1 y en la línea 5, `uniq` no las agrupa.

> **Si algo falla:**
> - **`sort -n` vs `sort` normal:** Sin `-n`, `10` se ordena antes que `2` (orden alfabético); `-n` ordena numéricamente y `-r` invierte.

> **Dudas frecuentes:**
> - *¿Cómo quito duplicados en un solo paso?* `sort -u` ordena y elimina duplicados directamente.

#### Ejercicio verificable 2
¿Por qué casi siempre debemos ejecutar `sort` justo antes de `uniq` en una tubería de Linux?

**Respuesta esperada:** Porque uniq solo detecta y agrupa líneas repetidas cuando están inmediatamente contiguas

</details>

### Tema 3: Buscar archivos por nombre, tamaño y antigüedad con find y xargs · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- filtrar por tipo (`-type f` archivos, `-type d` carpetas) y patrón (`-name "*.csv"`): Búsqueda instantánea
- usar `-print0 | xargs -0` cuando puedan existir espacios en nombres de archivo: Regla profesional que evita roturas por espacios
- comprobar cuántos archivos `.sh` creaste hasta ahora en tu proyecto: Verificación directa en `aurora-sys`

> **Antes de empezar:** Cuando un servidor tiene 100 000 archivos, necesitas localizar en segundos todos los `.log` mayores a 50 MB o modificados en las últimas 24 horas.

> **Problema real:** Buscar carpetas una por una a mano en un incidente de disco lleno toma demasiado tiempo.

> **En palabras sencillas:** `find <ruta> -name "*.log" -type f` recorre el árbol buscando exactamente lo que pides y puede entregar la lista de forma segura a otro comando con `-print0 | xargs -0`.

#### Cómo funciona

```mermaid
flowchart LR
  Find["find . -type f -name '*.sh'"] -->|"xargs"| Action["wc -l / inspección masiva"]
```

1. **Filtrar por tipo (`-type f` archivos, `-type d` carpetas) y patrón (`-name "*.csv"`):** Búsqueda instantánea.
2. **Usar `-print0 | xargs -0` cuando puedan existir espacios en nombres de archivo:** Regla profesional que evita roturas por espacios.
3. **Comprobar cuántos archivos `.sh` creaste hasta ahora en tu proyecto:** Verificación directa en `aurora-sys`.

#### Glosario del tema
- **`find`:** Utilidad estándar para localizar archivos y directorios por nombre, tamaño (`-size`), permisos o fecha (`-mtime`).
- **`xargs`:** Construye y ejecuta comandos usando líneas recibidas por entrada estándar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `scripts/04_buscar_archivos.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `datos/productos.csv`, `logs/aurora.log` · Comando para probarlo: `bash scripts/04_buscar_archivos.sh`.

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/04_buscar_archivos.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
find . -maxdepth 2 -type f ( -name "*.csv" -o -name "*.log" ) | sort
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/04_buscar_archivos.sh
```

Localiza limpiamente todos tus archivos `.csv` y `.log` dentro del árbol de `aurora-sys`.

> **Salida esperada:**
> ```text
> ./datos/productos.csv
> ./logs/aurora.log
> ```

> **Trampa común:** Olvidar comillas alrededor de `"*.log"` en `find`: el shell expande el asterisco antes de pasarlo a `find` y produce errores raros.

> **Si algo falla:**
> - **Buscar archivos mayores a 100 MB en producción:** `find /var/log -type f -size +100M 2>/dev/null`.

> **Dudas frecuentes:**
> - *¿Existe una alternativa moderna más rápida para desarrolladores?* `fd` (para `find`) y `rg` / ripgrep (para `grep`).

#### Ejercicio verificable 3
¿Por qué se recomienda combinar `find ... -print0 | xargs -0` al procesar archivos automáticamente?

**Respuesta esperada:** Porque separa las rutas con el carácter nulo evitando que nombres de archivo con espacios rompan los argumentos

</details>

> **Hacia dónde vamos:** Ya tienes listo *Flujos combinados de análisis de CSV y logs sobre datos/productos.csv y logs/aurora.log* dentro de `~/labs/linux/aurora-sys`. En el [Módulo 2: grep, sed y awk](/curso/linux/2) continuaremos sobre estos mismos archivos para avanzar a **Filtrar y transformar texto como un cirujano: grep, sed y awk**.
