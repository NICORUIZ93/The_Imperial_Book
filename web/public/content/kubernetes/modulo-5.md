# Módulo 5: Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets

> **De dónde venimos:** En el [Módulo 4: Probes y Recursos](/curso/kubernetes/4) dejaste listo en `~/labs/kubernetes/aurora-k8s`: *Deployment endurecido manifests/05-deployment-probes.yaml con las 3 probes y cuotas CPU/RAM*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kubernetes/aurora-k8s`** de **Plataforma Tienda Aurora K8s (aurora-k8s)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Almacenamiento persistente: PersistentVolumeClaim (PVC) y StatefulSets**.

## Aprende construyendo

### Tema 1: StorageClass, PV y PersistentVolumeClaim (PVC): pedir disco declarativamente · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir `accessmodes: [readwriteonce]` (un nodo a la vez, ideal para bd) vs `readwritemany` (nfs/efs compartido): No todos los discos cloud soportan `ReadWriteMany`
- configurar `reclaimpolicy: retain` en storageclass de producción: Evita que borrar un PVC por accidente destruya el disco real
- crear `manifests/07-pvc.yaml` en `aurora-k8s`: Solicitud declarativa portable

> **Antes de empezar:** Si un Pod guarda datos en su disco efímero y se mueve a otro nodo, los datos se pierden. Un `PersistentVolumeClaim` solicita un disco persistente que sigue a tu aplicación.

> **Problema real:** Acoplar manifiestos a discos físicos concretos de un servidor impide portar la app entre entornos.

> **Modelo mental:** Un `StorageClass` es el catálogo de discos de la nube (SSD rápido, disco estándar); un **`PVC`** es tu boleto de solicitud («dame 10 Gi de SSD») y Kubernetes crea y adjunta el `PersistentVolume` automáticamente.

#### Cómo funciona

```mermaid
flowchart LR
  PVC["PVC (pido 5Gi ReadWriteOnce)"] -->|"StorageClass"| PV["Disco persistente aprovisionado"] --> Pod["Montado en /var/lib/postgresql/data"]
```

1. **Elegir `accessModes: [ReadWriteOnce]` (un nodo a la vez, ideal para BD) vs `ReadWriteMany` (NFS/EFS compartido):** No todos los discos cloud soportan `ReadWriteMany`.
2. **Configurar `reclaimPolicy: Retain` en StorageClass de producción:** Evita que borrar un PVC por accidente destruya el disco real.
3. **Crear `manifests/07-pvc.yaml` en `aurora-k8s`:** Solicitud declarativa portable.

#### Glosario del tema
- **`PVC` (PersistentVolumeClaim):** Solicitud declarativa de almacenamiento persistente (tamaño y modo de acceso) hecha por un Pod o StatefulSet.
- **`ReadWriteOnce` (`RWO`):** Modo de acceso donde el volumen puede montarse en lectura-escritura por un único nodo a la vez.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `manifests/07-pvc.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/00-namespace.yaml` · Comando para probarlo: `test -f manifests/07-pvc.yaml && echo "PVC aurora-datos-pvc listo"`.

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

> **Salida esperada:**
> ```text
> PVC aurora-datos-pvc listo
> ```

> **Trampa común:** Intentar montar un PVC `ReadWriteOnce` en un `Deployment` con `replicas: 3` repartidas en 3 nodos: los Pods en otros nodos fallan al adjuntar el volumen.

> **Si algo falla:**
> - **Para múltiples réplicas con almacenamiento propio cada una:** Usa un `StatefulSet` con `volumeClaimTemplates`.

> **Dudas frecuentes:**
> - *¿Cuándo conviene usar RDS/Cloud SQL gestionado fuera de K8s?* Casi siempre en equipos pequeños/medianos: operar PostgreSQL HA en K8s requiere operadores dedicados (CloudNativePG) y backups PITR probados.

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

> **Antes de empezar:** En un `Deployment`, los Pods se llaman `aurora-api-7f8a9-x2k` y son intercambiables. En una base de datos replicada o Kafka, cada réplica necesita nombre fijo (`db-0`, `db-1`) y su PROPIO disco persistente.

> **Problema real:** Usar un Deployment para PostgreSQL o Redis replicado provoca corrupción de datos al escalar.

> **Modelo mental:** Un `Deployment` son vacas intercambiables; un `StatefulSet` son mascotas numeradas (`db-0`, `db-1`) con su propia casa DNS estable y su propio plato de comida (`volumeClaimTemplates`) que conserva aunque el Pod muera y reviva.

#### Cómo funciona

```mermaid
flowchart LR
  SS["StatefulSet aurora-db"] --> P0["aurora-db-0 + PVC-0"]
  SS --> P1["aurora-db-1 + PVC-1"]
```

1. **Declarar un Headless Service (`clusterIP: None`) asociado mediante `serviceName`:** Da DNS estable `aurora-db-0.aurora-db-hl.aurora.svc.cluster.local`.
2. **Usar `volumeClaimTemplates` en lugar de un único PVC compartido:** Crea automáticamente un PVC exclusivo por cada ordinal (`0`, `1`, ...).
3. **Recordar que borrar un `StatefulSet` NO borra sus PVCs por seguridad:** Protege tus datos contra borrados accidentales.

#### Glosario del tema
- **`StatefulSet`:** Controlador para cargas con estado que garantiza identidad de red estable, orden de arranque y almacenamiento persistente por réplica.
- **`volumeClaimTemplates`:** Plantilla dentro de un `StatefulSet` que genera un PVC dedicado para cada Pod ordinal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `manifests/08-statefulset.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/00-namespace.yaml` · Comando para probarlo: `test -f manifests/08-statefulset.yaml && echo "StatefulSet + Headless Service listos"`.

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

> **Salida esperada:**
> ```text
> StatefulSet + Headless Service listos
> ```

> **Trampa común:** Asumir que poner `replicas: 3` en un StatefulSet de PostgreSQL configura automáticamente replicación primaria-réplica: PostgreSQL requiere configuración de streaming o un Operator como CloudNativePG.

> **Si algo falla:**
> - **En producción sobre K8s para PostgreSQL:** Usa el operador **CloudNativePG** (gestiona failover, backups WAL y upgrades automáticos).

> **Dudas frecuentes:**
> - *¿Qué hace `emptyDir`?* Un volumen temporal en el nodo compartido entre contenedores del mismo Pod (ideal para cachés o scratch, se borra al eliminar el Pod).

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

> **Antes de empezar:** Un PVC en la nube sobrevive al reinicio del Pod, pero NO te protege si alguien ejecuta `DROP TABLE` o si cae una zona entera.

> **Problema real:** Confiar únicamente en discos persistentes sin copias lógicas ni backups fuera del clúster.

> **Modelo mental:** Combina un `CronJob` de Kubernetes que ejecuta `pg_dump` hacia S3/GCS (o Velero para respaldo de manifiestos y volúmenes) y verifica periódicamente la restauración.

#### Cómo funciona

```mermaid
flowchart LR
  CJ["CronJob K8s (02:30)"] -->|"pg_dump"| S3["Bucket externo S3/GCS"]
```

1. **Declarar un `CronJob` con `concurrencyPolicy: Forbid`:** Impide que dos backups corran a la vez (igual que `flock` en Linux).
2. **Limitar historial (`successfulJobsHistoryLimit: 3`, `failedJobsHistoryLimit: 3`):** Evita acumular miles de Pods terminados.
3. **Guardar siempre copias fuera del clúster y probar restauración:** Regla 3-2-1 aplicada a Kubernetes.

#### Glosario del tema
- **`CronJob` de K8s:** Recurso que lanza `Jobs` efímeros según un horario cron estándar.
- **`concurrencyPolicy: Forbid`:** Impide lanzar un nuevo Job si la ejecución anterior aún no ha finalizado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `manifests/09-cronjob-backup.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/00-namespace.yaml` · Comando para probarlo: `test -f manifests/09-cronjob-backup.yaml && echo "CronJob backup listo"`.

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

> **Salida esperada:**
> ```text
> CronJob backup listo
> ```

> **Trampa común:** Dejar `concurrencyPolicy: Allow` (por defecto) en backups pesados: si tarda más que el intervalo, se apilan múltiples backups a la vez.

> **Si algo falla:**
> - **Limpiar Jobs finalizados automáticamente:** Usa `ttlSecondsAfterFinished: 3600` en `jobTemplate.spec`.

> **Dudas frecuentes:**
> - *¿Qué hace Velero?* Herramienta estándar de Kubernetes para respaldar y migrar tanto recursos YAML como snapshots de PVCs entre clústeres.

#### Ejercicio verificable 3
En un `CronJob` de Kubernetes, ¿qué valor de `concurrencyPolicy` evita iniciar un nuevo Job si el anterior todavía sigue corriendo?

**Respuesta esperada:** Forbid

</details>

> **Hacia dónde vamos:** Ya tienes listo *Manifiestos de almacenamiento manifests/07-pvc.yaml y StatefulSet de datos* dentro de `~/labs/kubernetes/aurora-k8s`. En el [Módulo 6: Ingress y Gateway API](/curso/kubernetes/6) continuaremos sobre estos mismos archivos para avanzar a **Exposición externa: Ingress, cert-manager (TLS) y Gateway API**.
