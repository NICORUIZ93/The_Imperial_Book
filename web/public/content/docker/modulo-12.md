# Módulo 12: Mantenimiento, limpieza de disco y monitoreo operativo de contenedores

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Auditoría de disco (docker system df) y limpieza segura sin accidentes**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores**.

**Ficha conceptual (las 5 preguntas clave para Mantenimiento, limpieza de disco y monitoreo operativo de contenedores):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores**. |


### Tema 1: Auditoría de disco (docker system df) y limpieza segura sin accidentes · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- medir primero con `docker system df`: Ves exactamente si el espacio está en Images, Containers, Volumes o Build Cache
- limpiar con filtro de tiempo (`--filter "until=168h"`): Conserva la caché reciente de los últimos 7 días
- nunca ejecutar `prune --volumes` en servidores con datos: Protege tus bases de datos

**Problema real:** Un operador corre `docker system prune -a --volumes` para liberar espacio y borra un volumen de base de datos detenido temporalmente.

**Modelo mental:** Limpia siempre por piezas selectivas: `docker builder prune` (caché de compilación) y `docker image prune` (capas sin etiqueta), y **jamás** añadas `--volumes` a ciegas.

#### Cómo funciona

```mermaid
flowchart LR
  DF["docker system df"] --> BP["docker builder prune (seguro)"]
  DF --> IP["docker image prune (seguro)"]
```

1. **Medir primero con `docker system df`:** Ves exactamente si el espacio está en Images, Containers, Volumes o Build Cache.
2. **Limpiar con filtro de tiempo (`--filter "until=168h"`):** Conserva la caché reciente de los últimos 7 días.
3. **Nunca ejecutar `prune --volumes` en servidores con datos:** Protege tus bases de datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `23_salud_docker.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
docker system df
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
bash 23_salud_docker.sh
```

En 1 segundo ves exactamente cuánto espacio ocupan imágenes, contenedores, volúmenes locales y caché de build.

**Salida esperada:**
```text
TYPE / TOTAL / ACTIVE / SIZE / RECLAIMABLE
```

> **Trampa común:** Programar un cron con `docker system prune -af --volumes` en un host de producción.

**Si algo falla:**
- **Build cache gigante en portátil:** `docker builder prune --keep-storage=2GB` libera todo dejando solo 2 GB de caché reciente.

#### Ejercicio verificable 1
¿Por qué es peligroso añadir la bandera `--volumes` al comando `docker system prune`?

**Respuesta esperada:** Porque elimina todos los volúmenes que no estén montados por un contenedor encendido en ese instante, pudiendo borrar bases de datos reales

</details>

### Tema 2: Monitoreo de contenedores en producción: docker events, stats y cAdvisor · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- revisar `restartcount` con `docker inspect`: Detecta contenedores en bucle de reinicio (*crash loop*)
- alertar cuando memoria > 85 % del límite: Te avisa ANTES del `OOMKilled`
- centralizar logs fuera del servidor (loki / cloudwatch / datadog): Los logs sobreviven aunque muera la máquina entera

**Problema real:** Un contenedor se reinicia 4 veces cada madrugada y nadie lo nota porque a las 9 AM aparece `Up 2 hours`.

**Modelo mental:** **cAdvisor** lee directamente los cgroups de Linux y expone métricas de todos los contenedores en formato Prometheus para crear alertas de reinicios y memoria cercana al límite.

#### Cómo funciona

```mermaid
flowchart LR
  CG["cgroups Linux"] --> CAd["cAdvisor"] --> Prom["Prometheus"] --> Alert["Alerta: >85% RAM o reinicios"]
```

1. **Revisar `RestartCount` con `docker inspect`:** Detecta contenedores en bucle de reinicio (*crash loop*).
2. **Alertar cuando memoria > 85 % del límite:** Te avisa ANTES del `OOMKilled`.
3. **Centralizar logs fuera del servidor (Loki / CloudWatch / Datadog):** Los logs sobreviven aunque muera la máquina entera.

#### Conceptos clave
- **cAdvisor:** Agente open-source de Google que recolecta métricas de CPU, memoria, red y disco de todos los contenedores para Prometheus.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `24_monitoreo_contenedores.md`:

```markdown
# Señales críticas de salud en contenedores
1. **Reinicios (`RestartCount > 0`):** alerta temprana de fallos o OOM.
2. **Memoria / Límite (`> 85%`):** riesgo inminente de `Exit Code 137`.
3. **CPU Throttling:** el contenedor alcanza su techo `--cpus` y se ralentiza.
4. **Estado `unhealthy`:** fallo sostenido del `HEALTHCHECK`.
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
test -f 24_monitoreo_contenedores.md && echo "Guia monitoreo lista"
```

Estas 4 señales cubren más del 95 % de incidentes reales de contenedores en producción.

**Salida esperada:**
```text
Guia monitoreo lista
```

> **Trampa común:** Mirar solo `% CPU` sin vigilar *CPU throttling* (`container_cpu_cfs_throttled_seconds_total`): un contenedor puede sufrir latencia grave por un límite de CPU demasiado bajo.

**Si algo falla:**
- **¿Cómo inspeccionar reinicios de un contenedor?** `docker inspect <nombre> --format "{{.RestartCount}}"`.

#### Ejercicio verificable 2
¿Qué indica un alto *CPU throttling* en las métricas de un contenedor?

**Respuesta esperada:** Que el contenedor está alcanzando repetidamente su límite asignado de CPU y el kernel lo está pausando, causando latencia

</details>

### Tema 3: Del contenedor único a orquestación: cuándo Compose basta y cuándo saltar a Kubernetes · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar las mismas imágenes oci (`aurora/api:2.1`) en compose y en kubernetes: Tu inversión en Dockerfiles multi-stage y seguridad sirve en ambos mundos
- evaluar coste operativo vs requisito de disponibilidad: Criterio de ingeniería real
- preparar el salto natural al curso de kubernetes: Los conceptos de probes, cgroups, redes y secretos se mapean 1:1

**Problema real:** Una startup con 2 desarrolladores pierde 3 meses administrando Kubernetes para una app que corría feliz en Compose con 50 usuarios.

**Modelo mental:** Compose brilla en desarrollo local y despliegues simples en un solo nodo; Kubernetes brilla cuando necesitas múltiples nodos, auto-reparación ante caída de servidores completos, autoescalado HPA y despliegues sin corte a gran escala.

#### Cómo funciona

```mermaid
flowchart LR
  Small["1 servidor + equipo pequeño"] --> Comp["Docker Compose + Proxy TLS + Backups"]
  Big["Multi-nodo + HA + equipos"] --> K8s["Kubernetes (mismas imágenes OCI!)"]
```

1. **Usar las MISMAS imágenes OCI (`aurora/api:2.1`) en Compose y en Kubernetes:** Tu inversión en Dockerfiles multi-stage y seguridad sirve en ambos mundos.
2. **Evaluar coste operativo vs requisito de disponibilidad:** Criterio de ingeniería real.
3. **Preparar el salto natural al curso de Kubernetes:** Los conceptos de probes, cgroups, redes y secretos se mapean 1:1.

#### Conceptos clave
- **Orquestador:** Sistema que programa, escala y repara contenedores automáticamente a través de múltiples máquinas (como Kubernetes).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `25_decision_orquestacion.md`:

```markdown
# Matriz de decisión: Compose vs Kubernetes
- **Docker Compose:** desarrollo local, staging simple, servicios internos o apps de 1 nodo con backup automatizado.
- **Kubernetes:** alta disponibilidad multi-nodo, autoescalado HPA, despliegues Canary/Blue-Green sin caída y múltiples equipos.
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
test -f 25_decision_orquestacion.md && echo "Matriz de decision lista"
```

Cada técnica aprendida aquí (multi-stage, non-root, `read_only`, healthchecks, límites CPU/RAM y secretos) se transfiere directamente a Kubernetes.

**Salida esperada:**
```text
Matriz de decision lista
```

**Trampa común:** Elegir Kubernetes solo por moda cuando nadie en el equipo tiene experiencia operándolo y un servicio gestionado o Compose resolvía el problema.

**Si algo falla:**
- **Opción intermedia en la nube:** Plataformas como Cloud Run, AWS App Runner o Fly.io ejecutan tu misma imagen Docker con HTTPS y autoescalado sin gestionar clústeres.

#### Ejercicio verificable 3
¿Qué ventaja tiene que Docker siga el estándar abierto OCI respecto al futuro despliegue en Kubernetes o Cloud Run?

**Respuesta esperada:** Que las mismas imágenes multi-stage endurecidas que construyes con Docker corren sin cambios en Kubernetes, Podman o Cloud Run

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Auditoría de disco (docker system df) y limpieza segura sin accidentes**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Dockerfile` usa `FROM node:latest` y dos meses después el build falla sin haber tocado el código. ¿Por qué fijar la versión exacta y el digest evita builds irreproducibles?

#### Procedimiento recomendado antes de programar (Mantenimiento, limpieza de disco y monitoreo operativo de contenedores)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/docker/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/docker/13).
