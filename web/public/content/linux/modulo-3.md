# Módulo 3: Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio

> **De dónde venimos:** En el [Módulo 2: grep, sed y awk](/curso/linux/2) dejaste listo en `~/labs/linux/aurora-sys`: *Scripts de análisis de logs y totales de inventario usando grep, sed y awk*. Seguimos trabajando dentro de **la misma carpeta `~/labs/linux/aurora-sys`** de **Servidor Tienda Aurora Sys (aurora-sys)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Usuarios, grupos y permisos Linux: rwx, chmod, chown y principio de mínimo privilegio**.

## Aprende construyendo

### Tema 1: Entender rwx y el sistema octal (644, 600, 755) de una vez por todas · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear un archivo de secreto de práctica con permiso estricto `600`: Solo tu usuario puede leerlo o editarlo
- dar permiso de ejecución simbólico con `chmod u+x` a un script: Más legible y seguro que números a ciegas
- inspeccionar permisos resultantes con `ls -l`: Comprueba `-rw-------` en el secreto

> **Antes de empezar:** Cada archivo en Linux tiene 3 bloques de permisos: **Propietario (u)**, **Grupo (g)** y **Otros (o)**, y cada bloque suma `r=4` (leer), `w=2` (escribir) y `x=1` (ejecutar).

> **Problema real:** Un administrador ejecuta `chmod 777` sobre una carpeta de producción permitiendo que cualquier proceso del sistema lea contraseñas o modifique binarios.

> **Modelo mental:** Solo memoriza 3 números para el 95 % de tu carrera: **`600`** (`rw-------`, secretos/llaves SSH solo para ti), **`644`** (`rw-r--r--`, archivos normales) y **`755`** (`rwxr-xr-x`, scripts y carpetas públicas).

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

#### Glosario del tema
- **`chmod`:** Cambia los permisos de lectura (`r`), escritura (`w`) y ejecución (`x`) de archivos o directorios.
- **Permiso `x` en una carpeta:** En un directorio, `x` significa permiso para **entrar (`cd`)** y atravesarlo; sin `x` no puedes abrir archivos dentro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `scripts/08_permisos_seguros.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `datos/` · Comando para probarlo: `bash scripts/08_permisos_seguros.sh`.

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

> **Salida esperada:**
> ```text
> -rw------- ... datos/secreto.env
> ```

> **Trampa común:** Usar `chmod 777` para arreglar un error de permisos: SSH incluso se niega a usar llaves privadas si no tienen `600`.

> **Si algo falla:**
> - **`Permission denied` al correr `./mi_script.sh`:** Dale permiso de ejecución con `chmod u+x mi_script.sh`.

> **Dudas frecuentes:**
> - *¿Qué hace `chmod -R`?* Aplica recursivamente; ten cuidado de no quitar `x` a las carpetas ni poner `x` a todos los archivos de texto (usa `chmod -R u+rwX,go-rwx`).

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

> **Antes de empezar:** Nunca trabajes permanentemente como `root` (`UID 0`): un error como `root` puede destruir el sistema operativo entero.

> **Problema real:** Un servicio web corre como `root`; una vulnerabilidad permite al atacante leer `/etc/shadow` y tomar el servidor.

> **Modelo mental:** Crea un usuario dedicado sin shell interactivo para cada servicio (`aurora-svc`), asigna propiedad con `chown` solo a su carpeta y usa `sudo` únicamente para comandos puntuales de administración.

#### Cómo funciona

```mermaid
flowchart LR
  Root["UID 0 (solo tareas puntuales vía sudo)"] --- App["Usuario servicio (permisos solo en /srv/aurora)"]
```

1. **Consultar tu usuario y grupos con `id`:** Muestra `uid`, `gid` y grupos secundarios.
2. **Entender `chown usuario:grupo archivo`:** Cambia el propietario y grupo de un recurso.
3. **Conocer `umask` (permisos por defecto al crear archivos nuevos):** `umask 027` impide que «otros» lean tus archivos nuevos.

#### Glosario del tema
- **`UID 0` (`root`):** Superusuario con control absoluto sobre todo el sistema Linux.
- **`umask`:** Máscara que resta permisos por defecto a los archivos y carpetas recién creados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `scripts/09_identidad.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `scripts/` · Comando para probarlo: `bash scripts/09_identidad.sh`.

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

> **Salida esperada:**
> ```text
> uid=... gid=... groups=...
> 0022 (o 0027)
> ```

> **Trampa común:** Correr `sudo npm install` o `sudo ./app`: deja archivos propiedad de `root` en tu carpeta rompiendo tu propio usuario.

> **Si algo falla:**
> - **Editar `/etc/sudoers` en servidores:** Usa SIEMPRE `sudo visudo` (valida sintaxis antes de guardar para no dejarte fuera del servidor).

> **Dudas frecuentes:**
> - *¿Qué es `SUID` (`chmod 4755`)?* Permite ejecutar un binario con los privilegios de su dueño (como `passwd`); en auditorías de seguridad siempre se vigilan binarios SUID innecesarios.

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

> **Antes de empezar:** ¿Cómo cambias de la versión `v1` a la versión `v2` de un sitio web en 1 milisegundo sin borrar archivos? Con un **enlace simbólico** (`symlink`).

> **Problema real:** Copiar archivos nuevos encima de una carpeta en vivo deja peticiones sirviendo una mezcla rota de archivos viejos y nuevos.

> **Modelo mental:** Un enlace simbólico (`current -> releases/v2`) es un cartel indicador: girar el cartel hacia `v2` con `ln -sfn` es atómico y te permite volver a `v1` en un segundo.

#### Cómo funciona

```mermaid
flowchart LR
  Cur["current (symlink)"] -->|"ln -sfn"| V2["releases/v2"]
```

1. **Crear carpetas `releases/v1` y `releases/v2` dentro de `aurora-sys`:** Simula un despliegue real.
2. **Apuntar `current` a `v1` y luego cambiarlo atómicamente a `v2` con `ln -sfn`:** Sin cortes.
3. **Verificar destino real con `readlink current`:** Confirma exactamente qué versión está activa.

#### Glosario del tema
- **Enlace simbólico (`ln -s`):** Archivo ligero que apunta por nombre a otra ruta (como un acceso directo potente).
- **Hard link (`ln`):** Segundo nombre apuntando al mismo inodo físico en el mismo disco.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `scripts/10_symlink_deploy.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `scripts/` · Comando para probarlo: `bash scripts/10_symlink_deploy.sh`.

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

> **Salida esperada:**
> ```text
> Activo: v2.0 -> releases/v2
> ```

> **Trampa común:** Olvidar `-n` en `ln -sfn` al actualizar un symlink a directorio: en vez de reemplazar `current`, crea un enlace dentro de `releases/v1/v2`.

> **Si algo falla:**
> - **Borrar un symlink sin borrar el destino:** Usa `rm current` (SIN barra final `/`).

> **Dudas frecuentes:**
> - *¿Cómo funciona esto en Nginx o `/etc/systemd`?* Nginx activa sitios creando symlinks de `sites-available/` hacia `sites-enabled/`.

#### Ejercicio verificable 3
¿Para qué sirve la bandera `-n` junto a `-sf` en `ln -sfn releases/v2 current` al actualizar un enlace simbólico a una carpeta?

**Respuesta esperada:** Para reemplazar el enlace simbólico existente en lugar de crear un enlace nuevo dentro de la carpeta destino anterior

</details>

> **Hacia dónde vamos:** Ya tienes listo *Permisos seguros 600/750 verificados sobre secretos y scripts en aurora-sys* dentro de `~/labs/linux/aurora-sys`. En el [Módulo 4: Procesos y recursos](/curso/linux/4) continuaremos sobre estos mismos archivos para avanzar a **Procesos, señales, memoria y monitoreo en tiempo real**.
