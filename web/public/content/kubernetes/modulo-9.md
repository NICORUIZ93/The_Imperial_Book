# Módulo 9: Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Kustomize (integrado en kubectl): base común + overlays dev y prod sin plantillas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kubernetes funciona bajo un **bucle de reconciliación declarativo**: tú defines el estado deseado en manifiestos YAML (réplicas, sondas de salud, recursos) y los controladores observan continuamente el estado real del clúster para converger hacia él. Los Pods son efímeros por diseño; la estabilidad reside en Services, Deployments y probes bien configuradas. En este módulo aplicas exactamente ese principio al trabajar con **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize**.

**Ficha conceptual (las 5 preguntas clave para Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize** dentro de `kubernetes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize** en proyectos de kubernetes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kubernetes`. |
| **Por qué se aplica aquí** | Porque dominar **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize**. |


### Tema 1: Kustomize (integrado en kubectl): base común + overlays dev y prod sin plantillas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `kustomize/overlays/prod/kustomization.yaml` referenciando tus manifiestos reales: Cero duplicación de YAML
- aprovechar `configmapgenerator` (genera hash automático en el nombre para forzar recarga de pods al cambiar config): Superpoder oculto de Kustomize
- previsualizar con `kubectl kustomize` antes de aplicar con `kubectl apply -k`: Verificación transparente

**Problema real:** Añades una nueva `readinessProbe` en `staging/` y olvidas copiarla a `prod/`.

**Modelo mental:** Kustomize trabaja con YAML puro sin llaves `{{ }}`: la carpeta `base/` define la app y `overlays/prod/kustomization.yaml` solo declara las diferencias (tag de imagen, 3 réplicas, dominio de producción).

#### Cómo funciona

```mermaid
flowchart LR
  Base["kustomize/base (YAML limpio)"] --> Dev["overlays/dev (1 réplica)"]
  Base --> Prod["overlays/prod (3 réplicas + tag prod)"]
```

1. **Crear `kustomize/overlays/prod/kustomization.yaml` referenciando tus manifiestos reales:** Cero duplicación de YAML.
2. **Aprovechar `configMapGenerator` (genera hash automático en el nombre para forzar recarga de Pods al cambiar config):** Superpoder oculto de Kustomize.
3. **Previsualizar con `kubectl kustomize` antes de aplicar con `kubectl apply -k`:** Verificación transparente.

#### Conceptos clave
- **Kustomize:** Herramienta nativa integrada en `kubectl` (`-k`) que personaliza manifiestos YAML por entorno mediante overlays y parches.
- **Overlay:** Capa específica de entorno (`dev`, `prod`) que modifica una configuración `base` compartida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p kustomize/prod
```

**Paso 2 — Escribe `kustomize/prod/kustomization.yaml`** dentro de `~/labs/kubernetes/aurora-k8s`:

```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: aurora
resources:
  - ../../manifests/00-namespace.yaml
  - ../../manifests/04-configmap.yaml
  - ../../manifests/05-deployment-probes.yaml
  - ../../manifests/03-service.yaml
  - ../../manifests/12-hpa.yaml
  - ../../manifests/13-pdb.yaml
commonLabels:
  managed-by: kustomize
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f kustomize/prod/kustomization.yaml && echo "Overlay Kustomize prod listo"
```

Con un único archivo `kustomization.yaml` compones todos los manifiestos de producción que construiste en los módulos anteriores.

**Salida esperada:**
```text
Overlay Kustomize prod listo
```

> **Trampa común:** Usar `commonLabels:` con cuidado sobre un Deployment ya desplegado: cambiar los `selector.matchLabels` de un Deployment existente es inmutable en Kubernetes (usa `labels:` con `includeSelectors: false` en Kustomize moderno).

**Si algo falla:**
- **Aplicar en clúster:** `kubectl apply -k kustomize/prod`.

#### Ejercicio verificable 1
¿Qué comando de `kubectl` aplica directamente un directorio que contiene un archivo `kustomization.yaml`?

**Respuesta esperada:** kubectl apply -k <directorio>

</details>

### Tema 2: Helm 3: Charts, values.yaml y gestión de releases de terceros · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- guardar siempre tu configuración en un archivo `values-prod.yaml` en git: Evita `--set` manuales irreproducibles
- usar `helm upgrade --install --atomic`: `--atomic` revierte automáticamente si los Pods no quedan sanos
- auditar el yaml generado antes de aplicar con `helm template`: Cero cajas negras

**Problema real:** Instalar un chart de terceros pasando 15 flags `--set a=1 --set b=2` por terminal sin dejarlo guardado en Git.

**Modelo mental:** Helm es el gestor de paquetes de Kubernetes (como `apt` o `npm`): un **Chart** es el paquete con plantillas y tu archivo `values-prod.yaml` (guardado en Git) define tus ajustes exactos.

#### Cómo funciona

```mermaid
flowchart LR
  Chart["Helm Chart (templates/)"] -->|"helm upgrade --install -f values.yaml"| Rel["Release versionado en K8s"]
```

1. **Guardar SIEMPRE tu configuración en un archivo `values-prod.yaml` en Git:** Evita `--set` manuales irreproducibles.
2. **Usar `helm upgrade --install --atomic`:** `--atomic` revierte automáticamente si los Pods no quedan sanos.
3. **Auditar el YAML generado antes de aplicar con `helm template`:** Cero cajas negras.

#### Conceptos clave
- **Helm Chart:** Paquete versionado de plantillas Kubernetes y valores por defecto (`Chart.yaml`, `values.yaml`, `templates/`).
- **`helm upgrade --install --atomic`:** Instala o actualiza un release de forma idempotente haciendo rollback automático si falla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p helm
```

**Paso 2 — Escribe `helm/aurora-values.yaml`** dentro de `~/labs/kubernetes/aurora-k8s`:

```yaml
# Valores declarativos para un Chart de Tienda Aurora
replicaCount: 2
image:
  repository: ghcr.io/aurora/api
  tag: "2.1.0"
resources:
  requests: { cpu: "100m", memory: "128Mi" }
  limits: { cpu: "500m", memory: "256Mi" }
autoscaling:
  enabled: true
  minReplicas: 2
  maxReplicas: 10
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f helm/aurora-values.yaml && echo "Helm values.yaml listo"
```

Fijar `tag: "2.1.0"` y recursos explícitos dentro de `values.yaml` hace repetibles tus instalaciones Helm.

**Salida esperada:**
```text
Helm values.yaml listo
```

> **Trampa común:** Instalar un chart de terceros sin fijar `--version x.y.z`: una actualización mayor del chart puede romper tu `values.yaml`.

**Si algo falla:**
- **Previsualizar cambios antes de tocar producción:** Instala el plugin `helm-diff` o corre `helm template`.

#### Ejercicio verificable 2
¿Qué garantiza añadir la bandera `--atomic` al ejecutar `helm upgrade --install`?

**Respuesta esperada:** Revierte automáticamente el release a la versión anterior si la actualización falla o supera el timeout sin quedar sana

</details>

### Tema 3: Validación estática de manifiestos en CI (kubeconform y kustomize build) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- validar esquemas en ci con `kubeconform -strict -summary manifests/`: Detecta campos inventados y tipos incorrectos
- comprobar políticas de seguridad con `trivy config manifests/`: Detecta Pods root o sin límites antes del merge
- mantener scripts de validación en el repo: Calidad verificable desde el portátil

**Problema real:** Un error tipográfico de indentación en YAML rompe el despliegue en plena ventana de entrega.

**Modelo mental:** `kubeconform` valida en milisegundos tus YAML contra el esquema oficial de Kubernetes sin necesitar ningún clúster encendido.

#### Cómo funciona

```mermaid
flowchart LR
  YAML["manifests/ + kustomize/"] --> KC["kubeconform -strict"] --> CI["CI bloquea YAML inválido"]
```

1. **Validar esquemas en CI con `kubeconform -strict -summary manifests/`:** Detecta campos inventados y tipos incorrectos.
2. **Comprobar políticas de seguridad con `trivy config manifests/`:** Detecta Pods root o sin límites antes del merge.
3. **Mantener scripts de validación en el repo:** Calidad verificable desde el portátil.

#### Conceptos clave
- **`kubeconform`:** Validador rápido de esquemas YAML de Kubernetes sin conexión a un clúster.
- **`trivy config`:** Escáner de malas configuraciones de seguridad en manifiestos Kubernetes, Dockerfiles y Terraform.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/ci-k8s-validacion.md`:

```markdown
# Puerta de validación de manifiestos K8s en CI
1. `kubectl kustomize kustomize/prod | kubeconform -strict -summary -`
2. `trivy config --severity HIGH,CRITICAL manifests/`
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/ci-k8s-validacion.md && echo "Puerta CI K8s lista"
```

Validar sintaxis + esquema + seguridad estática en CI atrapa casi todos los errores de Kubernetes en 5 segundos.

**Salida esperada:**
```text
Puerta CI K8s lista
```

**Trampa común:** Probar cambios de manifiestos únicamente aplicando directo sobre producción.

**Si algo falla:**
- **Nota:** En CI también puedes levantar un clúster `kind` efímero en 25 segundos para una prueba de integración real.

#### Ejercicio verificable 3
¿Qué detecta `kubeconform -strict` en CI sin necesitar conexión a un clúster Kubernetes real?

**Respuesta esperada:** Valida tus archivos YAML contra los esquemas oficiales de la API de Kubernetes, atrapando campos mal escritos o tipos inválidos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Kustomize (integrado en kubectl): base común + overlays dev y prod sin plantillas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Deployment` no define `readinessProbe` y recibe tráfico HTTP antes de que la aplicación termine de conectar a la base de datos, devolviendo errores 502/503 al usuario.

#### Procedimiento recomendado antes de programar (Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Empaquetado repetible: Helm Charts y overlays declarativos con Kustomize** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/kubernetes/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/kubernetes/10).
