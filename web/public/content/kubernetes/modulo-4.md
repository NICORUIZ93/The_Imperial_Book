# Módulo 4: Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **startupProbe, readinessProbe y livenessProbe: qué hace exactamente cada una**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kubernetes funciona bajo un **bucle de reconciliación declarativo**: tú defines el estado deseado en manifiestos YAML (réplicas, sondas de salud, recursos) y los controladores observan continuamente el estado real del clúster para converger hacia él. Los Pods son efímeros por diseño; la estabilidad reside en Services, Deployments y probes bien configuradas. En este módulo aplicas exactamente ese principio al trabajar con **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)**.

**Ficha conceptual (las 5 preguntas clave para Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)** dentro de `kubernetes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)** en proyectos de kubernetes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kubernetes`. |
| **Por qué se aplica aquí** | Porque dominar **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)**. |


### Tema 1: startupProbe, readinessProbe y livenessProbe: qué hace exactamente cada una · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `startupprobe` para apps con arranque lento (ej. jvm/spring): Evita que `liveness` mate la app antes de terminar de encender
- mantener `livenessprobe` ligera y sin dependencias externas: Nunca compruebes servicios vecinos en `liveness`
- configurar `manifests/05-deployment-probes.yaml` con las 3 probes y recursos: Estándar de producción

**Problema real:** Confundir `liveness` con `readiness` provoca reinicios masivos en bucle cuando una base de datos tiene 2 segundos de lentitud.

**Modelo mental:** **`startupProbe`**: «¿ya terminó de arrancar la primera vez?»; **`readinessProbe`**: «¿puedo enviarte tráfico de clientes ahora?» (si falla, solo te saca del Service, NO te mata); **`livenessProbe`**: «¿sigues vivo o estás colgado en deadlock?» (si falla, reinicia el contenedor).

#### Cómo funciona

```mermaid
flowchart LR
  S["1. startupProbe OK"] --> R["2. readinessProbe -> Entra al Service"]
  S --> L["3. livenessProbe -> Si falla reinicia"]
```

1. **Usar `startupProbe` para apps con arranque lento (ej. JVM/Spring):** Evita que `liveness` mate la app antes de terminar de encender.
2. **Mantener `livenessProbe` ligera y SIN dependencias externas:** Nunca compruebes servicios vecinos en `liveness`.
3. **Configurar `manifests/05-deployment-probes.yaml` con las 3 probes y recursos:** Estándar de producción.

#### Conceptos clave
- **`readinessProbe`:** Controla si el Pod se incluye en los Endpoints del Service para recibir tráfico.
- **`livenessProbe`:** Controla si el kubelet debe reiniciar el contenedor por bloqueo irrecuperable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/05-deployment-probes.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: aurora-api
  namespace: aurora
spec:
  replicas: 2
  selector:
    matchLabels: { app: aurora-api }
  template:
    metadata:
      labels: { app: aurora-api }
    spec:
      containers:
        - name: api
          image: nginx:1.27-alpine
          ports: [{ containerPort: 80 }]
          envFrom:
            - configMapRef: { name: aurora-config }
          resources:
            requests: { cpu: "100m", memory: "128Mi" }
            limits: { cpu: "500m", memory: "256Mi" }
          startupProbe:
            httpGet: { path: /, port: 80 }
            failureThreshold: 12
            periodSeconds: 5
          readinessProbe:
            httpGet: { path: /, port: 80 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /, port: 80 }
            periodSeconds: 15
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/05-deployment-probes.yaml && echo "Deployment con probes y cuotas listo"
```

Este Deployment ya es apto para producción: `startupProbe` protege el arranque, `readiness` controla tráfico y `requests/limits` permiten HPA y planificación limpia.

**Salida esperada:**
```text
Deployment con probes y cuotas listo
```

> **Trampa común:** Poner la misma URL que revisa PostgreSQL y Redis dentro de `livenessProbe`: si Redis cae 5 segundos, Kubernetes mata todos tus Pods a la vez.

**Si algo falla:**
- **En Spring Boot:** Apunta `liveness` a `/actuator/health/liveness` y `readiness` a `/actuator/health/readiness`.

#### Ejercicio verificable 1
¿Qué acción toma Kubernetes cuando falla `readinessProbe` frente a cuando falla `livenessProbe`?

**Respuesta esperada:** Si falla readiness saca el Pod del tráfico del Service sin reiniciarlo; si falla liveness reinicia el contenedor

</details>

### Tema 2: Requests, Limits y clases QoS (Guaranteed, Burstable, BestEffort) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir siempre `requests.cpu`, `requests.memory` y `limits.memory`: Obligatorio para planificación sana y HPA
- evitar límites de cpu demasiado bajos que disparen *cpu throttling*: Mide uso real en Prometheus antes de apretar `limits.cpu`
- usar `limitrange` y `resourcequota` en el namespace `aurora`: Impide que un Deployment olvide declarar recursos

**Problema real:** Desplegar Pods sin `requests` ni `limits` (clase `BestEffort`): si falta memoria en el nodo, son los primeros que Kubernetes desaloja.

**Modelo mental:** Piensa en `requests` como la mesa reservada en un restaurante y `limits` como el consumo máximo permitido: si `requests == limits` en CPU y RAM obtienes clase **Guaranteed** (últimos en ser desalojados bajo presión).

#### Cómo funciona

```mermaid
flowchart LR
  Q1["Guaranteed (req==lim)"] --> Q2["Burstable (req<lim)"] --> Q3["BestEffort (sin cuotas · 1ros en caer)"]
```

1. **Definir siempre `requests.cpu`, `requests.memory` y `limits.memory`:** Obligatorio para planificación sana y HPA.
2. **Evitar límites de CPU demasiado bajos que disparen *CPU throttling*:** Mide uso real en Prometheus antes de apretar `limits.cpu`.
3. **Usar `LimitRange` y `ResourceQuota` en el namespace `aurora`:** Impide que un Deployment olvide declarar recursos.

#### Conceptos clave
- **`requests` vs `limits`:** `requests` garantiza capacidad mínima para el scheduler; `limits` fija el techo en cgroups (si excede memoria -> OOMKilled).
- **QoS (Quality of Service):** Prioridad de supervivencia del Pod (`Guaranteed`, `Burstable`, `BestEffort`) cuando un nodo se queda sin memoria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/06-resource-quota.yaml`:

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: cuota-aurora
  namespace: aurora
spec:
  hard:
    requests.cpu: "4"
    requests.memory: 4Gi
    limits.memory: 8Gi
    pods: "20"
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/06-resource-quota.yaml && echo "ResourceQuota lista"
```

Un `ResourceQuota` garantiza que ningún error de escalado en el namespace `aurora` pueda agotar el clúster entero.

**Salida esperada:**
```text
ResourceQuota lista
```

> **Trampa común:** Activar un `ResourceQuota` en un namespace sin crear un `LimitRange` por defecto: cualquier Pod que olvide `requests/limits` será rechazado al crearse.

**Si algo falla:**
- **Tip:** Combina siempre `ResourceQuota` con un `LimitRange` para asignar valores por defecto seguros.

#### Ejercicio verificable 2
¿Qué clase QoS recibe un Pod cuando no especifica ningún `requests` ni `limits`, y qué consecuencia tiene cuando el nodo se queda sin RAM?

**Respuesta esperada:** BestEffort, lo que lo convierte en el primer candidato en ser desalojado por el kubelet

</details>

### Tema 3: Apagado sin cortes (Zero-Downtime): preStop hook y terminationGracePeriodSeconds · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- añadir `prestop: { exec: { command: ["sh", "-c", "sleep 5"] } }` en apps críticas: Elimina los `502` de carrera de red en despliegues
- ajustar `terminationgraceperiodseconds` (por defecto 30 s) mayor que tu petición más larga + `prestop`: Evita `SIGKILL` prematuro
- confirmar que tu app maneja `sigterm` limpiamente: Cierre completo con cero peticiones caídas

**Problema real:** Durante cada despliegue aparecen 3 o 4 errores `502 Bad Gateway` aunque tu app ya escucha `SIGTERM`.

**Modelo mental:** Añadir un `lifecycle.preStop` de 5 segundos le dice al Pod: «espera 5 segundos mientras todos los proxies terminan de quitarte del balanceador, y recién ahí cierra tus conexiones con `SIGTERM`».

#### Cómo funciona

```mermaid
flowchart LR
  Del["Terminar Pod"] -->|"en paralelo"| Net["Saca Pod de Endpoints"]
  Del -->|"1. preStop sleep 5"| Sig["2. SIGTERM -> cierre limpio 0 errores"]
```

1. **Añadir `preStop: { exec: { command: ["sh", "-c", "sleep 5"] } }` en apps críticas:** Elimina los `502` de carrera de red en despliegues.
2. **Ajustar `terminationGracePeriodSeconds` (por defecto 30 s) mayor que tu petición más larga + `preStop`:** Evita `SIGKILL` prematuro.
3. **Confirmar que tu app maneja `SIGTERM` limpiamente:** Cierre completo con cero peticiones caídas.

#### Conceptos clave
- **`preStop` hook:** Acción ejecutada justo antes de enviar `SIGTERM` al contenedor durante su terminación.
- **`terminationGracePeriodSeconds`:** Tiempo máximo que Kubernetes espera tras iniciar la terminación antes de enviar `SIGKILL`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/zero-downtime-k8s.md`:

```markdown
# Receta Zero-Downtime en Kubernetes
1. `readinessProbe` configurada.
2. `maxUnavailable: 0` en `RollingUpdate`.
3. `lifecycle.preStop` de 5 s + manejo de `SIGTERM` en la aplicación.
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/zero-downtime-k8s.md && echo "Receta zero-downtime lista"
```

Estas 3 piezas juntas logran despliegues 100 % invisibles para los usuarios incluso bajo miles de peticiones por segundo.

**Salida esperada:**
```text
Receta zero-downtime lista
```

**Trampa común:** Poner `preStop: sleep 35` dejando `terminationGracePeriodSeconds: 30`: Kubernetes matará el Pod con `SIGKILL` antes siquiera de enviar `SIGTERM`.

**Si algo falla:**
- **Regla:** `terminationGracePeriodSeconds` incluye el tiempo de `preStop` + el tiempo de `SIGTERM`.

#### Ejercicio verificable 3
¿Por qué añadir un breve `preStop` (`sleep 5`) reduce errores `502` durante un RollingUpdate en Kubernetes?

**Respuesta esperada:** Porque da tiempo a que kube-proxy e Ingress retiren el Pod de sus tablas de enrutamiento antes de que el proceso cierre conexiones al recibir SIGTERM

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **startupProbe, readinessProbe y livenessProbe: qué hace exactamente cada una**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un contenedor no tiene `resources.limits.memory` y una fuga de memoria termina provocando un `OOMKill` que afecta a otros pods del mismo nodo.

#### Procedimiento recomendado antes de programar (Probes (startup, liveness, readiness) y gestión de recursos (requests/limits))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Probes (startup, liveness, readiness) y gestión de recursos (requests/limits)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/kubernetes/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/kubernetes/5).
