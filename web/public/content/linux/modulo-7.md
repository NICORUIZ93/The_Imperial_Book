# Módulo 7: SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros

> **De dónde venimos:** En el [Módulo 6: Redes en Linux](/curso/linux/6) dejaste listo en `~/labs/linux/aurora-sys`: *Script de verificación de red y cabeceras HTTP en aurora-sys*. Seguimos trabajando dentro de **la misma carpeta `~/labs/linux/aurora-sys`** de **Servidor Tienda Aurora Sys (aurora-sys)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros**.

## Aprende construyendo

### Tema 1: Configuración profesional de ~/.ssh/config y endurecimiento de sshd · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar permisos estrictos (`chmod 700 ~/.ssh && chmod 600 ~/.ssh/config`): SSH exige permisos privados
- validar cambios en `/etc/ssh/sshd_config` con `sudo sshd -t` antes de reiniciar: Y deja siempre una sesión SSH abierta mientras pruebas otra nueva para nunca bloquearte fuera
- guardar tu plantilla limpia en `docs/ssh_config.example`: Lista para adaptar a tus servidores

> **Antes de empezar:** En lugar de memorizar `ssh -i ~/.ssh/aurora_prod -p 2222 ubuntu@203.0.113.10`, escribes `ssh aurora-prod` usando `~/.ssh/config`.

> **Problema real:** Servidores en la nube con acceso SSH por contraseña para `root` reciben miles de intentos de fuerza bruta cada hora.

> **Modelo mental:** Endurecer SSH son 3 reglas: solo llaves `Ed25519`, `PasswordAuthentication no` y `PermitRootLogin no` en `/etc/ssh/sshd_config`.

#### Cómo funciona

```mermaid
flowchart LR
  Alias["ssh aurora-prod"] --> Cfg["~/.ssh/config (Host, User, IdentityFile)"] --> Srv["Servidor endurecido (sin password, sin root)"]
```

1. **Configurar permisos estrictos (`chmod 700 ~/.ssh && chmod 600 ~/.ssh/config`):** SSH exige permisos privados.
2. **Validar cambios en `/etc/ssh/sshd_config` con `sudo sshd -t` ANTES de reiniciar:** Y deja siempre una sesión SSH abierta mientras pruebas otra nueva para nunca bloquearte fuera.
3. **Guardar tu plantilla limpia en `docs/ssh_config.example`:** Lista para adaptar a tus servidores.

#### Glosario del tema
- **`sshd -t`:** Prueba la sintaxis de `/etc/ssh/sshd_config` sin reiniciar el servicio todavía.
- **`ProxyJump` (`-J`):** Salta de forma segura a un servidor privado a través de un bastión sin copiar tu llave privada al bastión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `docs/ssh_config.example` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `docs/chuleta-procesos.md` · Comando para probarlo: `test -f docs/ssh_config.example && echo "Plantilla SSH lista"`.

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `docs/ssh_config.example`:

```text
Host aurora-prod
  HostName 203.0.113.10
  User deploy
  IdentityFile ~/.ssh/id_ed25519_aurora
  IdentitiesOnly yes
  ServerAliveInterval 60
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
test -f docs/ssh_config.example && echo "Plantilla SSH lista"
```

`IdentitiesOnly yes` evita el error `Too many authentication failures` cuando tienes varias llaves SSH en tu portátil.

> **Salida esperada:**
> ```text
> Plantilla SSH lista
> ```

> **Trampa común:** Reiniciar `sshd` tras cambiar el puerto o firewall sin dejar una segunda terminal abierta de respaldo.

> **Si algo falla:**
> - **Nunca copies tu llave privada al servidor bastión:** Usa `ProxyJump bastión` en `~/.ssh/config`.

> **Dudas frecuentes:**
> - *¿Para qué sirve `ServerAliveInterval 60`?* Envía un pulso cada 60 s para evitar que routers o NAT corten sesiones SSH inactivas.

#### Ejercicio verificable 1
Al endurecer `/etc/ssh/sshd_config` en un servidor remoto, ¿qué comando valida la sintaxis antes de reiniciar `sshd` y qué precaución debes tomar?

**Respuesta esperada:** Ejecutar sudo sshd -t y mantener abierta tu sesión SSH actual mientras pruebas conectar desde una segunda terminal

</details>

### Tema 2: Sincronización incremental ultrarrápida con rsync · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar siempre primero con `--dry-run` cuando uses `--delete`: Evita borrar archivos destino por una barra `/` mal puesta
- entender la diferencia entre `datos/` (contenido) y `datos` (la carpeta entera): Detalle clásico de `rsync`
- sincronizar `datos/` hacia `backups/sync_datos/` localmente: Verificación real en tu carpeta viva

> **Antes de empezar:** `scp` vuelve a copiar los 100 archivos cada vez aunque solo haya cambiado 1 KB. `rsync` transfiere únicamente las diferencias.

> **Problema real:** Subir 2 GB de archivos estáticos con `scp` tras cambiar una sola línea CSS tarda 10 minutos.

> **Modelo mental:** `rsync -avz --dry-run origen/ destino/` te muestra primero en seco qué cambiará (`-n` / `--dry-run`) y luego sincroniza en segundos conservando permisos y fechas.

#### Cómo funciona

```mermaid
flowchart LR
  Src["datos/"] -->|"rsync -av (solo diferencias)"| Dst["copia_sync/"]
```

1. **Probar siempre primero con `--dry-run` cuando uses `--delete`:** Evita borrar archivos destino por una barra `/` mal puesta.
2. **Entender la diferencia entre `datos/` (contenido) y `datos` (la carpeta entera):** Detalle clásico de `rsync`.
3. **Sincronizar `datos/` hacia `backups/sync_datos/` localmente:** Verificación real en tu carpeta viva.

#### Glosario del tema
- **`rsync -avz`:** Sincronización incremental en modo archivo (`-a`), detallado (`-v`) y comprimido en tránsito (`-z`).
- **`--dry-run` (`-n`):** Simula exactamente qué copiaría o borraría `rsync` sin tocar ningún archivo real.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `scripts/16_rsync_incremental.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `datos/productos.csv`, `datos/secreto.env` · Comando para probarlo: `bash scripts/16_rsync_incremental.sh`.

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/16_rsync_incremental.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
mkdir -p backups/sync_datos
rsync -av --exclude='secreto.env' datos/ backups/sync_datos/
ls -1 backups/sync_datos/
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/16_rsync_incremental.sh
```

Sincronizaste `datos/` excluyendo `secreto.env` de forma incremental y reproducible.

> **Salida esperada:**
> ```text
> productos.csv
> ```

> **Trampa común:** Usar `rsync --delete` sin `--dry-run` y con la ruta invertida: borra todos tus archivos fuente.

> **Si algo falla:**
> - **Sobre SSH:** `rsync -avz datos/ aurora-prod:/srv/aurora/datos/`.

> **Dudas frecuentes:**
> - *¿`rsync` reanuda transferencias interrumpidas?* Sí, añade `--partial --progress` (o `-P`).

#### Ejercicio verificable 2
¿Por qué conviene ejecutar primero `rsync` con `--dry-run` cuando incluyes la bandera `--delete`?

**Respuesta esperada:** Para previsualizar exactamente qué archivos se eliminarían en el destino antes de borrar nada de verdad

</details>

### Tema 3: Túneles SSH (Local Port Forwarding) para bases de datos privadas · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `-l puerto_local:host_destino:puerto_destino`: Nunca abras puertos de bases de datos a internet
- añadir `-n` (sin abrir shell interactivo): Mantiene el túnel limpio solo para reenvío de puertos
- cerrar el túnel con `ctrl+c` al terminar tu diagnóstico: Exposición temporal mínima

> **Antes de empezar:** Tu base de datos PostgreSQL en producción vive en red privada sin puerto `5432` expuesto a internet. Con un túnel SSH accedes cifrado desde tu portátil sin abrir el firewall.

> **Problema real:** Un equipo abre el puerto `5432` de PostgreSQL al mundo entero (`0.0.0.0/0`) solo para poder conectarse desde DBeaver.

> **Modelo mental:** `ssh -N -L 15432:127.0.0.1:5432 aurora-prod` tiende un túnel cifrado desde tu puerto local `15432` directo al `5432` privado del servidor.

#### Cómo funciona

```mermaid
flowchart LR
  Local["Tu portátil localhost:15432"] -->|"Túnel SSH cifrado"| Srv["aurora-prod -> 127.0.0.1:5432 (Postgres privado)"]
```

1. **Usar `-L puerto_local:host_destino:puerto_destino`:** Nunca abras puertos de bases de datos a internet.
2. **Añadir `-N` (sin abrir shell interactivo):** Mantiene el túnel limpio solo para reenvío de puertos.
3. **Cerrar el túnel con `Ctrl+C` al terminar tu diagnóstico:** Exposición temporal mínima.

#### Glosario del tema
- **Local Port Forwarding (`-L`):** Reenvío de un puerto local hacia un servicio interno remoto a través de una conexión SSH cifrada.
- **Bastion / Jump Host:** Servidor endurecido único por el que entran las conexiones SSH hacia una red privada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `docs/tunel-ssh.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `docs/ssh_config.example` · Comando para probarlo: `test -f docs/tunel-ssh.md && echo "Guia tunel SSH lista"`.

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `docs/tunel-ssh.md`:

```markdown
# Túnel SSH seguro hacia PostgreSQL privado
```bash
ssh -N -L 15432:127.0.0.1:5432 aurora-prod
# Ahora conecta tu cliente SQL local a localhost:15432
```
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
test -f docs/tunel-ssh.md && echo "Guia tunel SSH lista"
```

Con una sola línea accedes seguro a cualquier base de datos o dashboard interno (Prometheus/Grafana) sin exponerlo públicamente.

> **Salida esperada:**
> ```text
> Guia tunel SSH lista
> ```

> **Trampa común:** Dejar `GatewayPorts yes` sin necesidad, exponiendo tu túnel local a otros equipos de tu Wi-Fi.

> **Si algo falla:**
> - **Nota:** Si tu servidor está detrás de AWS SSM o Tailscale, aplican exactamente el mismo principio de cero puertos públicos.

> **Dudas frecuentes:**
> - *¿Qué hace `-R` (Remote Port Forwarding)?* El sentido inverso: expone un puerto local tuyo en el servidor remoto.

#### Ejercicio verificable 3
¿Cómo te permite `ssh -N -L 15432:127.0.0.1:5432 aurora-prod` consultar una base PostgreSQL privada sin abrir el puerto `5432` en el firewall?

**Respuesta esperada:** Reenvía el tráfico desde localhost:15432 en tu equipo por dentro de la conexión SSH cifrada hasta el puerto 5432 interno del servidor

</details>

> **Hacia dónde vamos:** Ya tienes listo *Plantilla ~/.ssh/config endurecida y sincronización local verificada con rsync* dentro de `~/labs/linux/aurora-sys`. En el [Módulo 8: Scripting Bash](/curso/linux/8) continuaremos sobre estos mismos archivos para avanzar a **Scripting Bash profesional: variables, funciones, bucles y modo estricto**.
