# Módulo 1: ReplicaSets, Deployments y actualizaciones sin caída

> **Tu punto de partida real:** Ya sabes lanzar e inspeccionar un Pod individual, pero si ese Pod se cae o borras su nodo, muere para siempre porque nadie lo vigila. Aquí descubres la jerarquía real de producción (**Deployment -> ReplicaSet -> Pods**), despliegas actualizaciones progresivas sin cortar el servicio (**RollingUpdate + rollback**) y proteges tus aplicaciones con **probes** de arranque, disponibilidad y salud.

> **De dónde venimos:** En el [Módulo 0: Clúster y primer Pod](/curso/kubernetes/0) cerraste *Clúster local operativo y primer Pod YAML inspeccionado en vivo con logs y exec*. Ahora abres `~/labs/kubernetes/m1` dentro del proyecto **Tienda Aurora en Kubernetes** para dar el siguiente paso lógico: **ReplicaSets, Deployments y actualizaciones sin caída**.

## Aprende construyendo

### Tema 1: Por qué un Pod desnudo no basta: `ReplicaSet` y `Deployment` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar la relación jerárquica entre **Deployment**, **ReplicaSet** y **Pod** mediante etiquetas y selectores (`matchLabels`);
- comprobar en vivo la **autoreparación (*self-healing*)** al eliminar un Pod gestionado;
- escalar réplicas horizontalmente en segundos de forma declarativa o imperativa (`kubectl scale`).

> **Antes de seguir:** En Kubernetes los Pods se tratan como **efímeros y desechables** (como ganado, no como mascotas con nombre único): cuando un Pod enferma, se destruye y nace otro nuevo en su lugar.

> **Problema real:** Lanzaste un único Pod `api-web` directamente con `kind: Pod`. Un parche de kernel reinicia el nodo físico donde corría ese Pod: como no hay ningún controlador encima vigilándolo, el Pod desaparece del clúster y tu web queda caída indefinidamente.

> **Modelo mental:** Piensa en tres niveles de mando en una empresa:
> - El **Pod** es el trabajador haciendo la tarea concreta.
> - El **ReplicaSet** es el jefe de turno que tiene una única orden estricta: *"mira cuántas personas llevan la etiqueta `app=web`; si pedí 3 y solo hay 2, contrata 1 más al instante; si sobran, despide"*.
> - El **Deployment** es el director de operaciones encima del ReplicaSet: sabe crear un ReplicaSet nuevo para la versión `v2`, mover trabajadores poco a poco desde el ReplicaSet `v1` al `v2` y guardar el historial por si hay que dar marcha atrás.

#### Cómo funciona

```mermaid
flowchart LR
  Dep["Deployment web (replicas: 3, image: v1)"] -->|"Crea y gobierna"| RS["ReplicaSet web-abc12"]
  RS -->|"matchLabels: app=web"| P1["Pod web-1"]
  RS --> P2["Pod web-2"]
  RS --> P3["Pod web-3"]
  P2 -.->|"Se borra o cae"| RS
  RS -.->|"Autorepara al instante"| P4["Nuevo Pod web-4"]
```

1. **Selectores obligatorios (`matchLabels`):** El campo `spec.selector.matchLabels` del Deployment debe coincidir exactamente con `spec.template.metadata.labels` de la plantilla del Pod.
2. **Autoreparación inmediata:** Si borras manualmente un Pod (`kubectl delete pod ...`), el ReplicaSet detecta que `actual (2) < deseado (3)` y crea un reemplazo antes de que termines de parpadear.
3. **Escalado sin fricción:** Cambiar `replicas: 3` a `replicas: 5` en el YAML y aplicar genera dos Pods nuevos con la misma plantilla automáticamente.

#### Glosario del tema
- **ReplicaSet:** Controlador que garantiza en todo momento que un número exacto de Pods idénticos que coinciden con un selector de etiquetas estén ejecutándose.
- **Deployment:** Controlador de alto nivel que gestiona ReplicaSets para habilitar despliegues declarativos, actualizaciones progresivas (*RollingUpdate*) y reversiones (*rollback*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m1` · Archivo/entorno terminal en `~/labs/kubernetes/m1` · Estado previo: arrancas limpio en `~/labs/kubernetes/m1` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/k8s-lab-m1 && cd ~/k8s-lab-m1`.

Despliega un `Deployment` con 3 réplicas de Nginx, elimina uno de sus Pods a mano para observar la autoreparación automática del `ReplicaSet` y luego escala a 4 réplicas:

```bash
mkdir -p ~/k8s-lab-m1 && cd ~/k8s-lab-m1
cat <<'EOF' > deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-demo
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web-demo
  template:
    metadata:
      labels:
        app: web-demo
    spec:
      containers:
        - name: nginx
          image: nginx:1.26-alpine
          ports:
            - containerPort: 80
EOF

kubectl apply -f deployment.yaml
kubectl rollout status deployment/web-demo
kubectl get rs,pods -l app=web-demo

# Borra el primer Pod manualmente y observa cómo el ReplicaSet crea uno nuevo
PRIMER_POD=$(kubectl get pods -l app=web-demo -o jsonpath='{.items[0].metadata.name}')
kubectl delete pod "$PRIMER_POD"
kubectl get pods -l app=web-demo

# Escala a 4 réplicas
kubectl scale deployment/web-demo --replicas=4
kubectl get pods -l app=web-demo
```

> **Salida esperada:** Verás un `ReplicaSet` `web-demo-...` con `DESIRED 3, CURRENT 3, READY 3`; al borrar `$PRIMER_POD`, de inmediato nace un reemplazo con `AGE` de unos segundos; tras `scale`, habrá 4 Pods corriendo.

> **Trampa común:** Editar manualmente las etiquetas (`labels`) de un Pod vivo para "sacarlo de servicio": en realidad al quitarle la etiqueta `app=web-demo`, el ReplicaSet piensa que falta un Pod y **crea uno nuevo** adicional mientras el viejo queda huérfano consumiendo RAM.

> **Si algo falla:**
> - **Error `selector does not match template labels`:** Revisa que las claves y valores bajo `spec.selector.matchLabels` estén presentes idénticas en `spec.template.metadata.labels`.

> **Dudas frecuentes:**
> - *¿Si uso `kubectl scale` temporalmente, qué pasa la próxima vez que haga `kubectl apply -f deployment.yaml`?* El archivo YAML sigue diciendo `replicas: 3`, así que `apply` devolverá el clúster a 3. Por eso en GitOps todos los cambios permanentes deben quedar reflejados en el YAML.

#### Ejercicio verificable 1
¿Por qué nunca debes crear directamente objetos `kind: ReplicaSet` sueltos sino `kind: Deployment` en aplicaciones web sin estado?

**Respuesta esperada:** Porque Deployment gestiona las actualizaciones progresivas (RollingUpdate) e historial de rollbacks creando y alternando ReplicaSets automáticamente
</details>

### Tema 2: `RollingUpdate`, `maxSurge`, `maxUnavailable` y rollback instantáneo · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- configurar la estrategia **`RollingUpdate`** ajustando `maxSurge` y `maxUnavailable` para controlar el ritmo y el coste de cada despliegue;
- inspeccionar el progreso e historial de revisiones con `kubectl rollout status` y `kubectl rollout history`;
- revertir una versión defectuosa en segundos con `kubectl rollout undo`.

> **Antes de seguir:** Actualizar una aplicación en producción no significa apagar los 3 servidores viejos a la vez y dejar 30 segundos sin servicio a los usuarios; Kubernetes intercambia las réplicas por tandas controladas.

> **Problema real:** Despliegas la versión `v2` de tu API que contiene un error grave en la ruta de login. Sin estrategia gradual ni historial guardado, el despliegue tumba todas las réplicas viejas antes de verificar las nuevas y deja a los usuarios sin acceso mientras buscas cómo recompilar `v1` desde cero.

> **Modelo mental:** Un **RollingUpdate** funciona como renovar los vagones de un tren sin vaciar la estación:
> - **`maxSurge: 1`** indica cuántos vagones extra temporales pueden coexistir por encima de tu capacidad deseada mientras cambias versiones (con 3 réplicas y `maxSurge: 1`, subes primero 1 vagón `v2`, llegando temporalmente a 4).
> - **`maxUnavailable: 0`** ordena no retirar **ningún** vagón `v1` sano hasta que el nuevo `v2` haya confirmado que está listo para recibir pasajeros (**cero caída**).
> - Además, el Deployment conserva el viejo **ReplicaSet `v1` en `0` réplicas**: hacer **`rollout undo`** simplemente vuelve a subir `v1` en segundos sin volver a compilar nada.

#### Cómo funciona

```mermaid
flowchart LR
  V1["ReplicaSet v1 (3 Pods activos)"] -->|"maxSurge=1 maxUnavailable=0"| Mid["V1: 2 Pods + V2: 2 Pods (transición)"]
  Mid -->|"V2 pasa Readiness"| V2["ReplicaSet v2 (3 Pods) + V1 guardado en 0"]
  V2 -->|"Fallo detectado -> rollout undo"| Back["Vuelve a ReplicaSet v1 en segundos"]
```

1. **Cero indisponibilidad (`maxUnavailable: 0`):** Garantiza que el 100 % de la capacidad esperada permanezca atendiendo tráfico durante toda la ventana de despliegue.
2. **Anotación del cambio (`--record` o `kubernetes.io/change-cause`):** Etiqueta cada revisión para saber exactamente qué commit o versión produjo cada número de revisión en `rollout history`.
3. **Rollback instantáneo:** `kubectl rollout undo deployment/web-demo` restaura al instante el ReplicaSet anterior ya descargado.

#### Glosario del tema
- **`RollingUpdate`:** Estrategia de actualización por defecto de un Deployment que reemplaza Pods antiguos por nuevos gradualmente según `maxSurge` y `maxUnavailable`.
- **`maxUnavailable: 0`:** Regla que prohíbe reducir el número de Pods listos por debajo del `replicas` deseado durante una actualización.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m1` · Archivo/entorno terminal en `~/labs/kubernetes/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kubernetes/m1` · Ejecución: `cd ~/k8s-lab-m1`.

Configura `strategy: RollingUpdate` explícito en tu `Deployment`, actualiza a `nginx:1.27-alpine`, observa los dos ReplicaSets en `rollout history` y revierte con `rollout undo`:

```bash
cd ~/k8s-lab-m1
cat <<'EOF' > deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-demo
  annotations:
    kubernetes.io/change-cause: "Despliegue inicial nginx 1.26-alpine"
spec:
  replicas: 3
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: web-demo
  template:
    metadata:
      labels:
        app: web-demo
    spec:
      containers:
        - name: nginx
          image: nginx:1.26-alpine
          ports:
            - containerPort: 80
EOF

kubectl apply -f deployment.yaml
kubectl set image deployment/web-demo nginx=nginx:1.27-alpine
kubectl annotate deployment/web-demo kubernetes.io/change-cause="Actualizacion a nginx 1.27-alpine" --overwrite
kubectl rollout status deployment/web-demo
kubectl rollout history deployment/web-demo

# Revierte a la versión previa
kubectl rollout undo deployment/web-demo
kubectl rollout status deployment/web-demo
kubectl get rs -l app=web-demo
```

> **Salida esperada:** `rollout history` lista revisiones `1` y `2`; tras `rollout undo`, el Pod vuelve a usar `nginx:1.26-alpine` y `kubectl get rs` muestra el ReplicaSet antiguo otra vez con `3` réplicas y el de `1.27` en `0`.

> **Trampa común:** Usar la etiqueta mutable `:latest` en tus Deployments: si publicas una imagen nueva con el mismo tag `:latest`, aplicar el mismo YAML no cambia el campo `image:` del Deployment y Kubernetes no lanza ningún rollout; peor aún, el rollback tampoco vuelve atrás porque `:latest` ya fue sobrescrito en el registro. Usa siempre tags semánticos inmutables (`:1.2.3`) o digests `@sha256:...`.

> **Si algo falla:**
> - **El rollout queda bloqueado (`Waiting for deployment rollout to finish: 1 old replicas are pending termination`):** El nuevo Pod no logra llegar a `Ready` (imagen mala o probe fallando); gracias a `maxUnavailable: 0` tus réplicas antiguas siguen atendiendo usuarios sin caída mientras ejecutas `kubectl rollout undo`.

> **Dudas frecuentes:**
> - *¿Cuándo usar `strategy: type: Recreate` en vez de `RollingUpdate`?* Solo cuando dos versiones no pueden convivir a la vez (por ejemplo una base de datos o proceso exclusivo que bloquea un mismo archivo en disco ReadWriteOnce).

#### Ejercicio verificable 2
Si configuras un Deployment con `replicas: 4`, `maxSurge: 1` y `maxUnavailable: 0`, ¿cuántos Pods totales (entre antiguos y nuevos) pueden llegar a existir como máximo simultáneamente durante la actualización?

**Respuesta esperada:** 5
</details>

### Tema 3: Probes de `startup`, `readiness` y `liveness` para tráfico seguro · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente qué decide **`readinessProbe`** (recibir tráfico) frente a **`livenessProbe`** (reiniciar contenedor) y **`startupProbe`** (arranque lento);
- configurar sondas HTTP (`httpGet`), TCP (`tcpSocket`) o comando (`exec`) con `initialDelaySeconds`, `periodSeconds` y `failureThreshold`;
- evitar reinicios en bucle destructivos causados por una `livenessProbe` mal configurada.

> **Antes de seguir:** Que un proceso PID 1 no haya cerrado todavía no significa que ya pueda atender peticiones HTTP ni que no esté bloqueado en un *deadlock* interno.

> **Problema real:** Una API Java tarda 25 segundos en calentar la JVM y conectar a PostgreSQL antes de abrir el puerto 8080. Al hacer un despliegue sin `readinessProbe`, Kubernetes da por bueno el contenedor al segundo 1 porque el proceso arrancó, le manda tráfico de clientes inmediatamente y los usuarios reciben errores `502 Bad Gateway` durante 24 segundos en cada rollout.

> **Modelo mental:** Las tres sondas actúan como tres controles médicos distintos en un restaurante:
> - **`startupProbe`** pregunta durante la apertura: *"¿Ya terminaste de encender los fogones?"* (mientras no responda bien, ni `readiness` ni `liveness` molestan).
> - **`readinessProbe`** pregunta cada pocos segundos: *"¿Tienes mesa libre ahora mismo para recibir clientes nuevos?"* Si falla, Kubernetes **saca al Pod del balanceador (Service)** sin matarlo para darle aire a que se recupere.
> - **`livenessProbe`** pregunta: *"¿Sigues consciente y respondiendo o estás en coma?"* Si falla repetidamente, **reinicia el contenedor** para destrabarlo.

#### Cómo funciona

```mermaid
flowchart LR
  Start["Contenedor arranca"] --> SP["startupProbe (protege arranques lentos)"]
  SP -->|"OK por primera vez"| Both["Activa readinessProbe y livenessProbe"]
  Both -->|"readiness falla"| NoTraffic["Quita IP de Endpoints (no mata Pod)"]
  Both -->|"liveness falla N veces"| Restart["kubelet reinicia el contenedor"]
```

1. **Regla de oro de `readinessProbe`:** Si tu API necesita leer la base de datos para trabajar, puedes chequear `/health/ready`; cuando falle, deja de recibir tráfico temporalmente hasta recuperarse.
2. **Regla de oro de `livenessProbe`:** Debe comprobar **exclusivamente** que el propio proceso no está colgado (`/health/live` ligero en memoria). **Nunca** hagas que `livenessProbe` consulte a la base de datos externa, porque si la DB cae 10 segundos reiniciarías en cascada todos los Pods de tu aplicación.
3. **Respaldo de `startupProbe`:** Sustituye los `initialDelaySeconds` enormes; permite un máximo de `failureThreshold * periodSeconds` durante el arranque inicial sin sacrificar detección rápida después.

#### Glosario del tema
- **`readinessProbe`:** Sonda periódica que determina si un Pod está preparado para recibir tráfico de un Service; cuando falla, su IP se retira de los Endpoints sin reiniciar el contenedor.
- **`livenessProbe`:** Sonda periódica que verifica si un contenedor sigue vivo y sin bloqueos internos; al fallar `failureThreshold` veces seguidas, `kubelet` reinicia el contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m1` · Archivo/entorno terminal en `~/labs/kubernetes/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kubernetes/m1` · Ejecución: `cd ~/k8s-lab-m1`.

Añade sondas reales `startupProbe`, `readinessProbe` y `livenessProbe` al Deployment de Nginx, aplica el cambio y comprueba en `kubectl describe pod` cómo Kubernetes las evalúa (luego limpia el laboratorio):

```bash
cd ~/k8s-lab-m1
cat <<'EOF' > deployment-probes.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-demo
spec:
  replicas: 2
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: web-demo
  template:
    metadata:
      labels:
        app: web-demo
    spec:
      containers:
        - name: nginx
          image: nginx:1.26-alpine
          ports:
            - containerPort: 80
          startupProbe:
            httpGet:
              path: /
              port: 80
            periodSeconds: 2
            failureThreshold: 15
          readinessProbe:
            httpGet:
              path: /
              port: 80
            periodSeconds: 5
            failureThreshold: 2
          livenessProbe:
            httpGet:
              path: /
              port: 80
            periodSeconds: 10
            failureThreshold: 3
EOF

kubectl apply -f deployment-probes.yaml
kubectl rollout status deployment/web-demo
POD=$(kubectl get pods -l app=web-demo -o jsonpath='{.items[0].metadata.name}')
kubectl describe pod "$POD" | grep -E "Liveness:|Readiness:|Startup:"
kubectl delete -f deployment-probes.yaml
```

> **Salida esperada:** `grep` muestra las tres líneas `Startup:`, `Readiness:` y `Liveness:` activas con sus parámetros (`delay=0s timeout=1s period=...`); ambos Pods pasan a `1/1 Running` sin cortes.

> **Trampa común:** Poner la comprobación de la base de datos o de Redis dentro de `livenessProbe`: una caída breve de la base de datos provoca que Kubernetes mate y reinicie todos tus Pods de backend a la vez, empeorando la recuperación (*thundering herd*).

> **Si algo falla:**
> - **El Pod entra en `CrashLoopBackOff` con `Liveness probe failed: HTTP probe failed with statuscode: 404`:** La ruta declarada en `path:` no existe o responde `404`/`500`; verifica con `kubectl port-forward` o `exec` qué ruta devuelve exactamente `200 OK`.

> **Dudas frecuentes:**
> - *¿Qué ocurre si configuro solo `livenessProbe` pero omito `readinessProbe`?* Durante un rollout, Kubernetes asumirá que el contenedor está listo para recibir tráfico desde el instante cero en que arranca el proceso. Para tráfico HTTP seguro usa siempre `readinessProbe`.

#### Ejercicio verificable 3
Si tu base de datos sufre un corte temporal de 15 segundos, ¿qué sonda debería fallar para sacar temporalmente de rotación a los Pods afectados sin reiniciarlos innecesariamente?

**Respuesta esperada:** readinessProbe
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Verifica la resiliencia real de tus Deployments:
1. Confirma que al borrar un Pod perteneciente a un Deployment, su ReplicaSet lo reemplaza automáticamente manteniendo el conteo deseado.
2. Ejecuta una actualización de imagen con `maxUnavailable: 0` y revierte con `kubectl rollout undo`.
3. Inspecciona con `kubectl describe pod` la configuración activa de `startupProbe`, `readinessProbe` y `livenessProbe`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Deployment con 3 réplicas, probes configurados y rollback probado sin corte de servicio* en `~/labs/kubernetes/m1`. En el [Módulo 2: Services e Ingress](/curso/kubernetes/2) tomarás exactamente esta base para construir **Redes en Kubernetes: Services, CoreDNS e Ingress**.
