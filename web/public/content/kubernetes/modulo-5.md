# Módulo 5: Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **StorageClass, PV y PersistentVolumeClaim (PVC): pedir disco declarativamente**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kubernetes funciona bajo un **bucle de reconciliación declarativo**: tú defines el estado deseado en manifiestos YAML (réplicas, sondas de salud, recursos) y los controladores observan continuamente el estado real del clúster para converger hacia él. Los Pods son efímeros por diseño; la estabilidad reside en Services, Deployments y probes bien configuradas. En este módulo aplicas exactamente ese principio al trabajar con **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets**.

**Ficha conceptual (las 5 preguntas clave para Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets** dentro de `kubernetes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets** en proyectos de kubernetes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kubernetes`. |
| **Por qué se aplica aquí** | Porque dominar **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets**. |


### Tema 1: StorageClass, PV y PersistentVolumeClaim (PVC): pedir disco declarativamente · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir `accessmodes: [readwriteonce]` (un nodo a la vez, ideal para bd) vs `readwritemany` (nfs/efs compartido): No todos los discos cloud soportan `ReadWriteMany`
- configurar `reclaimpolicy: retain` en storageclass de producción: Evita que borrar un PVC por accidente destruya el disco real
- crear `manifests/07-pvc.yaml` en `aurora-k8s`: Solicitud declarativa portable

**Problema real:** Acoplar manifiestos a discos físicos concretos de un servidor impide portar la app entre entornos.

**Modelo mental:** Un `StorageClass` es el catálogo de discos de la nube (SSD rápido, disco estándar); un **`PVC`** es tu boleto de solicitud («dame 10 Gi de SSD») y Kubernetes crea y adjunta el `PersistentVolume` automáticamente.

#### Cómo funciona

```mermaid
flowchart LR
  PVC["PVC (pido 5Gi ReadWriteOnce)"] -->|"StorageClass"| PV["Disco persistente aprovisionado"] --> Pod["Montado en /var/lib/postgresql/data"]
```

1. **Elegir `accessModes: [ReadWriteOnce]` (un nodo a la vez, ideal para BD) vs `ReadWriteMany` (NFS/EFS compartido):** No todos los discos cloud soportan `ReadWriteMany`.
2. **Configurar `reclaimPolicy: Retain` en StorageClass de producción:** Evita que borrar un PVC por accidente destruya el disco real.
3. **Crear `manifests/07-pvc.yaml` en `aurora-k8s`:** Solicitud declarativa portable.

#### Conceptos clave
- **`PVC` (PersistentVolumeClaim):** Solicitud declarativa de almacenamiento persistente (tamaño y modo de acceso) hecha por un Pod o StatefulSet.
- **`ReadWriteOnce` (`RWO`):** Modo de acceso donde el volumen puede montarse en lectura-escritura por un único nodo a la vez.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/07-pvc.yaml`:

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: aurora-datos-pvc
  namespace: aurora
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 5Gi
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/07-pvc.yaml && echo "PVC aurora-datos-pvc listo"
```

Este PVC funciona tanto en clústeres locales (`kind`/`minikube`) como en EKS, GKE o AKS usando la `StorageClass` por defecto.

**Salida esperada:**
```text
PVC aurora-datos-pvc listo
```

> **Trampa común:** Intentar montar un PVC `ReadWriteOnce` en un `Deployment` con `replicas: 3` repartidas en 3 nodos: los Pods en otros nodos fallan al adjuntar el volumen.

**Si algo falla:**
- **Para múltiples réplicas con almacenamiento propio cada una:** Usa un `StatefulSet` con `volumeClaimTemplates`.

#### Ejercicio verificable 1
¿Por qué es peligroso usar un `Deployment` con `replicas: 3` montando un mismo PVC `ReadWriteOnce`?

**Respuesta esperada:** Porque ReadWriteOnce solo puede montarse en un nodo a la vez y los Pods programados en otros nodos quedarán bloqueados

</details>

### Tema 2: StatefulSet + Headless Service: identidad estable y disco exclusivo por réplica · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar un headless service (`clusterip: none`) asociado mediante `servicename`: Da DNS estable `aurora-db-0.aurora-db-hl.aurora.svc.cluster.local`
- usar `volumeclaimtemplates` en lugar de un único pvc compartido: Crea automáticamente un PVC exclusivo por cada ordinal (`0`, `1`, ...)
- recordar que borrar un `statefulset` no borra sus pvcs por seguridad: Protege tus datos contra borrados accidentales

**Problema real:** Usar un Deployment para PostgreSQL o Redis replicado provoca corrupción de datos al escalar.

**Modelo mental:** Un `Deployment` son vacas intercambiables; un `StatefulSet` son mascotas numeradas (`db-0`, `db-1`) con su propia casa DNS estable y su propio plato de comida (`volumeClaimTemplates`) que conserva aunque el Pod muera y reviva.

#### Cómo funciona

```mermaid
flowchart LR
  SS["StatefulSet aurora-db"] --> P0["aurora-db-0 + PVC-0"]
  SS --> P1["aurora-db-1 + PVC-1"]
```

1. **Declarar un Headless Service (`clusterIP: None`) asociado mediante `serviceName`:** Da DNS estable `aurora-db-0.aurora-db-hl.aurora.svc.cluster.local`.
2. **Usar `volumeClaimTemplates` en lugar de un único PVC compartido:** Crea automáticamente un PVC exclusivo por cada ordinal (`0`, `1`, ...).
3. **Recordar que borrar un `StatefulSet` NO borra sus PVCs por seguridad:** Protege tus datos contra borrados accidentales.

#### Conceptos clave
- **`StatefulSet`:** Controlador para cargas con estado que garantiza identidad de red estable, orden de arranque y almacenamiento persistente por réplica.
- **`volumeClaimTemplates`:** Plantilla dentro de un `StatefulSet` que genera un PVC dedicado para cada Pod ordinal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/08-statefulset.yaml`:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: aurora-db-hl
  namespace: aurora
spec:
  clusterIP: None
  selector: { app: aurora-db }
  ports: [{ port: 5432, name: pg }]
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: aurora-db
  namespace: aurora
spec:
  serviceName: aurora-db-hl
  replicas: 1
  selector:
    matchLabels: { app: aurora-db }
  template:
    metadata:
      labels: { app: aurora-db }
    spec:
      containers:
        - name: postgres
          image: postgres:16-alpine
          ports: [{ containerPort: 5432 }]
          volumeMounts:
            - name: pgdata
              mountPath: /var/lib/postgresql/data
  volumeClaimTemplates:
    - metadata: { name: pgdata }
      spec:
        accessModes: [ReadWriteOnce]
        resources:
          requests: { storage: 5Gi }
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/08-statefulset.yaml && echo "StatefulSet + Headless Service listos"
```

El separador `---` permite agrupar el Headless Service y el StatefulSet relacionados en un mismo manifiesto limpio.

**Salida esperada:**
```text
StatefulSet + Headless Service listos
```

> **Trampa común:** Asumir que poner `replicas: 3` en un StatefulSet de PostgreSQL configura automáticamente replicación primaria-réplica: PostgreSQL requiere configuración de streaming o un Operator como CloudNativePG.

**Si algo falla:**
- **En producción sobre K8s para PostgreSQL:** Usa el operador **CloudNativePG** (gestiona failover, backups WAL y upgrades automáticos).

#### Ejercicio verificable 2
¿Qué tres garantías ofrece un `StatefulSet` que un `Deployment` normal no proporciona?

**Respuesta esperada:** Nombres e identidades DNS estables por ordinal, orden controlado de despliegue/escalado y un PVC persistente exclusivo por cada réplica

</details>

### Tema 3: Snapshots de volúmenes y backups reales en Kubernetes · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar un `cronjob` con `concurrencypolicy: forbid`: Impide que dos backups corran a la vez (igual que `flock` en Linux)
- limitar historial (`successfuljobshistorylimit: 3`, `failedjobshistorylimit: 3`): Evita acumular miles de Pods terminados
- guardar siempre copias fuera del clúster y probar restauración: Regla 3-2-1 aplicada a Kubernetes

**Problema real:** Confiar únicamente en discos persistentes sin copias lógicas ni backups fuera del clúster.

**Modelo mental:** Combina un `CronJob` de Kubernetes que ejecuta `pg_dump` hacia S3/GCS (o Velero para respaldo de manifiestos y volúmenes) y verifica periódicamente la restauración.

#### Cómo funciona

```mermaid
flowchart LR
  CJ["CronJob K8s (02:30)"] -->|"pg_dump"| S3["Bucket externo S3/GCS"]
```

1. **Declarar un `CronJob` con `concurrencyPolicy: Forbid`:** Impide que dos backups corran a la vez (igual que `flock` en Linux).
2. **Limitar historial (`successfulJobsHistoryLimit: 3`, `failedJobsHistoryLimit: 3`):** Evita acumular miles de Pods terminados.
3. **Guardar siempre copias fuera del clúster y probar restauración:** Regla 3-2-1 aplicada a Kubernetes.

#### Conceptos clave
- **`CronJob` de K8s:** Recurso que lanza `Jobs` efímeros según un horario cron estándar.
- **`concurrencyPolicy: Forbid`:** Impide lanzar un nuevo Job si la ejecución anterior aún no ha finalizado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/09-cronjob-backup.yaml`:

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: aurora-backup-diario
  namespace: aurora
spec:
  schedule: "30 2 * * *"
  concurrencyPolicy: Forbid
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 3
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: backup
              image: alpine:3.20
              command: ["sh", "-c", "echo Backup ejecutado $(date)"]
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/09-cronjob-backup.yaml && echo "CronJob backup listo"
```

En producción reemplazas el comando `echo` por tu `pg_dump` cifrado subido a S3/GCS.

**Salida esperada:**
```text
CronJob backup listo
```

**Trampa común:** Dejar `concurrencyPolicy: Allow` (por defecto) en backups pesados: si tarda más que el intervalo, se apilan múltiples backups a la vez.

**Si algo falla:**
- **Limpiar Jobs finalizados automáticamente:** Usa `ttlSecondsAfterFinished: 3600` en `jobTemplate.spec`.

#### Ejercicio verificable 3
En un `CronJob` de Kubernetes, ¿qué valor de `concurrencyPolicy` evita iniciar un nuevo Job si el anterior todavía sigue corriendo?

**Respuesta esperada:** Forbid

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **StorageClass, PV y PersistentVolumeClaim (PVC): pedir disco declarativamente**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Alguien edita manualmente un `Pod` en vivo en lugar de actualizar el manifiesto del `Deployment`. ¿Qué ocurre cuando el pod se reinicia?

#### Procedimiento recomendado antes de programar (Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

#### StorageClass por defecto y `minikube mount` para persistencia local

Minikube incluye el addon `storage-provisioner` activo por defecto, que provee la `StorageClass` llamada `standard` (`k8s.io/minikube-hostpath`) para aprovisionar dinámicamente cualquier `PersistentVolumeClaim`:

```bash
kubectl get storageclass                  # Confirma `standard (default)`
minikube addons list | grep storage       # Verifica `storage-provisioner: enabled`

# Para compartir una carpeta viva de tu host dentro del nodo Minikube:
minikube mount ./datos-locales:/mnt/aurora-data
```

> **Trampa común:** si eliminas el clúster con `minikube delete`, los datos en `hostpath` desaparecen; para conservar datos entre recreaciones del clúster usa `minikube mount` o respaldos fuera del nodo.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/kubernetes/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/kubernetes/6).
