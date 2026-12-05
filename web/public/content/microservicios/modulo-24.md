# Módulo 24 · Docker, Kubernetes y CI/CD para Node.js

Llevar un microservicio Node.js a producción empieza mucho después de `npm start`: requiere imágenes OCI mínimas y seguras con **Docker multi-stage** (sin compiladores TypeScript ni `devDependencies`), manifiestos Kubernetes con límites claros y probes de salud separados, autoescalado **HPA**, pipelines automatizados con **GitHub Actions**, rollouts sin downtime (**Blue-Green / Canary**) y reconciliación continua **GitOps (ArgoCD)**.

## Objetivos del módulo

- Construir Dockerfiles **multi-stage** en Node 24 corriendo como usuario sin privilegios (`USER node`) y omitiendo `devDependencies`.
- Configurar `Deployment`, `Service`, `readinessProbe`/`livenessProbe` y `resources` exactos (`requests` y `limits`) evitando `OOMKilled` en Kubernetes.
- Configurar autoescalado **HPA v2** respaldado por `requests` válidos y automatizar testing/build seguro en **GitHub Actions**.
- Implementar despliegues **Blue-Green / Canary** guiados por SLOs y eliminar cambios manuales mediante **GitOps (ArgoCD)**.

> **De dónde venimos:** En el [Módulo 23: Spring · K8s y entrega](/curso/microservicios/23) cerraste *Entrega segura y reproducible*. Ahora abres `~/labs/microservicios/m24` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Docker, Kubernetes y CI/CD para Node**.

## Aprende construyendo

### Tema 1: Dockerfile multi-stage para Node.js / TypeScript · Intermedio · 120 min

> **Problema real:** Un servicio empaca toda la carpeta de desarrollo (`typescript`, tests, cachés, `.git`) en una imagen de 1.1 GB ejecutándose como `root`, tardando minutos en cada deploy y llenando reportes de vulnerabilidades por dependencias `dev`.

> **Modelo mental:** Usa una cocina (**stage `build`**) para compilar TypeScript (`npm run build`), y sirve en un comedor limpio (**stage `runtime`**) copiando únicamente `dist/` y `npm ci --omit=dev` bajo el usuario estándar sin privilegios **`USER node`**.

<details>
<summary>Capa 1: Versión esencial — Dockerfile multi-stage limpio en Node 24</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m24` · Archivo/entorno `package-lock.json` · Estado previo: arrancas limpio en `~/labs/microservicios/m24` tras completar la preparación inicial del capítulo · Ejecución: `docker build -t lab-app:dev .`.

```dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY --from=build /app/package*.json ./
RUN npm ci --omit=dev
USER node
CMD ["node", "dist/server.js"]
```

Incluye siempre `.dockerignore` con `node_modules/`, `.git/`, `dist/`, `.env*` y `coverage/` para acelerar envíos de contexto y no filtrar credenciales locales.

</details>

<details>
<summary>Capa 2: Profundización profesional — Señales `SIGTERM` sin PID 1 zombies</summary>

No lances tu app en Docker con `CMD ["npm", "start"]`: `npm` suele interceptar o perder señales `SIGTERM` de Kubernetes impidiendo el cierre ordenado (*graceful shutdown*) del servidor HTTP/pools. Usa **`CMD ["node", "dist/server.js"]`** en formato array (`exec form`) y maneja `process.on('SIGTERM', ...)` cerrando servidor y conexiones BD.

</details>

> **Trampa común:** Ejecutar `CMD npm start` (shell form / wrapper npm) en contenedores Node o incluir `node_modules` locales en el contexto por olvidar `.dockerignore`.

#### Glosario del tema

- **`npm ci --omit=dev`**: instalación determinista desde `package-lock.json` excluyendo herramientas de compilación y test (`devDependencies`).
- **Exec form (`CMD ["node", ...]`)**: sintaxis JSON de Dockerfile que ejecuta Node directamente como proceso principal recibiendo señales `SIGTERM` del kernel sin shell intermedio.

#### Ejercicio verificable

¿Por qué la sintaxis `CMD ["node", "dist/server.js"]` es preferible a `CMD ["npm", "run", "start"]` dentro de contenedores Kubernetes?

<details>
<summary>Ver solución comentada</summary>

Porque cuando Kubernetes envía `SIGTERM` para retirar un pod, `npm` puede no reenviar limpiamente la señal al subproceso `node`, haciendo que el pod consuma los 30 segundos esperando timeout y muera bruscamente por `SIGKILL` cortando peticiones activas.

</details>

---

### Tema 2: Kubernetes: Deployments, Probes y `resources` · Avanzado · 150 min

> **Problema real:** Tras un despliegue rolling update, los nuevos pods empiezan a recibir tráfico antes de abrir su pool PostgreSQL provocando ráfagas `502/503`, o mueren sin parar con `OOMKilled` porque V8 superó la memoria del nodo sin `limits` definidos.

> **Modelo mental:** Declara en cada `Deployment` tres garantías: cuántas réplicas corren, **cuándo puede entrar tráfico (`readinessProbe`) vs cuándo reiniciar el proceso (`livenessProbe`)**, y **cuánta RAM/CPU garantiza (`requests`) y limita (`limits`)** el contenedor.

<details>
<summary>Capa 1: Versión esencial — Manifiesto K8s completo para API Node</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m24` · Archivo/entorno `service-config.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m24` · Ejecución: `kubectl apply -f service-config.yaml`.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
spec:
  replicas: 2
  selector:
    matchLabels: { app: orders-api }
  template:
    metadata:
      labels: { app: orders-api }
    spec:
      containers:
        - name: api
          image: ghcr.io/acme/orders-api:1.0.0
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet: { path: /health/ready, port: 3000 }
          livenessProbe:
            httpGet: { path: /health/live, port: 3000 }
          resources:
            requests: { cpu: "100m", memory: "128Mi" }
            limits: { cpu: "500m", memory: "256Mi" }
```

</details>

<details>
<summary>Capa 2: Profundización profesional — `--max-old-space-size` de V8 frente al cgroup</summary>

En contenedores Linux con poca RAM (`limits.memory: 256Mi`), Node 20+/24 detecta cgroups modernos bastante bien, pero configurar `NODE_OPTIONS=--max-old-space-size=192` asegura que el recolector V8 ejecute GC agresivo antes de tocar el techo de 256 MiB considerando buffers nativos y librerías C++ (evitando `OOMKilled` abrupto).

</details>

> **Trampa común:** Desplegar pods sin `requests`/`limits` ni `readinessProbe` distinta de `livenessProbe`: un fallo de Redis hará reiniciar todos tus pods en bucle.

#### Glosario del tema

- **Rolling Update**: reemplazo progresivo de pods viejos por nuevos esperando a que cada nuevo pod supere su `readinessProbe` antes de terminar los antiguos.
- **`OOMKilled` (Out Of Memory Killed)**: terminación instantánea de un contenedor por el kernel Linux (`Exit 137`) al rebasar `limits.memory`.

#### Ejercicio verificable

Si configuras `livenessProbe` consultando `SELECT 1` contra PostgreSQL, ¿qué peligro introduces en Kubernetes?

<details>
<summary>Ver solución comentada</summary>

Si PostgreSQL sufre una pausa o failover de 15 segundos, todos tus pods Node fallan el `livenessProbe` y Kubernetes los reinicia masivamente a la vez — generando una tormenta de reconexiones en el instante en que la base intenta recuperarse. `readinessProbe` puede fallar temporalmente mientras `livenessProbe` sigue verde.

</details>

---

### Tema 3: Horizontal Pod Autoscaler (HPA) · Intermedio · 90 min

> **Problema real:** Un servicio Node stateless atiende picos horarios multiplicados por 5; con réplicas estáticas o está sobredimensionado gastando nube 20 horas al día o se colapsa en hora punta.

> **Modelo mental:** El **HPA** mide la utilización de recursos frente al **`requests`** configurado en cada pod (por ejemplo CPU > 70% de `100m`) y añade réplicas dentro de `minReplicas..maxReplicas`. Si el cuello real está en PostgreSQL y no en los pods Node, escalar pods multiplicará la saturación de BD.

<details>
<summary>Capa 1: Versión esencial — Manifiesto HPA v2</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m24` · Archivo/entorno `service-config.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m24` · Ejecución: `kubectl apply -f service-config.yaml`.

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: orders-api
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: orders-api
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

</details>

<details>
<summary>Capa 2: Profundización profesional — El límite real de escalar pods stateless</summary>

Antes de subir `maxReplicas` de 10 a 50 en Node.js, haz dos verificaciones:
1. Asegúrate de no almacenar sesiones, websockets sueltos ni caché crítica solo en memoria local sin **Redis compartido**.
2. Multiplica `maxReplicas * poolMaxPostgreSQL`: si no usas **PgBouncer**, 40 pods pueden agotar las conexiones máximas de tu servidor SQL.

</details>

> **Trampa común:** Olvidar definir `resources.requests.cpu` en el Deployment del HPA (impide calcular porcentaje de uso) o escalar pods cuando el cuello de botella real está en locks de la base de datos.

#### Glosario del tema

- **Scale-out (Horizontal Scaling)**: añadir más instancias idénticas stateless para repartir carga entre ellas.
- **CPU Throttling**: limitación artificial impuesta por Kubernetes cuando un pod alcanza su `limits.cpu`, disparando la latencia p99 del Event Loop Node.

#### Ejercicio verificable

¿Por qué muchos equipos en Node.js eliminan `limits.cpu` (manteniendo `requests.cpu` y `limits.memory` estrictos) en cargas sensibles a latencia p99?

<details>
<summary>Ver solución comentada</summary>

Porque en Kubernetes `limits.cpu` aplica cuotas CFS muy cortas (p. ej. 100 ms): si el único hilo del Event Loop tiene un pico legítimo de 60 ms serializando JSON puede quedarse congelado los últimos 40 ms por throttling artificial aun teniendo el nodo anfitrión CPU libre, disparando latencias de cola.

</details>

---

### Tema 4: Pipelines CI seguros con GitHub Actions · Intermedio · 120 min

> **Problema real:** Un cambio roto pasa a `main` porque los tests se saltaron "para ir rápido", el workflow tiene permisos de escritura completos (`permissions: write-all`) y las pruebas locales usan versiones distintas de Node.

> **Modelo mental:** Tu pipeline CI es la puerta de calidad reproducible: corre en entorno limpio Linux usando `actions/checkout`, Node pinneado (`node-version: 24`), `npm ci` determinista, linter/typecheck/tests, build Docker e inventario de CVEs — todo bajo **permisos mínimos (`GITHUB_TOKEN` de solo lectura salvo publicación)** y secretos en OIDC / GitHub Secrets.

<details>
<summary>Capa 1: Versión esencial — Workflow mínimo sólido de CI</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m24` · Archivo/entorno `package-lock.json` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m24` · Ejecución: `kubectl apply -f package-lock.json`.

```yaml
name: ci
on: [push, pull_request]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test
```

</details>

<details>
<summary>Capa 2: Profundización profesional — OIDC sin claves AWS/GCP estáticas</summary>

En vez de guardar `AWS_ACCESS_KEY_ID` estáticas que caducan o pueden filtrarse en GitHub Secrets, configura **GitHub Actions OIDC Federation**: el runner pide tokens temporales efímeros por ejecución directamente al proveedor cloud o registry (`ghcr.io` vía `packages: write`).

</details>

> **Trampa común:** Usar `npm install` en CI en lugar de `npm ci` (muta `package-lock.json` y permite instalar versiones menores distintas no probadas) o dar acceso `secrets` a forks externos en `pull_request_target` inseguro.

#### Glosario del tema

- **`npm ci` (Clean Install)**: instalación estricta que exige coincidencia exacta con `package-lock.json` y borra `node_modules` previo.
- **OIDC Federation (CI)**: intercambio de tokens efímeros entre GitHub Actions y nube sin almacenar credenciales estáticas de larga vida.

#### Ejercicio verificable

¿Por qué `npm ci` es obligatorio en pipelines CI frente a `npm install`?

<details>
<summary>Ver solución comentada</summary>

`npm ci` garantiza reproducibilidad exacta leyendo el lockfile sin modificarlo y aborta inmediatamente si `package.json` y `package-lock.json` están desincronizados.

</details>

---

### Tema 5: Despliegues progresivos: Blue-Green y Canary · Avanzado · 120 min

> **Problema real:** Lanzas la nueva versión `v2` reemplazando todos los pods a la vez; un bug en deserialización tumba el 100% de las compras durante los 8 minutos que tarda reconstruir o revertir manualmente.

> **Modelo mental:** **Blue-Green** mantiene paralelos el entorno actual (`blue`) y el nuevo (`green`) conmutando de golpe el balanceador (ideal si tienes presupuestos para duplicar temporalmente flota y quieres rollback instantáneo); **Canary** desvía primero un pequeño porcentaje (`5% -> 25% -> 100%`) midiendo tasa de error `5xx` y latencia `p99` antes de avanzar.

```mermaid
flowchart LR
  U[Trafico] --> LB[Gateway / Ingress]
  LB -->|90%| V1[v1 estable]
  LB -->|10%| V2[v2 canary]
```

<details>
<summary>Capa 1: Versión esencial — Lógica de ruteo por peso Canary</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m24` · Archivo/entorno `rollout.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 4** dentro de `~/labs/microservicios/m24` · Ejecución: `node rollout.mjs`.

```js
// rollout.mjs
function routeTraffic(percentCanary, sample = Math.random() * 100) {
  return sample < percentCanary ? 'canary' : 'stable';
}

console.log('p10 sample 5:', routeTraffic(10, 5));   // canary
console.log('p10 sample 50:', routeTraffic(10, 50)); // stable
console.log('disabled:', routeTraffic(0, 5));        // stable
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Compatibilidad BD durante Blue-Green/Canary</summary>

Durante un despliegue Canary o Blue-Green **v1 y v2 corren simultáneamente contra la misma base PostgreSQL**. Por tanto, toda migración de esquema ejecutada previa al despliegue debe ser **retrocompatible con v1** (**Expand & Contract**): añade columnas nullable o nuevas tablas primero; borra las columnas antiguas únicamente cuando v1 ya haya sido retirada por completo.

</details>

> **Trampa común:** Desplegar una migración SQL destructiva (`DROP COLUMN price`) antes o durante un rollout Canary donde pods `v1` todavía están sirviendo al 90% de usuarios.

#### Glosario del tema

- **Blue-Green Deployment**: estrategia con dos entornos completos paralelos donde el enrutador cambia de entorno sano instantáneamente tras smoke tests.
- **Expand & Contract**: técnica de evolución incremental de esquemas SQL para permitir convivencia segura de versiones `v1` y `v2` durante rollouts.

#### Ejercicio verificable

Si `v2` elimina una columna que `v1` sigue leyendo en `SELECT *`, ¿qué ocurre en la fase inicial del 10% Canary?

<details>
<summary>Ver solución comentada</summary>

El 90% del tráfico atendido por `v1` empezará a fallar con errores SQL al desaparecer la columna. Debes desplegar primero `v2` leyendo solo las columnas nuevas, retirar `v1` al 100% estable, y solo en un release posterior eliminar la columna heredada.

</details>

---

### Tema 6: GitOps con ArgoCD para flotas Node · Avanzado · 120 min

> **Problema real:** Dos ingenieros aplican ajustes rápidos con `kubectl scale` y `kubectl set env` sin pasar por repositorio; días después nadie puede recrear el clúster en otra región ni explicar por qué staging y producción se comportan distinto.

> **Modelo mental:** En **GitOps**, nadie ejecuta cambios imperativos con `kubectl apply` sobre producción: todo ajuste entra por PR revisado al repositorio declarativo, y **ArgoCD** compara y reconcilia automáticamente cualquier discrepancia (`OutOfSync` -> `Synced`).

<details>
<summary>Capa 1: Versión esencial — Reconciliación declarativa de estado</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m24` · Archivo/entorno `reconcile.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 5** dentro de `~/labs/microservicios/m24` · Ejecución: `node reconcile.mjs`.

```js
// reconcile.mjs
const desiredFromGit = { app: 'orders-api', image: 'ghcr.io/acme/orders-api:1.0.0', replicas: 2 };
const actualInCluster = { app: 'orders-api', image: 'ghcr.io/acme/orders-api:0.9.0', replicas: 2 };

const driftFields = Object.keys(desiredFromGit).filter(k => desiredFromGit[k] !== actualInCluster[k]);
console.log('drift-count:', driftFields.length, 'diff:', driftFields);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Self-Heal y Sealed/External Secrets</summary>

Como los manifiestos GitOps viven en Git, **jamás guardes `Secret` de Kubernetes en claro dentro de Git**: referencia secretos externos mediante **External Secrets Operator** (conectado a Vault/AWS Secrets Manager) o cífralos con **Sealed Secrets / SOPS** antes de hacer commit. Activa `selfHeal: true` para revertir cambios manuales accidentales en producción.

</details>

> **Trampa común:** Subir objetos `kind: Secret` con valores en simple Base64 a un repositorio GitOps creyendo que Base64 es cifrado.

#### Glosario del tema

- **Reconciliación continua (`Sync / Self-Heal`)**: bucle de control de ArgoCD/Flux que compara continuamente el clúster vivo con la rama declarada en Git.
- **External Secrets Operator**: controlador Kubernetes que sincroniza secretos desde Vault/AWS/GCP hacia objetos `Secret` nativos sin almacenar credenciales en Git.

#### Ejercicio verificable

¿Por qué Base64 en un `kind: Secret` estándar de Kubernetes no protege tus credenciales dentro de un repositorio Git?

<details>
<summary>Ver solución comentada</summary>

Porque Base64 es una codificación trivial reversible sin clave (`echo '...' | base64 -d`), no cifrado criptográfico. Cualquier persona con acceso de lectura al repositorio lee todas las contraseñas en un segundo.

</details>

---

## Cierre del módulo

Un ciclo de entrega profesional en Node.js empaqueta contenedores mínimos multi-stage sin `devDependencies` ni `root`, protege su estabilidad en Kubernetes con probes diferenciadas y HPA sobre límites reales, automatiza tests con `npm ci` en GitHub Actions, reduce riesgos con despliegues Blue-Green/Canary compatibles con BD y audita todo cambio vía GitOps.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Pipeline y despliegue operativo para microservicios Node* en `~/labs/microservicios/m24`. En el [Módulo 25: Node · Performance Node](/curso/microservicios/25) tomarás exactamente esta base para construir **Ruta Node · Performance y escalabilidad en Node**.
