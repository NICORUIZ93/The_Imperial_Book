# Módulo 5: Gestión de paquetes, discos, montaje y archivos comprimidos (tar)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Empaquetar y verificar respaldos con tar y huellas SHA-256**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En sistemas tipo UNIX/Linux, «todo se comporta como un archivo» o flujo de bytes (archivos regulares, dispositivos, sockets, tuberías). Los permisos (`rwx` para usuario, grupo y otros), las variables de entorno y la redirección `stdin`/`stdout`/`stderr` permiten componer herramientas pequeñas y predecibles. En este módulo aplicas exactamente ese principio al trabajar con **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)**.

**Ficha conceptual (las 5 preguntas clave para Gestión de paquetes, discos, montaje y archivos comprimidos (tar)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)** dentro de `linux`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)** en proyectos de linux. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `linux`. |
| **Por qué se aplica aquí** | Porque dominar **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)**. |


### Tema 1: Empaquetar y verificar respaldos con tar y huellas SHA-256 · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprimir `datos/` y `logs/` en `backups/aurora.tar.gz`: Conservando estructura limpia
- generar y verificar el checksum sha-256: Integridad verificable en cualquier máquina
- recordar las banderas de `tar`: `-c` crear, `-x` extraer, `-t` listar, `-z` gzip, `-f` archivo: Fáciles de recordar

**Problema real:** Un backup se descarga incompleto y nadie se da cuenta hasta el día en que falla la restauración.

**Modelo mental:** Un hash **SHA-256** es el sello de cera digital: si cambia un solo bit del archivo `.tar.gz`, la verificación de checksum falla al instante.

#### Cómo funciona

```mermaid
flowchart LR
  Dir["datos/ + logs/"] -->|"tar -czf"| Arc["backup.tar.gz"] -->|"shasum -a 256"| Sum["backup.tar.gz.sha256"]
```

1. **Comprimir `datos/` y `logs/` en `backups/aurora.tar.gz`:** Conservando estructura limpia.
2. **Generar y verificar el checksum SHA-256:** Integridad verificable en cualquier máquina.
3. **Recordar las banderas de `tar`: `-c` crear, `-x` extraer, `-t` listar, `-z` gzip, `-f` archivo:** Fáciles de recordar.

#### Conceptos clave
- **`tar`:** Utilidad estándar de archivado en Unix/Linux que agrupa directorios conservando permisos y enlaces.
- **Checksum SHA-256:** Huella criptográfica única usada para verificar que un archivo descargado o respaldado está íntegro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/13_backup_checksum.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
mkdir -p backups
tar -czf backups/aurora.tar.gz datos logs
if command -v sha256sum >/dev/null 2>&1; then
  sha256sum backups/aurora.tar.gz > backups/aurora.tar.gz.sha256
  sha256sum -c backups/aurora.tar.gz.sha256
else
  shasum -a 256 backups/aurora.tar.gz > backups/aurora.tar.gz.sha256
  shasum -a 256 -c backups/aurora.tar.gz.sha256
fi
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/13_backup_checksum.sh
```

Script 100 % portable (funciona tanto en Linux con `sha256sum` como en macOS con `shasum -a 256`) y confirma `: OK`.

**Salida esperada:**
```text
backups/aurora.tar.gz: OK
```

> **Trampa común:** Extraer un `.tar.gz` desconocido sin inspeccionarlo primero con `tar -tzf archivo.tar.gz`: podría descomprimir cientos de archivos sueltos en tu carpeta actual (tarbomb).

**Si algo falla:**
- **Extraer en una carpeta específica:** `tar -xzf backups/aurora.tar.gz -C /tmp/prueba`.

#### Ejercicio verificable 1
¿Qué bandera de `tar` te permite listar el contenido de un `.tar.gz` sin extraer ningún archivo todavía?

**Respuesta esperada:** -t (tar -tzf archivo.tar.gz)

</details>

### Tema 2: Gestión de paquetes en Linux (apt, dnf) y actualizaciones seguras · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender `apt update` (actualiza el catálogo) vs `apt upgrade` (actualiza paquetes instalados): Son dos pasos distintos
- usar `--no-install-recommends` en contenedores y servidores mínimos: Reduce tamaño y superficie de ataque
- activar actualizaciones automáticas solo de seguridad (`unattended-upgrades`): Mantiene tus servidores protegidos

**Problema real:** Un servidor nunca recibe parches de seguridad en 2 años y queda expuesto a vulnerabilidades públicas.

**Modelo mental:** Un gestor de paquetes es una tienda oficial con verificación criptográfica de firmas GPG y resolución automática de dependencias.

#### Cómo funciona

```mermaid
flowchart LR
  Upd["apt update (índice)"] --> Inst["apt install --no-install-recommends pkg"] --> Sec["unattended-upgrades (parches seguridad)"]
```

1. **Entender `apt update` (actualiza el catálogo) vs `apt upgrade` (actualiza paquetes instalados):** Son dos pasos distintos.
2. **Usar `--no-install-recommends` en contenedores y servidores mínimos:** Reduce tamaño y superficie de ataque.
3. **Activar actualizaciones automáticas solo de seguridad (`unattended-upgrades`):** Mantiene tus servidores protegidos.

#### Conceptos clave
- **`apt` / `dnf`:** Gestores oficiales de paquetes en distribuciones basadas en Debian/Ubuntu (`apt`) y Red Hat (`dnf`).
- **Repositorio firmado:** Fuente de paquetes verificada criptográficamente con claves GPG.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `docs/gestion-paquetes.md`:

```markdown
# Comandos esenciales de paquetes Linux
- Debian/Ubuntu: `sudo apt update && sudo apt install -y --no-install-recommends curl jq`
- RHEL/Rocky/Fedora: `sudo dnf install -y curl jq`
- Auditoría: `apt list --upgradable`
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
test -f docs/gestion-paquetes.md && echo "Guia paquetes lista"
```

Dominar `apt` y `dnf` te permite administrar el 99 % de servidores Linux en la nube.

**Salida esperada:**
```text
Guia paquetes lista
```

> **Trampa común:** Ejecutar `curl https://sitio-desconocido.com/install.sh | sudo bash` sin descargar y leer el script primero.

**Si algo falla:**
- **Limpiar caché tras instalar en Docker:** `rm -rf /var/lib/apt/lists/*` en el mismo `RUN`.

#### Ejercicio verificable 2
En Debian/Ubuntu, ¿qué diferencia existe entre `apt update` y `apt upgrade`?

**Respuesta esperada:** apt update descarga la lista actualizada de versiones disponibles y apt upgrade instala efectivamente las actualizaciones de los paquetes

</details>

### Tema 3: Discos, particiones, montaje y /etc/fstab sin bloquear el arranque · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inspeccionar dispositivos de bloque con `lsblk -f`: Muestra discos, particiones, formato y `UUID`
- usar `uuid=...` y opción `nofail` en `/etc/fstab`: Si el disco auxiliar falla, el servidor sigue arrancando igual
- validar siempre con `sudo mount -a` tras editar `/etc/fstab`: Atrapa errores antes del próximo reinicio

**Problema real:** Un administrador escribe `/dev/sdb` en `/etc/fstab` con un error tipográfico y al reiniciar el servidor no arranca.

**Modelo mental:** Montar siempre por **`UUID`** (identificador único del disco, visible con `lsblk -f` / `blkid`), añadir `nofail` en discos secundarios y probar SIEMPRE con `sudo mount -a` antes de reiniciar.

#### Cómo funciona

```mermaid
flowchart LR
  Disk["Disco /dev/nvme1n1"] -->|"mkfs.ext4"| UUID["UUID=... en /etc/fstab (nofail)"] -->|"sudo mount -a"| Mnt["/mnt/datos listo"]
```

1. **Inspeccionar dispositivos de bloque con `lsblk -f`:** Muestra discos, particiones, formato y `UUID`.
2. **Usar `UUID=...` y opción `nofail` en `/etc/fstab`:** Si el disco auxiliar falla, el servidor sigue arrancando igual.
3. **Validar siempre con `sudo mount -a` tras editar `/etc/fstab`:** Atrapa errores antes del próximo reinicio.

#### Conceptos clave
- **`/etc/fstab`:** Tabla de configuración de sistemas de archivos que Linux monta automáticamente al arrancar.
- **`UUID` de partición:** Identificador único persistente que no cambia aunque el kernel renumere `/dev/sda` o `/dev/sdb`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `docs/discos-fstab.md`:

```markdown
# Montaje seguro de disco secundario en Linux
1. Identificar UUID: `lsblk -f`
2. Añadir a `/etc/fstab`: `UUID=<uuid> /mnt/datos ext4 defaults,noatime,nofail 0 2`
3. Probar ANTES de reiniciar: `sudo mount -a && df -h /mnt/datos`
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
test -f docs/discos-fstab.md && echo "Guia discos lista"
```

La opción `noatime` además ahorra escrituras innecesarias de fecha de lectura en discos de bases de datos.

**Salida esperada:**
```text
Guia discos lista
```

**Trampa común:** Reiniciar un servidor tras editar `/etc/fstab` sin ejecutar `sudo mount -a` primero.

**Si algo falla:**
- **Nota:** `xfs` y `ext4` son los dos sistemas de archivos estándar de producción en Linux.

#### Ejercicio verificable 3
¿Por qué debes usar `UUID=...` y la opción `nofail` en `/etc/fstab` al montar un disco de datos secundario?

**Respuesta esperada:** Porque el UUID no cambia si el orden de discos varía y nofail evita que el servidor falle al arrancar si ese disco no está disponible

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Empaquetar y verificar respaldos con tar y huellas SHA-256**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un script Bash usa `rm -rf $DIR/*` cuando `$DIR` quedó vacío, intentando borrar `/*`. ¿Por qué `"${DIR:?}"` y `set -euo pipefail` protegen contra eso?

#### Procedimiento recomendado antes de programar (Gestión de paquetes, discos, montaje y archivos comprimidos (tar))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Gestión de paquetes, discos, montaje y archivos comprimidos (tar)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/linux/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/linux/6).
