# Módulo 1: Kubernetes avanzado — Helm e Ingress


## Aprende construyendo


### Tema 1: Helm charts y values · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Estructurar un Helm chart mínimo con `Chart.yaml`, `values.yaml` y plantillas parametrizadas en `templates/`.
- Previsualizar el YAML final renderizado con `helm template` antes de tocar un clúster.
- Instalar y actualizar un *release* con `helm install` y `helm upgrade` sobreescribiendo valores por entorno sin duplicar manifiestos.

> **Problema real:** Un equipo mantiene tres carpetas casi idénticas de manifiestos YAML (`dev/`, `staging/`, `prod/`). Al añadir una variable de entorno nueva a la API, alguien actualiza `dev/` y `staging/` pero olvida `prod/`, provocando un fallo en producción por configuración divergente (*configuration drift*).

> **Modelo mental:** Helm funciona como un **gestor de paquetes y motor de plantillas** para Kubernetes. El **Chart** es la receta genérica con huecos (`{{ .Values.* }}`), el archivo **`values.yaml`** (o `--set`) aporta los ingredientes específicos de cada entorno, y el **Release** es la instancia concreta instalada y versionada en el clúster.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    C["mi-chart/"] --> F1["Chart.yaml (metadatos)"]
    C --> F2["values.yaml: replicas 3, image tag 1.0"]
    C --> F3["templates/deployment.yaml (usa &#123;&#123; .Values.replicaCount &#125;&#125;)"]
    C -->|se instala con| H["helm install mi-api ./mi-chart --set replicaCount=5"]
```

A partir de la carpeta `mi-chart/`, Helm lee los metadatos de `Chart.yaml`, carga `values.yaml` y fusiona las sobrescrituras del entorno (`-f` o `--set replicaCount=5`) al ejecutar `helm install` o `helm upgrade`. Luego renderiza las expresiones `{{ .Values.replicaCount }}` de `templates/deployment.yaml` (inspeccionables antes con `helm template`) y registra un **release** versionado en el clúster. Así reutilizas una sola receta parametrizada entre dev, staging y prod sin duplicar YAML ni sufrir *configuration drift*.

#### Glosario del tema

- **Chart:** Paquete de archivos (`Chart.yaml`, `values.yaml`, `templates/`) que describe un conjunto relacionado de recursos de Kubernetes parametrizables.
- **Values (`values.yaml`):** Archivo de configuración por defecto que alimenta las plantillas Go de un chart; puede sobreescribirse por entorno con `-f values-prod.yaml` o `--set`.
- **Release:** Instalación específica y versionada de un chart dentro de un clúster, que permite hacer `helm upgrade` y `helm rollback` de todos sus recursos como una unidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo7/helm-chart/templates
cd academia-devops/src/modulo7/helm-chart
```

Crea el archivo `Chart.yaml`:

```yaml
apiVersion: v2
name: mi-api
version: 0.1.0
```

Crea el archivo `values.yaml`:

```yaml
replicaCount: 1
image: node:22-alpine
```

Crea el archivo `templates/deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mi-api
spec:
  replicas: {{ .Values.replicaCount }}
  selector: { matchLabels: { app: mi-api } }
  template:
    metadata: { labels: { app: mi-api } }
    spec:
      containers:
        - name: mi-api
          image: {{ .Values.image }}
          command: ["node", "-e", "require('http').createServer((q,r)=>r.end('ok')).listen(3000)"]
```

```bash
helm template mi-api . | grep -A1 "kind: Deployment"
```

```bash
kind create cluster --name helm-demo 2>/dev/null || true
helm install mi-api . --set replicaCount=3
kubectl get deployment mi-api -o jsonpath='{.spec.replicas}'
echo
helm upgrade mi-api . --set replicaCount=5
kubectl get deployment mi-api -o jsonpath='{.spec.replicas}'
```

> **Trampa común:** Encadenar decenas de banderas `--set` en scripts de despliegue en lugar de versionar archivos `values-staging.yaml` / `values-prod.yaml` con `-f`, o mezclar ediciones manuales con `kubectl edit` sobre un release gestionado por Helm, lo que causa que el siguiente `helm upgrade` sobreescriba o falle por divergencia de estado.

#### Ejercicio verificable 1
Si ejecutas `helm template mi-api .` sin pasar `--set`, ¿qué valor de `replicas` aparece en el manifiesto renderizado, y qué valor devuelve `kubectl get deployment mi-api -o jsonpath='{.spec.replicas}'` tras el `helm upgrade`?

**Respuesta esperada:** `helm template mi-api .` renderiza `replicas: 1` (el valor definido en `values.yaml`). Después de `helm upgrade mi-api . --set replicaCount=5`, el Deployment queda con `5` réplicas.

</details>

### Tema 2: Ingress Controllers y reglas de enrutamiento · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Enrutar tráfico HTTP/HTTPS hacia múltiples Services internos usando reglas de host y ruta en un único recurso `Ingress`.
- Distinguir el recurso declarativo `Ingress` (las reglas) del *Ingress Controller* (el proxy inverso que las aplica en ejecución).
- Inspeccionar con `kubectl describe ingress` cómo se mapean dominios, rutas y backends hacia los Services correspondientes.

> **Problema real:** Una organización expone 18 microservicios usando `type: LoadBalancer` en cada Service de su clúster en la nube. Cada LoadBalancer aprovisiona una IP pública y un balanceador facturable independiente, multiplicando el costo mensual y obligando a gestionar 18 certificados TLS por separado.

> **Modelo mental:** Un **Ingress** es el enrutador HTTP de capa 7 a la entrada del clúster. En lugar de abrir una puerta externa por cada microservicio, un único **Ingress Controller** (como NGINX, Traefik o Envoy) recibe todo el tráfico en un solo punto, lee la cabecera `Host` y la ruta URL, termina TLS y reenvía cada petición al Service interno correcto.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    I["Internet"] --> IC["Ingress Controller (único punto de entrada externo)"]
    IC -->|"host: api.miapp.com"| S1["Service &quot;mi-api&quot;"]
    IC -->|"host: admin.miapp.com"| S2["Service &quot;mi-admin&quot;"]
    IC -->|"path: /docs"| S3["Service &quot;documentacion&quot;"]
```

1. Todo el tráfico HTTP/HTTPS desde Internet entra por un solo punto de entrada externo: el **Ingress Controller** (NGINX, Traefik o Envoy), centralizando además la terminación TLS.
2. El proxy compara la cabecera `Host` (`api.miapp.com`, `admin.miapp.com`) y la ruta URL (`path: /docs` según `pathType`) contra las reglas del objeto `networking.k8s.io/v1` `Ingress`.
3. Cada petición se reenvía al `Service` interno exacto (`mi-api`, `mi-admin` o `documentacion`), evitando aprovisionar y pagar un `LoadBalancer` y certificado separado por cada microservicio.

#### Glosario del tema

- **Ingress:** Objeto de la API `networking.k8s.io/v1` que declara reglas de enrutamiento HTTP/HTTPS (por host, ruta y TLS) hacia Services internos.
- **Ingress Controller:** Controlador y proxy inverso (NGINX, Traefik, HAProxy, etc.) desplegado en el clúster que vigila los objetos `Ingress` y traduce sus reglas en configuración de red real.
- **`pathType` (`Prefix` vs `Exact`):** Estrategia de coincidencia de rutas; `Prefix` coincide por prefijo de segmentos de URL (`/api` coincide con `/api/v1`), mientras que `Exact` exige coincidencia literal exacta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo7/ingress && cd academia-devops/src/modulo7/ingress
kubectl create deployment api --image=node:22-alpine -- node -e "require('http').createServer((q,r)=>r.end('soy la API')).listen(3000)"
kubectl expose deployment api --port=80 --target-port=3000
kubectl create deployment admin --image=node:22-alpine -- node -e "require('http').createServer((q,r)=>r.end('soy ADMIN')).listen(3000)"
kubectl expose deployment admin --port=80 --target-port=3000
```

Crea el archivo `ingress.yaml`:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: mi-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  rules:
    - host: api.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend: { service: { name: api, port: { number: 80 } } }
    - host: admin.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend: { service: { name: admin, port: { number: 80 } } }
```

```bash
kubectl apply -f ingress.yaml
kubectl get ingress mi-ingress
```

```bash
kubectl describe ingress mi-ingress | grep -A6 Rules
```

> **Trampa común:** Omitir `spec.ingressClassName` cuando el clúster tiene varios Ingress Controllers (o ninguno marcado como default), o usar anotaciones específicas de NGINX (`nginx.ingress.kubernetes.io/...`) en un clúster que ejecuta Traefik: el objeto `Ingress` se crea sin error, pero las anotaciones se ignoran silenciosamente.

#### Ejercicio verificable 2
En `ingress.yaml`, ¿qué Service y puerto reciben una petición enviada con cabecera `Host: admin.local`, y qué ocurre si en el clúster no hay ningún Ingress Controller desplegado?

**Respuesta esperada:** La petición se enruta al Service `admin` en el puerto `80` (que a su vez reenvía al puerto `3000` del contenedor). Si no hay Ingress Controller en el clúster, el objeto `Ingress` se guarda en `etcd` pero nunca recibe dirección ni enruta tráfico alguno.

</details>

### Tema 3: HorizontalPodAutoscaler · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Configurar un `HorizontalPodAutoscaler` (HPA) con métrica objetivo de CPU y límites explícitos de réplicas mínimas y máximas.
- Explicar por qué un HPA requiere tanto `metrics-server` en el clúster como `resources.requests` definidos en los contenedores del Deployment.
- Verificar el estado de las métricas observadas y los límites de escalado con `kubectl get hpa` y `kubectl describe hpa`.

> **Problema real:** Un comercio electrónico lanza una campaña flash con 2 réplicas fijas de su API de checkout. En tres minutos la CPU llega al 100 %, las peticiones se encolan y el checkout colapsa; cuando intentan añadir un HPA de urgencia, el autoscaler muestra `<unknown>/70%` porque el Deployment nunca definió `resources.requests.cpu`.

> **Modelo mental:** Un **HPA** es un bucle de control que cada 15 segundos consulta el uso real de recursos (vía `metrics-server`), lo compara contra el `request` declarado del Pod y ajusta `spec.replicas` del Deployment proporcionalmente: `réplicasDeseadas = ceil(réplicasActuales * (usoActual / objetivo))`, siempre acotado entre `minReplicas` y `maxReplicas`.

#### LA ANALOGÍA
**Conceptos clave:** HorizontalPodAutoscaler (HPA), métrica objetivo, escalado automático de réplicas, mínimo y máximo.

Un HPA ajusta el número de réplicas de un Deployment según una métrica observada, típicamente CPU. `kubectl autoscale deployment mi-api --cpu-percent=70 --min=2 --max=10` es el comando que mantiene el uso promedio alrededor del 70%, incrementando réplicas si se supera (hasta 10) y reduciendo si cae por debajo (hasta un mínimo de 2): `--cpu-percent` es la bandera que fija el umbral objetivo, y `--min`/`--max` son las banderas que fijan el rango de réplicas permitido. Depende de `metrics-server` instalado en el clúster; sin él, el HPA no tiene datos para decidir.

**Analogía:** un HPA es como un sistema automático de contratación temporal para un restaurante: si el número de comensales supera cierto umbral, contrata más meseros hasta un máximo razonable; si se vacía, reduce personal hasta un mínimo que garantiza atención básica.

**Diagrama:**

```mermaid
flowchart TD
    H["HorizontalPodAutoscaler (objetivo: 70% CPU, min:2, max:10)"] --> O["observa uso real de CPU de las réplicas actuales"]
    O --> D{"¿uso > 70%?"}
    D -->|Sí| INC["incrementa réplicas (hasta 10)"]
    D -->|"No, uso bajo"| DEC["reduce réplicas (hasta el mínimo de 2)"]
```

#### Glosario del tema

- **HorizontalPodAutoscaler (HPA):** Recurso de `autoscaling/v2` que escala automáticamente hacia arriba o hacia abajo el número de réplicas de un Deployment o StatefulSet según métricas observadas.
- **`metrics-server`:** Complemento del clúster que recolecta consumo de CPU y memoria de cada kubelet y los expone mediante la Metrics API para `kubectl top` y el HPA.
- **Ventana de estabilización (*stabilizationWindow*):** Período de enfriamiento (por defecto 5 minutos al reducir réplicas) que evita oscilaciones bruscas (*thrashing*) cuando el tráfico fluctúa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Objetivo observable
Al finalizar podrás configurar un HorizontalPodAutoscaler que ajusta automáticamente el número de réplicas según el uso real de CPU, con límites mínimo y máximo explícitos.

**Conocimiento previo:** Temas 1 y 2 de este módulo; Módulo 6 (Deployment).

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo7/hpa && cd academia-devops/src/modulo7/hpa
kubectl set resources deployment/mi-api --requests=cpu=100m,memory=64Mi --limits=cpu=200m,memory=128Mi
kubectl autoscale deployment mi-api --cpu-percent=70 --min=2 --max=10
kubectl get hpa mi-api
kubectl describe hpa mi-api
```

> **Trampa común:** Crear un HPA contra un Deployment que no tiene `resources.requests.cpu` definido en su plantilla de Pods. Como el porcentaje objetivo (`70%`) se calcula respecto al `request` de CPU, el HPA queda atascado mostrando `TARGETS: <unknown>/70%` y nunca escala.

#### Ejercicio verificable 3
Si el Deployment `mi-api` tiene `min=2`, `max=10`, objetivo `70%` de CPU y actualmente corre con 2 réplicas al `140%` de su CPU solicitada, ¿a cuántas réplicas intentará escalar el HPA y qué dos prerrequisitos técnicos necesita para poder calcular ese porcentaje?

**Respuesta esperada:** Intentará escalar a `4` réplicas (`ceil(2 * (140 / 70)) = 4`). Para poder calcularlo necesita tener instalado `metrics-server` en el clúster y haber declarado `resources.requests.cpu` en los contenedores del Deployment.

</details>

### Tema 4: Probes de liveness y readiness · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Configurar `livenessProbe` y `readinessProbe` independientes en un mismo contenedor según su propósito real.
- Observar cómo un contenedor vivo pero no listo permanece fuera del tráfico sin disparar reinicios innecesarios.
- Decidir cuándo añadir una `startupProbe` para aplicaciones con arranque lento.

> **Problema real:** Un equipo usa la misma ruta `/health` (que además verifica la conexión a la base de datos) tanto para `livenessProbe` como para `readinessProbe`. Cuando la base de datos sufre una latencia de 10 segundos, todas las `livenessProbe` fallan a la vez y Kubernetes reinicia en masa todos los Pods de la API, empeorando el incidente con una tormenta de arranques.

> **Modelo mental:** **`readinessProbe`** pregunta *"¿puedes recibir tráfico ahora mismo?"*; si falla, Kubernetes saca al Pod de los `Endpoints` del Service sin matarlo. **`livenessProbe`** pregunta *"¿sigues vivo o estás colgado en un deadlock?"*; si falla repetidamente, el `kubelet` mata y reinicia el contenedor. Nunca metas dependencias externas (como la BD) en una `livenessProbe`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    L["livenessProbe falla repetidamente"] --> LR2["Kubernetes REINICIA el contenedor"]
    R["readinessProbe falla"] --> RR["Kubernetes deja de enrutar tráfico (NO reinicia)"]
    S["startupProbe (gracia inicial)"] --> SR["liveness/readiness no se evalúan aún"]
```

El `kubelet` evalúa tres sondas con efectos distintos sobre el contenedor: mientras `startupProbe` cubre un arranque lento, mantiene inactivas las otras dos para evitar reinicios prematuros (`CrashLoopBackOff`). Después, si `readinessProbe` falla (por ejemplo `/ready` devuelve `503`), Kubernetes saca al Pod de los `Endpoints` del `Service` **sin reiniciarlo**; solo si `livenessProbe` falla repetidamente supera `failureThreshold` y reinicia el contenedor. Separarlas evita tormentas de reinicios ante fallos temporales de dependencias.

#### Glosario del tema

- **`readinessProbe`:** Sonda periódica que determina si un contenedor está listo para aceptar tráfico; si falla, el Pod se retira temporalmente de los `Endpoints` del Service.
- **`livenessProbe`:** Sonda periódica que detecta si un proceso quedó bloqueado en un estado irrecuperable; tras superar `failureThreshold`, el `kubelet` reinicia el contenedor.
- **`startupProbe`:** Sonda de arranque que desactiva temporalmente `livenessProbe` y `readinessProbe` hasta que una aplicación lenta termina su inicialización.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo7/probes && cd academia-devops/src/modulo7/probes
```

Crea el archivo `app.js`:

```js
const http = require('node:http');
let listo = false;
setTimeout(() => { listo = true; }, 5000);
http.createServer((req, res) => {
  if (req.url === '/live') { res.end('vivo'); return; }
  if (req.url === '/ready') {
    if (listo) { res.end('listo'); } else { res.writeHead(503).end('todavia no'); }
    return;
  }
  res.end('app');
}).listen(3000);
```

```bash
kubectl create configmap app-probes-src --from-file=app.js
```

Crea el archivo `pod.yaml`:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: con-probes
spec:
  containers:
    - name: app
      image: node:22-alpine
      command: ["node", "/app/app.js"]
      volumeMounts: [{ name: src, mountPath: /app }]
      livenessProbe:
        httpGet: { path: /live, port: 3000 }
        initialDelaySeconds: 2
        periodSeconds: 5
      readinessProbe:
        httpGet: { path: /ready, port: 3000 }
        periodSeconds: 2
  volumes:
    - name: src
      configMap: { name: app-probes-src }
```

```bash
kubectl apply -f pod.yaml
```

```bash
sleep 1 && kubectl get pod con-probes -o jsonpath='{.status.containerStatuses[0].ready}'
echo
sleep 8 && kubectl get pod con-probes -o jsonpath='{.status.containerStatuses[0].ready}'
echo
kubectl get pod con-probes -o jsonpath='{.status.containerStatuses[0].restartCount}'
```

> **Trampa común:** Poner un `initialDelaySeconds` demasiado corto en `livenessProbe` para una aplicación JVM o que carga cachés al inicio, sin usar `startupProbe`. Kubernetes mata el contenedor antes de que termine de arrancar y entra en un ciclo infinito de reinicios (`CrashLoopBackOff`).

#### Ejercicio verificable 4
En el laboratorio de `con-probes`, ¿qué valores devuelven las dos consultas de `.ready` (al segundo 1 y 8 segundos después) y cuál debe ser el `restartCount` final?

**Respuesta esperada:** Al segundo 1 `.ready` devuelve `false` (porque `/ready` responde `503` durante los primeros 5 segundos); 8 segundos después `.ready` devuelve `true`, y `restartCount` sigue siendo `0` porque `/live` siempre respondió `200 OK`.

</details>

### Tema 5: RBAC en Kubernetes · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Crear una `ServiceAccount` dedicada para otorgar identidad propia a una carga de trabajo en lugar de reutilizar `default`.
- Definir un `Role` con permisos mínimos (`verbs` y `resources`) y asociarlo a una identidad mediante un `RoleBinding`.
- Verificar permisos efectivos de cualquier identidad antes de desplegar usando `kubectl auth can-i --as=...`.

> **Problema real:** Un equipo otorga el rol `cluster-admin` a la `ServiceAccount` de un microservicio de monitoreo para evitar errores `403 Forbidden` al consultar métricas de Pods. Meses después, una vulnerabilidad RCE en ese servicio permite al atacante leer todos los `Secrets` de producción del clúster entero usando el token montado automáticamente en el Pod.

> **Modelo mental:** RBAC en Kubernetes es **denegar por defecto** y se arma con tres piezas: **Quién** (`Subject`: usuario, grupo o `ServiceAccount`), **Qué puede hacer** (`Role` en un namespace o `ClusterRole` en todo el clúster, indicando `resources` y `verbs`) y el **Puente** que los une (`RoleBinding` o `ClusterRoleBinding`).

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    R["Role lector-pods en desarrollo: get y list de Pods"] -->|RoleBinding conecta Role e identidad| SA["ServiceAccount mi-app-sa"]
    SA --> P["Pod que usa esta cuenta"]
```

1. El `Role` `lector-pods` declara permisos mínimos acotados a un namespace: únicamente los verbos `get` y `list` sobre el recurso `pods` del grupo core (`""`).
2. El `RoleBinding` vincula ese `Role` con la identidad `ServiceAccount` `mi-app-sa`, mientras RBAC mantiene denegado por defecto cualquier otro verbo o namespace.
3. El Pod que ejecuta con `mi-app-sa` hereda exactamente ese alcance reducido (comprobable con `kubectl auth can-i --as=...`), evitando conceder `cluster-admin` ni exponer los `Secrets` del clúster ante una intrusión.

#### Glosario del tema

- **ServiceAccount:** Identidad dentro de un namespace asignada a los procesos que corren en un Pod para autenticarse contra el `kube-apiserver`.
- **Role y ClusterRole:** Conjuntos de reglas que listan `apiGroups`, `resources` y `verbs` (`get`, `list`, `watch`, `create`, `delete`); `Role` aplica a un namespace y `ClusterRole` a todo el clúster.
- **RoleBinding:** Recurso que vincula uno o más `subjects` a un `Role` (o `ClusterRole` acotado a un namespace) para hacer efectivos sus permisos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo7/rbac && cd academia-devops/src/modulo7/rbac
kubectl create serviceaccount lector-limitado
kubectl auth can-i list pods --as=system:serviceaccount:default:lector-limitado
```

Crea el archivo `rbac.yaml`:

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: lector-pods
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: lector-pods-binding
subjects:
  - kind: ServiceAccount
    name: lector-limitado
    namespace: default
roleRef:
  kind: Role
  name: lector-pods
  apiGroup: rbac.authorization.k8s.io
```

```bash
kubectl apply -f rbac.yaml
kubectl auth can-i list pods --as=system:serviceaccount:default:lector-limitado
kubectl auth can-i delete pods --as=system:serviceaccount:default:lector-limitado
```

> **Trampa común:** Usar `verbs: ["*"]` o `resources: ["*"]` "temporalmente" para destrabar un error de permisos, o escribir `apiGroups: ["apps"]` cuando el recurso `pods` pertenece al grupo core (`""`). Lo primero abre brechas graves de seguridad; lo segundo deja el permiso inactivo aunque el YAML sea sintácticamente válido.

#### Ejercicio verificable 5
Tras aplicar `rbac.yaml`, ¿qué responden exactamente los dos comandos `kubectl auth can-i` finales (`list pods` y `delete pods`), y qué respondería `list pods -n kube-system` para la misma `ServiceAccount`?

**Respuesta esperada:** `list pods` en `default` responde `yes`, mientras que `delete pods` responde `no` (el verbo `delete` no está en el `Role`). Además, `list pods -n kube-system` también responde `no`, porque `Role` y `RoleBinding` solo conceden permisos dentro del namespace `default`.

</details>

### Tema 6: Service Mesh — Istio, Linkerd, Envoy y mTLS · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Explicar cómo el patrón *sidecar* intercepta el tráfico de red de un Pod para aplicar mTLS, reintentos, timeouts y telemetría sin modificar el código de negocio.
- Construir un Pod multicontenedor que reproduce la estructura básica de aplicación + proxy sidecar compartiendo `localhost`.
- Evaluar cuándo la complejidad operativa de un *Service Mesh* (Istio, Linkerd) se justifica frente a soluciones más ligeras.

> **Problema real:** Una plataforma tiene 40 microservicios escritos en Node.js, Go y Java. Compliance exige cifrado TLS mutuo (mTLS) con rotación automática de certificados entre todos los servicios y trazas distribuidas uniformes. Implementar y mantener esa lógica en las librerías de cada lenguaje requeriría meses de refactorización y coordinar despliegues en todos los equipos.

> **Modelo mental:** Un **Service Mesh** separa la lógica de red de la lógica de negocio colocando un pequeño proxy de alto rendimiento (como **Envoy**) junto a cada contenedor de aplicación dentro del mismo Pod (patrón *sidecar*). Como ambos contenedores comparten red (`localhost`), la app habla en HTTP simple por `localhost` y el proxy se encarga de cifrar (mTLS), autenticar identidades, reintentar fallos transitorios y emitir métricas.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    subgraph PA["Pod A"]
        A1["Contenedor app A"]
        A2["Proxy sidecar (Envoy)"]
    end
    subgraph PB["Pod B"]
        B1["Contenedor app B"]
        B2["Proxy sidecar (Envoy)"]
    end
    A2 <-->|mTLS cifrado| B2
```

Cada aplicación (`app A` y `app B`) comparte Pod y *network namespace* (`localhost`) con su propio **proxy sidecar** Envoy. Cuando `app A` envía HTTP simple a `localhost`, su sidecar intercepta la conexión, establece **mTLS** cifrado y autenticado con certificados X.509 distribuidos por el *control plane* (`istiod`), y entrega la petición al sidecar del Pod B, que la reenvía localmente a `app B`. Así consigues cifrado mutuo, rotación automática de certificados y telemetría uniforme entre servicios poliglota sin tocar el código de negocio.

#### Glosario del tema

- **Patrón Sidecar:** Diseño en el que un contenedor auxiliar corre dentro del mismo Pod que la aplicación principal, compartiendo red y volúmenes para aportar capacidades transversales (proxy, logs, sincronización).
- **mTLS (Mutual TLS):** Protocolo en el que tanto el cliente como el servidor presentan y verifican certificados X.509, garantizando cifrado en tránsito e identidad criptográfica fuerte entre servicios.
- **Data plane y Control plane (en Service Mesh):** El *data plane* son los proxies sidecar (p. ej. Envoy) que mueven los paquetes; el *control plane* (p. ej. `istiod`) distribuye certificados y reglas de enrutamiento a todos los proxies.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir -p academia-devops/src/modulo7/service-mesh/nginx && cd academia-devops/src/modulo7/service-mesh
```

Crea el archivo `nginx/sidecar.conf`:

```text
server {
    listen 8443 ssl;
    ssl_certificate /etc/ssl/certs/demo.crt;
    ssl_certificate_key /etc/ssl/private/demo.key;
    location / { proxy_pass http://localhost:3000; }
}
```

Crea el archivo `pod-sidecar.yaml`:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: con-sidecar
  labels: { app: con-sidecar }
spec:
  containers:
    - name: app
      image: node:22-alpine
      command: ["node", "-e", "require('http').createServer((q,r)=>r.end('app real, solo accesible via sidecar')).listen(3000)"]
    - name: sidecar-proxy
      image: nginx:1.30-alpine
      ports: [{ containerPort: 8443 }]
```

```bash
kubectl apply -f pod-sidecar.yaml
kubectl get pod con-sidecar -o jsonpath='{.spec.containers[*].name}'
echo
```

> **Trampa común:** Adoptar un Service Mesh completo en un clúster pequeño de 3 o 4 servicios cuando solo se necesitaba un Ingress con TLS y un par de `NetworkPolicy`. Cada sidecar añade consumo de CPU/memoria, latencia por salto y complejidad al depurar fallos de red.

#### Ejercicio verificable 6
En `nginx/sidecar.conf`, ¿por qué el contenedor `sidecar-proxy` puede reenviar el tráfico a `http://localhost:3000` si el servidor Node.js corre en otro contenedor (`app`)?

**Respuesta esperada:** Porque todos los contenedores dentro de un mismo Pod comparten el mismo *network namespace* (la misma dirección IP y la misma interfaz `localhost`), por lo que el puerto `3000` abierto por `app` es accesible directamente como `localhost:3000` desde `sidecar-proxy`.

</details>

### Tema 7: Estrategias de despliegue — Recreate vs RollingUpdate · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Configurar explícitamente `spec.strategy.type` en un Deployment y observar en tiempo real la diferencia entre `RollingUpdate` y `Recreate`.
- Explicar el compromiso entre disponibilidad continua (cero downtime) y convivencia temporal de dos versiones en producción.
- Decidir qué estrategia aplicar ante cambios de esquema incompatibles o volúmenes exclusivos (`ReadWriteOnce`).

> **Problema real:** Un servicio con un volumen `ReadWriteOnce` montado intenta hacer un `RollingUpdate`. Kubernetes crea el nuevo Pod antes de apagar el viejo, pero el nuevo Pod queda bloqueado en `ContainerCreating` porque el disco físico ya está montado en el Pod anterior; el despliegue se queda atascado indefinidamente.

> **Modelo mental:** **`RollingUpdate`** reemplaza Pods gradualmente (controlado por `maxSurge` y `maxUnavailable`), logrando cero downtime a cambio de que v1 y v2 sirvan tráfico a la vez durante la transición. **`Recreate`** detiene primero *todos* los Pods de v1 y solo cuando no queda ninguno arranca v2: acepta una ventana breve de caída a cambio de garantizar que nunca convivan dos versiones ni compitan por el mismo recurso exclusivo.

#### REGLA PRÁCTICA
Usa `RollingUpdate` (el default) cuando el servicio debe seguir respondiendo durante el despliegue y puede tolerar que versiones vieja y nueva convivan unos segundos; usa `Recreate` solo cuando esa convivencia es inaceptable (por ejemplo, un cambio de esquema incompatible que la versión vieja no puede leer) y el downtime del despliegue es un costo aceptado.

#### Glosario del tema

- **`RollingUpdate`:** Estrategia por defecto de un Deployment que reemplaza Pods de forma progresiva manteniendo disponibilidad continua durante el despliegue.
- **`Recreate`:** Estrategia que termina todas las réplicas existentes antes de crear las nuevas, garantizando ausencia de versiones mixtas a costa de downtime temporal.
- **`maxSurge` y `maxUnavailable`:** Parámetros de `RollingUpdate` que definen cuántos Pods extra pueden existir sobre `replicas` y cuántos pueden estar indisponibles simultáneamente durante la actualización.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir -p academia-devops/src/modulo7/estrategia && cd academia-devops/src/modulo7/estrategia
```

Crea el archivo `deployment-recreate.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: mi-api }
spec:
  replicas: 3
  strategy:
    type: Recreate
  selector: { matchLabels: { app: mi-api } }
  template:
    metadata: { labels: { app: mi-api } }
    spec:
      containers:
        - name: mi-api
          image: node:22-alpine
          command: ["node", "-e", "require('http').createServer((q,r)=>r.end('v1')).listen(3000)"]
```

```bash
kubectl apply -f deployment-recreate.yaml
kubectl set image deployment/mi-api mi-api=node:24-alpine
kubectl get pods -w
```

> **Trampa común:** Usar `RollingUpdate` sin definir `readinessProbe` en el contenedor. Sin sonda de disponibilidad, Kubernetes marca los Pods nuevos como `Ready` en cuanto arranca el proceso (incluso si aún no escuchan en el puerto) y termina los Pods viejos demasiado pronto, generando errores `502/503` durante un despliegue que se suponía sin downtime.

#### Ejercicio verificable 7
Al observar `kubectl get pods -w` tras ejecutar `kubectl set image` sobre `deployment-recreate.yaml`, ¿en qué orden exacto ocurren los estados `Terminating` y `ContainerCreating` de los Pods viejos y nuevos?

**Respuesta esperada:** Primero los 3 Pods de la versión anterior pasan a `Terminating` y desaparecen por completo; solo después de que los 3 terminan comienzan a crearse (`Pending` -> `ContainerCreating` -> `Running`) los 3 Pods de la versión `node:24-alpine`.

</details>

### Tema 8: Políticas en Kubernetes: NetworkPolicy y Pod Security Admission · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:

- Aplicar una política de red *default-deny* con `NetworkPolicy` y abrir explícitamente solo el tráfico permitido (por ejemplo, `api -> postgres:5432`).
- Activar *Pod Security Admission* (`enforce: restricted`) mediante etiquetas en un Namespace para bloquear contenedores privilegiados en el plano de control.
- Verificar en vivo qué requisitos de `securityContext` exige el perfil `restricted` y confirmar que el clúster rechaza Pods inseguros.

> **Problema real:** Un atacante compromete un Pod de frontend expuesto a Internet. Como el clúster no tiene `NetworkPolicy` ni restricciones de seguridad de Pods, el atacante descubre la IP interna de la base de datos de producción (conectividad plana por defecto) y además logra escalar privilegios montando el sistema de archivos del nodo host desde un contenedor que corría como `root`.

> **Modelo mental:** Por defecto, Kubernetes es **abierto en red** (todos los Pods hablan con todos) y **permisivo en contenedores**. Para endurecer un namespace se combinan dos capas: **NetworkPolicy** actúa como firewall L3/L4 basado en etiquetas (en cuanto una política selecciona un Pod, todo lo que no esté permitido explícitamente queda bloqueado) y **Pod Security Admission** actúa como portero en el `kube-apiserver` que rechaza manifiestos que violen el perfil `baseline` o `restricted`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["pod api"] -->|"5432 permitido"| D["pod postgres"]
    X["pod de pruebas"] -. "bloqueado" .-> D
    N["namespace produccion<br/>enforce: restricted"] --> R["rechaza pods con privilegios"]
```

Endurecer el namespace `produccion` combina dos controles complementarios: primero, las `NetworkPolicy` aplicadas por un CNI compatible (Calico o `kube-network-policies`) bloquean el ingreso por defecto y abren el puerto `5432` solo desde `app=api` hacia `app=postgres`, rechazando tráfico de un `pod de pruebas`. Segundo, la etiqueta `pod-security.kubernetes.io/enforce: restricted` activa **Pod Security Admission** en el `kube-apiserver`, impidiendo crear Pods con `privileged=true` o sin `runAsNonRoot` antes de que arranquen.

#### Glosario del tema

- **`NetworkPolicy`:** Recurso de `networking.k8s.io/v1` que restringe el tráfico de entrada (`Ingress`) y salida (`Egress`) hacia/desde Pods seleccionados; requiere un plugin CNI compatible (Calico, Cilium, `kube-network-policies`).
- **Pod Security Admission (PSA):** Controlador de admisión integrado que valida Pods al crearse contra tres niveles estándar (`privileged`, `baseline`, `restricted`) en modo `enforce`, `audit` o `warn`.
- **`securityContext`:** Sección del manifiesto de Pod/contenedor donde se configuran controles del kernel como `runAsNonRoot`, `allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]` y `seccompProfile`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Necesitas un clúster con un plugin de red que aplique `NetworkPolicy`. `kind` lo hace de serie desde la versión 0.24.0 (agosto de 2024), que incorpora `kube-network-policies`; comprueba tu versión con `kind version`. Con Minikube, usa `minikube start --cni=calico`, como en la demostración.

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: produccion
  labels:
    pod-security.kubernetes.io/enforce: restricted
```

```yaml
# 1) Denegar todo el tráfico de entrada en el namespace.
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: denegar-todo, namespace: produccion }
spec:
  podSelector: {}
  policyTypes: [Ingress]
---
# 2) Permitir solo api -> postgres en 5432.
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: api-a-postgres, namespace: produccion }
spec:
  podSelector: { matchLabels: { app: postgres } }
  policyTypes: [Ingress]
  ingress:
    - from: [ { podSelector: { matchLabels: { app: api } } } ]
      ports: [ { protocol: TCP, port: 5432 } ]
```

```bash
minikube start --cni=calico
kubectl apply -f academia-labs/devops/politicas/namespace.yaml -f academia-labs/devops/politicas/red.yaml
kubectl -n produccion run postgres --image=postgres:16 --labels=app=postgres --env=POSTGRES_PASSWORD=demo \
  --overrides='{"spec":{"securityContext":{"runAsNonRoot":true,"runAsUser":999,"seccompProfile":{"type":"RuntimeDefault"}},"containers":[{"name":"postgres","image":"postgres:16","env":[{"name":"POSTGRES_PASSWORD","value":"demo"}],"securityContext":{"allowPrivilegeEscalation":false,"capabilities":{"drop":["ALL"]}}}]}}'
kubectl -n produccion run privilegiado --image=busybox:1.36 --privileged -- sleep 3600
```

```text
El pod postgres se crea.
El pod privilegiado se rechaza: Error from server (Forbidden): pods "privilegiado" is forbidden: violates PodSecurity "restricted:latest": privileged (container "privilegiado" must not set securityContext.privileged=true) ...
Desde un pod sin la etiqueta app=api, `nc -zv postgres-ip 5432` no conecta; desde uno con app=api, sí.
```

> **Trampa común:** Aplicar una `NetworkPolicy` con `policyTypes: [Egress]` para bloquear todo el tráfico saliente y olvidar abrir el puerto `53` (UDP/TCP) hacia CoreDNS en `kube-system`. Sin esa regla de salida, los Pods no pueden resolver ningún nombre DNS y parece que toda la red se rompió.

#### Ejercicio verificable 8
¿Por qué el `kube-apiserver` rechaza el Pod `privilegiado` inmediatamente al ejecutar `kubectl run`, y por qué un Pod sin la etiqueta `app=api` dentro de `produccion` no puede conectar al puerto `5432` de `postgres`?

**Respuesta esperada:** `privilegiado` es rechazado por el controlador de admisión *Pod Security Admission* al tener el namespace la etiqueta `pod-security.kubernetes.io/enforce: restricted` (que prohíbe `privileged=true`). El tráfico al puerto `5432` desde Pods sin `app=api` falla porque la política `denegar-todo` bloquea todo el ingreso por defecto y `api-a-postgres` solo abre el puerto `5432/TCP` para Pods con `app=api`.

</details>
