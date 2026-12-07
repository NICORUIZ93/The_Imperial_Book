# Módulo 9: systemd, servicios en producción y logs centralizados con journalctl

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **systemd, servicios en producción y logs centralizados con journalctl**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Anatomía de un servicio systemd (.service) y comandos systemctl**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **systemd, servicios en producción y logs centralizados con journalctl**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En sistemas tipo UNIX/Linux, «todo se comporta como un archivo» o flujo de bytes (archivos regulares, dispositivos, sockets, tuberías). Los permisos (`rwx` para usuario, grupo y otros), las variables de entorno y la redirección `stdin`/`stdout`/`stderr` permiten componer herramientas pequeñas y predecibles. En este módulo aplicas exactamente ese principio al trabajar con **systemd, servicios en producción y logs centralizados con journalctl**.

**Ficha conceptual (las 5 preguntas clave para systemd, servicios en producción y logs centralizados con journalctl):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **systemd, servicios en producción y logs centralizados con journalctl** dentro de `linux`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **systemd, servicios en producción y logs centralizados con journalctl** en proyectos de linux. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `linux`. |
| **Por qué se aplica aquí** | Porque dominar **systemd, servicios en producción y logs centralizados con journalctl** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **systemd, servicios en producción y logs centralizados con journalctl**. |


### Tema 1: Anatomía de un servicio systemd (.service) y comandos systemctl · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `user=aurora`, `restart=on-failure` y `restartsec=5`: Recuperación automática segura sin bucles frenéticos
- cargar variables desde `environmentfile=/etc/aurora/api.env` (permiso `600`): Secretos fuera del archivo `.service`
- recargar con `systemctl daemon-reload` y activar con `systemctl enable --now aurora-api`: Ciclo oficial de despliegue

**Problema real:** El servidor se reinicia tras una actualización de seguridad de madrugada y la aplicación no vuelve a encenderse hasta las 9 AM.

**Modelo mental:** Una unidad `systemd` (`/etc/systemd/system/aurora-api.service`) tiene 3 secciones claras: `[Unit]` (descripción y orden), `[Service]` (qué comando corre, con qué usuario y reinicio) y `[Install]` (arranque automático con el sistema).

#### Cómo funciona

```mermaid
flowchart LR
  Unit["aurora-api.service"] -->|"daemon-reload + enable --now"| Sys["systemd mantiene el servicio vivo"]
```

1. **Definir `User=aurora`, `Restart=on-failure` y `RestartSec=5`:** Recuperación automática segura sin bucles frenéticos.
2. **Cargar variables desde `EnvironmentFile=/etc/aurora/api.env` (permiso `600`):** Secretos fuera del archivo `.service`.
3. **Recargar con `systemctl daemon-reload` y activar con `systemctl enable --now aurora-api`:** Ciclo oficial de despliegue.

#### Conceptos clave
- **`systemd`:** Sistema de inicio y gestor de servicios estándar de casi todas las distribuciones Linux modernas.
- **`systemctl enable --now`:** Habilita el arranque automático al encender la máquina Y arranca el servicio inmediatamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Unidad systemd endurecida lista
```

> **Trampa común:** Editar un archivo `.service` y olvidar ejecutar `sudo systemctl daemon-reload` antes de `restart`: systemd seguirá usando la versión vieja.

**Si algo falla:**
- **Revisar seguridad de un servicio en Linux:** `systemd-analyze security aurora-api.service` le asigna una nota del 0 al 10.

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

**Problema real:** Un servicio falló hace 10 minutos y nadie sabe dónde dejó escrito su mensaje de error.

**Modelo mental:** `journalctl -u aurora-api -n 50 --no-pager` muestra los últimos 50 eventos de tu servicio; `-f` los sigue en vivo y `--since "15 min ago"` recorta por ventana de tiempo exacta.

#### Cómo funciona

```mermaid
flowchart LR
  Svc["aurora-api stdout/stderr"] --> J["journald"] --> Q["journalctl -u aurora-api --since '1 hour ago' -p err"]
```

1. **Filtrar por servicio (`-u`), prioridad (`-p err`) y tiempo (`--since`):** Precisión quirúrgica en incidentes.
2. **Ver registros del arranque anterior tras un reinicio inesperado (`-b -1`):** Encuentra por qué se cayó la máquina.
3. **Limitar espacio en disco de logs (`SystemMaxUse=500M` en `journald.conf`):** Evita que los logs llenen `/var`.

#### Conceptos clave
- **`journalctl`:** Herramienta oficial para consultar y filtrar los logs gestionados por `systemd-journald`.
- **`-b -1`:** Muestra los logs del arranque inmediatamente anterior al reinicio actual.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Chuleta journalctl lista
```

> **Trampa común:** Correr `journalctl` sin `-u` ni `--since`: vuelca miles de líneas de todo el sistema operativo desde hace semanas.

**Si algo falla:**
- **¿Puedo ver logs en JSON?** Sí: `journalctl -u aurora-api -o json-pretty -n 5`.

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

**Problema real:** Una app en producción abre demasiados sockets y falla con `EMFILE: too many open files` porque el límite por defecto era `1024`.

**Modelo mental:** Añadir `LimitNOFILE=65535`, `MemoryMax=512M` y `CPUQuota=80%` en `[Service]` protege al servidor y da aire a servidores de alta concurrencia.

#### Cómo funciona

```mermaid
flowchart LR
  Cfg["LimitNOFILE=65535 + MemoryMax=512M"] --> Stable["Servicio estable sin EMFILE ni OOM global"]
```

1. **Revisar el límite actual de archivos abiertos con `ulimit -n`:** En servidores de alto tráfico `1024` queda corto rápido.
2. **Configurar `MemoryMax` y `CPUQuota` en systemd:** Aislamiento directo con cgroups v2.
3. **Monitorear consumo por unidad con `systemd-cgtop`:** Equivalente a `top` agrupado por servicio.

#### Conceptos clave
- **`ulimit -n` / `LimitNOFILE`:** Número máximo simultáneo de archivos y sockets TCP que puede mantener abiertos un proceso.
- **`EMFILE`:** Error que aparece cuando un proceso agota su límite de descriptores de archivo abiertos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Descriptores abiertos max (ulimit -n): ...
```

**Trampa común:** Subir límites a `unlimited` para memoria: permite que un proceso con fuga congele todo el servidor.

**Si algo falla:**
- **En systemd:** Los límites de `/etc/security/limits.conf` NO aplican a servicios systemd; defínelos dentro de `[Service]` con `LimitNOFILE=`.

#### Ejercicio verificable 3
¿Qué error suele aparecer en un servidor web muy concurrido cuando agota el límite `ulimit -n` / `LimitNOFILE`?

**Respuesta esperada:** EMFILE: too many open files

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Anatomía de un servicio systemd (.service) y comandos systemctl**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **systemd, servicios en producción y logs centralizados con journalctl** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un script ejecuta `chmod 777 config.env` para 'que funcione rápido', exponiendo secretos de lectura/escritura a cualquier usuario del sistema.

#### Procedimiento recomendado antes de programar (systemd, servicios en producción y logs centralizados con journalctl)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **systemd, servicios en producción y logs centralizados con journalctl** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **systemd, servicios en producción y logs centralizados con journalctl** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **systemd, servicios en producción y logs centralizados con journalctl** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **systemd, servicios en producción y logs centralizados con journalctl** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **systemd, servicios en producción y logs centralizados con journalctl** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **systemd, servicios en producción y logs centralizados con journalctl** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/linux/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/linux/10).
