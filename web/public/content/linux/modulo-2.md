# Módulo 2: Filtrar y transformar texto como un cirujano: grep, sed y awk

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Filtrar y transformar texto como un cirujano: grep, sed y awk**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Buscar patrones en logs y código con grep y expresiones regulares**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Filtrar y transformar texto como un cirujano: grep, sed y awk**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En sistemas tipo UNIX/Linux, «todo se comporta como un archivo» o flujo de bytes (archivos regulares, dispositivos, sockets, tuberías). Los permisos (`rwx` para usuario, grupo y otros), las variables de entorno y la redirección `stdin`/`stdout`/`stderr` permiten componer herramientas pequeñas y predecibles. En este módulo aplicas exactamente ese principio al trabajar con **Filtrar y transformar texto como un cirujano: grep, sed y awk**.

**Ficha conceptual (las 5 preguntas clave para Filtrar y transformar texto como un cirujano: grep, sed y awk):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Filtrar y transformar texto como un cirujano: grep, sed y awk** dentro de `linux`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Filtrar y transformar texto como un cirujano: grep, sed y awk** en proyectos de linux. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `linux`. |
| **Por qué se aplica aquí** | Porque dominar **Filtrar y transformar texto como un cirujano: grep, sed y awk** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Filtrar y transformar texto como un cirujano: grep, sed y awk**. |


### Tema 1: Buscar patrones en logs y código con grep y expresiones regulares · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `-e` (regex extendida), `-i` (ignorar mayúsculas), `-n` (línea) y `-c` (contar): Las 4 banderas más usadas
- usar `-v` para invertir y excluir ruido (`grep -v "info"`): Deja solo advertencias y errores
- buscar errores en `logs/aurora.log`: Resultado inmediato en milisegundos

**Problema real:** Leer un log de 50 000 líneas buscando a ojo el motivo de un error `503`.

#### Cómo funciona

```mermaid
flowchart LR
  Log["logs/aurora.log"] -->|"grep -En 'ERROR|503'"| Match["Líneas 3 y 5 con su número exacto"]
```

1. **Usar `-E` (regex extendida), `-i` (ignorar mayúsculas), `-n` (línea) y `-c` (contar):** Las 4 banderas más usadas.
2. **Usar `-v` para invertir y excluir ruido (`grep -v "INFO"`):** Deja solo advertencias y errores.
3. **Buscar errores en `logs/aurora.log`:** Resultado inmediato en milisegundos.

#### Conceptos clave
- **`grep`:** Herramienta estándar para filtrar líneas que coinciden con un texto o expresión regular.
- **Bandera `-C N`:** Muestra `N` líneas de contexto antes y después de cada coincidencia encontrada.

[Laboratorio visual interactivo: Permisos chmod 755, 644 y 600 en tiempo real](/visuals/temas/linux/permisos-chmod-pipes.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/05_grep_errores.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
grep -En "ERROR|WARN" logs/aurora.log
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/05_grep_errores.sh
```

Aísla al instante las líneas 3, 4 y 5 problemáticas del servidor junto con su código HTTP (`503`, `429`, `500`).

**Salida esperada:**
```text
3:... ERROR POST /api/pagos 503...
4:... WARN ... 429...
5:... ERROR ... 500...
```

> **Trampa común:** Usar `grep -r` sobre una carpeta con `node_modules` o `.git` sin `--exclude-dir=.git`.

**Si algo falla:**
- **Contar solo cuántos errores hay:** `grep -c "ERROR" logs/aurora.log` devuelve `2`.

#### Ejercicio verificable 1
¿Qué bandera de `grep` invierte la búsqueda para mostrar únicamente las líneas que NO contienen un patrón?

**Respuesta esperada:** -v

</details>

### Tema 2: Transformar y limpiar flujos de texto con sed · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar siempre `sed` primero en pantalla sin `-i`: Verificas el resultado antes de modificar archivos en disco
- usar otro delimitador (`s|http://a|https://b|g`) cuando hay barras `/` en urls: Evita un bosque de barras invertidas `\/`
- limpiar o renombrar etiquetas sobre `datos/productos.csv`: Salida verificada al instante

**Problema real:** Necesitas reemplazar un nombre de host o anonimizar correos en 20 archivos de configuración manualmente.

#### Cómo funciona

```mermaid
flowchart LR
  In["productos.csv"] -->|"sed 's/Tecnologia/Tech/g'"| Out["Flujo transformado sin dañar original"]
```

1. **Probar siempre `sed` primero en pantalla sin `-i`:** Verificas el resultado antes de modificar archivos en disco.
2. **Usar otro delimitador (`s|http://a|https://b|g`) cuando hay barras `/` en URLs:** Evita un bosque de barras invertidas `\/`.
3. **Limpiar o renombrar etiquetas sobre `datos/productos.csv`:** Salida verificada al instante.

#### Conceptos clave
- **`sed`:** Editor de flujo no interactivo ideal para sustituciones y filtrado de líneas por rango.
- **Delimitador alternativo (`s|...|...|g`):** Permite elegir `|` o `#` en vez de `/` cuando sustituyes rutas de archivos o URLs.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/06_sed_limpieza.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
sed 's/Tecnologia/Tech/g' datos/productos.csv
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/06_sed_limpieza.sh
```

Transforma el texto en la salida estándar manteniendo intacto `datos/productos.csv`.

**Salida esperada:**
```text
CSV con Tecnologia sustituido por Tech
```

> **Trampa común:** Usar `sed -i` sin conocer la diferencia entre macOS (`sed -i ""`) y Linux (`sed -i`): en scripts portables es mejor escribir a un archivo temporal y moverlo con `mv`.

**Si algo falla:**
- **Extraer solo líneas 2 a 4 de un archivo:** `sed -n "2,4p" datos/productos.csv`.

#### Ejercicio verificable 2
¿Por qué al sustituir URLs o rutas de carpetas con `sed` conviene escribir `s|origen|destino|g` en lugar de usar `/`?

**Respuesta esperada:** Para no tener que escapar cada barra diagonal `/` presente dentro de la URL o ruta

</details>

### Tema 3: Extraer columnas, filtrar y sumar números con awk · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `-f,` para archivos csv y `nr > 1` para saltar la cabecera: Claro y expresivo
- sumar valor total del inventario (`$4 * $5`) en una línea: Cálculo instantáneo en terminal
- formatear salida con `printf`: Números limpios con 2 decimales

**Problema real:** Escribir un programa entero en Python o Java solo para sumar una columna de un CSV de 10 000 líneas.

#### Cómo funciona

```mermaid
flowchart LR
  CSV["productos.csv"] -->|"awk -F, (NR>1)"| Calc["Suma stock += $5 y valor += $4*$5"] --> End["END: imprime total"]
```

1. **Usar `-F,` para archivos CSV y `NR > 1` para saltar la cabecera:** Claro y expresivo.
2. **Sumar valor total del inventario (`$4 * $5`) en una línea:** Cálculo instantáneo en terminal.
3. **Formatear salida con `printf`:** Números limpios con 2 decimales.

#### Conceptos clave
- **`awk`:** Lenguaje de procesamiento de texto por columnas (`$1`, `$2`...) integrado en todo sistema Unix/Linux.
- **`NR` y `NF`:** Variables integradas de `awk`: número de línea actual (`NR`) y cantidad de campos en la línea (`NF`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/07_awk_inventario.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
awk -F, 'NR > 1 { unidades += $5; valor += $4 * $5 }
END { printf "Unidades: %d | Valor total: $%.2f
", unidades, valor }' datos/productos.csv
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/07_awk_inventario.sh
```

En 2 líneas de `awk` sumaste todas las unidades (`85`) y calculaste el valor exacto del inventario en dólares.

**Salida esperada:**
```text
Unidades: 85 | Valor total: $2522.70
```

**Trampa común:** Usar `awk` con comillas dobles `"..."` en Bash: el shell expande `$5` antes de pasárselo a `awk`; usa siempre comillas simples `'...'`.

**Si algo falla:**
- **Filtrar líneas con latencia > 100 ms en logs:** `awk '$6+0 > 100 { print $0 }' logs/aurora.log`.

#### Ejercicio verificable 3
En `awk`, ¿por qué debemos encerrar el programa entre comillas simples (`'...'`) en lugar de comillas dobles?

**Respuesta esperada:** Para impedir que Bash interprete y expanda $1, $2 o $NF como variables vacías del shell antes de pasárselas a awk

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Buscar patrones en logs y código con grep y expresiones regulares**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Filtrar y transformar texto como un cirujano: grep, sed y awk** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un script Bash usa `rm -rf $DIR/*` cuando `$DIR` quedó vacío, intentando borrar `/*`. ¿Por qué `"${DIR:?}"` y `set -euo pipefail` protegen contra eso?

#### Procedimiento recomendado antes de programar (Filtrar y transformar texto como un cirujano: grep, sed y awk)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Filtrar y transformar texto como un cirujano: grep, sed y awk** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Filtrar y transformar texto como un cirujano: grep, sed y awk** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Filtrar y transformar texto como un cirujano: grep, sed y awk** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Filtrar y transformar texto como un cirujano: grep, sed y awk** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Filtrar y transformar texto como un cirujano: grep, sed y awk** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Filtrar y transformar texto como un cirujano: grep, sed y awk** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/linux/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/linux/3).
