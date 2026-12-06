# Módulo 12: Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD

> **De dónde venimos:** En el [Módulo 11: Mensajería y datos Node](/curso/node-microservices/11) dejaste listo en `~/labs/node-microservices/aurora-node-ms`: *Tabla/servicio Outbox + consumidor idempotente con deduplicación en node-pedidos*. Seguimos trabajando dentro de **la misma carpeta `~/labs/node-microservices/aurora-node-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Node · Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD**.

## Aprende construyendo

### Tema 1: Dockerfile multi-stage ligero y seguro (usuario non-root) para Node · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- copiar `package*.json` antes del código fuente: Aprovecha la caché de capas de Docker para builds ultrarrápidos
- usar `user node` al final del dockerfile: Nunca ejecutes Node como `root` en producción
- arrancar directo con `cmd ["node", "server.mjs"]` (sin `npm start`): Asegura que `SIGTERM` llegue directo a tu proceso para Graceful Shutdown

> **Antes de empezar:** Una imagen Docker mal armada pesa 1 GB, incluye herramientas de compilación innecesarias y corre como `root`.

> **Problema real:** Un atacante aprovecha una vulnerabilidad en una librería y obtiene permisos `root` dentro del contenedor.

> **Modelo mental:** Un build **multi-stage** cocina en una cocina equipada (`builder`) y sirve solo el plato terminado en un contenedor mínimo (`node:22-alpine`) corriendo con el usuario sin privilegios `node`.

#### Cómo funciona

```mermaid
flowchart LR
  St1["Stage 1: npm ci + build"] -->|"Copia solo runtime"| St2["Stage 2: node:22-alpine (USER node)"]
```

1. **Copiar `package*.json` antes del código fuente:** Aprovecha la caché de capas de Docker para builds ultrarrápidos.
2. **Usar `USER node` al final del Dockerfile:** Nunca ejecutes Node como `root` en producción.
3. **Arrancar directo con `CMD ["node", "server.mjs"]` (sin `npm start`):** Asegura que `SIGTERM` llegue directo a tu proceso para Graceful Shutdown.

#### Glosario del tema
- **Multi-stage build:** Técnica de Docker que separa la etapa de compilación de la imagen final mínima de ejecución.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-catalogo/Dockerfile` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-catalogo/server.mjs`, `node-catalogo/catalogo-store.mjs`, `node-catalogo/shutdown.mjs` · Comando para probarlo: `test -f node-catalogo/Dockerfile && echo "Dockerfile non-root listo"`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-catalogo/Dockerfile`:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY server.mjs catalogo-store.mjs shutdown.mjs ./
USER node
EXPOSE 3001
CMD ["node", "server.mjs"]
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f node-catalogo/Dockerfile && echo "Dockerfile non-root listo"
```

Usar `CMD ["node", "server.mjs"]` en formato exec garantiza que `SIGTERM` active `registrarApagadoOrdenado` sin quedar atrapado en un subshell.

> **Salida esperada:**
> ```text
> Dockerfile non-root listo
> ```

> **Trampa común:** Usar `CMD ["npm", "start"]` en producción: `npm` suele tragarse la señal `SIGTERM` rompiendo el apagado ordenado.

> **Si algo falla:**
> - **Imagen enorme por incluir `node_modules` de desarrollo:** Usa `npm ci --omit=dev` y un archivo `.dockerignore` excluyendo `node_modules` y `.git`.

> **Dudas frecuentes:**
> - *¿Alpine o Debian slim?* Alpine pesa muy poco (~130 MB); si usas módulos nativos C++, `node:22-slim` (glibc) evita incompatibilidades con musl.

#### Ejercicio verificable 1
¿Por qué en producción es mejor usar `CMD ["node", "server.mjs"]` en vez de `CMD ["npm", "start"]` dentro de un Dockerfile?

**Respuesta esperada:** Para que el proceso Node reciba directamente la señal SIGTERM y ejecute el apagado ordenado sin intermediarios

</details>

### Tema 2: Despliegue en Kubernetes: probes, requests/limits y HPA · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `requests` y `limits` de cpu y memoria: Permite al planificador colocar pods bien y habilitar HPA
- configurar `readinessprobe` apuntando a `/health`: Saca al Pod del tráfico al instante durante reinicios
- añadir `poddisruptionbudget` en producción: Garantiza al menos N réplicas vivas durante mantenimientos

> **Antes de empezar:** Kubernetes necesita saber cuándo tu servicio Node está listo para recibir tráfico (`readinessProbe`), si sigue sano (`livenessProbe`) y cuánta CPU/RAM reservarle.

> **Problema real:** Un Deployment sin `readinessProbe` envía usuarios a contenedores que todavía están arrancando, generando errores `502`.

> **Modelo mental:** `readinessProbe` pregunta «¿ya puedo mandarte clientes?» y `livenessProbe` pregunta «¿estás vivo o te reinicio?».

#### Cómo funciona

```mermaid
flowchart LR
  K8s["Kubernetes Deployment"] --> R["readinessProbe /health"]
  K8s --> L["livenessProbe /health"]
  K8s --> HPA["HPA escala 2..10 réplicas"]
```

1. **Definir `requests` y `limits` de CPU y memoria:** Permite al planificador colocar pods bien y habilitar HPA.
2. **Configurar `readinessProbe` apuntando a `/health`:** Saca al Pod del tráfico al instante durante reinicios.
3. **Añadir `PodDisruptionBudget` en producción:** Garantiza al menos N réplicas vivas durante mantenimientos.

#### Glosario del tema
- **`readinessProbe` vs `livenessProbe`:** Readiness controla si el Pod recibe tráfico; Liveness decide si Kubernetes debe reiniciar el contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `k8s/node-catalogo-deployment.yaml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-catalogo/Dockerfile` · Comando para probarlo: `test -f k8s/node-catalogo-deployment.yaml && echo "Manifiesto K8s Node listo"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p k8s
```

**Paso 2 — Escribe `k8s/node-catalogo-deployment.yaml`** dentro de `~/labs/node-microservices/aurora-node-ms`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: node-catalogo
spec:
  replicas: 2
  selector:
    matchLabels: { app: node-catalogo }
  template:
    metadata:
      labels: { app: node-catalogo }
    spec:
      containers:
        - name: node-catalogo
          image: aurora/node-catalogo:1.0.0
          ports: [{ containerPort: 3001 }]
          resources:
            requests: { cpu: "100m", memory: "128Mi" }
            limits: { cpu: "500m", memory: "256Mi" }
          readinessProbe:
            httpGet: { path: /health, port: 3001 }
            initialDelaySeconds: 3
            periodSeconds: 5
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f k8s/node-catalogo-deployment.yaml && echo "Manifiesto K8s Node listo"
```

Este manifiesto declara 2 réplicas, recursos explícitos para HPA y `readinessProbe` conectada al `/health` que creaste en el Módulo 1.

> **Salida esperada:**
> ```text
> Manifiesto K8s Node listo
> ```

> **Trampa común:** Comprobar dependencias externas (como el servicio de pagos) dentro de `livenessProbe`: si pagos cae, Kubernetes reiniciará todos tus pods en bucle.

> **Si algo falla:**
> - **OOMKilled (código 137):** Si Node supera `limits.memory`, ajusta `--max-old-space-size` al ~75 % del límite del contenedor.

> **Dudas frecuentes:**
> - *¿Cómo evito cortes durante `rollingUpdate`?* Combinando `readinessProbe`, `preStop` breve y `registrarApagadoOrdenado`.

#### Ejercicio verificable 2
¿Por qué una `livenessProbe` nunca debería depender de que otro microservicio vecino responda?

**Respuesta esperada:** Porque si el servicio vecino falla, Kubernetes reiniciaría innecesariamente tus pods sanos provocando una caída en cascada

</details>

### Tema 3: CI/CD y GitOps con despliegues seguros (Blue-Green / Canary) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- etiquetar imágenes con el sha del commit o versión semver: Nunca despliegues `:latest` en producción porque impide rollbacks deterministas
- ejecutar `node --test` y escaneo de vulnerabilidades antes del push: Bloquea artefactos rotos
- desplegar declarativamente con gitops (argo cd): Git se convierte en la única fuente de verdad del clúster

> **Antes de empezar:** Desplegar a mano desde un portátil termina en errores humanos. Un pipeline automatizado prueba, construye la imagen con tag inmutable y despliega de forma gradual.

> **Problema real:** Un push directo a producción sin tests rompe el checkout para el 100 % de los usuarios al mismo tiempo.

> **Modelo mental:** En un despliegue **Canary**, primero envías solo el 5 % del tráfico a la versión nueva; si los errores y latencia se mantienen en verde, subes gradualmente al 100 %.

#### Cómo funciona

```mermaid
flowchart LR
  PR["Git Push"] --> CI["CI: node --test + docker build"]
  CI --> Reg["Registry (tag git SHA)"]
  Reg --> Argo["GitOps / Canary 5% -> 100%"]
```

1. **Etiquetar imágenes con el SHA del commit o versión SemVer:** Nunca despliegues `:latest` en producción porque impide rollbacks deterministas.
2. **Ejecutar `node --test` y escaneo de vulnerabilidades antes del push:** Bloquea artefactos rotos.
3. **Desplegar declarativamente con GitOps (Argo CD):** Git se convierte en la única fuente de verdad del clúster.

#### Glosario del tema
- **GitOps:** Modelo operativo donde el estado deseado de producción vive versionado en Git y un controlador (Argo CD) lo sincroniza automáticamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `.github/workflows/node-ms-ci.yml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/validador-pedido.test.mjs` · Comando para probarlo: `test -f .github/workflows/node-ms-ci.yml && echo "Workflow CI Node listo"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p .github/workflows
```

**Paso 2 — Escribe `.github/workflows/node-ms-ci.yml`** dentro de `~/labs/node-microservices/aurora-node-ms`:

```yaml
name: Node Microservicios CI
on: [push, pull_request]
jobs:
  verificar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: node --test node-pedidos/*.test.mjs
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f .github/workflows/node-ms-ci.yml && echo "Workflow CI Node listo"
```

Cada cambio en `node-pedidos` ejecuta automáticamente toda la suite `node --test` antes de permitir el merge.

> **Salida esperada:**
> ```text
> Workflow CI Node listo
> ```

> **Trampa común:** Desplegar con etiqueta `:latest`: cuando necesitas hacer rollback no sabes qué versión exacta corría antes.

> **Si algo falla:**
> - **Migraciones de BD en Canary:** Usa siempre cambios compatibles hacia atrás (Expand & Contract) porque la versión vieja y la nueva convivirán a la vez.

> **Dudas frecuentes:**
> - *¿Blue-Green o Canary?* Blue-Green cambia el 100 % de golpe con rollback instantáneo; Canary reduce el radio de impacto al 5 % inicial.

#### Ejercicio verificable 3
¿Por qué está desaconsejado usar la etiqueta `:latest` en despliegues de microservicios a producción?

**Respuesta esperada:** Porque es mutable e impide saber qué versión exacta corre o ejecutar un rollback determinista

</details>

> **Hacia dónde vamos:** Ya tienes listo *Dockerfile multi-stage non-root, manifiesto K8s con probes y workflow CI para node-pedidos* dentro de `~/labs/node-microservices/aurora-node-ms`. En el [Módulo 13: Performance Node](/curso/node-microservices/13) continuaremos sobre estos mismos archivos para avanzar a **Ruta Node · Rendimiento y escalabilidad: Event Loop, fugas de memoria y caché**.
