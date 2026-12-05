# Módulo 2: DevOps Master: GitOps, Service Mesh y DevSecOps


## Aprende construyendo


### Tema 1: Docker y Compose avanzados · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Configurar un `healthcheck` con `pg_isready` y `condition: service_healthy` para garantizar que la API de RutaFlow no arranque antes de que PostgreSQL acepte conexiones.
- Implementar la lectura de disponibilidad mediante consulta real (`SELECT 1`) devolviendo `503` si la base de datos cae posteriormente.

> **Problema real:** Una API Node.js intenta ejecutar `await client.connect()` en el arranque del contenedor mientras PostgreSQL está ejecutando la inicialización de su clúster de datos; la conexión falla con `ECONNREFUSED` y el contenedor reinicia en bucle antes de recibir tráfico.

> **Modelo mental:** Que un contenedor aparezca como `Up` en Docker no significa que el proceso interno esté aceptando conexiones. El `healthcheck` actúa como un contrato entre el servicio proveedor (`db`) y sus dependientes (`api`), reteniendo el arranque de `api` hasta que la sonda confirma disponibilidad real.

#### Glosario del tema
- **`service_healthy`:** Condición de `depends_on` que pausa la creación o arranque del servicio consumidor hasta que la dependencia reporta estado sano.
- **`pg_isready`:** Utilidad oficial de PostgreSQL que verifica si el servidor está escuchando y aceptando conexiones TCP/Unix sin ejecutar consultas costosas.
- **Código HTTP `503 Service Unavailable`:** Respuesta estándar que indica al balanceador o cliente que el servicio está vivo pero temporalmente incapaz de atender la solicitud por fallo de una dependencia.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  participant C as docker compose up
  participant D as db
  participant A as api
  C->>D: start
  D-->>D: healthcheck pg_isready (reintentos)
  D-->>C: healthy
  C->>A: start (solo tras healthy)
```

1. `docker compose up` arranca primero el contenedor `db` y retiene la creación de `api` mediante `depends_on` con `condition: service_healthy`.
2. Docker ejecuta repetidamente el `healthcheck` con `pg_isready` dentro de `db` hasta confirmar que PostgreSQL escucha y acepta conexiones, cambiando su estado a `healthy`.
3. Solo entonces inicia `api` (que en ejecución comprueba `SELECT 1` y devuelve `503` si la base cae), evitando fallos inmediatos por `ECONNREFUSED` y bucles de reinicio mientras PostgreSQL inicializa su clúster.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-devops-health
cd ejemplo-devops-health
```

```json
{
  "name": "health-lab",
  "private": true,
  "type": "module",
  "dependencies": { "pg": "8.13.1" }
}
```

```js
import http from 'node:http';
import pg from 'pg';

const client = new pg.Client({ connectionTimeoutMillis: 2000 });
await client.connect();
await client.query('SELECT 1');

const server = http.createServer(async (request, response) => {
  try {
    const result = await client.query('SELECT 1 AS disponible');
    response.writeHead(200, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(result.rows[0]));
  } catch {
    response.writeHead(503, { 'Content-Type': 'application/json' });
    response.end('{"error":"base no disponible"}');
  }
});
server.listen(3000, '0.0.0.0');
```

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY server.mjs ./
CMD ["node", "server.mjs"]
```

```dotenv
LAB_DB_PASSWORD=lab-local-only
```

> **Trampa común:** Ejecutar `await client.connect()` una sola vez fuera del manejador HTTP sin lógica de reconexión o sin manejar el evento `error` del cliente `pg`: si PostgreSQL se reinicia más tarde, el proceso Node crashea en lugar de recuperarse o responder `503`.

#### Ejercicio verificable 1
Observa el servidor `server.mjs`: cuando el cliente ya está conectado inicialmente pero PostgreSQL deja de responder durante una petición HTTP, ¿qué código HTTP y cuerpo JSON devuelve el endpoint?

**Respuesta esperada:** Devuelve HTTP `503` con el cuerpo JSON `{"error":"base no disponible"}`.

</details>

### Tema 2: Kubernetes extensible y Helm avanzado · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Declarar un `Job` anotado con `helm.sh/hook: pre-upgrade` para ejecutar migraciones de base de datos antes de reemplazar los Pods de la aplicación.
- Controlar la limpieza de recursos de hook con `helm.sh/hook-delete-policy` para evitar colisiones de nombres en despliegues sucesivos.

> **Problema real:** Un despliegue con Helm actualiza los Pods de `rutaflow-api` a la versión `1.1.0` en paralelo con un Job de migración que agrega una columna obligatoria; durante 20 segundos los Pods nuevos consultan la columna antes de que exista, devolviendo errores 500 masivos.

> **Modelo mental:** Los *Helm hooks* insertan tareas puntuales en puntos exactos del ciclo de vida de un release (`pre-install`, `pre-upgrade`, `post-upgrade`). Con `pre-upgrade`, Helm bloquea el reemplazo del `Deployment` hasta que el `Job` de migración termina exitosamente, abortando el upgrade si la migración falla.

#### Glosario del tema
- **`helm.sh/hook: pre-upgrade`:** Anotación que indica a Helm crear y esperar la finalización del recurso tras renderizar las plantillas pero antes de actualizar los objetos principales del release.
- **`helm.sh/hook-delete-policy: before-hook-creation`:** Política que borra el `Job` previo con el mismo nombre antes de lanzar uno nuevo en el siguiente `helm upgrade`.
- **`helm.sh/hook-weight`:** Peso numérico (como string) que ordena la ejecución cuando existen varios hooks en la misma fase.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  participant H as helm upgrade
  participant J as Job (pre-upgrade)
  participant D as Deployment
  H->>J: ejecutar migración
  J-->>H: completado (o falla y detiene)
  H->>D: reemplazar pods (solo si J OK)
```

1. Durante un `helm upgrade`, Helm renderiza las plantillas y lanza primero el `Job` anotado con `helm.sh/hook: pre-upgrade` (borrando el anterior mediante `before-hook-creation`) para ejecutar `npm run migrate`.
2. Helm espera la terminación del `Job`: si la migración falla con código distinto de cero, detiene el upgrade sin tocar los Pods activos.
3. Solo tras completarse con éxito reemplaza los Pods del `Deployment`, evitando errores 500 masivos provocados por una versión nueva consultando columnas que aún no existen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-helm && cd ejemplo-helm
mkdir -p chart/templates
```

```yaml
apiVersion: v2
name: rutaflow-api
version: 0.1.0
```

```yaml
image:
  tag: "1.0.0"
```

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: rutaflow-migrate
  annotations:
    "helm.sh/hook": pre-upgrade
    "helm.sh/hook-weight": "0"
    "helm.sh/hook-delete-policy": before-hook-creation
spec:
  template:
    spec:
      containers:
        - name: migrate
          image: rutaflow/api:{{ .Values.image.tag }}
          command: ["npm", "run", "migrate"]
      restartPolicy: Never
```

```bash
helm template rutaflow ./chart
helm upgrade --install rutaflow ./chart --dry-run=client
```

> **Trampa común:** Omitir `helm.sh/hook-delete-policy: before-hook-creation` en un `Job` con nombre fijo (`rutaflow-migrate`): el primer `helm upgrade` funciona, pero el segundo falla porque el `Job` anterior sigue existiendo y Kubernetes rechaza crear otro objeto con el mismo nombre e idénticas especificaciones inmutables.

#### Ejercicio verificable 2
En la plantilla del `Job` de migración de este tema, ¿qué sucede con el `Deployment` de la aplicación si `npm run migrate` falla con código de salida `1` durante un `helm upgrade`?

**Respuesta esperada:** El hook `pre-upgrade` falla y Helm detiene la actualización sin llegar a reemplazar los Pods del `Deployment` en producción.

</details>

### Tema 3: Service Mesh con Istio o Linkerd · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Definir subconjuntos de pods (`subsets`) mediante un `DestinationRule` de Istio basados en etiquetas `version`.
- Enrutar tráfico ponderado (90/10 canary) con un `VirtualService` y validar errores de configuración previamente con `istioctl analyze`.

> **Problema real:** Un equipo crea un `VirtualService` repartiendo el 10 % del tráfico hacia `subset: v2`, pero ningún Pod en el clúster tiene la etiqueta `version: v2` (o falta el `DestinationRule`); el 10 % de las peticiones de los usuarios falla instantáneamente con HTTP `503 UH` (*no healthy upstream*).

> **Modelo mental:** En Istio, el `Service` de Kubernetes sigue agrupando todos los Pods de la app; el `DestinationRule` parte ese grupo lógico en subconjuntos según etiquetas (`version: v1`, `version: v2`), y el `VirtualService` aplica las reglas de enrutamiento y pesos porcentuales sobre esos subconjuntos.

#### Glosario del tema
- **`DestinationRule`:** Recurso de Istio que define políticas de tráfico y particiona un servicio destino en `subsets` por etiquetas de Pod.
- **`VirtualService`:** Recurso de Istio que intercepta peticiones a un host y define reglas de enrutamiento, pesos canary, reintentos o timeouts hacia destinos concretos.
- **`503 UH` (*Upstream Healthy* ausente):** Código devuelto por Envoy cuando un `VirtualService` apunta a un subset que no tiene ningún endpoint/Pod sano disponible.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  U[Cliente] --> VS[VirtualService 90/10]
  VS -->|90%| V1[Subset v1]
  VS -->|10%| V2[Subset v2]
  V2 -.->|sin pods etiquetados| E[503 UH]
```

Las peticiones del cliente entran al `VirtualService` de Istio, que reparte el tráfico en proporción *canary* `90/10` hacia los subconjuntos `v1` y `v2` definidos por un `DestinationRule` según la etiqueta `version` de los Pods. Mientras el 90 % va a `v1`, el 10 % apunta a `v2`; si ningún Pod posee la etiqueta `version: v2` o no hay réplicas listas, Envoy falla ese 10 % al instante devolviendo **`503 UH`** (*no healthy upstream*). Validar antes con `istioctl analyze` y revisar las etiquetas de Pod evita cortes silenciosos al activar el reparto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
kubectl get deployment rutaflow-delivery-api -o jsonpath='{.metadata.labels.version}'
```

```bash
mkdir ejemplo-istio && cd ejemplo-istio
```

```yaml
apiVersion: networking.istio.io/v1beta1
kind: DestinationRule
metadata: { name: rutaflow-api }
spec:
  host: rutaflow-api
  subsets:
    - name: v1
      labels: { version: v1 }
    - name: v2
      labels: { version: v2 }
---
apiVersion: networking.istio.io/v1beta1
kind: VirtualService
metadata: { name: rutaflow-api }
spec:
  hosts: [rutaflow-api]
  http:
    - route:
        - destination: { host: rutaflow-api, subset: v1 }
          weight: 90
        - destination: { host: rutaflow-api, subset: v2 }
          weight: 10
```

```bash
istioctl analyze -f virtualservice.yaml
kubectl apply -f virtualservice.yaml
kubectl get destinationrule,virtualservice rutaflow-api
```

> **Trampa común:** Desplegar el `VirtualService` antes que el `DestinationRule` o antes de que los Pods con `version: v2` estén listos, o olvidar comprobar que las etiquetas de los Pods coincidan exactamente con las definidas en `subsets` (`kubectl get deployment ... -o jsonpath='{.metadata.labels.version}'` vs `.spec.template.metadata.labels.version`).

#### Ejercicio verificable 3
Observa el flujo en el diagrama y manifiestos de este tema: si el Deployment de la versión canary aún tiene `0` réplicas con etiqueta `version: v2` y aplicas el `VirtualService` con peso `90/10`, ¿qué porcentaje de peticiones fallará y qué código devolverá Envoy?

**Respuesta esperada:** Aproximadamente el 10 % de las peticiones será enrutado al subset `v2` y fallará devolviendo `503 UH` (*no healthy upstream*).

</details>

### Tema 4: GitOps con Argo CD y Flux · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Declarar un recurso `Application` de Argo CD conectando un repositorio Git declarativo con un namespace destino en Kubernetes.
- Habilitar la reconciliación automática con `prune` y `selfHeal` para corregir desviaciones manuales (*configuration drift*) en el clúster.

> **Problema real:** Durante un pico de carga, un operador ejecuta manualmente `kubectl scale deployment/rutaflow-api --replicas=10` sin registrarlo en Git; semanas después nadie sabe por qué producción tiene 10 réplicas cuando el repositorio dice 3, y el siguiente despliegue vuelve a bajarlo a 3 provocando una caída por capacidad.

> **Modelo mental:** En GitOps, **Git es la única fuente de verdad**. Argo CD ejecuta un bucle continuo de observación (*pull-based* desde dentro del clúster): si el estado vivo difiere de Git (`OutOfSync`), `selfHeal: true` revierte cambios manuales al estado del repo y `prune: true` elimina recursos borrados en Git.

#### Glosario del tema
- **Configuration drift:** Divergencia entre la configuración declarada en Git y el estado real corriendo en el clúster debido a cambios imperativos manuales (`kubectl edit`, `kubectl scale`).
- **`selfHeal: true`:** Opción de `syncPolicy.automated` en Argo CD que revierte automáticamente cualquier modificación manual hecha directamente en el clúster.
- **`prune: true`:** Opción que autoriza a Argo CD a eliminar del clúster recursos que fueron borrados del directorio observado en Git.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  participant G as Git (infra)
  participant A as Argo CD
  participant K as Clúster
  Note over K: kubectl scale --replicas=10 (manual)
  A->>K: reconciliar contra Git
  K-->>A: diverge (10 != 3)
  A->>K: revertir a 3 (selfHeal)
```

1. Si alguien escala el clúster por fuera de Git con `kubectl scale --replicas=10`, introduce una desviación (*configuration drift*) frente a las 3 réplicas declaradas en `main`.
2. El controlador de **Argo CD** reconcilia periódicamente el estado vivo contra el repositorio configurado en el recurso `Application` y detecta que `10 != 3` (`OutOfSync`).
3. Gracias a `syncPolicy.automated.selfHeal: true` (junto a `prune: true` para recursos eliminados), revierte el Deployment automáticamente a 3 réplicas y preserva a Git como única fuente de verdad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-gitops && cd ejemplo-gitops
```

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata: { name: rutaflow-api }
spec:
  source: { repoURL: 'https://github.com/rutaflow/infra', path: api, targetRevision: main }
  destination: { server: 'https://kubernetes.default.svc', namespace: rutaflow }
  syncPolicy:
    automated: { prune: true, selfHeal: true }
```

```bash
kubectl apply --dry-run=client -f application.yaml
kubectl apply -f application.yaml
argocd app get rutaflow-api
```

> **Trampa común:** Activar `prune: true` sin revisar primero qué recursos existen en el namespace o sin proteger recursos críticos como PVCs/bases de datos mediante anotaciones (`argocd.argoproj.io/sync-options: Prune=false`): un error al mover archivos en Git puede borrar recursos con estado en el clúster.

#### Ejercicio verificable 4
En la `Application` declarada en este tema, un compañero ejecuta manualmente `kubectl scale deployment/rutaflow-api --replicas=10 -n rutaflow` mientras Git sigue marcando 3 réplicas. ¿Qué hará Argo CD gracias a `automated: { prune: true, selfHeal: true }`?

**Respuesta esperada:** Detectará que el estado del clúster divergió respecto a `main` en Git (`OutOfSync`) y aplicará automáticamente una sincronización revirtiendo el Deployment nuevamente a 3 réplicas.

</details>

### Tema 5: Ansible, inventarios, roles y Vault · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Cifrar secretos específicos o archivos de variables mediante `ansible-vault` evitando almacenar credenciales en texto plano en Git.
- Configurar archivos del servidor usando módulos idempotentes (`lineinfile`) en lugar de comandos shell repetitivos que corrompen la configuración.

> **Problema real:** Un playbook de Ansible usa el módulo `shell: echo "RUTAFLOW_API_KEY=..." >> /etc/environment`; cada vez que se ejecuta el playbook para aplicar otro cambio, añade la línea de nuevo, llenando el archivo de entradas duplicadas y reportando falsos `changed` en cada corrida.

> **Modelo mental:** La idempotencia significa que ejecutar una automatización 1 vez o 100 veces produce exactamente el mismo estado final sin efectos secundarios acumulativos. `lineinfile` evalúa una expresión regular (`regexp: '^RUTAFLOW_API_KEY='`) para reemplazar o insertar la línea exacta solo si falta o cambió, mientras `ansible-vault` cifra los valores en reposo.

#### Glosario del tema
- **Idempotencia:** Propiedad por la cual aplicar repetidamente una operación converge al mismo estado deseado y reporta `changed=0` cuando ya se cumple.
- **`ansible-vault`:** Utilidad de Ansible para cifrar con AES-256 archivos de variables completos o cadenas individuales (`encrypt_string`) dentro de playbooks YAML.
- **`lineinfile`:** Módulo declarativo de Ansible que garantiza la presencia, reemplazo o ausencia de una línea concreta mediante coincidencia por expresión regular.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  P1[Ejecucion 1: changed] --> P2[Ejecucion 2: lineinfile changed=0]
  P1b[Ejecucion 1: shell echo] --> P2b[Ejecucion 2: shell echo linea duplicada]
```

Comparar dos corridas consecutivas del playbook ilustra la **idempotencia** en Ansible: con `lineinfile`, `regexp: '^RUTAFLOW_API_KEY='` y secretos cifrados en `ansible-vault`, la primera ejecución inserta la entrada (`changed`) y la segunda verifica que la línea ya coincide reportando `changed=0` sin modificar `/etc/environment`. En cambio, repetir un `shell: echo ... >>` apila líneas duplicadas en cada corrida y genera falsos `changed`, corrompiendo el archivo de configuración del servidor cada vez que reaplicas el playbook.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
docker run --rm -it -v "$PWD":/playbooks ansible/ansible-runner ansible-playbook -i /playbooks/inventory.ini --ask-vault-pass /playbooks/site.yml
```

```bash
mkdir ejemplo-ansible && cd ejemplo-ansible
```

```bash
ansible-vault encrypt_string 'sk-rutaflow-lab-xxx' --name 'api_key'
```

```yaml
- hosts: all
  become: true
  vars_files:
    - vault.yml
  tasks:
    - name: Configurar API key de RutaFlow
      lineinfile:
        path: /etc/environment
        regexp: '^RUTAFLOW_API_KEY='
        line: "RUTAFLOW_API_KEY={{ api_key }}"
        state: present
```

```ini
[lab]
servidor ansible_host=192.0.2.10 ansible_user=ubuntu
```

> **Trampa común:** Usar `ansible-vault` sin pasar `--ask-vault-pass` o `--vault-password-file` en pipelines automatizados, o escribir una expresión `regexp` demasiado amplia en `lineinfile` que termine sobrescribiendo otras variables similares en `/etc/environment`.

#### Ejercicio verificable 5
Observa la tarea `Configurar API key de RutaFlow` con `lineinfile`. ¿Por qué el `regexp: '^RUTAFLOW_API_KEY='` garantiza la idempotencia si cambias el valor de `api_key` en `vault.yml` y vuelves a ejecutar el playbook?

**Respuesta esperada:** Porque `lineinfile` busca una línea que empiece exactamente por `RUTAFLOW_API_KEY=`; en la primera ejecución la inserta, si el valor no cambió no hace nada (`changed=0`), y si `api_key` cambió en el vault reemplaza esa misma línea existente en lugar de añadir una duplicada.

</details>

### Tema 6: DevSecOps y métricas DORA · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Medir objetivamente la velocidad y estabilidad de entrega usando las cuatro métricas DORA (*Deployment Frequency*, *Lead Time for Changes*, *Change Failure Rate* y *MTTR*).
- Extraer métricas reales desde el historial de Git y eventos de despliegue de Kubernetes en lugar de estimaciones subjetivas.

> **Problema real:** Un equipo presume desplegar "muy rápido" porque hace muchos merges a `main`, pero los cambios tardan cinco días en llegar a producción por aprobaciones manuales y el 40 % requiere hotfixes urgentes; sin medir DORA, optimizan la fase equivocada del flujo.

> **Modelo mental:** Las métricas DORA evalúan la salud integral del sistema de entrega en dos ejes complementarios: **velocidad** (Frecuencia de despliegue y Lead Time desde el commit hasta producción) y **estabilidad** (Tasa de fallo de cambios y MTTR para recuperarse). Optimizar velocidad sin estabilidad solo acelera los incidentes.

#### Glosario del tema
- **Lead Time for Changes:** Tiempo transcurrido desde que un commit se integra en la rama principal hasta que se ejecuta con éxito en producción.
- **Change Failure Rate (CFR):** Porcentaje de despliegues a producción que provocan una degradación o requieren rollback/hotfix inmediato.
- **MTTR (*Mean Time to Recovery*):** Tiempo promedio que tarda el equipo en restaurar el servicio tras detectar un incidente en producción.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A[Commits] --> B[Pipeline CI/CD]
  B -->|exito + gate seguridad| C[Despliegue real a produccion]
  B -->|fallo/reintento| B
  C --> D[4 metricas DORA]
```

1. Cada commit integrado entra al pipeline CI/CD; si fallan las pruebas o el *gate* de seguridad, el cambio entra en bucle de fallo/reintento y no se contabiliza como despliegue válido.
2. Únicamente los cambios aprobados llegan a producción, dejando trazas objetivas en `git log` y en los eventos `Started` de `kubectl get events`.
3. Con esos despliegues reales se calculan las **4 métricas DORA** (*Deployment Frequency*, *Lead Time*, *Change Failure Rate* y *MTTR*), evitando confundir merges rápidos con entregas estables en producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
kubectl get events --field-selector reason=Started -n rutaflow --sort-by='.lastTimestamp'
```

```bash
mkdir ejemplo-dora && cd ejemplo-dora
```

```bash
#!/usr/bin/env bash
set -euo pipefail
PROJECT_DIR=${1:?Indica la carpeta Git de tu propio proyecto}
: "${DEPLOY_TIME:?Define DEPLOY_TIME}"
: "${COMMIT_TIME:?Define COMMIT_TIME}"

# Frecuencia de despliegue: despliegues EXITOSOS a producción por día
git -C "$PROJECT_DIR" log --since="30 days ago" --grep="deploy: production" --oneline | wc -l

# Lead time: desde el commit hasta el despliegue exitoso
echo "$(( $(date -d "$DEPLOY_TIME" +%s) - $(date -d "$COMMIT_TIME" +%s) )) segundos"
```

```bash
export COMMIT_TIME="2026-07-15T10:00:00Z"
export DEPLOY_TIME="2026-07-15T12:30:00Z"
bash medir_dora.sh /ruta/a/tu/proyecto
```

> **Trampa común:** Usar la frecuencia de commits o ejecuciones fallidas de CI como "Deployment Frequency", o medir el Lead Time desde que se creó el ticket en Jira en lugar de desde el commit integrado: distorsiona las métricas DORA e impide comparar mejoras técnicas del pipeline.

#### Ejercicio verificable 6
En `medir_dora.sh`, con `COMMIT_TIME="2026-07-15T10:00:00Z"` y `DEPLOY_TIME="2026-07-15T12:30:00Z"`, ¿qué valor en segundos calcula el script para el Lead Time y qué condición filtra el comando `git log` para la frecuencia de despliegue?

**Respuesta esperada:** Calcula `9000 segundos` (2 horas y 30 minutos), y el comando `git log` filtra únicamente los commits de los últimos 30 días cuyo mensaje contenga `"deploy: production"`.

</details>
