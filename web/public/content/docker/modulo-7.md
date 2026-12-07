# Módulo 7: Depuración, logs estructurados, límites de CPU/RAM y cgroups

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Depuración, logs estructurados, límites de CPU/RAM y cgroups**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Límites de CPU y memoria (cgroups) y cómo detectar OOMKilled (código 137)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Depuración, logs estructurados, límites de CPU/RAM y cgroups**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **Depuración, logs estructurados, límites de CPU/RAM y cgroups**.

**Ficha conceptual (las 5 preguntas clave para Depuración, logs estructurados, límites de CPU/RAM y cgroups):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Depuración, logs estructurados, límites de CPU/RAM y cgroups** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Depuración, logs estructurados, límites de CPU/RAM y cgroups** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **Depuración, logs estructurados, límites de CPU/RAM y cgroups** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Depuración, logs estructurados, límites de CPU/RAM y cgroups**. |


### Tema 1: Límites de CPU y memoria (cgroups) y cómo detectar OOMKilled (código 137) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- fijar siempre `cpus` y `memory` en producción: Evita el problema del «vecino ruidoso»
- monitorear en vivo con `docker stats --no-stream`: Muestra CPU %, RAM real, red y disco
- inspeccionar `state.oomkilled` tras un reinicio sospechoso: Confirma al instante si faltó memoria

**Problema real:** Un contenedor desaparece de repente con `Exit Code 137` y el equipo no sabe si fue un bug o falta de RAM.

**Modelo mental:** Los **cgroups** de Linux son cercas de presupuesto: `--memory="256m" --cpus="0.5"` garantiza que este contenedor nunca consuma más de su cuota. Si la supera, el kernel lo detiene con código `137` (`OOMKilled`).

#### Cómo funciona

```mermaid
flowchart LR
  Cont["Contenedor con límite 256m"] -->|"Supera 256m"| OOM["Kernel mata proceso: Exit 137 (OOMKilled=true)"]
```

1. **Fijar siempre `cpus` y `memory` en producción:** Evita el problema del «vecino ruidoso».
2. **Monitorear en vivo con `docker stats --no-stream`:** Muestra CPU %, RAM real, red y disco.
3. **Inspeccionar `State.OOMKilled` tras un reinicio sospechoso:** Confirma al instante si faltó memoria.

#### Conceptos clave
- **`cgroups`:** Característica del kernel de Linux que limita y contabiliza CPU, RAM e I/O por grupo de procesos (base de Docker).
- **`Exit Code 137`:** `128 + 9 (SIGKILL)`: indica muerte forzosa, habitualmente por exceder el límite de memoria (`OOMKilled`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Corriendo con cuota 128m RAM y 0.5 CPU
```

> **Trampa común:** Dar límites demasiado bajos a la JVM o Node sin ajustar el heap (`-XX:MaxRAMPercentage=75.0` / `--max-old-space-size`).

**Si algo falla:**
- **Cómo confirmar OOMKilled:** `docker inspect <id> --format "{{.State.OOMKilled}} {{.State.ExitCode}}"`.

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

**Problema real:** El disco llega al 100 % de madrugada y PostgreSQL deja de aceptar escrituras por culpa de un archivo de logs de 40 GB.

**Modelo mental:** Configurar `max-size: "10m"` y `max-file: "3"` le pone techo automático: nunca ocupa más de 30 MB por contenedor.

#### Cómo funciona

```mermaid
flowchart LR
  Log["stdout/stderr"] -->|"json-file max-size=10m max-file=3"| Disk["Máx 30 MB seguros en disco"]
```

1. **Configurar `logging:` en Compose o globalmente en `/etc/docker/daemon.json`:** Previene llenado de disco de raíz.
2. **Escribir logs de app a `stdout/stderr`, nunca a archivos dentro del contenedor:** Así Docker los rota y recolecta automáticamente.
3. **Validar `compose.recursos.yaml`:** Combina límites de recursos + rotación de logs.

#### Conceptos clave
- **Rotación de logs:** Límite automático del tamaño y número de archivos de log que conserva el daemon Docker.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Limites y rotacion listos
```

> **Trampa común:** Dejar el driver `json-file` sin `max-size` en servidores de producción.

**Si algo falla:**
- **Revisar tamaño de logs actuales:** `docker system df -v`.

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

**Problema real:** Cada `docker stop` tarda exactamente 10 segundos y corta transacciones a la mitad.

**Modelo mental:** Usa siempre formato **exec** (`CMD ["node", "server.mjs"]`) y, cuando tu app lance subprocesos, añade `--init` (tini) para cosechar procesos zombis y reenviar señales limpiamente.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["CMD node app.js (sh PID 1 traga SIGTERM)"] -.-> Good["CMD ['node','app.js'] + --init (SIGTERM llega limpio)"]
```

1. **Escribir siempre `CMD` y `ENTRYPOINT` en formato arreglo JSON `[...]`:** Evita `/bin/sh -c` como PID 1.
2. **Probar `--init` (o `init: true` en Compose):** Inyecta `tini` como PID 1 liviano.
3. **Verificar que el contenedor responde rápido a `docker stop`:** Cierre en <1 segundo en vez de 10 segundos.

#### Conceptos clave
- **PID 1:** Primer proceso dentro del namespace del contenedor, responsable de manejar señales y limpiar procesos huérfanos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
PID   COMMAND
1     docker-init
...
```

**Trampa común:** Usar `CMD "npm start"` o `CMD java -jar app.jar` sin formato arreglo JSON.

**Si algo falla:**
- **Tu contenedor siempre tarda 10 segundos en detenerse:** Señal clásica de que `SIGTERM` no está llegando o tu app no tiene manejador de `SIGTERM`.

#### Ejercicio verificable 3
¿Por qué `CMD ["node", "server.mjs"]` (formato exec) es superior a `CMD node server.mjs` (formato shell)?

**Respuesta esperada:** Porque evita que /bin/sh ocupe el PID 1 e intercepte la señal SIGTERM impidiendo el apagado ordenado de la aplicación

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Límites de CPU y memoria (cgroups) y cómo detectar OOMKilled (código 137)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Depuración, logs estructurados, límites de CPU/RAM y cgroups** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Dockerfile` hace `COPY . .` antes de `RUN npm install` / `mvn dependency:go-offline`, invalidando la caché en cada cambio de código. Reordena las capas.

#### Procedimiento recomendado antes de programar (Depuración, logs estructurados, límites de CPU/RAM y cgroups)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Depuración, logs estructurados, límites de CPU/RAM y cgroups** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Depuración, logs estructurados, límites de CPU/RAM y cgroups** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Depuración, logs estructurados, límites de CPU/RAM y cgroups** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Depuración, logs estructurados, límites de CPU/RAM y cgroups** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Depuración, logs estructurados, límites de CPU/RAM y cgroups** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Depuración, logs estructurados, límites de CPU/RAM y cgroups** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/docker/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/docker/8).
