# Módulo 1: ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Cómo un Deployment garantiza réplicas vivas y auto-reparación**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kubernetes funciona bajo un **bucle de reconciliación declarativo**: tú defines el estado deseado en manifiestos YAML (réplicas, sondas de salud, recursos) y los controladores observan continuamente el estado real del clúster para converger hacia él. Los Pods son efímeros por diseño; la estabilidad reside en Services, Deployments y probes bien configuradas. En este módulo aplicas exactamente ese principio al trabajar con **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad**.

**Ficha conceptual (las 5 preguntas clave para ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad** dentro de `kubernetes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad** en proyectos de kubernetes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kubernetes`. |
| **Por qué se aplica aquí** | Porque dominar **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad**. |


### Tema 1: Cómo un Deployment garantiza réplicas vivas y auto-reparación · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- hacer coincidir `selector.matchlabels` con `template.metadata.labels`: Si no coinciden, Kubernetes rechaza el manifiesto
- configurar `strategy.type: rollingupdate` con `maxunavailable: 0`: Asegura que nunca baja la capacidad durante un despliegue
- guardar `manifests/02-deployment.yaml` en tu proyecto vivo: Será la base de todos los módulos siguientes

**Problema real:** Borrar un Pod suelto deja el servicio caído hasta que alguien lo recrea manualmente.

#### Cómo funciona

```mermaid
flowchart LR
  Dep["Deployment (replicas: 2)"] --> RS["ReplicaSet"] --> P1["Pod #1"]
  RS --> P2["Pod #2"]
```

1. **Hacer coincidir `selector.matchLabels` con `template.metadata.labels`:** Si no coinciden, Kubernetes rechaza el manifiesto.
2. **Configurar `strategy.type: RollingUpdate` con `maxUnavailable: 0`:** Asegura que nunca baja la capacidad durante un despliegue.
3. **Guardar `manifests/02-deployment.yaml` en tu proyecto vivo:** Será la base de todos los módulos siguientes.

#### Conceptos clave
- **`Deployment`:** Controlador declarativo que gestiona réplicas de Pods stateless, actualizaciones progresivas y rollbacks.
- **`ReplicaSet`:** Objeto gestionado por el Deployment encargado de mantener el número exacto de réplicas vivas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/02-deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: aurora-api
  namespace: aurora
spec:
  replicas: 2
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: aurora-api
  template:
    metadata:
      labels:
        app: aurora-api
    spec:
      containers:
        - name: api
          image: nginx:1.27-alpine
          ports:
            - containerPort: 80
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/02-deployment.yaml && echo "Deployment aurora-api listo"
```

Con `maxSurge: 1` y `maxUnavailable: 0`, Kubernetes levanta primero un Pod nuevo sano antes de apagar uno viejo.

**Salida esperada:**
```text
Deployment aurora-api listo
```

> **Trampa común:** Usar `image: aurora/api:latest` en un Deployment: Kubernetes no detecta cambio de texto en el YAML al hacer `apply` y no dispara actualización.

**Si algo falla:**
- **Disparar siempre con tag inmutable:** Usa `:1.0.1` o `:sha-90cf765` para despliegues deterministas.

#### Ejercicio verificable 1
En un `RollingUpdate`, ¿qué garantiza fijar `maxUnavailable: 0` y `maxSurge: 1`?

**Respuesta esperada:** Que Kubernetes crea y verifica un Pod nuevo antes de terminar uno viejo, evitando reducir la capacidad durante el despliegue

</details>

### Tema 2: Rollout status y rollback instantáneo ante una versión defectuosa · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- vigilar cada despliegue en ci con `kubectl rollout status deployment/aurora-api --timeout=120s`: Falla el pipeline si el despliegue se atasca
- consultar historial con `kubectl rollout history`: Muestra revisiones previas disponibles
- revertir en emergencia con `kubectl rollout undo deployment/aurora-api`: Recuperación inmediata

**Problema real:** Intentar revertir reconstruyendo desde Git bajo presión de un incidente toma 15 minutos con el sitio caído.

#### Cómo funciona

```mermaid
flowchart LR
  V2["Rollout v2 falla"] -->|"kubectl rollout undo"| V1["Vuelve a v1 en segundos"]
```

1. **Vigilar cada despliegue en CI con `kubectl rollout status deployment/aurora-api --timeout=120s`:** Falla el pipeline si el despliegue se atasca.
2. **Consultar historial con `kubectl rollout history`:** Muestra revisiones previas disponibles.
3. **Revertir en emergencia con `kubectl rollout undo deployment/aurora-api`:** Recuperación inmediata.

#### Conceptos clave
- **`kubectl rollout status`:** Espera y reporta si un despliegue progresivo terminó con éxito o falló.
- **`kubectl rollout undo`:** Revierte un Deployment a la revisión anterior (o `--to-revision=N`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/rollout-commands.md`:

```markdown
# Ciclo profesional de despliegue y rollback
- Aplicar: `kubectl apply -f manifests/02-deployment.yaml`
- Verificar: `kubectl -n aurora rollout status deployment/aurora-api --timeout=120s`
- Revertir: `kubectl -n aurora rollout undo deployment/aurora-api`
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/rollout-commands.md && echo "Comandos rollout documentados"
```

Combinar `apply` + `rollout status` en CI garantiza que tu despliegue nunca «mienta» diciendo verde cuando los Pods no arrancaron.

**Salida esperada:**
```text
Comandos rollout documentados
```

> **Trampa común:** Cambiar un Deployment sin tener `readinessProbe`: Kubernetes cree que el Pod nuevo está listo al segundo 0 aunque tu app tarde 10 segundos en iniciar.

**Si algo falla:**
- **Nota:** En el Módulo 4 añadiremos `readinessProbe` y `startupProbe` reales al Deployment.

#### Ejercicio verificable 2
¿Qué comando de `kubectl` espera a que un Deployment termine su RollingUpdate y falla si supera el tiempo límite?

**Respuesta esperada:** kubectl rollout status deployment/<nombre> --timeout=120s

</details>

### Tema 3: Escalado manual y gestión declarativa de múltiples manifiestos · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aplicar carpetas enteras en orden con `kubectl apply -f manifests/`: Idempotente: solo actualiza lo que cambió
- usar `--dry-run=client` para validar sintaxis antes de tocar el clúster: Cero sorpresas
- conservar toda la infraestructura declarada en git: Base de GitOps

**Problema real:** Escalar a mano con `kubectl scale --replicas=5` y olvidarlo: en el próximo `kubectl apply`, el YAML vuelve a bajarlo a `2` en pleno pico.

#### Cómo funciona

```mermaid
flowchart LR
  Dir["kubectl apply -f manifests/"] --> Cluster["Estado sincronizado desde Git"]
```

1. **Aplicar carpetas enteras en orden con `kubectl apply -f manifests/`:** Idempotente: solo actualiza lo que cambió.
2. **Usar `--dry-run=client` para validar sintaxis antes de tocar el clúster:** Cero sorpresas.
3. **Conservar toda la infraestructura declarada en Git:** Base de GitOps.

#### Conceptos clave
- **`--dry-run=client`:** Valida o genera manifiestos localmente sin modificar el clúster.
- **Idempotencia:** Aplicar el mismo YAML 1 o 10 veces deja exactamente el mismo estado final.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p scripts
```

**Paso 2 — Escribe `scripts/validar_yaml.sh`** dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
#!/usr/bin/env bash
set -euo pipefail
ls -1 manifests/*.yaml | sort
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
bash scripts/validar_yaml.sh
```

Mantener manifiestos numerados y versionados hace obvio el orden de lectura y aplicación.

**Salida esperada:**
```text
manifests/00-namespace.yaml
manifests/01-pod.yaml
manifests/02-deployment.yaml
```

**Trampa común:** Editar recursos en vivo con `kubectl edit` en producción sin reflejar el cambio en Git.

**Si algo falla:**
- **Regla de oro:** Si lo cambiaste en el clúster, cámbialo en Git primero.

#### Ejercicio verificable 3
¿Por qué debes omitir el campo `replicas` del YAML de un Deployment cuando gestionas el escalado con un `HorizontalPodAutoscaler`?

**Respuesta esperada:** Para evitar que cada kubectl apply sobrescriba el número actual de réplicas calculado por el HPA

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Cómo un Deployment garantiza réplicas vivas y auto-reparación**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un contenedor no tiene `resources.limits.memory` y una fuga de memoria termina provocando un `OOMKill` que afecta a otros pods del mismo nodo.

#### Procedimiento recomendado antes de programar (ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

#### Imágenes locales en Minikube para Deployments (sin subir a Docker Hub)

Cuando pruebas un `Deployment` propio en Minikube y ves `ErrImagePull` / `ImagePullBackOff`, es porque el demonio Docker dentro de Minikube está aislado del Docker de tu máquina. La documentación oficial ofrece tres formas limpias de resolverlo:

```bash
# Opción 1 (recomendada): construir directo dentro del nodo Minikube
minikube image build -t aurora-api:v1 .

# Opción 2: cargar una imagen ya construida localmente
docker build -t aurora-api:v1 .
minikube image load aurora-api:v1

# Opción 3: apuntar tu terminal al Docker daemon interno de Minikube
eval $(minikube docker-env)
docker build -t aurora-api:v1 .
```

> **Regla clave en el YAML:** usa `imagePullPolicy: IfNotPresent` (o `Never`) y un tag explícito (`:v1`, nunca `:latest`) para que kubelet use la imagen cargada localmente sin intentar descargarla de Internet.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **ReplicaSets, Deployments y actualizaciones sin tiempo de inactividad** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/kubernetes/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/kubernetes/2).
