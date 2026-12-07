# Módulo 7: SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Configuración profesional de ~/.ssh/config y endurecimiento de sshd**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En sistemas tipo UNIX/Linux, «todo se comporta como un archivo» o flujo de bytes (archivos regulares, dispositivos, sockets, tuberías). Los permisos (`rwx` para usuario, grupo y otros), las variables de entorno y la redirección `stdin`/`stdout`/`stderr` permiten componer herramientas pequeñas y predecibles. En este módulo aplicas exactamente ese principio al trabajar con **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros**.

**Ficha conceptual (las 5 preguntas clave para SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros** dentro de `linux`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros** en proyectos de linux. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `linux`. |
| **Por qué se aplica aquí** | Porque dominar **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros**. |


### Tema 1: Configuración profesional de ~/.ssh/config y endurecimiento de sshd · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar permisos estrictos (`chmod 700 ~/.ssh && chmod 600 ~/.ssh/config`): SSH exige permisos privados
- validar cambios en `/etc/ssh/sshd_config` con `sudo sshd -t` antes de reiniciar: Y deja siempre una sesión SSH abierta mientras pruebas otra nueva para nunca bloquearte fuera
- guardar tu plantilla limpia en `docs/ssh_config.example`: Lista para adaptar a tus servidores

**Problema real:** Servidores en la nube con acceso SSH por contraseña para `root` reciben miles de intentos de fuerza bruta cada hora.

**Modelo mental:** Endurecer SSH son 3 reglas: solo llaves `Ed25519`, `PasswordAuthentication no` y `PermitRootLogin no` en `/etc/ssh/sshd_config`.

#### Cómo funciona

```mermaid
flowchart LR
  Alias["ssh aurora-prod"] --> Cfg["~/.ssh/config (Host, User, IdentityFile)"] --> Srv["Servidor endurecido (sin password, sin root)"]
```

1. **Configurar permisos estrictos (`chmod 700 ~/.ssh && chmod 600 ~/.ssh/config`):** SSH exige permisos privados.
2. **Validar cambios en `/etc/ssh/sshd_config` con `sudo sshd -t` ANTES de reiniciar:** Y deja siempre una sesión SSH abierta mientras pruebas otra nueva para nunca bloquearte fuera.
3. **Guardar tu plantilla limpia en `docs/ssh_config.example`:** Lista para adaptar a tus servidores.

#### Conceptos clave
- **`sshd -t`:** Prueba la sintaxis de `/etc/ssh/sshd_config` sin reiniciar el servicio todavía.
- **`ProxyJump` (`-J`):** Salta de forma segura a un servidor privado a través de un bastión sin copiar tu llave privada al bastión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Plantilla SSH lista
```

> **Trampa común:** Reiniciar `sshd` tras cambiar el puerto o firewall sin dejar una segunda terminal abierta de respaldo.

**Si algo falla:**
- **Nunca copies tu llave privada al servidor bastión:** Usa `ProxyJump bastión` en `~/.ssh/config`.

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

**Problema real:** Subir 2 GB de archivos estáticos con `scp` tras cambiar una sola línea CSS tarda 10 minutos.

**Modelo mental:** `rsync -avz --dry-run origen/ destino/` te muestra primero en seco qué cambiará (`-n` / `--dry-run`) y luego sincroniza en segundos conservando permisos y fechas.

#### Cómo funciona

```mermaid
flowchart LR
  Src["datos/"] -->|"rsync -av (solo diferencias)"| Dst["copia_sync/"]
```

1. **Probar siempre primero con `--dry-run` cuando uses `--delete`:** Evita borrar archivos destino por una barra `/` mal puesta.
2. **Entender la diferencia entre `datos/` (contenido) y `datos` (la carpeta entera):** Detalle clásico de `rsync`.
3. **Sincronizar `datos/` hacia `backups/sync_datos/` localmente:** Verificación real en tu carpeta viva.

#### Conceptos clave
- **`rsync -avz`:** Sincronización incremental en modo archivo (`-a`), detallado (`-v`) y comprimido en tránsito (`-z`).
- **`--dry-run` (`-n`):** Simula exactamente qué copiaría o borraría `rsync` sin tocar ningún archivo real.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
productos.csv
```

> **Trampa común:** Usar `rsync --delete` sin `--dry-run` y con la ruta invertida: borra todos tus archivos fuente.

**Si algo falla:**
- **Sobre SSH:** `rsync -avz datos/ aurora-prod:/srv/aurora/datos/`.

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

**Problema real:** Un equipo abre el puerto `5432` de PostgreSQL al mundo entero (`0.0.0.0/0`) solo para poder conectarse desde DBeaver.

**Modelo mental:** `ssh -N -L 15432:127.0.0.1:5432 aurora-prod` tiende un túnel cifrado desde tu puerto local `15432` directo al `5432` privado del servidor.

#### Cómo funciona

```mermaid
flowchart LR
  Local["Tu portátil localhost:15432"] -->|"Túnel SSH cifrado"| Srv["aurora-prod -> 127.0.0.1:5432 (Postgres privado)"]
```

1. **Usar `-L puerto_local:host_destino:puerto_destino`:** Nunca abras puertos de bases de datos a internet.
2. **Añadir `-N` (sin abrir shell interactivo):** Mantiene el túnel limpio solo para reenvío de puertos.
3. **Cerrar el túnel con `Ctrl+C` al terminar tu diagnóstico:** Exposición temporal mínima.

#### Conceptos clave
- **Local Port Forwarding (`-L`):** Reenvío de un puerto local hacia un servicio interno remoto a través de una conexión SSH cifrada.
- **Bastion / Jump Host:** Servidor endurecido único por el que entran las conexiones SSH hacia una red privada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia tunel SSH lista
```

**Trampa común:** Dejar `GatewayPorts yes` sin necesidad, exponiendo tu túnel local a otros equipos de tu Wi-Fi.

**Si algo falla:**
- **Nota:** Si tu servidor está detrás de AWS SSM o Tailscale, aplican exactamente el mismo principio de cero puertos públicos.

#### Ejercicio verificable 3
¿Cómo te permite `ssh -N -L 15432:127.0.0.1:5432 aurora-prod` consultar una base PostgreSQL privada sin abrir el puerto `5432` en el firewall?

**Respuesta esperada:** Reenvía el tráfico desde localhost:15432 en tu equipo por dentro de la conexión SSH cifrada hasta el puerto 5432 interno del servidor

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Configuración profesional de ~/.ssh/config y endurecimiento de sshd**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un servicio falla al arrancar y en lugar de revisar `journalctl -u servicio` o `systemctl status`, se reinicia la máquina a ciegas.

#### Procedimiento recomendado antes de programar (SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **SSH profesional: llaves Ed25519, ~/.ssh/config, SCP/rsync y túneles seguros** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/linux/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/linux/8).
