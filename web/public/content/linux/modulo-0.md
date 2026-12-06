# Módulo 0: Tu primer contacto con la terminal Linux: sin miedo a la pantalla negra

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/linux/aurora-sys` construyendo paso a paso **Servidor Tienda Aurora Sys (aurora-sys)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Qué es la terminal y cómo saber siempre dónde estás (pwd, ls, cd) · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- consultar tu ubicación actual con `pwd`: Significa *Print Working Directory*
- listar archivos detallados y ocultos con `ls -la`: En Linux cualquier archivo que empieza por punto (`.env`) es oculto
- crear la estructura de trabajo `datos/`, `logs/`, `scripts/`: Todo el curso vivirá dentro de `~/labs/linux/aurora-sys`

> **Antes de empezar:** La terminal parece intimidante solo al principio, pero es exactamente igual que abrir carpetas con el ratón —solo que mucho más rápida y automatizable.

> **Problema real:** Quien abre una terminal por primera vez se siente perdido porque no ve íconos ni botones y no sabe en qué carpeta está.

> **En palabras sencillas:** Piensa en Linux como un árbol al revés que nace en `/` (la raíz). `pwd` pregunta «¿en qué rama estoy ahora?», `ls` mira qué hay alrededor y `cd` te mueve a otra carpeta.

#### Cómo funciona

```mermaid
flowchart TD
  Root["/ (raíz)"] --> Home["/home o /Users (tu casa ~)"] --> Lab["~/labs/linux/aurora-sys"]
```

1. **Consultar tu ubicación actual con `pwd`:** Significa *Print Working Directory*.
2. **Listar archivos detallados y ocultos con `ls -la`:** En Linux cualquier archivo que empieza por punto (`.env`) es oculto.
3. **Crear la estructura de trabajo `datos/`, `logs/`, `scripts/`:** Todo el curso vivirá dentro de `~/labs/linux/aurora-sys`.

#### Glosario del tema
- **Shell (Bash/Zsh):** Programa intérprete que lee tus comandos escritos en terminal y se los pide al sistema operativo.
- **Ruta absoluta vs relativa:** Absoluta empieza desde `/` (ej. `/etc/hosts`); relativa parte de tu carpeta actual (ej. `./datos`).


[Laboratorio visual interactivo: Calculadora visual de permisos chmod (rwx y octal)](/visuals/temas/linux/permisos-chmod-pipes.html)


> **En 60 segundos:** **Qué resuelve:** controlar servidores, contenedores, procesos, permisos y automatización donde corre el 95 % de internet. **Úsalo** a diario en terminal, Docker y Cloud. **Evita** aplicar `chmod 777` cuando algo da *Permission Denied*.

> **Sí vs No:**
> - Sí — Encadena herramientas simples con pipes (`|`), usa `chmod 600` para llaves SSH, `set -euo pipefail` en scripts Bash y revisa `journalctl`.
> - No — Usar `chmod 777` para «arreglar permisos» ni correr comandos `rm -rf` con variables sin comillas (`rm -rf $DIR/`).

> **Predice antes de ejecutar:** ¿Por qué un script con `rm -rf $TEMP_DIR/*` puede ser catastrófico si `$TEMP_DIR` está vacía?
>
> Respuesta: Porque se expande a `rm -rf /*` (la raíz del sistema). Por eso todo script profesional arranca con `set -euo pipefail` (falla si una variable no existe) y usa siempre comillas `"${TEMP_DIR:?}"`.

> **Consejo de comunidad y producción:** Consejo de oro de sysadmins y DevOps en foros: dominar apenas 15 comandos bien combinados (`ls`, `find`, `grep`, `awk`, `sed`, `ps`, `ss`, `curl`, `systemctl`, `journalctl`, `chmod`, `ssh`) resuelve el 90 % de incidentes reales en servidores.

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

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `01_entorno.sh` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/linux/aurora-sys` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `bash 01_entorno.sh`.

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

> **Salida esperada:**
> ```text
> Ruta actual + carpetas datos, logs y scripts listadas
> ```

> **Trampa común:** Escribir `cd /datos` (con barra inicial) cuando querías entrar a `datos` dentro de tu carpeta actual: `/datos` busca en la raíz del disco.

> **Si algo falla:**
> - **Autocompletar con `Tab`:** Nunca escribas rutas largas letra por letra; pulsa `Tab` para autocompletar y evitar errores tipográficos.

> **Dudas frecuentes:**
> - *¿Cómo vuelvo rápido a mi carpeta personal?* Escribe `cd ~` o simplemente `cd` y `Enter`.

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

> **Antes de empezar:** En la terminal no existe una papelera de reciclaje para `rm`: aprender hábitos seguros desde el día 1 te evita sustos.

> **Problema real:** Un principiante corre `rm -rf` con un espacio mal puesto y borra archivos importantes sin poder deshacerlo.

> **En palabras sencillas:** `touch` crea un archivo vacío, `cp` saca fotocopia, `mv` mueve o renombra y `rm` elimina definitivamente (por eso usa `rm -i` o revisa primero con `ls`).

#### Cómo funciona

```mermaid
flowchart LR
  T["touch / echo"] --> CP["cp (copiar)"] --> MV["mv (mover/renombrar)"] --> RM["rm (borrar definitivo)"]
```

1. **Crear `datos/productos.csv` con datos reales de Tienda Aurora:** Será la base de tus filtros y scripts siguientes.
2. **Sacar una copia de respaldo con `cp` y renombrarla con `mv`:** Verás que `mv` sirve tanto para mover como para renombrar.
3. **Borrar el archivo temporal de prueba con `rm`:** Mantiene limpia tu carpeta.

#### Glosario del tema
- **`cp -r`:** Copia carpetas completas de forma recursiva.
- **`mv origen destino`:** Mueve un archivo a otra carpeta o cambia su nombre si ambos están en el mismo directorio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `datos/productos.csv` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `datos/` · Comando para probarlo: `cp datos/productos.csv datos/copia.csv && mv datos/copia.csv datos/respaldo.csv && rm datos/respaldo.csv && ls -1 datos/`.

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

> **Salida esperada:**
> ```text
> productos.csv
> ```

> **Trampa común:** Ejecutar `rm -rf *` sin comprobar primero en qué carpeta estás con `pwd`.

> **Si algo falla:**
> - **Protegerte contra borrados accidentales:** Prueba primero el patrón con `ls *.tmp` antes de correr `rm *.tmp`.

> **Dudas frecuentes:**
> - *¿Cómo borro una carpeta vacía de forma segura?* Con `rmdir nombre_carpeta` (falla si tiene archivos dentro).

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

> **Antes de empezar:** Cuando un archivo de log tiene 500 000 líneas, abrirlo con `cat` inunda tu terminal. Linux tiene herramientas exactas para leer solo lo que necesitas.

> **Problema real:** Abrir un log de 2 GB con un editor gráfico congela toda la computadora.

> **En palabras sencillas:** `head -n 5` lee las primeras 5 líneas, `tail -n 5` lee las últimas 5 (y `tail -f` sigue líneas nuevas en vivo), `less` pagina sin cargar todo en RAM y `man` es el manual integrado offline.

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

#### Glosario del tema
- **`tail -f <archivo>`:** Sigue un archivo de log en tiempo real mostrando cada línea nueva apenas aparece.
- **`wc -l`:** Cuenta el número exacto de líneas de un archivo o flujo de texto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `logs/aurora.log` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `logs/` · Comando para probarlo: `head -n 2 logs/aurora.log && echo "---" && tail -n 2 logs/aurora.log && wc -l logs/aurora.log`.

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

> **Salida esperada:**
> ```text
> 2 primeras líneas --- 2 últimas líneas + 5 logs/aurora.log
> ```

> **Trampa común:** Usar `cat` sobre archivos de cientos de megabytes en un servidor por SSH.

> **Si algo falla:**
> - **Salir de `less` o `man`:** Presiona la tecla `q`. Para buscar dentro de `less`, pulsa `/`, escribe la palabra y `Enter`.

> **Dudas frecuentes:**
> - *¿Cómo busco qué hace una bandera de un comando?* Con `man ls` o `ls --help`.

#### Ejercicio verificable 3
¿Qué comando te permite ver en tiempo real las nuevas líneas que un servidor va escribiendo al final de `logs/aurora.log`?

**Respuesta esperada:** tail -f logs/aurora.log

</details>

> **Hacia dónde vamos:** Ya tienes listo *Carpeta viva ~/labs/linux/aurora-sys inicializada con estructura base de trabajo* dentro de `~/labs/linux/aurora-sys`. En el [Módulo 1: Pipes y redirecciones](/curso/linux/1) continuaremos sobre estos mismos archivos para avanzar a **Tuberías (pipes), redirecciones y la filosofía Unix**.
