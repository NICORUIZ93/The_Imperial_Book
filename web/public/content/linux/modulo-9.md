# Módulo 9: systemd, servicios en producción y logs centralizados con journalctl

> **De dónde venimos:** En el [Módulo 8: Scripting Bash](/curso/linux/8) dejaste listo en `~/labs/linux/aurora-sys`: *Script automatizado scripts/17_reporte_aurora.sh validado con bash -n*. Seguimos trabajando dentro de **la misma carpeta `~/labs/linux/aurora-sys`** de **Servidor Tienda Aurora Sys (aurora-sys)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **systemd, servicios en producción y logs centralizados con journalctl**.

## Aprende construyendo

### Tema 1: Anatomía de un servicio systemd (.service) y comandos systemctl · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `user=aurora`, `restart=on-failure` y `restartsec=5`: Recuperación automática segura sin bucles frenéticos
- cargar variables desde `environmentfile=/etc/aurora/api.env` (permiso `600`): Secretos fuera del archivo `.service`
- recargar con `systemctl daemon-reload` y activar con `systemctl enable --now aurora-api`: Ciclo oficial de despliegue

> **Antes de empezar:** Nunca dejes un servidor de producción corriendo en una terminal manual ni en `nohup`: usa una unidad `systemd` que gestiona arranque, reinicios automáticos, usuario no-root y límites.

> **Problema real:** El servidor se reinicia tras una actualización de seguridad de madrugada y la aplicación no vuelve a encenderse hasta las 9 AM.

> **Modelo mental:** Una unidad `systemd` (`/etc/systemd/system/aurora-api.service`) tiene 3 secciones claras: `[Unit]` (descripción y orden), `[Service]` (qué comando corre, con qué usuario y reinicio) y `[Install]` (arranque automático con el sistema).

#### Cómo funciona

```mermaid
flowchart LR
  Unit["aurora-api.service"] -->|"daemon-reload + enable --now"| Sys["systemd mantiene el servicio vivo"]
```

1. **Definir `User=aurora`, `Restart=on-failure` y `RestartSec=5`:** Recuperación automática segura sin bucles frenéticos.
2. **Cargar variables desde `EnvironmentFile=/etc/aurora/api.env` (permiso `600`):** Secretos fuera del archivo `.service`.
3. **Recargar con `systemctl daemon-reload` y activar con `systemctl enable --now aurora-api`:** Ciclo oficial de despliegue.

#### Glosario del tema
- **`systemd`:** Sistema de inicio y gestor de servicios estándar de casi todas las distribuciones Linux modernas.
- **`systemctl enable --now`:** Habilita el arranque automático al encender la máquina Y arranca el servicio inmediatamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `systemd/aurora-api.service` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `scripts/` · Comando para probarlo: `test -f systemd/aurora-api.service && echo "Unidad systemd endurecida lista"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p systemd
```

**Paso 2 — Escribe `systemd/aurora-api.service`** dentro de `~/labs/linux/aurora-sys`:

```ini
[Unit]
Description=Tienda Aurora API
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=aurora
WorkingDirectory=/srv/aurora
EnvironmentFile=/etc/aurora/api.env
ExecStart=/usr/bin/node /srv/aurora/server.mjs
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
ProtectSystem=strict
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
test -f systemd/aurora-api.service && echo "Unidad systemd endurecida lista"
```

Fíjate en las 3 directivas de sandboxing nativo (`NoNewPrivileges`, `ProtectSystem=strict`, `PrivateTmp`): endurecen tu servicio incluso sin Docker.

> **Salida esperada:**
> ```text
> Unidad systemd endurecida lista
> ```

> **Trampa común:** Editar un archivo `.service` y olvidar ejecutar `sudo systemctl daemon-reload` antes de `restart`: systemd seguirá usando la versión vieja.

> **Si algo falla:**
> - **Revisar seguridad de un servicio en Linux:** `systemd-analyze security aurora-api.service` le asigna una nota del 0 al 10.

> **Dudas frecuentes:**
> - *¿Cuál es la diferencia entre `Restart=always` y `Restart=on-failure`?* `on-failure` reinicia ante crashes (exit != 0) pero respeta si detuviste el proceso con salida limpia `0`.

#### Ejercicio verificable 1
Después de modificar un archivo `.service` en `/etc/systemd/system/`, ¿qué comando debes ejecutar antes de reiniciar el servicio para que `systemd` lea los cambios?

**Respuesta esperada:** sudo systemctl daemon-reload

</details>

### Tema 2: Investigar incidentes en segundos con journalctl · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- filtrar por servicio (`-u`), prioridad (`-p err`) y tiempo (`--since`): Precisión quirúrgica en incidentes
- ver registros del arranque anterior tras un reinicio inesperado (`-b -1`): Encuentra por qué se cayó la máquina
- limitar espacio en disco de logs (`systemmaxuse=500m` en `journald.conf`): Evita que los logs llenen `/var`

> **Antes de empezar:** Todos los servicios gestionados por `systemd` envían su `stdout` y `stderr` al registro binario indexado `journald`, consultable con `journalctl`.

> **Problema real:** Un servicio falló hace 10 minutos y nadie sabe dónde dejó escrito su mensaje de error.

> **Modelo mental:** `journalctl -u aurora-api -n 50 --no-pager` muestra los últimos 50 eventos de tu servicio; `-f` los sigue en vivo y `--since "15 min ago"` recorta por ventana de tiempo exacta.

#### Cómo funciona

```mermaid
flowchart LR
  Svc["aurora-api stdout/stderr"] --> J["journald"] --> Q["journalctl -u aurora-api --since '1 hour ago' -p err"]
```

1. **Filtrar por servicio (`-u`), prioridad (`-p err`) y tiempo (`--since`):** Precisión quirúrgica en incidentes.
2. **Ver registros del arranque anterior tras un reinicio inesperado (`-b -1`):** Encuentra por qué se cayó la máquina.
3. **Limitar espacio en disco de logs (`SystemMaxUse=500M` en `journald.conf`):** Evita que los logs llenen `/var`.

#### Glosario del tema
- **`journalctl`:** Herramienta oficial para consultar y filtrar los logs gestionados por `systemd-journald`.
- **`-b -1`:** Muestra los logs del arranque inmediatamente anterior al reinicio actual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `docs/chuleta-journalctl.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `systemd/aurora-api.service` · Comando para probarlo: `test -f docs/chuleta-journalctl.md && echo "Chuleta journalctl lista"`.

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `docs/chuleta-journalctl.md`:

```markdown
# Comandos esenciales de journalctl
- Seguir en vivo: `journalctl -u aurora-api -f`
- Solo errores última hora: `journalctl -u aurora-api -p err --since "1 hour ago"`
- Arranque previo a un reinicio: `journalctl -b -1 -p err`
- Limpiar espacio viejo: `sudo journalctl --vacuum-size=200M`
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
test -f docs/chuleta-journalctl.md && echo "Chuleta journalctl lista"
```

Estas 4 líneas resuelven casi cualquier diagnóstico de servicios Linux en producción.

> **Salida esperada:**
> ```text
> Chuleta journalctl lista
> ```

> **Trampa común:** Correr `journalctl` sin `-u` ni `--since`: vuelca miles de líneas de todo el sistema operativo desde hace semanas.

> **Si algo falla:**
> - **¿Puedo ver logs en JSON?** Sí: `journalctl -u aurora-api -o json-pretty -n 5`.

> **Dudas frecuentes:**
> - *¿Los logs de journald sobreviven a un reinicio?* Sí si existe `/var/log/journal` (`Storage=persistent`).

#### Ejercicio verificable 2
¿Qué bandera de `journalctl` te permite inspeccionar los errores ocurridos justo antes del último reinicio del servidor?

**Respuesta esperada:** -b -1

</details>

### Tema 3: Límites de recursos (MemoryMax, CPUQuota) y archivos abiertos en systemd · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- revisar el límite actual de archivos abiertos con `ulimit -n`: En servidores de alto tráfico `1024` queda corto rápido
- configurar `memorymax` y `cpuquota` en systemd: Aislamiento directo con cgroups v2
- monitorear consumo por unidad con `systemd-cgtop`: Equivalente a `top` agrupado por servicio

> **Antes de empezar:** Igual que Docker usa cgroups, `systemd` también permite limitar CPU, RAM y descriptores de archivo por servicio directamente en el archivo `.service`.

> **Problema real:** Una app en producción abre demasiados sockets y falla con `EMFILE: too many open files` porque el límite por defecto era `1024`.

> **Modelo mental:** Añadir `LimitNOFILE=65535`, `MemoryMax=512M` y `CPUQuota=80%` en `[Service]` protege al servidor y da aire a servidores de alta concurrencia.

#### Cómo funciona

```mermaid
flowchart LR
  Cfg["LimitNOFILE=65535 + MemoryMax=512M"] --> Stable["Servicio estable sin EMFILE ni OOM global"]
```

1. **Revisar el límite actual de archivos abiertos con `ulimit -n`:** En servidores de alto tráfico `1024` queda corto rápido.
2. **Configurar `MemoryMax` y `CPUQuota` en systemd:** Aislamiento directo con cgroups v2.
3. **Monitorear consumo por unidad con `systemd-cgtop`:** Equivalente a `top` agrupado por servicio.

#### Glosario del tema
- **`ulimit -n` / `LimitNOFILE`:** Número máximo simultáneo de archivos y sockets TCP que puede mantener abiertos un proceso.
- **`EMFILE`:** Error que aparece cuando un proceso agota su límite de descriptores de archivo abiertos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Servidor Tienda Aurora Sys (aurora-sys)** · Carpeta única `~/labs/linux/aurora-sys` · Archivo que creas o editas ahora: `scripts/20_limites_shell.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/linux/aurora-sys`: `systemd/aurora-api.service` · Comando para probarlo: `bash scripts/20_limites_shell.sh`.

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/20_limites_shell.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
echo "Descriptores abiertos max (ulimit -n): $(ulimit -n)"
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/20_limites_shell.sh
```

Conoces al instante el techo de descriptores abiertos de tu entorno actual.

> **Salida esperada:**
> ```text
> Descriptores abiertos max (ulimit -n): ...
> ```

> **Trampa común:** Subir límites a `unlimited` para memoria: permite que un proceso con fuga congele todo el servidor.

> **Si algo falla:**
> - **En systemd:** Los límites de `/etc/security/limits.conf` NO aplican a servicios systemd; defínelos dentro de `[Service]` con `LimitNOFILE=`.

> **Dudas frecuentes:**
> - *¿Cada conexión HTTP abierta cuenta como un archivo?* Sí: en Unix «todo es un archivo», incluidos los sockets de red.

#### Ejercicio verificable 3
¿Qué error suele aparecer en un servidor web muy concurrido cuando agota el límite `ulimit -n` / `LimitNOFILE`?

**Respuesta esperada:** EMFILE: too many open files

</details>

> **Hacia dónde vamos:** Ya tienes listo *Archivo de unidad systemd aurora-api.service endurecido y guía journalctl* dentro de `~/labs/linux/aurora-sys`. En el [Módulo 10: Cron y Timers](/curso/linux/10) continuaremos sobre estos mismos archivos para avanzar a **Automatización periódica: cron, systemd timers y respaldos sin solapamientos**.
