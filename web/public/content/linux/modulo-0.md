# Módulo 0: Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `foundations`.
> - **Resultado verificable:** Administrar terminal, tuberías, permisos, procesos, SSH, Bash, systemd y hardening.
> - **Qué NO cubre (Fuente Única de Verdad):** **Es dueño único de Linux y shell.**

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué es la terminal y cómo saber siempre dónde estás (pwd, ls, cd)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En sistemas tipo UNIX/Linux, «todo se comporta como un archivo» o flujo de bytes (archivos regulares, dispositivos, sockets, tuberías). Los permisos (`rwx` para usuario, grupo y otros), las variables de entorno y la redirección `stdin`/`stdout`/`stderr` permiten componer herramientas pequeñas y predecibles. En este módulo aplicas exactamente ese principio al trabajar con **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra**.

**Ficha conceptual (las 5 preguntas clave para Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra** dentro de `linux`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra** en proyectos de linux. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `linux`. |
| **Por qué se aplica aquí** | Porque dominar **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra**. |


### Tema 1: Qué es la terminal y cómo saber siempre dónde estás (pwd, ls, cd) · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- consultar tu ubicación actual con `pwd`: Significa *Print Working Directory*
- listar archivos detallados y ocultos con `ls -la`: En Linux cualquier archivo que empieza por punto (`.env`) es oculto
- crear la estructura de trabajo `datos/`, `logs/`, `scripts/`: Todo el curso vivirá dentro de `~/labs/linux/aurora-sys`

**Problema real:** Quien abre una terminal por primera vez se siente perdido porque no ve íconos ni botones y no sabe en qué carpeta está.

#### Cómo funciona

```mermaid
flowchart TD
  Root["/ (raíz)"] --> Home["/home o /Users (tu casa ~)"] --> Lab["~/labs/linux/aurora-sys"]
```

1. **Consultar tu ubicación actual con `pwd`:** Significa *Print Working Directory*.
2. **Listar archivos detallados y ocultos con `ls -la`:** En Linux cualquier archivo que empieza por punto (`.env`) es oculto.
3. **Crear la estructura de trabajo `datos/`, `logs/`, `scripts/`:** Todo el curso vivirá dentro de `~/labs/linux/aurora-sys`.

#### Conceptos clave
- **Shell (Bash/Zsh):** Programa intérprete que lee tus comandos escritos en terminal y se los pide al sistema operativo.
- **Ruta absoluta vs relativa:** Absoluta empieza desde `/` (ej. `/etc/hosts`); relativa parte de tu carpeta actual (ej. `./datos`).

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Terminal UNIX (WSL2 Ubuntu en Windows, Terminal en macOS o terminal nativa en Linux)** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `wsl --install -d Ubuntu   # Reinicia Windows y abre Ubuntu desde el menú Inicio` |
| **macOS** (Terminal + Homebrew) | `brew install coreutils grep gawk tree   # macOS ya incluye zsh/bash nativo` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y curl tree htop net-tools` |

**Verificación rápida en tu terminal:**
```bash
uname -a && bash --version | head -n 1
```

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Calculadora visual de permisos chmod (rwx y octal)](/visuals/temas/linux/permisos-chmod-pipes.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea la carpeta del proyecto** (solo la primera vez):

```bash
mkdir -p ~/labs/linux/aurora-sys && cd ~/labs/linux/aurora-sys
```

**Paso 2 — Crea el archivo `01_entorno.sh`** dentro de `~/labs/linux/aurora-sys`:

```bash
#!/usr/bin/env bash
set -euo pipefail
mkdir -p datos logs scripts
pwd
ls -la
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash 01_entorno.sh
```

Acabas de crear las 3 carpetas de Tienda Aurora Sys (`datos/`, `logs/`, `scripts/`) que usarás en todo el curso.

**Salida esperada:**
```text
Ruta actual + carpetas datos, logs y scripts listadas
```

> **Trampa común:** Escribir `cd /datos` (con barra inicial) cuando querías entrar a `datos` dentro de tu carpeta actual: `/datos` busca en la raíz del disco.

**Si algo falla:**
- **Autocompletar con `Tab`:** Nunca escribas rutas largas letra por letra; pulsa `Tab` para autocompletar y evitar errores tipográficos.

#### Ejercicio verificable 1
¿Qué comando imprime la ruta absoluta completa de la carpeta donde estás ubicado actualmente?

**Respuesta esperada:** pwd

</details>

### Tema 2: Crear, copiar, mover y borrar archivos con seguridad (touch, cp, mv, rm) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `datos/productos.csv` con datos reales de tienda aurora: Será la base de tus filtros y scripts siguientes
- sacar una copia de respaldo con `cp` y renombrarla con `mv`: Verás que `mv` sirve tanto para mover como para renombrar
- borrar el archivo temporal de prueba con `rm`: Mantiene limpia tu carpeta

**Problema real:** Un principiante corre `rm -rf` con un espacio mal puesto y borra archivos importantes sin poder deshacerlo.

#### Cómo funciona

```mermaid
flowchart LR
  T["touch / echo"] --> CP["cp (copiar)"] --> MV["mv (mover/renombrar)"] --> RM["rm (borrar definitivo)"]
```

1. **Crear `datos/productos.csv` con datos reales de Tienda Aurora:** Será la base de tus filtros y scripts siguientes.
2. **Sacar una copia de respaldo con `cp` y renombrarla con `mv`:** Verás que `mv` sirve tanto para mover como para renombrar.
3. **Borrar el archivo temporal de prueba con `rm`:** Mantiene limpia tu carpeta.

#### Conceptos clave
- **`cp -r`:** Copia carpetas completas de forma recursiva.
- **`mv origen destino`:** Mueve un archivo a otra carpeta o cambia su nombre si ambos están en el mismo directorio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `datos/productos.csv`:

```text
sku,nombre,categoria,precio,stock
CAF-001,Cafe Origen,Bebidas,14.90,40
TAZ-002,Taza Ceramica,Hogar,29.90,15
TEC-003,Teclado Mecanico,Tecnologia,89.90,8
RAT-004,Raton Inalambrico,Tecnologia,34.50,22
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
cp datos/productos.csv datos/copia.csv && mv datos/copia.csv datos/respaldo.csv && rm datos/respaldo.csv && ls -1 datos/
```

Creaste `datos/productos.csv` (real y reutilizado en el resto del curso) y practicaste `cp`, `mv` y `rm`.

**Salida esperada:**
```text
productos.csv
```

> **Trampa común:** Ejecutar `rm -rf *` sin comprobar primero en qué carpeta estás con `pwd`.

**Si algo falla:**
- **Protegerte contra borrados accidentales:** Prueba primero el patrón con `ls *.tmp` antes de correr `rm *.tmp`.

#### Ejercicio verificable 2
¿Qué comando se utiliza en Linux tanto para mover un archivo a otra carpeta como para cambiarle el nombre?

**Respuesta esperada:** mv

</details>

### Tema 3: Leer archivos grandes y obtener ayuda oficial (cat, head, tail, less, man) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `logs/aurora.log` simulando registros reales de servidor: Nos servirá para `grep`, `awk` y diagnóstico
- inspeccionar inicio con `head -n 2` y final con `tail -n 2`: Lectura instantánea
- contar líneas y palabras con `wc -l`: Métrica instantánea de tamaño

**Problema real:** Abrir un log de 2 GB con un editor gráfico congela toda la computadora.

#### Cómo funciona

```mermaid
flowchart LR
  File["logs/aurora.log"] --> H["head (inicio)"]
  File --> T["tail -f (en vivo)"]
  File --> L["less (navegar)"]
```

1. **Crear `logs/aurora.log` simulando registros reales de servidor:** Nos servirá para `grep`, `awk` y diagnóstico.
2. **Inspeccionar inicio con `head -n 2` y final con `tail -n 2`:** Lectura instantánea.
3. **Contar líneas y palabras con `wc -l`:** Métrica instantánea de tamaño.

#### Conceptos clave
- **`tail -f <archivo>`:** Sigue un archivo de log en tiempo real mostrando cada línea nueva apenas aparece.
- **`wc -l`:** Cuenta el número exacto de líneas de un archivo o flujo de texto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `logs/aurora.log`:

```text
2026-03-01 10:00:01 INFO  GET /api/productos 200 12ms
2026-03-01 10:00:02 INFO  POST /api/pedidos 201 45ms
2026-03-01 10:00:05 ERROR POST /api/pagos 503 1502ms timeout
2026-03-01 10:00:07 WARN  GET /api/stock 429 3ms rate_limit
2026-03-01 10:00:09 ERROR POST /api/pagos 500 88ms db_error
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
head -n 2 logs/aurora.log && echo "---" && tail -n 2 logs/aurora.log && wc -l logs/aurora.log
```

Ya tienes un log realista de Tienda Aurora listo para filtrar y analizar en los módulos siguientes.

**Salida esperada:**
```text
2 primeras líneas --- 2 últimas líneas + 5 logs/aurora.log
```

**Trampa común:** Usar `cat` sobre archivos de cientos de megabytes en un servidor por SSH.

**Si algo falla:**
- **Salir de `less` o `man`:** Presiona la tecla `q`. Para buscar dentro de `less`, pulsa `/`, escribe la palabra y `Enter`.

#### Ejercicio verificable 3
¿Qué comando te permite ver en tiempo real las nuevas líneas que un servidor va escribiendo al final de `logs/aurora.log`?

**Respuesta esperada:** tail -f logs/aurora.log

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué es la terminal y cómo saber siempre dónde estás (pwd, ls, cd)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un script ejecuta `chmod 777 config.env` para 'que funcione rápido', exponiendo secretos de lectura/escritura a cualquier usuario del sistema.

#### Procedimiento recomendado antes de programar (Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/linux/1).
