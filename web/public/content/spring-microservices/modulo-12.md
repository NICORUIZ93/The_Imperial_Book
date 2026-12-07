# Módulo 12: Contenedores multi-stage, Kubernetes, Helm y Canary

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Contenedores multi-stage, Kubernetes, Helm y Canary**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Manifiesto Kubernetes completo para un microservicio Spring Boot**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Contenedores multi-stage, Kubernetes, Helm y Canary**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Contenedores multi-stage, Kubernetes, Helm y Canary**.

**Ficha conceptual (las 5 preguntas clave para Contenedores multi-stage, Kubernetes, Helm y Canary):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Contenedores multi-stage, Kubernetes, Helm y Canary** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Contenedores multi-stage, Kubernetes, Helm y Canary** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Contenedores multi-stage, Kubernetes, Helm y Canary** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Contenedores multi-stage, Kubernetes, Helm y Canary**. |


### Tema 1: Manifiesto Kubernetes completo para un microservicio Spring Boot · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir un `Deployment` y `Service` real para `pedidos-service` con `readinessProbe`, `livenessProbe` y `startupProbe`
- configurar `resources.requests` y `limits` coherentes con `-XX:MaxRAMPercentage=75.0`
- endurecer el pod con `runAsNonRoot: true` y `readOnlyRootFilesystem: true`

**Problema real:** Al desplegar una nueva versión de `pedidos-service`, durante 15 segundos los usuarios reciben `502 Bad Gateway` porque Kubernetes envió tráfico antes de que Tomcat terminara de arrancar.

**Modelo mental:** `startupProbe` espera pacientemente a que Spring Boot arranque; `readinessProbe` avisa cuándo abrir la puerta al tráfico; y `livenessProbe` detecta si el proceso se quedó congelado y necesita reinicio.

#### Cómo funciona

```mermaid
flowchart LR
  Pod["Pod pedidos-service"] --> S["startupProbe -> espera arranque JVM"]
  S --> R["readinessProbe (/actuator/health/readiness) -> recibe tráfico"]
  S --> L["livenessProbe (/actuator/health/liveness) -> reinicia si se cuelga"]
```

1. **Añadir `startupProbe`:** Evita que `livenessProbe` mate pods Spring Boot antes de que acaben de arrancar.
2. **Igualar `requests` y `limits` de memoria:** Otorga calidad de servicio predecible y evita expulsiones inesperadas (`OOMKilled`).
3. **Añadir `preStop` breve + `graceful shutdown`:** Da tiempo a `kube-proxy`/Ingress a sacar el pod de la rotación antes de cerrar conexiones.

#### Conceptos clave
- **`startupProbe`:** Sonda inicial que desactiva `liveness` y `readiness` hasta confirmar que el contenedor arrancó por primera vez.
- **`OOMKilled` (código 137):** Terminación forzada por el kernel cuando el contenedor supera su `limits.memory`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p k8s
```

**Paso 2 — Escribe `k8s/pedidos-deployment.yaml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: pedidos-service
spec:
  replicas: 2
  selector:
    matchLabels: { app: pedidos-service }
  template:
    metadata:
      labels: { app: pedidos-service }
    spec:
      terminationGracePeriodSeconds: 35
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
      containers:
        - name: pedidos
          image: aurora-pedidos:1.0.0
          ports: [{ containerPort: 8082 }]
          env:
            - name: JAVA_TOOL_OPTIONS
              value: "-XX:MaxRAMPercentage=75.0"
          resources:
            requests: { cpu: "250m", memory: "512Mi" }
            limits:   { cpu: "1000m", memory: "512Mi" }
          startupProbe:
            httpGet: { path: /actuator/health/liveness, port: 8082 }
            failureThreshold: 30
            periodSeconds: 2
          readinessProbe:
            httpGet: { path: /actuator/health/readiness, port: 8082 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /actuator/health/liveness, port: 8082 }
            periodSeconds: 10
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
kubectl apply --dry-run=client -f k8s/pedidos-deployment.yaml
```

Fíjate en la coherencia: `memory: 512Mi` + `MaxRAMPercentage=75.0` deja ~384 MiB para Heap y ~128 MiB para Metaspace/Stacks, evitando `OOMKilled`; `terminationGracePeriodSeconds: 35` cubre holgadamente el `graceful shutdown` de 30 s.

**Salida esperada:**
```text
deployment.apps/pedidos-service configured (dry run)
```

> **Trampa común:** Poner `image: aurora-pedidos:latest` en Kubernetes: hace imposible saber qué versión corre o hacer un rollback fiable.

**Si algo falla:**
- **Pod entra en `CrashLoopBackOff` por `OOMKilled`:** Sube `limits.memory` o baja `-XX:MaxRAMPercentage` (por ejemplo a `70.0`).

#### Ejercicio verificable 1
¿Por qué es importante incluir `startupProbe` en un `Deployment` de Spring Boot en Kubernetes?

**Respuesta esperada:** Para evitar que livenessProbe reinicie prematuramente el pod mientras Spring Boot aún está arrancando

</details>

### Tema 2: Empaquetado repetible con Helm y separación de entornos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- evitar copiar y pegar YAML entre `dev`, `staging` y `prod` usando un chart Helm parametrizado
- separar `values.yaml` base de `values-prod.yaml` (réplicas, recursos, hosts)
- validar el YAML generado antes de aplicar con `helm template` y `helm upgrade --atomic`

**Problema real:** Un ingeniero copia el `Deployment` de `dev` a `prod` y olvida cambiar `replicas: 1` y el nivel de log `DEBUG`.

**Modelo mental:** Un **Helm Chart** es una plantilla de microservicio (`templates/`) combinada con un archivo corto de parámetros por entorno (`values-prod.yaml`): un solo molde para toda la flota.

#### Cómo funciona

```mermaid
flowchart LR
  Chart["Chart aurora-service (templates/)"] --> Merge["helm upgrade --atomic"]
  Val["values-prod.yaml (replicas=3, tag=1.2.0)"] --> Merge
  Merge --> K8s["Despliegue en Kubernetes (rollback automático si falla)"]
```

1. **Parametrizar tag inmutable:** `--set image.tag=$GIT_SHA` asegura trazabilidad exacta al commit.
2. **Usar `helm upgrade --install --atomic`:** Si los nuevos pods no pasan `readinessProbe`, Helm hace rollback automático a la versión anterior sana.
3. **Auditar con `helm template` en CI:** Permite pasar linters como `kubeconform` o `conftest` antes de tocar el clúster.

#### Conceptos clave
- **Helm Chart:** Paquete de plantillas Kubernetes parametrizables con historial de releases y rollback integrado.
- **`helm upgrade --atomic`:** Despliegue Helm que revierte automáticamente a la release previa si la actualización no llega a estado saludable dentro del timeout.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p helm/pedidos
```

**Paso 2 — Escribe `helm/pedidos/values-prod.yaml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
replicaCount: 3
image:
  repository: ghcr.io/aurora/pedidos-service
  tag: "1.0.0"
resources:
  requests: { cpu: "500m", memory: "768Mi" }
  limits:   { cpu: "1500m", memory: "768Mi" }
autoscaling:
  enabled: true
  minReplicas: 3
  maxReplicas: 10
  targetCPUUtilizationPercentage: 70
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat helm/pedidos/values-prod.yaml
```

Todas las diferencias de producción (3 réplicas mínimas, HPA hasta 10, tag inmutable `1.0.0`) viven en 12 líneas limpias.

**Salida esperada:**
```text
Archivo values-prod.yaml parametrizado y listo para helm upgrade --atomic
```

> **Trampa común:** Guardar contraseñas reales en texto plano dentro de `values-prod.yaml` en Git: inyecta referencias a External Secrets Operator / Vault.

**Si algo falla:**
- **`helm upgrade` se queda bloqueado:** Usa `--timeout 3m --atomic` y revisa `kubectl describe pod` para ver por qué no pasó `readinessProbe`.

#### Ejercicio verificable 2
¿Qué efecto tiene pasar la bandera `--atomic` a `helm upgrade` cuando la nueva versión falla su `readinessProbe`?

**Respuesta esperada:** Helm revierte automáticamente el despliegue a la release anterior sana

</details>

### Tema 3: Autoescalado HPA y entregas progresivas Canary sin cortes · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- configurar un `HorizontalPodAutoscaler` (HPA) con `requests` definidos para escalar bajo picos
- reducir el radio de impacto de un bug liberando la v2 primero al 10 % del tráfico (Canary)
- automatizar el rollback si la tasa de errores `5xx` del Canary supera el umbral SLO

**Problema real:** Se despliega v2 de `pedidos-service` con un bug en descuentos de cupones y afecta al 100 % de las ventas antes de que nadie reaccione.

**Modelo mental:** Un despliegue **Canary** prueba la v2 primero con el 10 % del tráfico durante 5 minutos mirando Prometheus (`5xx` y `p99`): si todo va bien sube a 50 % y 100 %; si suben errores, regresa a 0 % automáticamente.

#### Cómo funciona

```mermaid
flowchart LR
  Tr["Tráfico entrante"] -->|"90%"| V1["pedidos v1 (estable)"]
  Tr -->|"10%"| V2["pedidos v2 (Canary)"]
  V2 -->|"¿5xx < 0.5% en Prometheus?"| Prom{"Argo Rollouts"}
  Prom -->|"Sí"| Full["Promover 100%"]
  Prom -->|"No"| Back["Rollback automático a v1"]
```

1. **Declarar `resources.requests.cpu`:** Sin `requests`, el HPA no puede calcular el porcentaje de uso y permanece inactivo.
2. **Separar métricas por versión (`version=v1|v2`):** Permite comparar `5xx` y latencia del Canary frente a la versión estable.
3. **Automatizar promoción/rollback:** Herramientas como Argo Rollouts o Flagger evalúan PromQL automáticamente en cada etapa (10 % -> 30 % -> 100 %).

#### Conceptos clave
- **Canary Deployment:** Estrategia de entrega progresiva que desvía un pequeño porcentaje inicial de tráfico a la nueva versión antes de promoverla al 100 %.
- **HPA (HorizontalPodAutoscaler):** Controlador de Kubernetes que ajusta automáticamente el número de réplicas según CPU, memoria o métricas personalizadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p k8s
```

**Paso 2 — Escribe `k8s/pedidos-hpa.yaml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: pedidos-service-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: pedidos-service
  minReplicas: 2
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
kubectl apply --dry-run=client -f k8s/pedidos-hpa.yaml
```

Cuando el consumo medio de CPU supera el 70 % de los `250m` solicitados en `requests`, Kubernetes añade réplicas hasta un techo seguro de `8`.

**Salida esperada:**
```text
horizontalpodautoscaler.autoscaling/pedidos-service-hpa configured (dry run)
```

**Trampa común:** Olvidar que el Canary requiere migraciones de base de datos compatibles con v1 y v2 simultáneamente (*Expand & Contract* del Módulo 22).

**Si algo falla:**
- **HPA muestra `<unknown>/70%`:** Verifica que el `Deployment` tiene `resources.requests.cpu` definido y que `metrics-server` está instalado en el clúster.

#### Ejercicio verificable 3
¿Por qué un `HorizontalPodAutoscaler` basado en CPU no puede funcionar si el `Deployment` omite `resources.requests.cpu`?

**Respuesta esperada:** Porque el porcentaje objetivo (ej. 70 %) se calcula respecto al valor declarado en resources.requests.cpu

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Manifiesto Kubernetes completo para un microservicio Spring Boot**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Contenedores multi-stage, Kubernetes, Helm y Canary** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un servicio A llama síncronamente al servicio B sin `timeout` ni `Circuit Breaker`; cuando B se ralentiza, A agota todos sus hilos y cae en cascada.

#### Procedimiento recomendado antes de programar (Contenedores multi-stage, Kubernetes, Helm y Canary)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Contenedores multi-stage, Kubernetes, Helm y Canary** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Contenedores multi-stage, Kubernetes, Helm y Canary** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Contenedores multi-stage, Kubernetes, Helm y Canary** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Contenedores multi-stage, Kubernetes, Helm y Canary** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Contenedores multi-stage, Kubernetes, Helm y Canary** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Contenedores multi-stage, Kubernetes, Helm y Canary** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/spring-microservices/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/spring-microservices/13).
