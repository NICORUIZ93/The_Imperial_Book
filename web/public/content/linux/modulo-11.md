# Módulo 11: Hardening de servidores Linux: firewall (ufw/nftables), fail2ban y auditoría

> **De dónde venimos:** En el [Módulo 10: Cron y Timers](/curso/linux/10) dejaste listo en `~/labs/linux/aurora-sys`: *Timer systemd + script de backup protegido con bloqueo para evitar ejecuciones duplicadas*. Seguimos trabajando dentro de **la misma carpeta `~/labs/linux/aurora-sys`** de **Servidor Tienda Aurora Sys (aurora-sys)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Hardening de servidores Linux: firewall (ufw/nftables), fail2ban y auditoría**.

## Aprende construyendo

### Tema 1: Firewall en Linux (ufw y nftables): política «denegar todo por defecto» · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- permitir ssh antes de activar ufw (`sudo ufw allow openssh && sudo ufw enable`): Si activas el firewall sin permitir SSH primero, te quedas fuera del servidor
- abrir solo `80/tcp` y `443/tcp` para tráfico web: Todo puerto interno (`3000`, `5432`, `6379`) queda bloqueado desde fuera
- recordar que docker manipula `iptables` directo al publicar `-p 5432:5432`: Por eso siempre enlaza a `127.0.0.1:5432:5432` o usa redes internas

> **Antes de empezar:** Todo servidor expuesto a internet debe cerrar todos los puertos entrantes por defecto y abrir únicamente lo imprescindible (`22` SSH, `80`/`443` HTTPS).

> **Problema real:** Alguien arranca Redis (`6379`) o PostgreSQL (`5432`) en un VPS sin firewall y en 15 minutos bots automatizados lo comprometen.

> **Modelo mental:** Un firewall con política `default deny incoming` es una puerta cerrada con llave donde solo abres 2 o 3 ventanillas autorizadas.

#### Cómo funciona

```mermaid
flowchart LR
  Net["Internet"] --> FW["UFW / nftables (default deny incoming)"]
  FW -->|"Permitir solo 22, 80, 443"| Srv["Servidor seguro"]
```

1. **Permitir SSH ANTES de activar UFW (`sudo ufw allow OpenSSH && sudo ufw enable`):** Si activas el firewall sin permitir SSH primero, te quedas fuera del servidor.
2. **Abrir solo `80/tcp` y `443/tcp` para tráfico web:** Todo puerto interno (`3000`, `5432`, `6379`) queda bloqueado desde fuera.
3. **Recordar que Docker manipula `iptables` directo al publicar `-p 5432:5432`:** Por eso siempre enlaza a `127.0.0.1:5432:5432` o usa redes internas.

#### Glosario del tema
- **UFW / nftables:** Herramientas de firewall del kernel Linux (`nftables` es el motor moderno; `ufw` su interfaz sencilla en Ubuntu/Debian).
- **Default Deny:** Postura de seguridad donde todo tráfico entrante no permitido explícitamente queda bloqueado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `docs/hardening-firewall.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `docs/ssh_config.example` · Comando para probarlo: `test -f docs/hardening-firewall.md && echo "Guia firewall lista"`.

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `docs/hardening-firewall.md`:

```markdown
# Endurecimiento base de firewall (UFW)
1. `sudo ufw default deny incoming`
2. `sudo ufw default allow outgoing`
3. `sudo ufw allow OpenSSH` (¡SIEMPRE ANTES DE ENABLE!)
4. `sudo ufw allow 80/tcp && sudo ufw allow 443/tcp`
5. `sudo ufw enable && sudo ufw status verbose`
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
test -f docs/hardening-firewall.md && echo "Guia firewall lista"
```

Cinco comandos que elevan drásticamente la seguridad de cualquier servidor Linux nuevo.

> **Salida esperada:**
> ```text
> Guia firewall lista
> ```

> **Trampa común:** Ejecutar `sudo ufw enable` antes de `sudo ufw allow OpenSSH`: te desconectas de tu propio servidor en la nube.

> **Si algo falla:**
> - **En AWS/GCP/Azure:** Combina Security Groups / Cloud Firewall en la nube con UFW local como doble capa.

> **Dudas frecuentes:**
> - *¿Cómo bloqueo ataques de fuerza bruta a SSH?* Usando llaves SSH únicamente (`PasswordAuthentication no`) + `fail2ban` o `sshguard`.

#### Ejercicio verificable 1
Al configurar `ufw` por SSH en un servidor remoto, ¿qué regla debes agregar obligatoriamente ANTES de ejecutar `sudo ufw enable`?

**Respuesta esperada:** sudo ufw allow OpenSSH (o el puerto SSH configurado) para no bloquearte el acceso al servidor

</details>

### Tema 2: Auditoría de seguridad local: permisos débiles, servicios sobrantes y logs · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- detectar archivos sensibles con permisos demasiado abiertos: Comprueba `datos/secreto.env` en `aurora-sys`
- desactivar servicios innecesarios (`systemctl list-unit-files --state=enabled`): Todo daemon que no usas es superficie de ataque gratuita
- revisar accesos fallidos en `/var/log/auth.log` o `journalctl -u ssh`: Visibilidad ante escaneos

> **Antes de empezar:** Asegurar un servidor no es un acto único: debes auditar periódicamente qué puertos escuchan, si hay archivos de secretos legibles por «otros» y qué parches faltan.

> **Problema real:** Un archivo `.env` queda con permiso `644` (legible por cualquier usuario del sistema) durante meses sin que nadie lo note.

> **Modelo mental:** Un pequeño script de auditoría revisa automáticamente que ningún archivo `*.env` tenga permisos para grupo u otros (`go=`).

#### Cómo funciona

```mermaid
flowchart LR
  Aud["Auditoría periódica"] --> P1["Permisos de *.env (solo 600)"]
  Aud --> P2["Puertos mínimos + parches"]
```

1. **Detectar archivos sensibles con permisos demasiado abiertos:** Comprueba `datos/secreto.env` en `aurora-sys`.
2. **Desactivar servicios innecesarios (`systemctl list-unit-files --state=enabled`):** Todo daemon que no usas es superficie de ataque gratuita.
3. **Revisar accesos fallidos en `/var/log/auth.log` o `journalctl -u ssh`:** Visibilidad ante escaneos.

#### Glosario del tema
- **Superficie de ataque:** Suma de todos los puertos, servicios, usuarios y archivos expuestos que un atacante podría explotar.
- **`Lynis`:** Herramienta open-source de auditoría de seguridad que evalúa configuraciones de hardening en Linux.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `scripts/22_auditoria_permisos.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `datos/secreto.env` · Comando para probarlo: `bash scripts/22_auditoria_permisos.sh`.

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/22_auditoria_permisos.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
malos=$(find datos -name "*.env" -perm /077 2>/dev/null || true)
if [[ -n "$malos" ]]; then
  echo "ALERTA permisos inseguros en: $malos" >&2
  exit 1
fi
echo "Permisos de secretos auditados: OK (sin acceso a grupo/otros)"
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/22_auditoria_permisos.sh
```

El script confirma que `datos/secreto.env` conserva permisos estrictos (`600`) sin fuga hacia grupo u otros.

> **Salida esperada:**
> ```text
> Permisos de secretos auditados: OK (sin acceso a grupo/otros)
> ```

> **Trampa común:** Dejar cuentas de prueba o llaves SSH de ex-empleados en `~/.ssh/authorized_keys`.

> **Si algo falla:**
> - **Nota de compatibilidad:** En macOS BSD `find`, `-perm +077` o `stat -f %Lp` realiza la misma comprobación.

> **Dudas frecuentes:**
> - *¿Qué hace `sysctl`?* Ajusta parámetros del kernel Linux (por ejemplo protección SYN cookies `net.ipv4.tcp_syncookies=1`).

#### Ejercicio verificable 2
¿Por qué debes deshabilitar servicios del sistema que no utilizas en un servidor Linux de producción?

**Respuesta esperada:** Para reducir la superficie de ataque y liberar memoria y puertos innecesarios

</details>

### Tema 3: Diagnóstico profundo de fallos: strace, dmesg y logs del kernel · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `strace -e trace=openat` para detectar archivos faltantes o permisos: Ahorra horas de adivinanzas
- revisar `dmesg -t | grep -i -e "oom|killed|error"` tras caídas misteriosas: Confirma si el kernel intervino
- nunca dejar `strace` pegado a un proceso de producción de alto tráfico: Añade sobrecarga; úsalo brevemente o en staging

> **Antes de empezar:** Cuando un programa falla con un mensaje críptico sin explicar qué archivo no encontró, `strace` y `dmesg` te muestran la verdad directamente desde el kernel.

> **Problema real:** Un binario responde solo «Error de configuración» y nadie sabe qué ruta exacta intentó abrir.

> **Modelo mental:** `strace -e trace=openat ./programa` muestra cada archivo que el programa intenta abrir y el código exacto del kernel (`ENOENT`, `EACCES`); y `dmesg -T` muestra si el kernel mató un proceso por OOM (`Out of memory`).

#### Cómo funciona

```mermaid
flowchart LR
  Bin["Binario falla sin mensaje"] -->|"strace -e openat"| Path["Muestra ruta exacta ENOENT / EACCES"]
  Kernel["dmesg -T"] --> OOM["Detecta OOM killer o fallos de disco"]
```

1. **Usar `strace -e trace=openat` para detectar archivos faltantes o permisos:** Ahorra horas de adivinanzas.
2. **Revisar `dmesg -T | grep -i -E "oom|killed|error"` tras caídas misteriosas:** Confirma si el kernel intervino.
3. **Nunca dejar `strace` pegado a un proceso de producción de alto tráfico:** Añade sobrecarga; úsalo brevemente o en staging.

#### Glosario del tema
- **`strace`:** Herramienta de diagnóstico de Linux que intercepta y muestra las llamadas al sistema (*syscalls*) de un proceso.
- **`dmesg`:** Muestra el búfer de mensajes del kernel (hardware, discos, red y OOM killer).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `docs/diagnostico-kernel.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `docs/hardening-firewall.md` · Comando para probarlo: `test -f docs/diagnostico-kernel.md && echo "Guia diagnostico kernel lista"`.

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `docs/diagnostico-kernel.md`:

```markdown
# Herramientas de diagnóstico profundo en Linux
- Qué archivos intenta abrir un proceso: `strace -f -e trace=openat,connect <comando>`
- Detectar OOM killer del kernel: `sudo dmesg -T | grep -i -E "out of memory|killed process"`
- Archivos abiertos por un PID: `lsof -p <PID>`
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
test -f docs/diagnostico-kernel.md && echo "Guia diagnostico kernel lista"
```

Estas 3 herramientas son el recurso definitivo cuando los logs normales de aplicación no bastan.

> **Salida esperada:**
> ```text
> Guia diagnostico kernel lista
> ```

> **Trampa común:** Asumir un bug de tu código cuando el verdadero culpable fue el OOM killer del kernel (visible en `dmesg`).

> **Si algo falla:**
> - **Alternativa moderna en kernels nuevos:** Herramientas basadas en **eBPF** (`bpftrace`) permiten observar syscalls en producción con sobrecarga mínima.

> **Dudas frecuentes:**
> - *¿Qué significa `EACCES` frente a `ENOENT` en `strace`?* `ENOENT` = el archivo no existe; `EACCES` = existe pero faltan permisos.

#### Ejercicio verificable 3
En Linux, ¿qué comando te permite ver si el kernel mató un proceso por falta de memoria (*OOM killer*)?

**Respuesta esperada:** dmesg (por ejemplo dmesg -T | grep -i oom)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Checklist y script de auditoría de permisos y exposición de puertos en aurora-sys* dentro de `~/labs/linux/aurora-sys`. En el [Módulo 12: Proyecto final Linux](/curso/linux/12) continuaremos sobre estos mismos archivos para avanzar a **Proyecto final master Linux: suite operativa completa de administración de servidor**.
