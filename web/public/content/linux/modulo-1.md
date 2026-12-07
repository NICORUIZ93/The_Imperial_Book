# Módulo 1: Tuberías (pipes), redirecciones y la filosofía Unix

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Tuberías (pipes), redirecciones y la filosofía Unix**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **stdin (0), stdout (1) y stderr (2): redirigir salidas y errores**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Tuberías (pipes), redirecciones y la filosofía Unix**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En sistemas tipo UNIX/Linux, «todo se comporta como un archivo» o flujo de bytes (archivos regulares, dispositivos, sockets, tuberías). Los permisos (`rwx` para usuario, grupo y otros), las variables de entorno y la redirección `stdin`/`stdout`/`stderr` permiten componer herramientas pequeñas y predecibles. En este módulo aplicas exactamente ese principio al trabajar con **Tuberías (pipes), redirecciones y la filosofía Unix**.

**Ficha conceptual (las 5 preguntas clave para Tuberías (pipes), redirecciones y la filosofía Unix):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Tuberías (pipes), redirecciones y la filosofía Unix** dentro de `linux`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Tuberías (pipes), redirecciones y la filosofía Unix** en proyectos de linux. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `linux`. |
| **Por qué se aplica aquí** | Porque dominar **Tuberías (pipes), redirecciones y la filosofía Unix** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Tuberías (pipes), redirecciones y la filosofía Unix**. |


### Tema 1: stdin (0), stdout (1) y stderr (2): redirigir salidas y errores · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- diferenciar `>` (sobrescribe) de `>>` (añade al final): Evita perder archivos existentes
- descartar ruido enviándolo a `/dev/null`: El «agujero negro» oficial de Linux
- guardar un reporte en `logs/resumen.txt`: Redirección limpia verificada

**Problema real:** Un script redirige con `>` pensando que guarda los errores, pero los errores se escapan por pantalla o sobrescriben el archivo anterior.

#### Cómo funciona

```mermaid
flowchart LR
  Cmd["Comando"] -->|"1> salida.txt"| Out["stdout"]
  Cmd -->|"2> errores.txt"| Err["stderr"]
```

1. **Diferenciar `>` (sobrescribe) de `>>` (añade al final):** Evita perder archivos existentes.
2. **Descartar ruido enviándolo a `/dev/null`:** El «agujero negro» oficial de Linux.
3. **Guardar un reporte en `logs/resumen.txt`:** Redirección limpia verificada.

#### Conceptos clave
- **`stdout` / `stderr`:** Canales estándar de salida normal (descriptor 1) y mensajes de error (descriptor 2).
- **`/dev/null`:** Dispositivo especial que descarta silenciosamente todo lo que se le escribe.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Reporte generado:
5 datos/productos.csv
```

> **Trampa común:** Hacer `sort datos.txt > datos.txt` sobre el mismo archivo: el shell trunca `datos.txt` a 0 bytes ANTES de que `sort` lo lea, vaciándolo por completo.

**Si algo falla:**
- **Solución segura al ordenar un archivo sobre sí mismo:** Usa `sort -o datos.txt datos.txt` o un archivo temporal.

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

**Problema real:** Alguien intenta usar `uniq` directamente sobre un archivo desordenado y se pregunta por qué siguen apareciendo duplicados.

#### Cómo funciona

```mermaid
flowchart LR
  CSV["productos.csv"] -->|"tail -n +2"| Cut["cut -d, -f3"] -->|"|"| Sort["sort"] -->|"|"| Uniq["uniq -c"]
```

1. **Saltar la cabecera CSV con `tail -n +2`:** Evita contar la palabra `categoria` como dato.
2. **Extraer la columna 3 con `cut -d, -f3`:** Separador coma, campo 3.
3. **Ordenar siempre antes de `uniq -c`:** `uniq` solo agrupa líneas adyacentes iguales.

#### Conceptos clave
- **Pipe (`|`):** Conecta `stdout` de un comando directamente al `stdin` del siguiente en memoria sin archivos temporales.
- **`sort | uniq -c`:** Combinación clásica para contar frecuencias de valores en texto o logs.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
2 Tecnologia
1 Hogar
1 Bebidas
```

> **Trampa común:** Olvidar `sort` antes de `uniq`: si `Tecnologia` aparece en la línea 1 y en la línea 5, `uniq` no las agrupa.

**Si algo falla:**
- **`sort -n` vs `sort` normal:** Sin `-n`, `10` se ordena antes que `2` (orden alfabético); `-n` ordena numéricamente y `-r` invierte.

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

**Problema real:** Buscar carpetas una por una a mano en un incidente de disco lleno toma demasiado tiempo.

#### Cómo funciona

```mermaid
flowchart LR
  Find["find . -type f -name '*.sh'"] -->|"xargs"| Action["wc -l / inspección masiva"]
```

1. **Filtrar por tipo (`-type f` archivos, `-type d` carpetas) y patrón (`-name "*.csv"`):** Búsqueda instantánea.
2. **Usar `-print0 | xargs -0` cuando puedan existir espacios en nombres de archivo:** Regla profesional que evita roturas por espacios.
3. **Comprobar cuántos archivos `.sh` creaste hasta ahora en tu proyecto:** Verificación directa en `aurora-sys`.

#### Conceptos clave
- **`find`:** Utilidad estándar para localizar archivos y directorios por nombre, tamaño (`-size`), permisos o fecha (`-mtime`).
- **`xargs`:** Construye y ejecuta comandos usando líneas recibidas por entrada estándar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
./datos/productos.csv
./logs/aurora.log
```

**Trampa común:** Olvidar comillas alrededor de `"*.log"` en `find`: el shell expande el asterisco antes de pasarlo a `find` y produce errores raros.

**Si algo falla:**
- **Buscar archivos mayores a 100 MB en producción:** `find /var/log -type f -size +100M 2>/dev/null`.

#### Ejercicio verificable 3
¿Por qué se recomienda combinar `find ... -print0 | xargs -0` al procesar archivos automáticamente?

**Respuesta esperada:** Porque separa las rutas con el carácter nulo evitando que nombres de archivo con espacios rompan los argumentos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **stdin (0), stdout (1) y stderr (2): redirigir salidas y errores**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Tuberías (pipes), redirecciones y la filosofía Unix** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un servicio falla al arrancar y en lugar de revisar `journalctl -u servicio` o `systemctl status`, se reinicia la máquina a ciegas.

#### Procedimiento recomendado antes de programar (Tuberías (pipes), redirecciones y la filosofía Unix)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Tuberías (pipes), redirecciones y la filosofía Unix** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Tuberías (pipes), redirecciones y la filosofía Unix** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Tuberías (pipes), redirecciones y la filosofía Unix** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Tuberías (pipes), redirecciones y la filosofía Unix** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Tuberías (pipes), redirecciones y la filosofía Unix** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Tuberías (pipes), redirecciones y la filosofía Unix** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/linux/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/linux/2).
