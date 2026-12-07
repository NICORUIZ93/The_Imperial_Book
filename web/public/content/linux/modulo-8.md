# Módulo 8: Scripting Bash profesional: variables, funciones, bucles y modo estricto

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Scripting Bash profesional: variables, funciones, bucles y modo estricto**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Modo estricto (set -euo pipefail) y entrecomillado seguro "$var"**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Scripting Bash profesional: variables, funciones, bucles y modo estricto**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En sistemas tipo UNIX/Linux, «todo se comporta como un archivo» o flujo de bytes (archivos regulares, dispositivos, sockets, tuberías). Los permisos (`rwx` para usuario, grupo y otros), las variables de entorno y la redirección `stdin`/`stdout`/`stderr` permiten componer herramientas pequeñas y predecibles. En este módulo aplicas exactamente ese principio al trabajar con **Scripting Bash profesional: variables, funciones, bucles y modo estricto**.

**Ficha conceptual (las 5 preguntas clave para Scripting Bash profesional: variables, funciones, bucles y modo estricto):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Scripting Bash profesional: variables, funciones, bucles y modo estricto** dentro de `linux`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Scripting Bash profesional: variables, funciones, bucles y modo estricto** en proyectos de linux. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `linux`. |
| **Por qué se aplica aquí** | Porque dominar **Scripting Bash profesional: variables, funciones, bucles y modo estricto** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Scripting Bash profesional: variables, funciones, bucles y modo estricto**. |


### Tema 1: Modo estricto (set -euo pipefail) y entrecomillado seguro "$var" · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entrecomillar siempre expansiones (`"$archivo"`, `"$@"`): Evita roturas con espacios o asteriscos (*word splitting*)
- validar sintaxis antes de correr con `bash -n script.sh`: Atrapa `fi`/`done` faltantes sin ejecutar nada
- usar `shellcheck` en ci y tu editor: El mejor linter existente para Bash

**Problema real:** Un comando `cd /ruta/inexistente` falla silenciosamente y la siguiente línea `rm -rf *` borra tu carpeta actual.

**Modelo mental:** Encabezar todo script con `#!/usr/bin/env bash` y `set -euo pipefail` activa 3 frenos de emergencia: `-e` detiene ante cualquier error, `-u` detiene ante variables no definidas y `-o pipefail` detecta fallos dentro de tuberías `|`.

#### Cómo funciona

```mermaid
flowchart LR
  Head["set -euo pipefail"] --> E["-e: para al 1er error"]
  Head --> U["-u: prohíbe $VAR indefinida"]
  Head --> P["pipefail: detecta fallos en |"]
```

1. **Entrecomillar SIEMPRE expansiones (`"$archivo"`, `"$@"`):** Evita roturas con espacios o asteriscos (*word splitting*).
2. **Validar sintaxis antes de correr con `bash -n script.sh`:** Atrapa `fi`/`done` faltantes sin ejecutar nada.
3. **Usar `shellcheck` en CI y tu editor:** El mejor linter existente para Bash.

#### Conceptos clave
- **`set -euo pipefail`:** Modo estricto no oficial de Bash que falla rápido ante errores, variables vacías y tuberías rotas.
- **Word splitting:** División indeseada de una variable sin comillas cuando contiene espacios en blanco.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/17_reporte_aurora.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail

archivo="${1:-datos/productos.csv}"
if [[ ! -f "$archivo" ]]; then
  echo "Error: no existe $archivo" >&2
  exit 1
fi
total=$(( $(wc -l < "$archivo") - 1 ))
echo "Archivo validado: $archivo ($total productos)"
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash -n scripts/17_reporte_aurora.sh && bash scripts/17_reporte_aurora.sh
```

Nota `${1:-datos/productos.csv}` (valor por defecto seguro compatible con `set -u`) y `>&2` para enviar errores al canal `stderr`.

**Salida esperada:**
```text
Archivo validado: datos/productos.csv (4 productos)
```

> **Trampa común:** Escribir `[ $var = "ok" ]` sin comillas: si `$var` está vacía da error de sintaxis; usa siempre `[[ "$var" == "ok" ]]`.

**Si algo falla:**
- **Diferencia entre `[ ]` y `[[ ]]`:** En Bash prefiere siempre `[[ ... ]]`: es más seguro con espacios, soporta `&&`/`||` y regex `=~`.

#### Ejercicio verificable 1
¿Qué hace cada una de las 3 banderas de `set -euo pipefail` en un script Bash?

**Respuesta esperada:** -e detiene el script ante el primer error, -u falla si usas una variable no definida y pipefail propaga fallos dentro de tuberías con |

</details>

### Tema 2: Bucles seguros, funciones reutilizables y limpieza automática con trap · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- encapsular lógica en funciones con variables `local`: Evita contaminar variables globales
- crear temporales seguros con `mktemp` + `trap ... exit`: Cero archivos temporales olvidados
- iterar líneas de archivo con `while ifs= read -r linea`: Conserva espacios y barras invertidas intactos

**Problema real:** Un bucle `for f in $(ls *.csv)` explota en cuanto aparece un archivo llamado `ventas marzo.csv`.

**Modelo mental:** Usa `mktemp` para temporales + `trap 'rm -rf "$tmp"' EXIT` para limpieza garantizada, y recorre archivos con `for f in datos/*.csv; do ... done` (nunca parseando `ls`).

#### Cómo funciona

```mermaid
flowchart LR
  Tmp["tmp=$(mktemp)"] --> Trap["trap 'rm -f $tmp' EXIT"] --> Work["Trabajo seguro"] --> Clean["Limpieza garantizada"]
```

1. **Encapsular lógica en funciones con variables `local`:** Evita contaminar variables globales.
2. **Crear temporales seguros con `mktemp` + `trap ... EXIT`:** Cero archivos temporales olvidados.
3. **Iterar líneas de archivo con `while IFS= read -r linea`:** Conserva espacios y barras invertidas intactos.

#### Conceptos clave
- **`trap "..." EXIT`:** Registra un comando de limpieza que Bash ejecuta automáticamente al salir del script por éxito, error o señal.
- **`local`:** Restringe el alcance de una variable al interior de una función Bash.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/18_funciones_trap.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT

contar_errores() {
  local archivo="$1"
  grep -c "ERROR" "$archivo" || true
}

n=$(contar_errores "logs/aurora.log")
echo "errores=$n" > "$tmp"
cat "$tmp"
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/18_funciones_trap.sh
```

El archivo temporal en `/tmp` se crea seguro con `mktemp` y desaparece solo al terminar el script gracias a `trap`.

**Salida esperada:**
```text
errores=2
```

> **Trampa común:** Con `set -e`, `grep -c "ERROR"` devuelve código `1` cuando hay `0` coincidencias y aborta el script si olvidas añadir `|| true`.

**Si algo falla:**
- **Depurar un script línea por línea:** Ejecútalo con `bash -x scripts/18_funciones_trap.sh` para ver cada comando expandido.

#### Ejercicio verificable 2
¿Por qué `grep` dentro de un script con `set -e` puede detener el script inesperadamente cuando no encuentra coincidencias?

**Respuesta esperada:** Porque grep devuelve código de salida 1 al encontrar cero coincidencias y set -e interpreta cualquier código distinto de 0 como error

</details>

### Tema 3: Procesar JSON real en terminal con jq y códigos de salida claros · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- devolver siempre códigos de salida explícitos (`exit 0` / `exit 1`): Vital para CI, `systemd` y `cron`
- escribir mensajes de error hacia `stderr` (`>&2`): No contamina `stdout` cuando otro comando lee tu salida por pipe
- conocer filtros básicos de `jq` (`.campo`, `.items[] | .sku`, `-r` sin comillas): Herramienta diaria de todo ingeniero DevOps

**Problema real:** Un cambio de orden en las claves de un JSON rompe un script hecho con `grep` y `cut`.

**Modelo mental:** Convenciones de salida: devolver `0` significa éxito y `1..255` significa fallo; y combinar `curl -sf` con `jq -r ".estado"` extrae datos de cualquier API en una línea limpia.

#### Cómo funciona

```mermaid
flowchart LR
  JSON["JSON estructurado"] -->|"jq / awk"| Val["Valor exacto listo para Bash"]
```

1. **Devolver siempre códigos de salida explícitos (`exit 0` / `exit 1`):** Vital para CI, `systemd` y `cron`.
2. **Escribir mensajes de error hacia `stderr` (`>&2`):** No contamina `stdout` cuando otro comando lee tu salida por pipe.
3. **Conocer filtros básicos de `jq` (`.campo`, `.items[] | .sku`, `-r` sin comillas):** Herramienta diaria de todo ingeniero DevOps.

#### Conceptos clave
- **Código de salida (`$?`):** Entero `0` (éxito) o distinto de `0` (error) que devuelve cada proceso al terminar.
- **`jq`:** Procesador de línea de comandos para filtrar, transformar y generar JSON de forma segura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/19_codigos_salida.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
verificar_archivo() {
  [[ -s "$1" ]] || { echo "Archivo vacio o faltante: $1" >&2; return 1; }
}
verificar_archivo "datos/productos.csv"
echo "Verificacion terminada con codigo 0"
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/19_codigos_salida.sh
```

`[[ -s "$1" ]]` verifica en una sola prueba que el archivo existe Y tiene tamaño mayor a 0 bytes.

**Salida esperada:**
```text
Verificacion terminada con codigo 0
```

**Trampa común:** Imprimir mensajes de log en `stdout` dentro de una función cuyo resultado se captura con `valor=$(mi_funcion)`.

**Si algo falla:**
- **Truco:** En funciones que devuelven texto por `stdout`, envía todos los logs de diagnóstico a `>&2`.

#### Ejercicio verificable 3
En Bash, ¿qué verifica la condición `[[ -s "$archivo" ]]` frente a `[[ -f "$archivo" ]]`?

**Respuesta esperada:** -s verifica que el archivo existe y además no está vacío (tamaño mayor a cero bytes)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Modo estricto (set -euo pipefail) y entrecomillado seguro "$var"**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Scripting Bash profesional: variables, funciones, bucles y modo estricto** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un script Bash usa `rm -rf $DIR/*` cuando `$DIR` quedó vacío, intentando borrar `/*`. ¿Por qué `"${DIR:?}"` y `set -euo pipefail` protegen contra eso?

#### Procedimiento recomendado antes de programar (Scripting Bash profesional: variables, funciones, bucles y modo estricto)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Scripting Bash profesional: variables, funciones, bucles y modo estricto** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Scripting Bash profesional: variables, funciones, bucles y modo estricto** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Scripting Bash profesional: variables, funciones, bucles y modo estricto** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Scripting Bash profesional: variables, funciones, bucles y modo estricto** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Scripting Bash profesional: variables, funciones, bucles y modo estricto** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Scripting Bash profesional: variables, funciones, bucles y modo estricto** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/linux/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/linux/9).
