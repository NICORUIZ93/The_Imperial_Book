# Módulo 3: Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Entender rwx y el sistema octal (644, 600, 755) de una vez por todas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En sistemas tipo UNIX/Linux, «todo se comporta como un archivo» o flujo de bytes (archivos regulares, dispositivos, sockets, tuberías). Los permisos (`rwx` para usuario, grupo y otros), las variables de entorno y la redirección `stdin`/`stdout`/`stderr` permiten componer herramientas pequeñas y predecibles. En este módulo aplicas exactamente ese principio al trabajar con **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio**.

**Ficha conceptual (las 5 preguntas clave para Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio** dentro de `linux`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio** en proyectos de linux. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `linux`. |
| **Por qué se aplica aquí** | Porque dominar **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio**. |


### Tema 1: Entender rwx y el sistema octal (644, 600, 755) de una vez por todas · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear un archivo de secreto de práctica con permiso estricto `600`: Solo tu usuario puede leerlo o editarlo
- dar permiso de ejecución simbólico con `chmod u+x` a un script: Más legible y seguro que números a ciegas
- inspeccionar permisos resultantes con `ls -l`: Comprueba `-rw-------` en el secreto

**Problema real:** Un administrador ejecuta `chmod 777` sobre una carpeta de producción permitiendo que cualquier proceso del sistema lea contraseñas o modifique binarios.

**Modelo mental:** Solo memoriza 3 números para el 95 % de tu carrera: **`600`** (`rw-------`, secretos/llaves SSH solo para ti), **`644`** (`rw-r--r--`, archivos normales) y **`755`** (`rwxr-xr-x`, scripts y carpetas públicas).

#### Cómo funciona

```mermaid
flowchart LR
  P["r=4, w=2, x=1"] --> S600["600: rw------- (secretos)"]
  P --> S644["644: rw-r--r-- (texto)"]
  P --> S755["755: rwxr-xr-x (scripts)"]
```

1. **Crear un archivo de secreto de práctica con permiso estricto `600`:** Solo tu usuario puede leerlo o editarlo.
2. **Dar permiso de ejecución simbólico con `chmod u+x` a un script:** Más legible y seguro que números a ciegas.
3. **Inspeccionar permisos resultantes con `ls -l`:** Comprueba `-rw-------` en el secreto.

#### Conceptos clave
- **`chmod`:** Cambia los permisos de lectura (`r`), escritura (`w`) y ejecución (`x`) de archivos o directorios.
- **Permiso `x` en una carpeta:** En un directorio, `x` significa permiso para **entrar (`cd`)** y atravesarlo; sin `x` no puedes abrir archivos dentro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/08_permisos_seguros.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
echo "TOKEN_DEMO=aurora_123" > datos/secreto.env
chmod 600 datos/secreto.env
ls -l datos/secreto.env
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/08_permisos_seguros.sh
```

Confirmas `-rw-------`: ningún otro usuario del servidor puede leer `datos/secreto.env`.

**Salida esperada:**
```text
-rw------- ... datos/secreto.env
```

> **Trampa común:** Usar `chmod 777` para arreglar un error de permisos: SSH incluso se niega a usar llaves privadas si no tienen `600`.

**Si algo falla:**
- **`Permission denied` al correr `./mi_script.sh`:** Dale permiso de ejecución con `chmod u+x mi_script.sh`.

#### Ejercicio verificable 1
¿Qué permisos exactos otorga `chmod 600 archivo.env` y por qué es el estándar para llaves SSH y secretos?

**Respuesta esperada:** Lectura y escritura (rw-) únicamente para el propietario y cero permisos para grupo y otros

</details>

### Tema 2: Propietarios, grupos, sudo y principio de mínimo privilegio · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- consultar tu usuario y grupos con `id`: Muestra `uid`, `gid` y grupos secundarios
- entender `chown usuario:grupo archivo`: Cambia el propietario y grupo de un recurso
- conocer `umask` (permisos por defecto al crear archivos nuevos): `umask 027` impide que «otros» lean tus archivos nuevos

**Problema real:** Un servicio web corre como `root`; una vulnerabilidad permite al atacante leer `/etc/shadow` y tomar el servidor.

**Modelo mental:** Crea un usuario dedicado sin shell interactivo para cada servicio (`aurora-svc`), asigna propiedad con `chown` solo a su carpeta y usa `sudo` únicamente para comandos puntuales de administración.

#### Cómo funciona

```mermaid
flowchart LR
  Root["UID 0 (solo tareas puntuales vía sudo)"] --- App["Usuario servicio (permisos solo en /srv/aurora)"]
```

1. **Consultar tu usuario y grupos con `id`:** Muestra `uid`, `gid` y grupos secundarios.
2. **Entender `chown usuario:grupo archivo`:** Cambia el propietario y grupo de un recurso.
3. **Conocer `umask` (permisos por defecto al crear archivos nuevos):** `umask 027` impide que «otros» lean tus archivos nuevos.

#### Conceptos clave
- **`UID 0` (`root`):** Superusuario con control absoluto sobre todo el sistema Linux.
- **`umask`:** Máscara que resta permisos por defecto a los archivos y carpetas recién creados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/09_identidad.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
id
umask
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/09_identidad.sh
```

Inspeccionas tu identificador real de usuario (`uid`), grupos y máscara `umask` activa.

**Salida esperada:**
```text
uid=... gid=... groups=...
0022 (o 0027)
```

> **Trampa común:** Correr `sudo npm install` o `sudo ./app`: deja archivos propiedad de `root` en tu carpeta rompiendo tu propio usuario.

**Si algo falla:**
- **Editar `/etc/sudoers` en servidores:** Usa SIEMPRE `sudo visudo` (valida sintaxis antes de guardar para no dejarte fuera del servidor).

#### Ejercicio verificable 2
¿Por qué debe usarse siempre `visudo` en lugar de editar `/etc/sudoers` directamente con un editor normal?

**Respuesta esperada:** Porque visudo valida la sintaxis antes de guardar evitando dejarte sin acceso a sudo por un error de escritura

</details>

### Tema 3: Enlaces simbólicos (ln -s) y cómo se usan en despliegues Blue-Green · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear carpetas `releases/v1` y `releases/v2` dentro de `aurora-sys`: Simula un despliegue real
- apuntar `current` a `v1` y luego cambiarlo atómicamente a `v2` con `ln -sfn`: Sin cortes
- verificar destino real con `readlink current`: Confirma exactamente qué versión está activa

**Problema real:** Copiar archivos nuevos encima de una carpeta en vivo deja peticiones sirviendo una mezcla rota de archivos viejos y nuevos.

**Modelo mental:** Un enlace simbólico (`current -> releases/v2`) es un cartel indicador: girar el cartel hacia `v2` con `ln -sfn` es atómico y te permite volver a `v1` en un segundo.

#### Cómo funciona

```mermaid
flowchart LR
  Cur["current (symlink)"] -->|"ln -sfn"| V2["releases/v2"]
```

1. **Crear carpetas `releases/v1` y `releases/v2` dentro de `aurora-sys`:** Simula un despliegue real.
2. **Apuntar `current` a `v1` y luego cambiarlo atómicamente a `v2` con `ln -sfn`:** Sin cortes.
3. **Verificar destino real con `readlink current`:** Confirma exactamente qué versión está activa.

#### Conceptos clave
- **Enlace simbólico (`ln -s`):** Archivo ligero que apunta por nombre a otra ruta (como un acceso directo potente).
- **Hard link (`ln`):** Segundo nombre apuntando al mismo inodo físico en el mismo disco.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/10_symlink_deploy.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
mkdir -p releases/v1 releases/v2
echo "v1.0" > releases/v1/version.txt
echo "v2.0" > releases/v2/version.txt
ln -sfn releases/v1 current
ln -sfn releases/v2 current
echo "Activo: $(cat current/version.txt) -> $(readlink current)"
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/10_symlink_deploy.sh
```

El cambio de `v1` a `v2` ocurre instantáneamente y `readlink current` muestra el destino exacto.

**Salida esperada:**
```text
Activo: v2.0 -> releases/v2
```

**Trampa común:** Olvidar `-n` en `ln -sfn` al actualizar un symlink a directorio: en vez de reemplazar `current`, crea un enlace dentro de `releases/v1/v2`.

**Si algo falla:**
- **Borrar un symlink sin borrar el destino:** Usa `rm current` (SIN barra final `/`).

#### Ejercicio verificable 3
¿Para qué sirve la bandera `-n` junto a `-sf` en `ln -sfn releases/v2 current` al actualizar un enlace simbólico a una carpeta?

**Respuesta esperada:** Para reemplazar el enlace simbólico existente en lugar de crear un enlace nuevo dentro de la carpeta destino anterior

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Entender rwx y el sistema octal (644, 600, 755) de una vez por todas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un script ejecuta `chmod 777 config.env` para 'que funcione rápido', exponiendo secretos de lectura/escritura a cualquier usuario del sistema.

#### Procedimiento recomendado antes de programar (Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/linux/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/linux/4).
