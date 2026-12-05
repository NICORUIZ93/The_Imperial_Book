# Módulo 4: Bash scripting robusto y automatización diaria

> **Tu punto de partida real:** Ya ejecutas pipelines y manejas servicios. Ahora escribes scripts Bash listos para producción que no siguen corriendo a ciegas cuando falla un paso intermedio, manejan espacios en nombres de archivo sin romperse, limpian archivos temporales pase lo que pase y evitan ejecuciones simultáneas duplicadas.

> **De dónde venimos:** En el [Módulo 3: Procesos y systemd](/curso/linux/3) cerraste *Unidad systemd configurada con reinicio automático y dominio del ciclo de procesos y señales*. Ahora abres `~/labs/linux/m4` dentro del proyecto **Servidor propio endurecido** para dar el siguiente paso lógico: **Bash scripting robusto y automatización diaria**.

## Aprende construyendo

### Tema 1: Variables, expansión segura con comillas y códigos de salida · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- declarar y expandir variables en Bash evitando el clásico error de espacios alrededor del `=`;
- proteger todas tus expansiones de rutas y argumentos usando comillas dobles (`"$VAR"`);
- verificar e interpretar códigos de salida (`$?`) y condicionales modernos `[[ ... ]]`.

> **Antes de seguir:** En Bash, el espacio en blanco separa argumentos. Un espacio accidental al asignar `nombre = "ana"` o olvidar comillas en `rm $ARCHIVO` cuando `ARCHIVO="mi foto.txt"` rompe silenciosamente tus scripts.

> **Problema real:** Tu script de respaldo funciona perfecto en pruebas con `archivo1.txt`, pero el lunes falla con un archivo llamado `Reporte Final.pdf`: `cp $SRC /backups/` interpreta dos archivos inexistentes (`Reporte` y `Final.pdf`), o peor aún, `rm $RUTA` con una variable vacía falla silenciosamente o borra lo equivocado.

> **Modelo mental:** Las comillas simples **`'...'`** congelan todo literalmente (no expanden variables ni `$HOME`); las comillas dobles **`"..."`** permiten expandir variables (`"$RUTA"`) manteniendo todo su contenido protegido como **un único argumento indivisible**. Y después de cada comando, el kernel devuelve un entero de **`0` a `255`** guardado en **`$?`**: **`0` significa éxito** y cualquier valor distinto de cero indica error.

#### Cómo funciona

```mermaid
flowchart LR
  Var["RUTA='mi informe.txt'"] -->|"Sin comillas: cp $RUTA"| Split["Shell parte en 2 args: 'mi' y 'informe.txt' (Falla)"]
  Var -->|"Con comillas: cp \"$RUTA\""| Safe["Shell entrega 1 arg intacto: 'mi informe.txt' (OK)"]
```

1. **Asignación sin espacios:** Siempre `VARIABLE="valor"` pegado al signo igual `=`. Si dejas espacio (`VAR = 1`), Bash intenta ejecutar un programa llamado `VAR`.
2. **Exit codes (`$?`):** Todo comando devuelve `0` si tuvo éxito o `1..255` si falló; `cmd1 && cmd2` solo ejecuta `cmd2` si `cmd1` devolvió `0`.
3. **Condicional `[[ ... ]]`:** En Bash moderno prefiere `[[ -f "$ruta" ]]` sobre `[ -f $ruta ]`: no sufre separación de palabras ni errores por variables vacías.

#### Glosario del tema
- **Word splitting (separación por palabras):** Comportamiento por defecto de POSIX shell donde el resultado de una variable sin comillas se trocea en múltiples argumentos por cada espacio o salto de línea.
- **Código de salida (`exit code`):** Entero entre `0` y `255` que todo proceso devuelve al padre al terminar (`0` = éxito; distinto de `0` = error).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m4` · Archivo/entorno terminal en `~/labs/linux/m4` · Estado previo: arrancas limpio en `~/labs/linux/m4` tras completar la preparación inicial del capítulo · Ejecución: `ARCHIVO="/tmp/mi reporte final.txt"`.

Escribe y ejecuta un script en `/tmp` que demuestre asignación correcta, manejo de nombres con espacios usando `"$VAR"`, condicional `[[ ... ]]` y captura limpia de código de salida:

```bash
cat << 'EOF' > /tmp/safe_vars.sh
#!/usr/bin/env bash
ARCHIVO="/tmp/mi reporte final.txt"
printf "contenido ok\n" > "$ARCHIVO"

if [[ -f "$ARCHIVO" ]]; then
  echo "Encontrado de forma segura: $ARCHIVO"
fi

ls /tmp/no_existe_demo 2>/dev/null || echo "Fallo controlado con código: $?"
rm -f "$ARCHIVO"
EOF
chmod +x /tmp/safe_vars.sh && /tmp/safe_vars.sh
rm -f /tmp/safe_vars.sh
```

> **Salida esperada:** Imprime `Encontrado de forma segura: /tmp/mi reporte final.txt` y luego `Fallo controlado con código: ...` (distinto de `0`), borrando el archivo con espacios sin dividirlo.

> **Trampa común:** Guardar una lista de archivos en un string separado por espacios (`FILES="a.txt b.txt"`) e iterar con `for f in $FILES`: se rompe si cualquier nombre tiene espacios. Usa siempre **arrays reales de Bash** (`FILES=("a.txt" "mi b.txt")`) e itera con `for f in "${FILES[@]}"`.

> **Si algo falla:**
> - **`ARCHIVO: command not found`:** Pusiste un espacio antes o después del `=` al declarar `ARCHIVO = "valor"`.
> - **Tu script comienza con `#!/bin/sh` pero usaste `[[ ... ]]` o arrays:** En Debian/Ubuntu `/bin/sh` es `dash` (más estricto y sin `[[`). Usa explícitamente `#!/usr/bin/env bash` si utilizas características de Bash.

> **Dudas frecuentes:**
> - *¿Qué herramienta revisa automáticamente mis scripts Bash para cazar comillas faltantes y bugs clásicos?* **`shellcheck`**: pásalo siempre sobre cada script (`shellcheck mi_script.sh`) antes de darlo por terminado.

#### Ejercicio verificable 1
En Bash, ¿qué código de salida numérico indica que un comando finalizó con éxito?

**Respuesta esperada:** 0
</details>

### Tema 2: Modo estricto (`set -euo pipefail`), funciones y argumentos `getopts` · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- activar el encabezado estricto **`set -euo pipefail`** explicando qué protege cada una de sus tres banderas;
- encapsular lógica reutilizable en funciones limpias usando variables `local`;
- analizar flags cortos de línea de comandos (`-f`, `-v`, `-h`) de forma estándar con `getopts`.

> **Antes de seguir:** Por defecto Bash es demasiado permisivo: si un comando falla a mitad del script o usas una variable no definida (`$DEST_DIR` mal escrito), Bash **ignora el error y sigue ejecutando las líneas siguientes**, provocando desastres en cascada.

> **Problema real:** Un script de despliegue ejecuta `cd "$BUILD_DIR"` (que no existe por un typo), falla ese `cd`, pero el script sigue corriendo en `/` o en `$HOME` ejecutando `rm -rf ./*` o subiendo archivos equivocados a producción.

> **Modelo mental:** **`set -euo pipefail`** instala tres fusibles automáticos en tu script. **`-e` (`errexit`)** detiene el script de golpe apenas falle un comando; **`-u` (`nounset`)** aborta si intentas leer una variable no declarada o mal escrita; y **`-o pipefail`** evita que un error oculto al principio de una tubería (`dump_db | gzip`) quede maquillado por el `0` del último comando (`gzip`).

#### Cómo funciona

```mermaid
flowchart LR
  Strict["set -euo pipefail"] --> E["-e: aborta si comando != 0"]
  Strict --> U["-u: aborta si variable no definida"]
  Strict --> P["-o pipefail: falla si falla cualquier tramo del pipe"]
```

1. **Encabezado obligatorio:** Coloca `set -euo pipefail` justo debajo del shebang `#!/usr/bin/env bash` en todo script de automatización o CI.
2. **Excepciones controladas con `-e`:** Si un comando puede fallar legítimamente (como `grep` sin coincidencias), manéjalo explícitamente con `if grep ...; then` o `comando || true`.
3. **Funciones con `local` y `getopts`:** Declara variables internas de función con `local nombre="$1"` para no pisar variables globales, y usa `while getopts "d:vh" opt; do` para aceptar banderas limpias.

#### Glosario del tema
- **`set -euo pipefail`:** Combinación de opciones de Bash que activa salida inmediata ante fallos (`-e`), error en variables no definidas (`-u`) y propagación de fallos dentro de pipelines (`-o pipefail`).
- **`getopts`:** Utilidad nativa de Bash/POSIX para parsear opciones cortas (`-v`, `-f archivo`) en scripts de terminal de forma ordenada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m4` · Archivo/entorno terminal en `~/labs/linux/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/linux/m4` · Ejecución: `set -euo pipefail`.

Crea un script con modo estricto, función con `local` y soporte de flags mediante `getopts`, y comprueba cómo falla limpio ante un error dentro de un pipe:

```bash
cat << 'EOF' > /tmp/deploy_sim.sh
#!/usr/bin/env bash
set -euo pipefail

uso() {
  echo "Uso: $0 -e <entorno> [-v]"
}

ENTORNO=""
VERBOSE=0

while getopts "e:vh" opt; do
  case "$opt" in
    e) ENTORNO="$OPTARG" ;;
    v) VERBOSE=1 ;;
    h) uso; exit 0 ;;
    *) uso; exit 1 ;;
  esac
done

if [[ -z "$ENTORNO" ]]; then
  uso >&2
  exit 1
fi

log() {
  local msg="$1"
  [[ "$VERBOSE" -eq 1 ]] && echo "[DEBUG] $msg" || true
}

log "Validando entorno $ENTORNO"
echo "Despliegue preparado para: $ENTORNO"
EOF
chmod +x /tmp/deploy_sim.sh
/tmp/deploy_sim.sh -e staging -v
bash -c 'set -euo pipefail; false | cat' || echo "Pipefail detectó fallo de false en el pipe"
rm -f /tmp/deploy_sim.sh
```

> **Salida esperada:** `/tmp/deploy_sim.sh -e staging -v` imprime `[DEBUG] Validando entorno staging` y `Despliegue preparado para: staging`. La prueba de `false | cat` falla inmediatamente gracias a `pipefail` imprimiendo el mensaje de confirmación.

> **Trampa común:** Usar `[[ "$VERBOSE" -eq 1 ]] && echo "..."` como última instrucción cuando `VERBOSE=0` bajo `set -e`: si la condición izquierda es falsa y no hay `|| true` o un `if`, esa expresión devuelve `1` y puede abortar un bloque o función bajo `set -e`! Prefiere `if [[ ... ]]; then ... fi`.

> **Si algo falla:**
> - **Necesitas pasar un valor por defecto cuando una variable de entorno es opcional bajo `set -u`:** Usa expansión segura `${MI_VAR:-valor_por_defecto}` para que no aborte por variable no definida.
> - **Una función devuelve error esperado y quieres capturarlo:** Ejecuta `if ! mi_funcion; then ... fi`.

> **Dudas frecuentes:**
> - *¿Por qué `grep -q` dentro de un pipe con `pipefail` a veces da fallo `141` (`SIGPIPE`)?* Si `head -n 1` cierra la lectura pronto mientras `cat archivo_grande | head -n 1` sigue escribiendo, el escritor recibe `SIGPIPE` (`141`) y `pipefail` lo detecta; evita `cat` innecesario y pasa el archivo directo cuando puedas.

#### Ejercicio verificable 2
¿Qué opción específica dentro de `set -euo pipefail` garantiza que una tubería como `cmd_roto | cat` devuelva error en lugar de `0` si falla `cmd_roto`?

**Respuesta esperada:** pipefail|-o pipefail
</details>

### Tema 3: Scripts idempotentes con `trap EXIT`, `mktemp` y bloqueos `flock` · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- crear archivos y carpetas temporales sin colisiones ni riesgos de seguridad usando `mktemp`;
- garantizar que la limpieza temporal se ejecute **siempre** (éxito, error o `Ctrl+C`) mediante `trap ... EXIT`;
- evitar ejecuciones concurrentes destructivas de tareas cron/scripts usando bloqueos con `flock`.

> **Antes de seguir:** Usar nombres fijos como `/tmp/mi_temp.txt` es inseguro y provoca choques cuando dos ejecuciones corren a la vez. `mktemp` + `trap EXIT` es el patrón profesional estándar.

> **Problema real:** Programas un script de backup cada 5 minutos; un día el backup tarda 7 minutos porque crecieron los datos, arranca una segunda copia encima de la primera, corrompen el archivo destino compartiendo `/tmp/backup.tmp` y al fallar dejan cientos de megabytes temporales huérfanos llenando `/tmp`.

> **Modelo mental:** **`mktemp -d`** crea una habitación temporal con llave y nombre aleatorio único solo para esta ejecución. **`trap cleanup EXIT`** instala un resorte en la puerta: no importa si el script sale feliz por la puerta delantera (`exit 0`), tropieza por un fallo (`set -e`) o alguien pulsa `Ctrl+C`, al salir siempre se dispara `cleanup` y borra la habitación temporal. Por su parte, **`flock -n`** cuelga un letrero de *"Ocupado"* sobre un descriptor de archivo administrado por el kernel: si el proceso muere aunque sea con `SIGKILL`, el kernel libera el candado automáticamente al cerrar el descriptor.

#### Cómo funciona

```mermaid
flowchart LR
  Lock["flock -n 9 /tmp/job.lock"] -->|"Libre"| Temp["WORK=$(mktemp -d) + trap cleanup EXIT"]
  Lock -->|"Ya hay instancia corriendo"| Exit["Sale rápido sin corromper datos"]
  Temp --> Work["Trabajo idempotente"]
  Work -->|"Éxito o error"| Clean["trap EXIT borra $WORK siempre"]
```

1. **Limpieza infalible (`trap`):** Declara la función `cleanup` y regístrala justo después de `mktemp -d` con `trap cleanup EXIT`.
2. **Idempotencia real:** Diseña tus scripts para que ejecutarlos 1 vez o 5 veces seguidas produzca exactamente el mismo estado final sano (`mkdir -p`, `ln -sfn`, verificar antes de añadir líneas duplicadas a un archivo).
3. **Bloqueo kernel (`flock`):** A diferencia de crear a mano un archivo `.pid` (que queda atascado para siempre si el proceso muere con `SIGKILL`), `flock` bloquea un *file descriptor* del kernel que se libera automáticamente al morir el proceso.

#### Glosario del tema
- **`trap ... EXIT`:** Mecanismo de Bash que registra un comando o función para ejecutarse automáticamente al finalizar el script por cualquier motivo.
- **Idempotencia:** Propiedad de una operación o script que puede ejecutarse múltiples veces produciendo siempre el mismo resultado final sin duplicar efectos ni fallar si ya estaba aplicado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor propio endurecido** · Carpeta `~/labs/linux/m4` · Archivo/entorno terminal en `~/labs/linux/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/linux/m4` · Ejecución: `set -euo pipefail`.

Implementa un script completo con `set -euo pipefail`, `mktemp -d`, `trap cleanup EXIT` y verifica que limpia su carpeta temporal incluso cuando falla a propósito a mitad de ejecución:

```bash
cat << 'EOF' > /tmp/worker_seguro.sh
#!/usr/bin/env bash
set -euo pipefail

WORK_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "$WORK_DIR"
  echo "Limpieza ejecutada sobre $WORK_DIR"
}
trap cleanup EXIT

echo "Trabajando en: $WORK_DIR"
printf "dato temporal\n" > "$WORK_DIR/cache.txt"

if [[ "${1:-}" == "--fallar" ]]; then
  echo "Simulando fallo intermedio..." >&2
  false
fi
echo "Finalizó sin errores"
EOF
chmod +x /tmp/worker_seguro.sh
/tmp/worker_seguro.sh
/tmp/worker_seguro.sh --fallar || echo "Confirmado: falló pero limpió igual"
rm -f /tmp/worker_seguro.sh
```

Y el patrón estándar en Linux para bloquear ejecuciones concurrentes en cron con `flock`:

```bash
# En Linux (util-linux trae flock):
# exec 9>/var/lock/mi_tarea.lock
# flock -n 9 || { echo "Ya hay otra instancia corriendo"; exit 0; }
```

> **Salida esperada:** Tanto en la ejecución normal como en `--fallar`, aparece el mensaje `Limpieza ejecutada sobre /tmp/tmp.XXXXXX`, demostrando que `trap cleanup EXIT` corrió incluso tras el fallo provocado por `false`.

> **Trampa común:** Registrar `trap "rm -rf $WORK_DIR" EXIT` con comillas dobles antes de definir o cambiar `$WORK_DIR`, o dejar `$WORK_DIR` sin proteger si puede estar vacía; define siempre `WORK_DIR="$(mktemp -d)"` primero y usa una función `cleanup()` con `[[ -n "${WORK_DIR:-}" ]] && rm -rf "$WORK_DIR"`.

> **Si algo falla:**
> - **En macOS `flock` no viene preinstalado:** `flock` es nativo de `util-linux` en servidores Linux (Ubuntu/Debian/Alpine). En macOS para pruebas locales puedes instalarlo con `brew install flock` o probarlo dentro de Docker Linux.
> - **Tu script sobrescribió un `trap` anterior:** En Bash solo hay un manejador activo por señal (`EXIT`); agrupa todas las limpiezas en una única función `cleanup()`.

> **Dudas frecuentes:**
> - *¿Qué ocurre si un script muere por `SIGKILL` (`kill -9`) mientras sostenía un bloqueo `flock`?* El kernel cierra inmediatamente todos sus descriptores de archivo abiertos, liberando el bloqueo `flock` al instante sin dejar candados huérfanos.

#### Ejercicio verificable 3
¿Qué pseudo-señal de `trap` en Bash garantiza que una función de limpieza se ejecute tanto si el script termina con éxito (`exit 0`) como si aborta por un error bajo `set -e`?

**Respuesta esperada:** EXIT
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Construye un script Bash de nivel profesional en `/tmp/audit_dir.sh`:
1. Comienza con `#!/usr/bin/env bash` y `set -euo pipefail`.
2. Acepta un argumento `-d <directorio>` mediante `getopts` (y valida que exista con `[[ -d "$DIR" ]]`).
3. Crea un archivo temporal con `mktemp`, registra `trap cleanup EXIT` para borrarlo al terminar y lista los 5 archivos más grandes del directorio objetivo usando comillas seguras en toda variable.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Script Bash idempotente tolerante a fallos con limpieza garantizada, argumentos claros y lock anti-solapamiento* en `~/labs/linux/m4`. En el [Módulo 5: Discos y LVM](/curso/linux/5) tomarás exactamente esta base para construir **Discos, sistemas de archivos, inodos y LVM**.
