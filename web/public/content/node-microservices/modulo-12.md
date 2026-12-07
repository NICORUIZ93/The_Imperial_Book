# Módulo 12: Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Dockerfile multi-stage ligero y seguro (usuario non-root) para Node**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD**.

**Ficha conceptual (las 5 preguntas clave para Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD**. |


### Tema 1: Dockerfile multi-stage ligero y seguro (usuario non-root) para Node · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- copiar `package*.json` antes del código fuente: Aprovecha la caché de capas de Docker para builds ultrarrápidos
- usar `user node` al final del dockerfile: Nunca ejecutes Node como `root` en producción
- arrancar directo con `cmd ["node", "server.mjs"]` (sin `npm start`): Asegura que `SIGTERM` llegue directo a tu proceso para Graceful Shutdown

**Problema real:** Un atacante aprovecha una vulnerabilidad en una librería y obtiene permisos `root` dentro del contenedor.

**Modelo mental:** Un build **multi-stage** cocina en una cocina equipada (`builder`) y sirve solo el plato terminado en un contenedor mínimo (`node:22-alpine`) corriendo con el usuario sin privilegios `node`.

#### Cómo funciona

```mermaid
flowchart LR
  St1["Stage 1: npm ci + build"] -->|"Copia solo runtime"| St2["Stage 2: node:22-alpine (USER node)"]
```

1. **Copiar `package*.json` antes del código fuente:** Aprovecha la caché de capas de Docker para builds ultrarrápidos.
2. **Usar `USER node` al final del Dockerfile:** Nunca ejecutes Node como `root` en producción.
3. **Arrancar directo con `CMD ["node", "server.mjs"]` (sin `npm start`):** Asegura que `SIGTERM` llegue directo a tu proceso para Graceful Shutdown.

#### Conceptos clave
- **Multi-stage build:** Técnica de Docker que separa la etapa de compilación de la imagen final mínima de ejecución.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Dockerfile non-root listo
```

> **Trampa común:** Usar `CMD ["npm", "start"]` en producción: `npm` suele tragarse la señal `SIGTERM` rompiendo el apagado ordenado.

**Si algo falla:**
- **Imagen enorme por incluir `node_modules` de desarrollo:** Usa `npm ci --omit=dev` y un archivo `.dockerignore` excluyendo `node_modules` y `.git`.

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

**Problema real:** Un Deployment sin `readinessProbe` envía usuarios a contenedores que todavía están arrancando, generando errores `502`.

**Modelo mental:** `readinessProbe` pregunta «¿ya puedo mandarte clientes?» y `livenessProbe` pregunta «¿estás vivo o te reinicio?».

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

#### Conceptos clave
- **`readinessProbe` vs `livenessProbe`:** Readiness controla si el Pod recibe tráfico; Liveness decide si Kubernetes debe reiniciar el contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Manifiesto K8s Node listo
```

> **Trampa común:** Comprobar dependencias externas (como el servicio de pagos) dentro de `livenessProbe`: si pagos cae, Kubernetes reiniciará todos tus pods en bucle.

**Si algo falla:**
- **OOMKilled (código 137):** Si Node supera `limits.memory`, ajusta `--max-old-space-size` al ~75 % del límite del contenedor.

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

**Problema real:** Un push directo a producción sin tests rompe el checkout para el 100 % de los usuarios al mismo tiempo.

**Modelo mental:** En un despliegue **Canary**, primero envías solo el 5 % del tráfico a la versión nueva; si los errores y latencia se mantienen en verde, subes gradualmente al 100 %.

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

#### Conceptos clave
- **GitOps:** Modelo operativo donde el estado deseado de producción vive versionado en Git y un controlador (Argo CD) lo sincroniza automáticamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Workflow CI Node listo
```

**Trampa común:** Desplegar con etiqueta `:latest`: cuando necesitas hacer rollback no sabes qué versión exacta corría antes.

**Si algo falla:**
- **Migraciones de BD en Canary:** Usa siempre cambios compatibles hacia atrás (Expand & Contract) porque la versión vieja y la nueva convivirán a la vez.

#### Ejercicio verificable 3
¿Por qué está desaconsejado usar la etiqueta `:latest` en despliegues de microservicios a producción?

**Respuesta esperada:** Porque es mutable e impide saber qué versión exacta corre o ejecutar un rollback determinista

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Dockerfile multi-stage ligero y seguro (usuario non-root) para Node**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un microservicio Node hace llamadas HTTP encadenadas sin `AbortController` / timeout, acumulando sockets abiertos hasta agotar descriptores.

#### Procedimiento recomendado antes de programar (Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Contenedores Docker multi-stage, Kubernetes, HPA y CI/CD** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/node-microservices/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/node-microservices/13).
