# Módulo 2: Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster

> **De dónde venimos:** En el [Módulo 1: Deployments y Rollouts](/curso/kubernetes/1) dejaste listo en `~/labs/kubernetes/aurora-k8s`: *Deployment manifests/02-deployment.yaml con 2 réplicas y RollingUpdate sin caídas*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kubernetes/aurora-k8s`** de **Plataforma Tienda Aurora K8s (aurora-k8s)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Services (ClusterIP, NodePort, LoadBalancer) y DNS interno del clúster**.

## Aprende construyendo

### Tema 1: Por qué los Pods necesitan un Service: IP virtual fija y balanceo automático · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `type: clusterip` (el defecto y más seguro para tráfico interno): Solo accesible dentro del clúster
- alinear `selector.app: aurora-api` con las labels del deployment: Kubernetes rellena automáticamente `EndpointSlices` solo con Pods `Ready`
- conocer el nombre dns completo `aurora-api.aurora.svc.cluster.local`: Dentro del mismo namespace basta escribir `http://aurora-api`

> **Antes de empezar:** Cada vez que un Deployment recrea un Pod, nace con una IP nueva. Un `Service` crea una dirección estable y reparte el tráfico entre todos los Pods sanos que coincidan con su `selector`.

> **Problema real:** Apuntar a la IP directa de un Pod hace que todo falle en el primer reinicio.

> **En palabras sencillas:** Un `Service` es el número telefónico único de la central de Tienda Aurora: aunque cambien los empleados (Pods) que contestan detrás, los clientes siempre llaman a `http://aurora-api`.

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

#### Glosario del tema
- **`ClusterIP`:** Tipo de Service por defecto que asigna una IP estable privada dentro del clúster.
- **CoreDNS:** Servidor DNS interno de Kubernetes que resuelve nombres de Services a sus IPs virtuales.


[Laboratorio visual interactivo: Escala réplicas y simula caídas de Pods en vivo](/visuals/temas/kubernetes/cluster-replicas-selfheal.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `manifests/03-service.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/02-deployment.yaml` · Comando para probarlo: `test -f manifests/03-service.yaml && echo "Service aurora-api listo"`.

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

> **Salida esperada:**
> ```text
> Service aurora-api listo
> ```

> **Trampa común:** Poner un `selector` con una errata (`app: aurora_api` en vez de `aurora-api`): el Service se crea sin error pero `kubectl get endpoints` sale vacío.

> **Si algo falla:**
> - **Diagnosticar tráfico que no llega al Service:** Ejecuta `kubectl -n aurora get endpoints aurora-api` y verifica que lista las IPs de tus Pods.

> **Dudas frecuentes:**
> - *¿Cómo pruebo un `ClusterIP` desde mi portátil en desarrollo?* Con `kubectl -n aurora port-forward svc/aurora-api 8080:80`.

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

> **Antes de empezar:** Kubernetes ofrece varios tipos de Service según quién necesita conectarse: servicios internos, tráfico externo o bases de datos distribuidas.

> **Problema real:** Crear 15 Services de tipo `LoadBalancer` en la nube dispara la factura mensual pagando 15 balanceadores públicos distintos.

> **En palabras sencillas:** Usa `ClusterIP` para todos tus microservicios internos, un único `Ingress`/`Gateway` para entrada HTTP pública, y `Headless` (`clusterIP: None`) cuando un `StatefulSet` necesita hablar con cada réplica por su DNS propio (`db-0`, `db-1`).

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

#### Glosario del tema
- **`LoadBalancer`:** Tipo de Service que aprovisiona un balanceador de carga externo en el proveedor cloud.
- **Headless Service:** Service con `clusterIP: None` que permite descubrimiento directo Pod a Pod vía DNS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `docs/tipos-service.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/03-service.yaml` · Comando para probarlo: `test -f docs/tipos-service.md && echo "Guia Services lista"`.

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

> **Salida esperada:**
> ```text
> Guia Services lista
> ```

> **Trampa común:** Exponer tu base de datos con `type: LoadBalancer` dejándola abierta a internet.

> **Si algo falla:**
> - **Nota:** En `port: 80` vs `targetPort: 3000`, `port` es el puerto del Service y `targetPort` es el puerto donde escucha tu contenedor.

> **Dudas frecuentes:**
> - *¿Qué componente realiza el balanceo dentro de los nodos?* `kube-proxy` (usando iptables/IPVS) o un CNI eBPF moderno como Cilium.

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

> **Antes de empezar:** Si `pedidos` vive en el namespace `ventas` y necesita hablar con `aurora-api` en el namespace `aurora`, debe usar el nombre calificado `aurora-api.aurora.svc.cluster.local`.

> **Problema real:** Un servicio funciona en el mismo namespace, lo mueven a otro namespace y falla con `Name or service not known`.

> **En palabras sencillas:** Dentro de casa dices «Ana» (`aurora-api`); si llamas desde otra casa dices nombre y dirección (`aurora-api.aurora.svc.cluster.local`, o abreviado `aurora-api.aurora`).

#### Cómo funciona

```mermaid
flowchart LR
  Same["Mismo namespace"] -->|"http://aurora-api"| Svc["Service"]
  Other["Otro namespace"] -->|"http://aurora-api.aurora.svc.cluster.local"| Svc
```

1. **Usar nombre corto dentro del mismo namespace y `<svc>.<ns>` entre namespaces:** Claro y predecible.
2. **Usar `kubectl port-forward` para depurar sin abrir puertos públicos:** Túnel cifrado temporal desde tu portátil.
3. **Probar conectividad interna lanzando un Pod efímero `kubectl run --rm -it`:** Cero herramientas extra en tus imágenes de producción.

#### Glosario del tema
- **FQDN en K8s:** Nombre DNS completo `<servicio>.<namespace>.svc.cluster.local`.
- **`kubectl port-forward`:** Reenvía un puerto local hacia un Pod o Service privado del clúster de forma segura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `docs/dns-y-port-forward.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/03-service.yaml` · Comando para probarlo: `test -f docs/dns-y-port-forward.md && echo "Guia DNS K8s lista"`.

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

> **Salida esperada:**
> ```text
> Guia DNS K8s lista
> ```

> **Trampa común:** Usar `kubectl port-forward` como solución permanente para servir tráfico de usuarios reales.

> **Si algo falla:**
> - **Diagnóstico DNS rápido:** `kubectl -n aurora run nettest --rm -it --image=busybox:1.36 -- nslookup aurora-api`.

> **Dudas frecuentes:**
> - *¿Afecta `ndots: 5` al rendimiento DNS?* En servicios con muchas llamadas externas a internet, terminar dominios externos o ajustar `dnsConfig` reduce consultas DNS innecesarias.

#### Ejercicio verificable 3
¿Cuál es el nombre DNS completo (FQDN) del Service `aurora-api` ubicado en el namespace `aurora`?

**Respuesta esperada:** aurora-api.aurora.svc.cluster.local

</details>

> **Hacia dónde vamos:** Ya tienes listo *Service ClusterIP manifests/03-service.yaml enrutando tráfico a aurora-api* dentro de `~/labs/kubernetes/aurora-k8s`. En el [Módulo 3: ConfigMaps y Secrets](/curso/kubernetes/3) continuaremos sobre estos mismos archivos para avanzar a **ConfigMaps, Secrets y configuración desacoplada de la imagen**.
