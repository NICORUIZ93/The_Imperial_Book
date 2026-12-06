# Módulo 7: Depuración, logs estructurados, límites de CPU/RAM y cgroups

> **De dónde venimos:** En el [Módulo 6: Compose avanzado](/curso/docker/6) dejaste listo en `~/labs/docker/aurora-ops`: *Archivo compose.avanzado.yaml con healthcheck propio, perfil de herramientas y secretos montados*. Seguimos trabajando dentro de **la misma carpeta `~/labs/docker/aurora-ops`** de **Tienda Aurora Ops (aurora-ops)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Depuración, logs estructurados, límites de CPU/RAM y cgroups**.

## Aprende construyendo

### Tema 1: Límites de CPU y memoria (cgroups) y cómo detectar OOMKilled (código 137) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- fijar siempre `cpus` y `memory` en producción: Evita el problema del «vecino ruidoso»
- monitorear en vivo con `docker stats --no-stream`: Muestra CPU %, RAM real, red y disco
- inspeccionar `state.oomkilled` tras un reinicio sospechoso: Confirma al instante si faltó memoria

> **Antes de empezar:** Sin límites, un solo contenedor con una fuga de memoria puede comerse los 16 GB de RAM del servidor y tumbar todos los demás servicios vecinos.

> **Problema real:** Un contenedor desaparece de repente con `Exit Code 137` y el equipo no sabe si fue un bug o falta de RAM.

> **Modelo mental:** Los **cgroups** de Linux son cercas de presupuesto: `--memory="256m" --cpus="0.5"` garantiza que este contenedor nunca consuma más de su cuota. Si la supera, el kernel lo detiene con código `137` (`OOMKilled`).

#### Cómo funciona

```mermaid
flowchart LR
  Cont["Contenedor con límite 256m"] -->|"Supera 256m"| OOM["Kernel mata proceso: Exit 137 (OOMKilled=true)"]
```

1. **Fijar siempre `cpus` y `memory` en producción:** Evita el problema del «vecino ruidoso».
2. **Monitorear en vivo con `docker stats --no-stream`:** Muestra CPU %, RAM real, red y disco.
3. **Inspeccionar `State.OOMKilled` tras un reinicio sospechoso:** Confirma al instante si faltó memoria.

#### Glosario del tema
- **`cgroups`:** Característica del kernel de Linux que limita y contabiliza CPU, RAM e I/O por grupo de procesos (base de Docker).
- **`Exit Code 137`:** `128 + 9 (SIGKILL)`: indica muerte forzosa, habitualmente por exceder el límite de memoria (`OOMKilled`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `13_limites_recursos.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/Dockerfile.multistage` · Comando para probarlo: `bash 13_limites_recursos.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `13_limites_recursos.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker run --rm --memory="128m" --cpus="0.5" aurora/api:2.0 node -e "console.log('Corriendo con cuota 128m RAM y 0.5 CPU')"
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 13_limites_recursos.sh
```

Ejecutaste tu imagen con cuota estricta de 128 MB de RAM y media CPU.

> **Salida esperada:**
> ```text
> Corriendo con cuota 128m RAM y 0.5 CPU
> ```

> **Trampa común:** Dar límites demasiado bajos a la JVM o Node sin ajustar el heap (`-XX:MaxRAMPercentage=75.0` / `--max-old-space-size`).

> **Si algo falla:**
> - **Cómo confirmar OOMKilled:** `docker inspect <id> --format "{{.State.OOMKilled}} {{.State.ExitCode}}"`.

> **Dudas frecuentes:**
> - *¿Qué hace `--pids-limit 100`?* Impide ataques *fork bomb* que agotan la tabla de procesos del anfitrión.

#### Ejercicio verificable 1
Si un contenedor se detiene con código de salida `137` y `State.OOMKilled` es `true`, ¿qué ocurrió exactamente?

**Respuesta esperada:** El contenedor superó su límite de memoria asignado y el kernel de Linux terminó el proceso con SIGKILL

</details>

### Tema 2: Rotación de logs para no llenar el disco del servidor · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar `logging:` en compose o globalmente en `/etc/docker/daemon.json`: Previene llenado de disco de raíz
- escribir logs de app a `stdout/stderr`, nunca a archivos dentro del contenedor: Así Docker los rota y recolecta automáticamente
- validar `compose.recursos.yaml`: Combina límites de recursos + rotación de logs

> **Antes de empezar:** Por defecto Docker guarda los logs JSON de cada contenedor sin límite de tamaño: tras meses de tráfico un solo contenedor puede llenar el 100 % del disco y paralizar el servidor.

> **Problema real:** El disco llega al 100 % de madrugada y PostgreSQL deja de aceptar escrituras por culpa de un archivo de logs de 40 GB.

> **Modelo mental:** Configurar `max-size: "10m"` y `max-file: "3"` le pone techo automático: nunca ocupa más de 30 MB por contenedor.

#### Cómo funciona

```mermaid
flowchart LR
  Log["stdout/stderr"] -->|"json-file max-size=10m max-file=3"| Disk["Máx 30 MB seguros en disco"]
```

1. **Configurar `logging:` en Compose o globalmente en `/etc/docker/daemon.json`:** Previene llenado de disco de raíz.
2. **Escribir logs de app a `stdout/stderr`, nunca a archivos dentro del contenedor:** Así Docker los rota y recolecta automáticamente.
3. **Validar `compose.recursos.yaml`:** Combina límites de recursos + rotación de logs.

#### Glosario del tema
- **Rotación de logs:** Límite automático del tamaño y número de archivos de log que conserva el daemon Docker.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `compose.recursos.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/Dockerfile.multistage` · Comando para probarlo: `docker compose -f compose.recursos.yaml config --quiet && echo "Limites y rotacion listos"`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `compose.recursos.yaml`:

```yaml
services:
  api:
    image: aurora/api:2.0
    deploy:
      resources:
        limits:
          cpus: "0.50"
          memory: 256M
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker compose -f compose.recursos.yaml config --quiet && echo "Limites y rotacion listos"
```

Este bloque de 12 líneas evita los dos incidentes más frecuentes de servidores Docker: agotamiento de RAM y llenado de disco por logs.

> **Salida esperada:**
> ```text
> Limites y rotacion listos
> ```

> **Trampa común:** Dejar el driver `json-file` sin `max-size` en servidores de producción.

> **Si algo falla:**
> - **Revisar tamaño de logs actuales:** `docker system df -v`.

> **Dudas frecuentes:**
> - *¿Qué es el driver `local`?* Un formato binario de Docker más eficiente y con rotación activada por defecto.

#### Ejercicio verificable 2
¿Qué incidente grave de producción previenes al configurar `max-size: "10m"` y `max-file: "3"` en `logging` de Docker?

**Respuesta esperada:** Que los logs acumulados de los contenedores llenen el 100 % del disco duro del servidor

</details>

### Tema 3: El problema del PID 1, señales SIGTERM y procesos zombis (--init) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir siempre `cmd` y `entrypoint` en formato arreglo json `[...]`: Evita `/bin/sh -c` como PID 1
- probar `--init` (o `init: true` en compose): Inyecta `tini` como PID 1 liviano
- verificar que el contenedor responde rápido a `docker stop`: Cierre en <1 segundo en vez de 10 segundos

> **Antes de empezar:** Dentro de un contenedor tu programa corre como `PID 1`. Si lo arrancas en formato shell (`CMD node server.mjs` sin corchetes), `/bin/sh` queda como PID 1 y NO reenvía `SIGTERM` a tu app, provocando esperas de 10 segundos y cortes bruscos (`SIGKILL`).

> **Problema real:** Cada `docker stop` tarda exactamente 10 segundos y corta transacciones a la mitad.

> **Modelo mental:** Usa siempre formato **exec** (`CMD ["node", "server.mjs"]`) y, cuando tu app lance subprocesos, añade `--init` (tini) para cosechar procesos zombis y reenviar señales limpiamente.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["CMD node app.js (sh PID 1 traga SIGTERM)"] -.-> Good["CMD ['node','app.js'] + --init (SIGTERM llega limpio)"]
```

1. **Escribir siempre `CMD` y `ENTRYPOINT` en formato arreglo JSON `[...]`:** Evita `/bin/sh -c` como PID 1.
2. **Probar `--init` (o `init: true` en Compose):** Inyecta `tini` como PID 1 liviano.
3. **Verificar que el contenedor responde rápido a `docker stop`:** Cierre en <1 segundo en vez de 10 segundos.

#### Glosario del tema
- **PID 1:** Primer proceso dentro del namespace del contenedor, responsable de manejar señales y limpiar procesos huérfanos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `14_pid1_senales.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `01_verificar.sh` · Comando para probarlo: `bash 14_pid1_senales.sh`.

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `14_pid1_senales.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker run --rm --init alpine:3.20 ps -o pid,comm
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 14_pid1_senales.sh
```

Verás `docker-init` (`tini`) ocupando el PID 1, protegiendo al contenedor de procesos zombis y reenviando `SIGTERM` al instante.

> **Salida esperada:**
> ```text
> PID   COMMAND
> 1     docker-init
> ...
> ```

> **Trampa común:** Usar `CMD "npm start"` o `CMD java -jar app.jar` sin formato arreglo JSON.

> **Si algo falla:**
> - **Tu contenedor siempre tarda 10 segundos en detenerse:** Señal clásica de que `SIGTERM` no está llegando o tu app no tiene manejador de `SIGTERM`.

> **Dudas frecuentes:**
> - *¿Puedo ajustar el tiempo de gracia de `docker stop`?* Sí, con `docker stop -t 30` (30 segundos antes de `SIGKILL`).

#### Ejercicio verificable 3
¿Por qué `CMD ["node", "server.mjs"]` (formato exec) es superior a `CMD node server.mjs` (formato shell)?

**Respuesta esperada:** Porque evita que /bin/sh ocupe el PID 1 e intercepte la señal SIGTERM impidiendo el apagado ordenado de la aplicación

</details>

> **Hacia dónde vamos:** Ya tienes listo *Políticas de límites CPU/RAM y rotación de logs configuradas en compose.recursos.yaml* dentro de `~/labs/docker/aurora-ops`. En el [Módulo 8: Seguridad Docker](/curso/docker/8) continuaremos sobre estos mismos archivos para avanzar a **Seguridad en contenedores: usuario non-root, capabilities, solo lectura y escaneo**.
