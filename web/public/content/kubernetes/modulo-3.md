# Módulo 3: ConfigMaps, Secrets, Namespaces y almacenamiento persistente

> **Tu punto de partida real:** Ya despliegas aplicaciones web sin estado conectadas por Services e Ingress. El siguiente paso obligatorio para sistemas reales es separar la configuración del código usando **ConfigMaps**, **Secrets** y **Namespaces**, evitar perder datos cuando muere un Pod mediante **PersistentVolumes (PV)**, **PVC** y **StorageClass**, y elegir el controlador adecuado cuando la carga sí tiene estado o es periódica (**StatefulSet**, **DaemonSet**, **Job**, **CronJob**).

> **De dónde venimos:** En el [Módulo 2: Services e Ingress](/curso/kubernetes/2) cerraste *Servicios comunicados por CoreDNS e Ingress HTTP verificado con endpoints activos*. Ahora abres `~/labs/kubernetes/m3` dentro del proyecto **Tienda Aurora en Kubernetes** para dar el siguiente paso lógico: **ConfigMaps, Secrets, Namespaces y almacenamiento persistente**.

## Aprende construyendo

### Tema 1: Namespaces y separación de configuración con `ConfigMap` y `Secret` · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- organizar entornos o equipos en **Namespaces** lógicos con cuotas y aislamiento básico;
- inyectar parámetros no sensibles desde **`ConfigMap`** como variables de entorno (`envFrom`) o archivos montados;
- distinguir **`Secret`** (datos sensibles) de `ConfigMap`, explicando por qué Base64 no es cifrado.

> **Antes de seguir:** Incrustar URLs de base de datos, modos `DEBUG` o tokens API dentro del `Dockerfile` o de un `Deployment` obliga a recompilar imágenes distintas por cada entorno.

> **Problema real:** Alguien sube al repositorio Git un manifiesto `kind: Secret` con `DB_PASS: c3VwZXJzZWNyZXRv` pensando que la cadena rara está cifrada; cualquier persona que copie ese texto y ejecute `echo c3VwZXJzZWNyZXRv | base64 -d` lee la contraseña en un segundo. Además, mezclan Pods de `dev` y `prod` en el namespace `default` y borran por error la base de datos de pruebas equivocada.

> **Modelo mental:**
> - Un **Namespace** es un **piso distinto** dentro del mismo edificio (el clúster): los objetos `api` en el piso `dev` y `api` en el piso `prod` no colisionan en nombre, aunque por defecto la red entre pisos sí es accesible salvo que pongas puertas cerradas (NetworkPolicies).
> - **`ConfigMap`** es el tablón de corcho público de ese piso (puertos, idioma, flags).
> - **`Secret`** es el sobre cerrado destinado a credenciales, que Kubernetes evita mostrar en claro al listar objetos, maneja en memoria `tmpfs` dentro del nodo y permite cifrar en `etcd` (*Encryption at Rest*). **Base64 solo es codificación de formato, nunca cifrado**.

#### Cómo funciona

```mermaid
flowchart LR
  NS["Namespace: tienda-dev"] --> CM["ConfigMap app-config (APP_ENV=dev)"]
  NS --> SEC["Secret app-secrets (API_KEY base64)"]
  CM -->|"envFrom / montaje archivo"| Pod["Pod backend lee config al arrancar"]
  SEC -->|"secretKeyRef / montaje tmpfs"| Pod
```

1. **Inyección por entorno vs archivo:** Con `envFrom` pasas variables simples; al montar un ConfigMap como archivo en una ruta del contenedor, Kubernetes incluso actualiza el archivo en disco segundos después si editas el ConfigMap (salvo que uses `subPath`).
2. **Nunca subas `Secret` reales en claro o Base64 a Git:** En producción los inyecta un operador externo (como External Secrets Operator o Sealed Secrets).
3. **Alcance del Namespace:** Los Pods, Services, Deployments y ConfigMaps viven *dentro* de un Namespace; los Nodos y PersistentVolumes son globales del clúster.

#### Glosario del tema
- **Namespace:** Partición lógica dentro de un clúster Kubernetes que aísla nombres de recursos, políticas de acceso RBAC y cuotas de cómputo.
- **ConfigMap y Secret:** Objetos de Kubernetes para desacoplar configuración no sensible (`ConfigMap`) y credenciales (`Secret`) de la imagen del contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m3` · Archivo/entorno `Dockerfile` · Estado previo: arrancas limpio en `~/labs/kubernetes/m3` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/k8s-lab-m3 && cd ~/k8s-lab-m3`.

Crea un Namespace dedicado `lab-config`, define un `ConfigMap` y un `Secret`, inyéctalos dentro de un Pod y comprueba las variables y archivos montados en su interior (limpiando el namespace al terminar):

```bash
mkdir -p ~/k8s-lab-m3 && cd ~/k8s-lab-m3
kubectl create namespace lab-config

cat <<'EOF' > config-y-secret.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-cfg
  namespace: lab-config
data:
  APP_ENV: "staging"
  LOG_LEVEL: "info"
---
apiVersion: v1
kind: Secret
metadata:
  name: app-sec
  namespace: lab-config
type: Opaque
stringData:
  API_TOKEN: "tok-demo-local-123"
---
apiVersion: v1
kind: Pod
metadata:
  name: lector-cfg
  namespace: lab-config
spec:
  containers:
    - name: app
      image: alpine:3.20
      command: ["sh", "-c", "env | grep -E 'APP_ENV|LOG_LEVEL|API_TOKEN'; sleep 60"]
      envFrom:
        - configMapRef:
            name: app-cfg
      env:
        - name: API_TOKEN
          valueFrom:
            secretKeyRef:
              name: app-sec
              key: API_TOKEN
EOF

kubectl apply -f config-y-secret.yaml
kubectl wait -n lab-config --for=condition=Ready pod/lector-cfg --timeout=45s
kubectl logs -n lab-config lector-cfg
kubectl delete namespace lab-config
```

> **Salida esperada:** `kubectl logs` imprime `APP_ENV=staging`, `LOG_LEVEL=info` y `API_TOKEN=tok-demo-local-123`, y `kubectl delete namespace lab-config` borra limpiamente todos los objetos de esa práctica de un golpe.

> **Trampa común:** Editar un `ConfigMap` esperando que las variables de entorno (`env` / `envFrom`) de un Pod ya en ejecución cambien solas: en Linux las variables de entorno de un proceso no se actualizan en caliente tras arrancar; debes reiniciar el Deployment con `kubectl rollout restart deployment/<nombre>`.

> **Si algo falla:**
> - **El Pod falla en `CreateContainerConfigError`:** Falta la clave exacta solicitada en `secretKeyRef.key` o el `ConfigMap`/`Secret` fue creado en `default` en lugar del mismo Namespace del Pod.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre usar `data:` y `stringData:` en un YAML de Secret?* `data:` exige escribir valores previamente codificados en Base64; `stringData:` acepta texto plano en el YAML y Kubernetes lo codifica a Base64 automáticamente al guardarlo (sigue requiriendo no subir secretos reales a Git).

#### Ejercicio verificable 1
Si modificas una clave dentro de un `ConfigMap` que tu Deployment consume mediante `envFrom`, ¿qué comando debes ejecutar para que los Pods en marcha reciban el nuevo valor de la variable de entorno?

**Respuesta esperada:** kubectl rollout restart deployment/<nombre>
</details>

### Tema 2: `PersistentVolume`, `PVC` y aprovisionamiento con `StorageClass` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir los tres conceptos de almacenamiento persistente: **`PersistentVolume (PV)`**, **`PersistentVolumeClaim (PVC)`** y **`StorageClass`**;
- explicar los modos de acceso **`ReadWriteOnce (RWO)`**, **`ReadOnlyMany (ROX)`** y **`ReadWriteMany (RWX)`**;
- comprobar que los archivos escritos en una ruta respaldada por un `PVC` sobreviven al borrado y recreación del Pod.

> **Antes de seguir:** Por defecto el disco de un contenedor es **efímero**: si un Pod se reinicia o se mueve a otro nodo, todo archivo escrito fuera de un montaje persistente desaparece para siempre.

> **Problema real:** Despliegas PostgreSQL en un Pod sin `PVC`, creas usuarios y pedidos durante dos días, el nodo hace una actualización rutinaria y Kubernetes reprograma el Pod en otro nodo. El contenedor arranca como nuevo con la base de datos vacía y todos los pedidos se perdieron.

> **Modelo mental:**
> - Un **PersistentVolume (PV)** es el disco físico real (un disco SSD en AWS EBS, un disco local en `kind` o un almacenamiento NFS).
> - Un **PersistentVolumeClaim (PVC)** es el **vale de solicitud** que firma tu aplicación (*"necesito 2 Gi de disco exclusivo para mí en modo `ReadWriteOnce`"*).
> - Una **StorageClass** es el **cajero automático de discos**: en lugar de que un administrador fabrique cada PV a mano antes, el `StorageClass` recibe tu vale `PVC`, fabrica automáticamente el disco del tamaño pedido (*Dynamic Provisioning*) y lo enlaza (`Bound`).

#### Cómo funciona

```mermaid
flowchart LR
  Pod["Pod con mountPath /var/lib/data"] -->|"Usa claimName: datos-pvc"| PVC["PersistentVolumeClaim (2Gi, RWO)"]
  SC["StorageClass (standard)"] -->|"Provisionamiento dinámico"| PV["PersistentVolume (disco real)"]
  PVC <-->|"Estado: Bound"| PV
```

1. **Enlace (`Pending` -> `Bound`):** Cuando creas un `PVC`, busca una `StorageClass` (o un `PV` disponible compatible); al crearse el disco queda en estado `Bound`.
2. **Modos de acceso reales:** **`ReadWriteOnce (RWO)`** significa que el disco puede montarse para lectura/escritura en **un único nodo** a la vez (típico de discos en bloque como EBS/GCP PD); **`ReadWriteMany (RWX)`** permite compartirlo entre múltiples nodos simultáneamente (típico de EFS/NFS).
3. **`reclaimPolicy` (`Retain` vs `Delete`):** Determina si al borrar el `PVC` el disco físico subyacente se conserva (`Retain` para datos críticos) o se borra (`Delete`).

#### Glosario del tema
- **PersistentVolumeClaim (PVC):** Solicitud declarativa de almacenamiento realizada por un usuario o Pod especificando capacidad, modo de acceso y opcionalmente `StorageClass`.
- **StorageClass:** Plantilla de almacenamiento en el clúster que define qué proveedor (*provisioner*) crea discos dinámicamente bajo demanda y con qué política de retención.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m3` · Archivo/entorno terminal en `~/labs/kubernetes/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kubernetes/m3` · Ejecución: `mkdir -p ~/k8s-lab-m3/storage && cd ~/k8s-lab-m3/storage`.

Solicita un `PVC` de `1Gi` usando la `StorageClass` por defecto de tu clúster local (`standard` en kind/minikube), escribe un archivo desde un Pod, destruye ese Pod, levanta otro conectado al mismo `PVC` y comprueba que el archivo sigue ahí:

```bash
mkdir -p ~/k8s-lab-m3/storage && cd ~/k8s-lab-m3/storage
kubectl get storageclass
cat <<'EOF' > pvc-y-pod.yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: datos-persistentes
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: escritor-pvc
spec:
  containers:
    - name: writer
      image: alpine:3.20
      command: ["sh", "-c", "echo 'dato-sobrevive-al-reinicio' > /mnt/datos/registro.txt; sleep 30"]
      volumeMounts:
        - name: almacenamiento
          mountPath: /mnt/datos
  volumes:
    - name: almacenamiento
      persistentVolumeClaim:
        claimName: datos-persistentes
EOF

kubectl apply -f pvc-y-pod.yaml
kubectl wait --for=condition=Ready pod/escritor-pvc --timeout=60s
kubectl get pvc datos-persistentes
kubectl delete pod escritor-pvc

# Crea un segundo Pod distinto leyendo el mismo PVC
cat <<'EOF' > lector-pvc.yaml
apiVersion: v1
kind: Pod
metadata:
  name: lector-pvc
spec:
  restartPolicy: Never
  containers:
    - name: reader
      image: alpine:3.20
      command: ["cat", "/mnt/datos/registro.txt"]
      volumeMounts:
        - name: almacenamiento
          mountPath: /mnt/datos
  volumes:
    - name: almacenamiento
      persistentVolumeClaim:
        claimName: datos-persistentes
EOF

kubectl apply -f lector-pvc.yaml
sleep 4
kubectl logs lector-pvc
kubectl delete -f lector-pvc.yaml -f pvc-y-pod.yaml --ignore-not-found
```

> **Salida esperada:** El `PVC` entra en estado `Bound` y el segundo Pod `lector-pvc` imprime `dato-sobrevive-al-reinicio` demostrando que el almacenamiento sobrevivió tras borrar el Pod escritor.

> **Trampa común:** Escalar un `Deployment` a 3 réplicas apuntando todas al **mismo `PVC` `ReadWriteOnce`** mientras intentan caer en distintos nodos: el segundo y tercer Pod quedarán atrapados en `ContainerCreating` con `Multi-Attach error for volume`. Para varias réplicas con discos individuales se usa `StatefulSet` con `volumeClaimTemplates`.

> **Si algo falla:**
> - **El `PVC` queda en `Pending` indefinidamente:** Algunas `StorageClass` (como `WaitForFirstConsumer`) esperan a que exista un Pod usando el `PVC` para elegir la zona de disponibilidad antes de crear el disco; aplica el Pod primero y comprueba de nuevo con `kubectl describe pvc`.

> **Dudas frecuentes:**
> - *¿Qué ruta de montaje nunca debería usar un `PVC` si no quiero bloquear binarios de la imagen?* Monta siempre el PVC en un subdirectorio de datos dedicado (`/var/lib/postgresql/data` o `/app/data`), nunca encima de `/` ni `/app` donde vive tu código.

#### Ejercicio verificable 2
Si una `StorageClass` tiene `volumeBindingMode: WaitForFirstConsumer`, ¿cuándo pasa el `PersistentVolumeClaim` de estado `Pending` a `Bound`?

**Respuesta esperada:** Cuando se programa (schedule) el primer Pod que solicita y monta ese PVC
</details>

### Tema 3: Cargas con estado y tareas: StatefulSets, DaemonSets, Jobs y CronJobs · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- elegir correctamente entre **Deployment**, **StatefulSet**, **DaemonSet**, **Job** y **CronJob** según la naturaleza de la carga;
- explicar las tres garantías únicas de un **`StatefulSet`** (identidad de red estable `pod-0`, arranque ordenado y almacenamiento propio por réplica vía `volumeClaimTemplates`);
- ejecutar tareas puntuales (`Job`) y programadas (`CronJob`) que terminan con código `0` sin reiniciarse en bucle.

> **Antes de seguir:** No toda carga en Kubernetes es un servidor web intercambiable; intentar meter una base de datos en clúster, un recolector de logs por nodo o un script nocturno dentro de un `Deployment` genera errores inmediatos.

> **Problema real:** Despliegas un script de migración SQL dentro de un `Deployment`: el script ejecuta la migración en 3 segundos, termina limpio con código `0`... y Kubernetes piensa que se cayó, lo reinicia una y otra vez en `CrashLoopBackOff` intentando correr la migración mil veces al día.

> **Modelo mental:** Cada controlador de Kubernetes tiene un trabajo específico:
> - **`Deployment`:** Trabajadores idénticos e intercambiables (APIs HTTP, frontends).
> - **`StatefulSet`:** Especialistas numerados con escritorio propio (`db-0`, `db-1`, `db-2`), dirección DNS individual (`db-0.db-headless`) y disco privado exclusivo para cada uno (`volumeClaimTemplates`).
> - **`DaemonSet`:** Un agente fijo instalado obligatoriamente en **cada nodo físico** del clúster (recolector de logs Promtail, monitoreo de nodo, proxy de red).
> - **`Job` / `CronJob`:** Mensajero de un solo recado (o recado periódico con horario cron) que al terminar con éxito se queda quieto en `Completed` sin volver a lanzarse.

#### Cómo funciona

```mermaid
flowchart TD
  App["¿Qué tipo de carga ejecutas?"] -->|"API sin estado"| Dep["Deployment (réplicas intercambiables)"]
  App -->|"BD / Kafka / ZooKeeper"| SS["StatefulSet (pod-0, pod-1 + PVC único por réplica)"]
  App -->|"1 por cada nodo"| DS["DaemonSet (logs / métricas / CNI)"]
  App -->|"Tarea finita / horario"| Job["Job / CronJob (Completed al salir con 0)"]
```

1. **Identidad de `StatefulSet`:** Necesita un Service sin IP virtual (**Headless Service** con `clusterIP: None`) para crear registros DNS directos por réplica (`db-0.db-svc...`).
2. **`DaemonSet` sin `replicas`:** No defines cuántas copias quieres; Kubernetes coloca automáticamente 1 copia en cada nodo compatible del clúster (y si añades un nodo nuevo, nace allí solo).
3. **`Job` con `backoffLimit`:** Si la tarea falla temporalmente, la reintenta hasta `backoffLimit` veces antes de marcarla fallida.

#### Glosario del tema
- **StatefulSet:** Controlador para aplicaciones con estado que garantiza identidad de red estable, orden secuencial de creación/eliminación y un `PVC` independiente por cada réplica.
- **DaemonSet / Job:** El `DaemonSet` asegura que exactamente una copia de un Pod corre en cada nodo; el `Job` ejecuta uno o más Pods hasta que completan exitosamente su trabajo y se detienen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m3` · Archivo/entorno terminal en `~/labs/kubernetes/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kubernetes/m3` · Ejecución: `mkdir -p ~/k8s-lab-m3/cargas && cd ~/k8s-lab-m3/cargas`.

Ejecuta un **`Job`** verificable que realiza un cálculo y queda en estado `Completed`, junto a un **`CronJob`** de demostración con política de retención limpia:

```bash
mkdir -p ~/k8s-lab-m3/cargas && cd ~/k8s-lab-m3/cargas
cat <<'EOF' > job-y-cron.yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: migracion-demo
spec:
  backoffLimit: 2
  template:
    spec:
      restartPolicy: OnFailure
      containers:
        - name: tarea
          image: alpine:3.20
          command: ["sh", "-c", "echo 'Ejecutando migracion SQL simulada... OK'"]
---
apiVersion: batch/v1
kind: CronJob
metadata:
  name: limpieza-nocturna
spec:
  schedule: "*/5 * * * *"
  successfulJobsHistoryLimit: 2
  failedJobsHistoryLimit: 1
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: cleaner
              image: alpine:3.20
              command: ["sh", "-c", "date; echo 'Limpieza ejecutada'"]
EOF

kubectl apply -f job-y-cron.yaml
kubectl wait --for=condition=complete job/migracion-demo --timeout=45s
kubectl get jobs,cronjobs
kubectl logs job/migracion-demo
kubectl delete -f job-y-cron.yaml
```

> **Salida esperada:** `job/migracion-demo` alcanza `1/1 COMPLETIONS`, su Pod figura en estado `Completed` (no `CrashLoopBackOff`), y `kubectl logs job/migracion-demo` imprime el mensaje de éxito.

> **Trampa común:** Escribir un `Job` o `CronJob` con `restartPolicy: Always` (que es el valor por defecto en Pods normales): Kubernetes lo rechaza de inmediato porque un Job debe poder finalizar con `OnFailure` o `Never`.

> **Si algo falla:**
> - **Un `CronJob` olvidado acumula cientos de Pods `Completed` viejos en el clúster:** Configura siempre `successfulJobsHistoryLimit` y `failedJobsHistoryLimit` (por defecto `3` y `1`, o `ttlSecondsAfterFinished` en el Job).

> **Dudas frecuentes:**
> - *¿Qué hace `concurrencyPolicy: Forbid` en un `CronJob`?* Impide lanzar una nueva ejecución programada si la ejecución del turno anterior todavía sigue corriendo, evitando solapamientos peligrosos en backups o facturación.

#### Ejercicio verificable 3
Si despliegas un agente recolector de métricas de hardware que debe correr obligatoriamente con exactamente una instancia en cada nodo Worker del clúster, ¿qué controlador de Kubernetes debes utilizar?

**Respuesta esperada:** DaemonSet
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo validando cada pieza de configuración y almacenamiento:
1. Comprueba inyección de un `ConfigMap` y un `Secret` dentro de un Namespace dedicado y su limpieza en bloque con `kubectl delete namespace`.
2. Valida persistencia real escribiendo un archivo en un `PVC` desde un Pod y leyéndolo intacto desde otro Pod nuevo.
3. Ejecuta un `Job` hasta estado `Completed` verificando `restartPolicy: OnFailure`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Aplicación desacoplada por Namespace con ConfigMap, Secret, almacenamiento PVC persistente y Job* en `~/labs/kubernetes/m3`. En el [Módulo 4: Scheduling y QoS](/curso/kubernetes/4) tomarás exactamente esta base para construir **Scheduling, requests/limits, calidad de servicio y afinidad**.
