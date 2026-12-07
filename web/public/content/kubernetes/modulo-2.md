# Módulo 2: Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué los Pods necesitan un Service: IP virtual fija y balanceo automático**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kubernetes funciona bajo un **bucle de reconciliación declarativo**: tú defines el estado deseado en manifiestos YAML (réplicas, sondas de salud, recursos) y los controladores observan continuamente el estado real del clúster para converger hacia él. Los Pods son efímeros por diseño; la estabilidad reside en Services, Deployments y probes bien configuradas. En este módulo aplicas exactamente ese principio al trabajar con **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster**.

**Ficha conceptual (las 5 preguntas clave para Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster** dentro de `kubernetes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster** en proyectos de kubernetes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kubernetes`. |
| **Por qué se aplica aquí** | Porque dominar **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster**. |


### Tema 1: Por qué los Pods necesitan un Service: IP virtual fija y balanceo automático · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `type: clusterip` (el defecto y más seguro para tráfico interno): Solo accesible dentro del clúster
- alinear `selector.app: aurora-api` con las labels del deployment: Kubernetes rellena automáticamente `EndpointSlices` solo con Pods `Ready`
- conocer el nombre dns completo `aurora-api.aurora.svc.cluster.local`: Dentro del mismo namespace basta escribir `http://aurora-api`

**Problema real:** Apuntar a la IP directa de un Pod hace que todo falle en el primer reinicio.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Otro Pod llama http://aurora-api"] --> Svc["Service ClusterIP (selector: app=aurora-api)"]
  Svc --> P1["Pod #1"]
  Svc --> P2["Pod #2"]
```

1. **Definir `type: ClusterIP` (el defecto y más seguro para tráfico interno):** Solo accesible dentro del clúster.
2. **Alinear `selector.app: aurora-api` con las labels del Deployment:** Kubernetes rellena automáticamente `EndpointSlices` solo con Pods `Ready`.
3. **Conocer el nombre DNS completo `aurora-api.aurora.svc.cluster.local`:** Dentro del mismo namespace basta escribir `http://aurora-api`.

#### Conceptos clave
- **`ClusterIP`:** Tipo de Service por defecto que asigna una IP estable privada dentro del clúster.
- **CoreDNS:** Servidor DNS interno de Kubernetes que resuelve nombres de Services a sus IPs virtuales.

[Laboratorio visual interactivo: Escala réplicas y simula caídas de Pods en vivo](/visuals/temas/kubernetes/cluster-replicas-selfheal.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/03-service.yaml`:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: aurora-api
  namespace: aurora
spec:
  type: ClusterIP
  selector:
    app: aurora-api
  ports:
    - name: http
      port: 80
      targetPort: 80
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/03-service.yaml && echo "Service aurora-api listo"
```

Cualquier otro servicio dentro del namespace `aurora` ya puede llamar simplemente a `http://aurora-api` sin conocer ninguna IP.

**Salida esperada:**
```text
Service aurora-api listo
```

> **Trampa común:** Poner un `selector` con una errata (`app: aurora_api` en vez de `aurora-api`): el Service se crea sin error pero `kubectl get endpoints` sale vacío.

**Si algo falla:**
- **Diagnosticar tráfico que no llega al Service:** Ejecuta `kubectl -n aurora get endpoints aurora-api` y verifica que lista las IPs de tus Pods.

#### Ejercicio verificable 1
Si un Service se crea correctamente pero `kubectl get endpoints` aparece vacío, ¿cuál es la causa más habitual?

**Respuesta esperada:** Que el selector del Service no coincide con las labels de los Pods (o ningún Pod está en estado Ready)

</details>

### Tema 2: ClusterIP vs NodePort vs LoadBalancer vs Headless Service · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reservar `clusterip` como elección por defecto: Menor coste y menor exposición
- evitar `nodeport` (puertos `30000-32767`) en producción directa: Solo útil para laboratorio o debajo de un balanceador
- conocer `headless service` para bases de datos y kafka: Devuelve las IPs individuales de cada Pod en DNS

**Problema real:** Crear 15 Services de tipo `LoadBalancer` en la nube dispara la factura mensual pagando 15 balanceadores públicos distintos.

#### Cómo funciona

```mermaid
flowchart LR
  Int["Interno"] --> CIP["ClusterIP"]
  Ext["Web pública"] --> Ing["1 Ingress / LoadBalancer"]
  DB["StatefulSet"] --> HL["Headless (clusterIP: None)"]
```

1. **Reservar `ClusterIP` como elección por defecto:** Menor coste y menor exposición.
2. **Evitar `NodePort` (puertos `30000-32767`) en producción directa:** Solo útil para laboratorio o debajo de un balanceador.
3. **Conocer `Headless Service` para bases de datos y Kafka:** Devuelve las IPs individuales de cada Pod en DNS.

#### Conceptos clave
- **`LoadBalancer`:** Tipo de Service que aprovisiona un balanceador de carga externo en el proveedor cloud.
- **Headless Service:** Service con `clusterIP: None` que permite descubrimiento directo Pod a Pod vía DNS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/tipos-service.md`:

```markdown
# Elección de tipo de Service
- **ClusterIP:** comunicación interna (90 % de tus servicios).
- **Ingress / Gateway API:** entrada HTTP/HTTPS única con TLS y rutas por host.
- **Headless (`clusterIP: None`):** StatefulSets (PostgreSQL, Kafka, Redis Cluster).
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/tipos-service.md && echo "Guia Services lista"
```

Elegir `ClusterIP` + un único `Ingress` ahorra miles de dólares al año en balanceadores cloud redundantes.

**Salida esperada:**
```text
Guia Services lista
```

> **Trampa común:** Exponer tu base de datos con `type: LoadBalancer` dejándola abierta a internet.

**Si algo falla:**
- **Nota:** En `port: 80` vs `targetPort: 3000`, `port` es el puerto del Service y `targetPort` es el puerto donde escucha tu contenedor.

#### Ejercicio verificable 2
¿Por qué es mejor exponer 10 microservicios HTTP detrás de un solo Ingress/Gateway con Services `ClusterIP` en lugar de crear 10 Services `LoadBalancer`?

**Respuesta esperada:** Ahorra costes de balanceadores cloud y centraliza certificados TLS, enrutamiento y seguridad en un único punto de entrada

</details>

### Tema 3: Resolución DNS entre namespaces y port-forward para depuración local · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar nombre corto dentro del mismo namespace y `<svc>.<ns>` entre namespaces: Claro y predecible
- usar `kubectl port-forward` para depurar sin abrir puertos públicos: Túnel cifrado temporal desde tu portátil
- probar conectividad interna lanzando un pod efímero `kubectl run --rm -it`: Cero herramientas extra en tus imágenes de producción

**Problema real:** Un servicio funciona en el mismo namespace, lo mueven a otro namespace y falla con `Name or service not known`.

#### Cómo funciona

```mermaid
flowchart LR
  Same["Mismo namespace"] -->|"http://aurora-api"| Svc["Service"]
  Other["Otro namespace"] -->|"http://aurora-api.aurora.svc.cluster.local"| Svc
```

1. **Usar nombre corto dentro del mismo namespace y `<svc>.<ns>` entre namespaces:** Claro y predecible.
2. **Usar `kubectl port-forward` para depurar sin abrir puertos públicos:** Túnel cifrado temporal desde tu portátil.
3. **Probar conectividad interna lanzando un Pod efímero `kubectl run --rm -it`:** Cero herramientas extra en tus imágenes de producción.

#### Conceptos clave
- **FQDN en K8s:** Nombre DNS completo `<servicio>.<namespace>.svc.cluster.local`.
- **`kubectl port-forward`:** Reenvía un puerto local hacia un Pod o Service privado del clúster de forma segura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/dns-y-port-forward.md`:

```markdown
# Resolución DNS y depuración rápida
- Mismo namespace: `http://aurora-api`
- Otro namespace: `http://aurora-api.aurora.svc.cluster.local`
- Túnel local temporal: `kubectl -n aurora port-forward svc/aurora-api 8080:80`
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/dns-y-port-forward.md && echo "Guia DNS K8s lista"
```

Nunca necesitas cambiar un Service a `LoadBalancer` solo para probarlo desde tu computadora: `port-forward` resuelve eso en 1 segundo.

**Salida esperada:**
```text
Guia DNS K8s lista
```

**Trampa común:** Usar `kubectl port-forward` como solución permanente para servir tráfico de usuarios reales.

**Si algo falla:**
- **Diagnóstico DNS rápido:** `kubectl -n aurora run nettest --rm -it --image=busybox:1.36 -- nslookup aurora-api`.

#### Ejercicio verificable 3
¿Cuál es el nombre DNS completo (FQDN) del Service `aurora-api` ubicado en el namespace `aurora`?

**Respuesta esperada:** aurora-api.aurora.svc.cluster.local

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué los Pods necesitan un Service: IP virtual fija y balanceo automático**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Alguien edita manualmente un `Pod` en vivo en lugar de actualizar el manifiesto del `Deployment`. ¿Qué ocurre cuando el pod se reinicia?

#### Procedimiento recomendado antes de programar (Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

#### Exponer Services NodePort y LoadBalancer en Minikube

Con el driver `docker` en macOS/Windows/Linux, la IP interna del nodo (`minikube ip`) no siempre es directamente accesible desde el navegador del host. Minikube resuelve ambos tipos de Service así:

```bash
# 1. Para Service tipo NodePort: abre o imprime la URL accesible desde tu host
minikube service aurora-api -n aurora --url

# 2. Para Service tipo LoadBalancer (sin esto EXTERNAL-IP queda en <pending>)
# Ejecuta en una terminal dedicada (pide sudo para enlazar puertos < 1024):
minikube tunnel
```

> **Comprobación rápida:** tras lanzar `minikube tunnel`, ejecuta `kubectl get svc -n aurora` y verifica que `EXTERNAL-IP` cambie de `<pending>` a `127.0.0.1` (o la IP asignada por el túnel).

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/kubernetes/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/kubernetes/3).
