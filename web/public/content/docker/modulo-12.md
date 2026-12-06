# Módulo 12: Mantenimiento, limpieza de disco y monitoreo operativo de contenedores

> **De dónde venimos:** En el [Módulo 11: Proxy inverso y TLS](/curso/docker/11) dejaste listo en `~/labs/docker/aurora-ops`: *Configuración nginx/default.conf y stack compose.proxy.yaml enrutando hacia aurora-api sin exponerla directamente*. Seguimos trabajando dentro de **la misma carpeta `~/labs/docker/aurora-ops`** de **Tienda Aurora Ops (aurora-ops)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores**.

## Aprende construyendo

### Tema 1: Auditoría de disco (docker system df) y limpieza segura sin accidentes · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- medir primero con `docker system df`: Ves exactamente si el espacio está en Images, Containers, Volumes o Build Cache
- limpiar con filtro de tiempo (`--filter "until=168h"`): Conserva la caché reciente de los últimos 7 días
- nunca ejecutar `prune --volumes` en servidores con datos: Protege tus bases de datos

> **Antes de empezar:** Con el tiempo las compilaciones dejan capas huérfanas (`dangling`), imágenes viejas y cachés de BuildKit que consumen decenas de gigabytes.

> **Problema real:** Un operador corre `docker system prune -a --volumes` para liberar espacio y borra un volumen de base de datos detenido temporalmente.

> **Modelo mental:** Limpia siempre por piezas selectivas: `docker builder prune` (caché de compilación) y `docker image prune` (capas sin etiqueta), y **jamás** añadas `--volumes` a ciegas.

#### Cómo funciona

```mermaid
flowchart LR
  DF["docker system df"] --> BP["docker builder prune (seguro)"]
  DF --> IP["docker image prune (seguro)"]
```

1. **Medir primero con `docker system df`:** Ves exactamente si el espacio está en Images, Containers, Volumes o Build Cache.
2. **Limpiar con filtro de tiempo (`--filter "until=168h"`):** Conserva la caché reciente de los últimos 7 días.
3. **Nunca ejecutar `prune --volumes` en servidores con datos:** Protege tus bases de datos.

#### Glosario del tema
- **Imagen *dangling*:** Capa intermedia sin etiqueta (`<none>:<none>`) que dejó de ser referenciada al reconstruir un tag.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `23_salud_docker.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `01_verificar.sh` · Comando para probarlo: `bash 23_salud_docker.sh`.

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

> **Salida esperada:**
> ```text
> TYPE / TOTAL / ACTIVE / SIZE / RECLAIMABLE
> ```

> **Trampa común:** Programar un cron con `docker system prune -af --volumes` en un host de producción.

> **Si algo falla:**
> - **Build cache gigante en portátil:** `docker builder prune --keep-storage=2GB` libera todo dejando solo 2 GB de caché reciente.

> **Dudas frecuentes:**
> - *¿Cómo veo eventos del daemon en tiempo real?* Con `docker events` (muestra arranques, muertes, OOM y healthchecks).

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

> **Antes de empezar:** En un servidor con 20 contenedores necesitas ver tendencias históricas de CPU, memoria y reinicios en Grafana, no solo fotos momentáneas.

> **Problema real:** Un contenedor se reinicia 4 veces cada madrugada y nadie lo nota porque a las 9 AM aparece `Up 2 hours`.

> **Modelo mental:** **cAdvisor** lee directamente los cgroups de Linux y expone métricas de todos los contenedores en formato Prometheus para crear alertas de reinicios y memoria cercana al límite.

#### Cómo funciona

```mermaid
flowchart LR
  CG["cgroups Linux"] --> CAd["cAdvisor"] --> Prom["Prometheus"] --> Alert["Alerta: >85% RAM o reinicios"]
```

1. **Revisar `RestartCount` con `docker inspect`:** Detecta contenedores en bucle de reinicio (*crash loop*).
2. **Alertar cuando memoria > 85 % del límite:** Te avisa ANTES del `OOMKilled`.
3. **Centralizar logs fuera del servidor (Loki / CloudWatch / Datadog):** Los logs sobreviven aunque muera la máquina entera.

#### Glosario del tema
- **cAdvisor:** Agente open-source de Google que recolecta métricas de CPU, memoria, red y disco de todos los contenedores para Prometheus.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `24_monitoreo_contenedores.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `23_salud_docker.sh` · Comando para probarlo: `test -f 24_monitoreo_contenedores.md && echo "Guia monitoreo lista"`.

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

> **Salida esperada:**
> ```text
> Guia monitoreo lista
> ```

> **Trampa común:** Mirar solo `% CPU` sin vigilar *CPU throttling* (`container_cpu_cfs_throttled_seconds_total`): un contenedor puede sufrir latencia grave por un límite de CPU demasiado bajo.

> **Si algo falla:**
> - **¿Cómo inspeccionar reinicios de un contenedor?** `docker inspect <nombre> --format "{{.RestartCount}}"`.

> **Dudas frecuentes:**
> - *¿Prometheus + cAdvisor funciona igual en Kubernetes?* Sí: `kubelet` ya trae cAdvisor integrado en cada nodo.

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

> **Antes de empezar:** Un maestro de Docker sabe cuándo Docker Compose en 1 o 2 servidores es suficiente y cuándo la complejidad de Kubernetes realmente paga su costo.

> **Problema real:** Una startup con 2 desarrolladores pierde 3 meses administrando Kubernetes para una app que corría feliz en Compose con 50 usuarios.

> **Modelo mental:** Compose brilla en desarrollo local y despliegues simples en un solo nodo; Kubernetes brilla cuando necesitas múltiples nodos, auto-reparación ante caída de servidores completos, autoescalado HPA y despliegues sin corte a gran escala.

#### Cómo funciona

```mermaid
flowchart LR
  Small["1 servidor + equipo pequeño"] --> Comp["Docker Compose + Proxy TLS + Backups"]
  Big["Multi-nodo + HA + equipos"] --> K8s["Kubernetes (mismas imágenes OCI!)"]
```

1. **Usar las MISMAS imágenes OCI (`aurora/api:2.1`) en Compose y en Kubernetes:** Tu inversión en Dockerfiles multi-stage y seguridad sirve en ambos mundos.
2. **Evaluar coste operativo vs requisito de disponibilidad:** Criterio de ingeniería real.
3. **Preparar el salto natural al curso de Kubernetes:** Los conceptos de probes, cgroups, redes y secretos se mapean 1:1.

#### Glosario del tema
- **Orquestador:** Sistema que programa, escala y repara contenedores automáticamente a través de múltiples máquinas (como Kubernetes).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `25_decision_orquestacion.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `24_monitoreo_contenedores.md` · Comando para probarlo: `test -f 25_decision_orquestacion.md && echo "Matriz de decision lista"`.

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

> **Salida esperada:**
> ```text
> Matriz de decision lista
> ```

> **Trampa común:** Elegir Kubernetes solo por moda cuando nadie en el equipo tiene experiencia operándolo y un servicio gestionado o Compose resolvía el problema.

> **Si algo falla:**
> - **Opción intermedia en la nube:** Plataformas como Cloud Run, AWS App Runner o Fly.io ejecutan tu misma imagen Docker con HTTPS y autoescalado sin gestionar clústeres.

> **Dudas frecuentes:**
> - *¿Cuál es el siguiente paso recomendado?* El curso completo de [Kubernetes](/curso/kubernetes/0) para orquestar tus imágenes multi-nodo.

#### Ejercicio verificable 3
¿Qué ventaja tiene que Docker siga el estándar abierto OCI respecto al futuro despliegue en Kubernetes o Cloud Run?

**Respuesta esperada:** Que las mismas imágenes multi-stage endurecidas que construyes con Docker corren sin cambios en Kubernetes, Podman o Cloud Run

</details>

> **Hacia dónde vamos:** Ya tienes listo *Script operativo 23_salud_docker.sh auditando disco, contenedores y volúmenes sin borrar datos activos* dentro de `~/labs/docker/aurora-ops`. En el [Módulo 13: Proyecto final Docker](/curso/docker/13) continuaremos sobre estos mismos archivos para avanzar a **Proyecto final master Docker: pila Tienda Aurora completa, endurecida y verificada**.
