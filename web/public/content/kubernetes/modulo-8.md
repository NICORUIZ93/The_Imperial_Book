# Módulo 8: Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **HorizontalPodAutoscaler (HPA): escalar automáticamente con carga real**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kubernetes funciona bajo un **bucle de reconciliación declarativo**: tú defines el estado deseado en manifiestos YAML (réplicas, sondas de salud, recursos) y los controladores observan continuamente el estado real del clúster para converger hacia él. Los Pods son efímeros por diseño; la estabilidad reside en Services, Deployments y probes bien configuradas. En este módulo aplicas exactamente ese principio al trabajar con **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona**.

**Ficha conceptual (las 5 preguntas clave para Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona** dentro de `kubernetes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona** en proyectos de kubernetes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kubernetes`. |
| **Por qué se aplica aquí** | Porque dominar **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona**. |


### Tema 1: HorizontalPodAutoscaler (HPA): escalar automáticamente con carga real · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- asegurar que `metrics-server` está activo y que el deployment tiene `resources.requests.cpu`: Sin `requests.cpu`, el HPA muestra `<unknown>` y nunca escala
- definir `minreplicas: 2` (alta disponibilidad) y `maxreplicas: 10` (techo de coste): Cero facturas sorpresivas
- configurar `behavior.scaledown.stabilizationwindowseconds: 300`: Evita apagar Pods demasiado rápido ante picos intermitentes

**Problema real:** Dejar 10 réplicas fijas todo el mes desperdicia el 70 % de tu factura cloud; dejar 2 fijas tumba la tienda en ofertas.

**Modelo mental:** El `HPA` es un termostato automático: si la CPU promedio supera el 70 % del `requests.cpu`, añade Pods; si baja, reduce suavemente tras una ventana de estabilización para evitar oscilaciones (*flapping*).

#### Cómo funciona

```mermaid
flowchart LR
  MS["metrics-server (CPU real)"] --> HPA["HPA (target 70%, min 2, max 10)"] --> Dep["Escala Deployment aurora-api"]
```

1. **Asegurar que `metrics-server` está activo y que el Deployment tiene `resources.requests.cpu`:** Sin `requests.cpu`, el HPA muestra `<unknown>` y nunca escala.
2. **Definir `minReplicas: 2` (alta disponibilidad) y `maxReplicas: 10` (techo de coste):** Cero facturas sorpresivas.
3. **Configurar `behavior.scaleDown.stabilizationWindowSeconds: 300`:** Evita apagar Pods demasiado rápido ante picos intermitentes.

#### Conceptos clave
- **`HPA`:** Controlador que ajusta automáticamente el número de réplicas de un Deployment según CPU, memoria o métricas personalizadas.
- **Flapping:** Oscilación rápida de subir y bajar réplicas continuamente; se evita con ventanas de estabilización.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/12-hpa.yaml`:

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: aurora-api-hpa
  namespace: aurora
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: aurora-api
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/12-hpa.yaml && echo "HPA aurora-api listo"
```

Usa `autoscaling/v2`, la API estable que soporta múltiples métricas y políticas de `behavior`.

**Salida esperada:**
```text
HPA aurora-api listo
```

> **Trampa común:** Habilitar HPA sobre un Deployment que NO define `resources.requests.cpu`: el HPA jamás podrá calcular el porcentaje de utilización.

**Si algo falla:**
- **Para escalar por mensajes en cola (Kafka/RabbitMQ/SQS) incluso desde 0:** Usa **KEDA** (*Kubernetes Event-driven Autoscaling*).

#### Ejercicio verificable 1
¿Por qué un `HorizontalPodAutoscaler` basado en porcentaje de CPU deja de funcionar y muestra `<unknown>` si el Deployment no declaró `resources.requests.cpu`?

**Respuesta esperada:** Porque el porcentaje de utilización se calcula dividiendo el consumo real entre requests.cpu

</details>

### Tema 2: PodDisruptionBudget (PDB): sobrevivir mantenimientos de nodos sin caídas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `manifests/13-pdb.yaml` con `minavailable: 1` (o `maxunavailable: 1`): Acompaña siempre a servicios con `replicas >= 2`
- nunca pongas `minavailable: 1` en un deployment con `replicas: 1`: Bloquearía para siempre las actualizaciones de nodos del clúster
- verificar coincidencia de `selector.matchlabels`: Mismo `app: aurora-api`

**Problema real:** Una actualización rutinaria de nodos en EKS/GKE apaga ambos Pods de `aurora-api` simultáneamente.

**Modelo mental:** Un `PodDisruptionBudget` (`minAvailable: 1`) es un pacto con el clúster: «puedes drenar nodos para mantenimiento, pero JAMÁS me dejes con menos de 1 Pod sano atendiendo clientes».

#### Cómo funciona

```mermaid
flowchart LR
  Drain["kubectl drain nodo-1"] --> PDB{"PDB minAvailable: 1"}
  PDB -->|"Espera nuevo Pod sano"| Safe["0 segundos de caída"]
```

1. **Crear `manifests/13-pdb.yaml` con `minAvailable: 1` (o `maxUnavailable: 1`):** Acompaña siempre a servicios con `replicas >= 2`.
2. **Nunca pongas `minAvailable: 1` en un Deployment con `replicas: 1`:** Bloquearía para siempre las actualizaciones de nodos del clúster.
3. **Verificar coincidencia de `selector.matchLabels`:** Mismo `app: aurora-api`.

#### Conceptos clave
- **`PodDisruptionBudget` (PDB):** Política que limita cuántos Pods de una aplicación pueden estar caídos simultáneamente durante disrupciones voluntarias (drenado/upgrades).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/13-pdb.yaml`:

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: aurora-api-pdb
  namespace: aurora
spec:
  minAvailable: 1
  selector:
    matchLabels:
      app: aurora-api
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/13-pdb.yaml && echo "PDB aurora-api listo"
```

Con 10 líneas de YAML proteges a `aurora-api` frente a upgrades de Kubernetes y drenados de nodos.

**Salida esperada:**
```text
PDB aurora-api listo
```

> **Trampa común:** Configurar `maxUnavailable: 0` o `minAvailable: 100%`: bloquea permanentemente el mantenimiento de nodos y el Cluster Autoscaler.

**Si algo falla:**
- **Regla:** Un PDB solo tiene sentido cuando `minReplicas >= 2`.

#### Ejercicio verificable 2
¿Qué problema provoca configurar un `PodDisruptionBudget` con `minAvailable: 1` sobre un Deployment que solo tiene `replicas: 1`?

**Respuesta esperada:** Bloquea indefinidamente cualquier kubectl drain o actualización de nodos porque no puede desalojar el único Pod

</details>

### Tema 3: Reparto entre zonas de disponibilidad con topologySpreadConstraints · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `maxskew: 1` sobre `topology.kubernetes.io/zone`: Diferencia máxima de 1 Pod entre zonas
- elegir `whenunsatisfiable: scheduleanyway` (suave) frente a `donotschedule` (estricto): `ScheduleAnyway` evita dejar Pods `Pending` si una zona está temporalmente llena
- combinar con `pdb` y `hpa`: Trío completo de alta disponibilidad

**Problema real:** Tienes 3 réplicas pagadas pero todas estaban en el mismo nodo y un reinicio de hardware las tumbó juntas.

**Modelo mental:** `topologySpreadConstraints` le pide al scheduler no poner todos los huevos en la misma canasta: reparte tus Pods entre distintas zonas (`topology.kubernetes.io/zone`) y nodos (`kubernetes.io/hostname`).

#### Cómo funciona

```mermaid
flowchart LR
  Dep["3 réplicas aurora-api"] --> Z1["Zona A: Pod 1"]
  Dep --> Z2["Zona B: Pod 2"]
  Dep --> Z3["Zona C: Pod 3"]
```

1. **Usar `maxSkew: 1` sobre `topology.kubernetes.io/zone`:** Diferencia máxima de 1 Pod entre zonas.
2. **Elegir `whenUnsatisfiable: ScheduleAnyway` (suave) frente a `DoNotSchedule` (estricto):** `ScheduleAnyway` evita dejar Pods `Pending` si una zona está temporalmente llena.
3. **Combinar con `PDB` y `HPA`:** Trío completo de alta disponibilidad.

#### Conceptos clave
- **`topologySpreadConstraints`:** Regla de planificación que distribuye Pods uniformemente entre nodos o zonas de disponibilidad.
- **`maxSkew`:** Desequilibrio máximo permitido en el número de Pods entre dos dominios de topología (ej. zonas).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/alta-disponibilidad-zonas.yaml`:

```yaml
# Añadir en spec.template.spec del Deployment:
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: ScheduleAnyway
    labelSelector:
      matchLabels:
        app: aurora-api
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/alta-disponibilidad-zonas.yaml && echo "Regla multi-zona lista"
```

Si una zona completa de AWS/GCP falla, las otras dos zonas siguen atendiendo clientes sin interrupción.

**Salida esperada:**
```text
Regla multi-zona lista
```

**Trampa común:** Usar `DoNotSchedule` estricto en un clúster de 1 sola zona de desarrollo: bloquea el escalado dejando Pods en `Pending`.

**Si algo falla:**
- **Nota:** `topologySpreadConstraints` es más flexible y moderno que el antiguo `podAntiAffinity`.

#### Ejercicio verificable 3
¿Qué logra añadir `topologySpreadConstraints` con `topologyKey: topology.kubernetes.io/zone` en un Deployment?

**Respuesta esperada:** Distribuye las réplicas entre distintas zonas de disponibilidad para sobrevivir a la caída de una zona completa

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **HorizontalPodAutoscaler (HPA): escalar automáticamente con carga real**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Alguien edita manualmente un `Pod` en vivo en lugar de actualizar el manifiesto del `Deployment`. ¿Qué ocurre cuando el pod se reinicia?

#### Procedimiento recomendado antes de programar (Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

#### Metrics Server y clúster Multi-Nodo en Minikube (HPA + Alta Disponibilidad)

Un `HorizontalPodAutoscaler` (HPA) no puede escalar si no hay métricas de CPU/RAM. En Minikube se habilita con un solo comando, y además puedes simular un clúster **multi-nodo** para probar `PodDisruptionBudget` y tolerancia a fallos reales:

```bash
# 1. Habilitar métricas para `kubectl top` y HPA
minikube addons enable metrics-server
kubectl top nodes && kubectl top pods -A

# 2. Crear un perfil multi-nodo (1 control-plane + 2 workers)
minikube start --nodes 3 -p aurora-ha --driver=docker --cpus=2 --memory=2048
kubectl get nodes -o wide

# 3. Simular caída o drenado de un nodo worker y verificar que los Pods migran:
kubectl drain aurora-ha-m02 --ignore-daemonsets --delete-emptydir-data
```

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Autoescalado (HPA), PodDisruptionBudget y alta disponibilidad multi-zona** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/kubernetes/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/kubernetes/9).
