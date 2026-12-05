# Módulo 2: Redes en Kubernetes: Services, CoreDNS e Ingress

> **Tu punto de partida real:** Ya sabes mantener tus Pods sanos y actualizados mediante Deployments. Sin embargo, cada vez que un Pod se reinicia recibe una IP interna distinta. Aquí resuelves el descubrimiento estable de red mediante **Services** (`ClusterIP`, `NodePort`, `LoadBalancer`) y el DNS interno **CoreDNS**, expones rutas HTTP externas limpias con **Ingress** y depuras conexiones en vivo con `port-forward` y `endpoints`.

> **De dónde venimos:** En el [Módulo 1: Deployments y rollouts](/curso/kubernetes/1) cerraste *Deployment con 3 réplicas, probes configurados y rollback probado sin corte de servicio*. Ahora abres `~/labs/kubernetes/m2` dentro del proyecto **Tienda Aurora en Kubernetes** para dar el siguiente paso lógico: **Redes en Kubernetes: Services, CoreDNS e Ingress**.

## Aprende construyendo

### Tema 1: Services `ClusterIP`, `NodePort`, `LoadBalancer` y resolución CoreDNS · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué un **Service** ofrece una IP virtual estable y balanceo de carga delante de Pods con IPs cambiantes;
- distinguir los tres tipos clásicos (**`ClusterIP`**, **`NodePort`**, **`LoadBalancer`**) y cuándo usar cada uno;
- resolver servicios dentro del clúster por nombre lógico usando **CoreDNS** (`<servicio>` o `<servicio>.<namespace>.svc.cluster.local`).

> **Antes de seguir:** En Kubernetes los Pods no tienen direcciones fijas: mueren, escalan de 2 a 6 y renacen con IPs nuevas. Nunca configures la URL de un microservicio apuntando a la IP de un Pod.

> **Problema real:** Un microservicio `frontend` guarda en su configuración la IP `10.244.0.18` del Pod `backend`. Dos horas después el `backend` se reinicia tras una actualización y nace con la IP `10.244.1.44`. El frontend sigue llamando a `10.244.0.18` y la aplicación entera devuelve errores de conexión rechazada.

> **Modelo mental:** Un **Service** es la **recepción telefónica permanente** con número fijo y extensión conocida (`http://backend-api:8080`). Los Pods son los agentes detrás del mostrador que entran y salen de turno: cada vez que un Pod nace y supera su `readinessProbe`, el Service añade su IP nueva a la lista de **`Endpoints`**; cuando el Pod cae o se apaga, lo tacha automáticamente. Mientras tanto, **CoreDNS** actúa como el directorio interno que traduce `backend-api` a la IP estable del Service.

#### Cómo funciona

```mermaid
flowchart LR
  Client["Pod cliente llama a http://api-svc:80"] -->|"Resuelve IP vía CoreDNS"| SVC["Service api-svc (ClusterIP fija)"]
  SVC -->|"Balancea entre Endpoints Ready"| P1["Pod api-1 (10.244.0.11)"]
  SVC --> P2["Pod api-2 (10.244.1.24)"]
```

1. **`ClusterIP` (por defecto):** Solo accesible desde dentro del clúster; ideal para bases de datos, Redis y APIs internas.
2. **`NodePort`:** Abre un puerto fijo (`30000–32767`) en todos los nodos del clúster para acceso externo básico o pruebas locales.
3. **`LoadBalancer`:** Solicita al proveedor cloud (o MetalLB en local) una IP pública dedicada que reparte tráfico hacia el Service.

#### Glosario del tema
- **Service:** Abstracción de red estable en Kubernetes que agrupa un conjunto dinámico de Pods seleccionados por `selector` bajo una única IP virtual y nombre DNS.
- **CoreDNS:** Servidor DNS integrado en `kube-system` que traduce automáticamente nombres de Services a sus direcciones `ClusterIP`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m2` · Archivo/entorno terminal en `~/labs/kubernetes/m2` · Estado previo: arrancas limpio en `~/labs/kubernetes/m2` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/k8s-lab-m2 && cd ~/k8s-lab-m2`.

Despliega un servidor `nginx` con dos réplicas, expónlo internamente con un `Service ClusterIP` y verifica la resolución real de CoreDNS desde un Pod temporal de pruebas:

```bash
mkdir -p ~/k8s-lab-m2 && cd ~/k8s-lab-m2
cat <<'EOF' > backend-svc.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-web
spec:
  replicas: 2
  selector:
    matchLabels:
      app: api-web
  template:
    metadata:
      labels:
        app: api-web
    spec:
      containers:
        - name: nginx
          image: nginx:1.26-alpine
          ports:
            - containerPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: api-web-svc
spec:
  type: ClusterIP
  selector:
    app: api-web
  ports:
    - port: 8080
      targetPort: 80
EOF

kubectl apply -f backend-svc.yaml
kubectl rollout status deployment/api-web
kubectl get svc,endpoints api-web-svc
kubectl run cliente-dns --rm -it --restart=Never --image=curlimages/curl:8.10.1 -- \
  curl -sI http://api-web-svc.default.svc.cluster.local:8080
```

> **Salida esperada:** `kubectl get endpoints api-web-svc` lista dos direcciones IP `:80` correspondientes a los dos Pods vivos; el `curl` desde `cliente-dns` imprime `HTTP/1.1 200 OK` llamando al puerto `8080` del Service (que redirige al `targetPort: 80` del contenedor).

> **Trampa común:** Invertir `port` y `targetPort` en la definición del Service: **`port`** es el puerto donde escucha el propio Service (`8080` al que llaman los clientes), mientras **`targetPort`** es el puerto real donde escucha tu aplicación dentro del contenedor (`80`).

> **Si algo falla:**
> - **`curl: (7) Failed to connect` o `kubectl get endpoints` muestra `<none>`:** El `spec.selector` del Service no coincide con las `labels` del Pod, o los Pods aún no pasan su `readinessProbe`.
> - **`Could not resolve host: api-web-svc`:** Comprueba que los Pods de `coredns` estén `Running` en `kube-system` y verifica el namespace si llamas entre namespaces distintos (`servicio.otro-ns`).

> **Dudas frecuentes:**
> - *¿Puedo omitir `.default.svc.cluster.local` al llamar dentro del mismo Namespace?* Sí: dentro del mismo Namespace basta `http://api-web-svc:8080`. Entre namespaces distintos añade al menos el namespace: `http://api-web-svc.pagos:8080`.

#### Ejercicio verificable 1
En la especificación de un `Service`, ¿qué campo indica el puerto real donde escucha el proceso dentro del contenedor del Pod destino (`port` o `targetPort`)?

**Respuesta esperada:** targetPort
</details>

### Tema 2: Enrutamiento HTTP/TLS por rutas y dominios con `Ingress` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el rol de un **Ingress** (reglas declarativas YAML) del **Ingress Controller** (proxy inverso vivo como NGINX, Traefik o Envoy que las ejecuta);
- enrutar múltiples dominios o rutas (`/api`, `/web`) hacia distintos Services `ClusterIP` compartiendo un único punto de entrada;
- declarar terminación TLS con certificados almacenados en un `Secret` de tipo `kubernetes.io/tls`.

> **Antes de seguir:** Crear un `LoadBalancer` público distinto por cada microservicio de tu empresa es caro y difícil de administrar; en su lugar necesitas una única puerta HTTP inteligente que mire el dominio o la ruta URL y reparta el tráfico adentro.

> **Problema real:** Tienes diez microservicios en el clúster y abres diez `LoadBalancer` o diez puertos `NodePort` raros (`:30124`, `:31890`) hacia internet. Cada servicio tiene que gestionar certificados HTTPS por su cuenta y los clientes no tienen una URL unificada `https://app.ejemplo.com/api`.

> **Modelo mental:** Un **Ingress** es el **recepcionista inteligente de la puerta principal** (capa 7 HTTP/HTTPS):
> - Si el visitante pregunta por `api.local/pagos`, lo manda al `Service pagos-svc:80`.
> - Si pregunta por `api.local/catalogo`, lo manda al `Service catalogo-svc:80`.
> - Además, el recurso `kind: Ingress` por sí solo es únicamente el papel con las instrucciones; para que funcione hace falta tener instalado en el clúster un **Ingress Controller** (como `ingress-nginx`) que lea ese papel y configure el proxy.

#### Cómo funciona

```mermaid
flowchart LR
  User["Cliente HTTP (Host: tienda.local)"] --> IC["Ingress Controller (nginx / traefik)"]
  IC -->|"Ruta /api -> Ingress rule"| S1["Service api-web-svc (ClusterIP)"]
  IC -->|"Ruta /admin -> Ingress rule"| S2["Service admin-svc (ClusterIP)"]
  TLS["Secret TLS (tls.crt + tls.key)"] -.->|"Termina HTTPS"| IC
```

1. **Separación regla vs motor:** `IngressClass` indica qué controlador ejecutará ese manifiesto (`ingressClassName: nginx`).
2. **Enrutamiento L7:** Puedes filtrar por `host:` (virtual hosting por dominio) y por `path:` (`Prefix` o `Exact`).
3. **Servicios internos detrás:** Los Services apuntados por el Ingress pueden quedarse limpiamente como `ClusterIP` sin exponerse por `NodePort` directamente.

#### Glosario del tema
- **Ingress:** Recurso de Kubernetes que define reglas HTTP/HTTPS de enrutamiento entrante basadas en nombre de dominio (`host`) y ruta (`path`) hacia Services internos.
- **Ingress Controller:** Componente activo desplegado en el clúster (por ejemplo NGINX Ingress Controller o Traefik) que observa objetos `Ingress` y actualiza dinámicamente el balanceador proxy inverso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m2` · Archivo/entorno `ingress.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/kubernetes/m2` · Ejecución: `cd ~/k8s-lab-m2`.

Crea un manifiesto `ingress.yaml` completo con enrutamiento por `host` y `path` (y en Minikube activa `minikube addons enable ingress`, o en Kind instala `ingress-nginx`), validando el recurso en tu clúster:

```bash
cd ~/k8s-lab-m2
cat <<'EOF' > ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: tienda-ingress
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  ingressClassName: nginx
  rules:
    - host: tienda.local
      http:
        paths:
          - path: /web
            pathType: Prefix
            backend:
              service:
                name: api-web-svc
                port:
                  number: 8080
EOF

kubectl apply -f ingress.yaml
kubectl get ingress tienda-ingress
kubectl describe ingress tienda-ingress
```

> **Salida esperada:** `kubectl describe ingress tienda-ingress` muestra la regla `Host: tienda.local` -> `/web -> api-web-svc:8080` y los endpoints detectados automáticamente detrás del Service.

> **Trampa común:** Crear un recurso `kind: Ingress` en un clúster `kind` o `minikube` vacío donde nadie instaló aún el Ingress Controller y preguntarse por qué `ADDRESS` aparece vacío eternamente y `curl` nunca conecta: el recurso `Ingress` solo almacena la regla, necesita el controlador vivo escuchando.

> **Si algo falla:**
> - **`kubectl describe ingress` dice `backend 'api-web-svc:8080' (<error: endpoints "api-web-svc" not found>)`:** El Ingress y el Service deben vivir en el **mismo Namespace**; comprueba que ambos están en `default` o en el namespace elegido.

> **Dudas frecuentes:**
> - *¿Qué está reemplazando progresivamente a `Ingress` para casos complejos?* La **Gateway API** (`GatewayClass`, `Gateway`, `HTTPRoute`), un estándar más expresivo con división de roles entre plataforma y desarrolladores que hoy convive ampliamente con Ingress.

#### Ejercicio verificable 2
Si aplicas un manifiesto `kind: Ingress` correcto en un clúster recién creado y su columna `ADDRESS` jamás se rellena ni enruta tráfico, ¿qué componente suele faltar instalado en el clúster?

**Respuesta esperada:** Un Ingress Controller (como ingress-nginx o Traefik)
</details>

### Tema 3: Depuración de conectividad con `port-forward` y `endpoints` · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- abrir túneles seguros hacia Pods o Services internos sin exponerlos al exterior mediante `kubectl port-forward`;
- diagnosticar en menos de dos minutos por qué falla el tráfico entre dos servicios revisando **Service -> Endpoints -> Pods -> Contenedor**;
- leer objetos `EndpointSlice` modernos detrás de servicios grandes.

> **Antes de seguir:** Cuando un cliente recibe `Connection refused` o `504 Gateway Timeout` en Kubernetes, adivinar al azar hace perder horas; seguir la cadena de red en orden encuentra la causa exacta al primer intento.

> **Problema real:** Configuras una API y un Ingress, pruebas la URL y recibes `503 Service Temporarily Unavailable`. No sabes si el fallo está en el Ingress Controller, en el puerto del Service, en las etiquetas del selector o en que tu app dentro del contenedor escucha en `127.0.0.1` en vez de `0.0.0.0`.

> **Modelo mental:** La depuración de red sigue siempre una cadena de 4 eslabones de abajo hacia arriba:
> 1. **¿El proceso escucha dentro del contenedor en `0.0.0.0`?** Pruébalo directo saltando el Service con `kubectl port-forward pod/<pod> 9000:80`.
> 2. **¿El Pod pasó `readinessProbe` y tiene IP?** Compruébalo en `kubectl get pods`.
> 3. **¿El Service encontró al Pod?** Mira `kubectl get endpoints <svc>` (o `kubectl get endpointslices`): si está vacío (`<none>`), el `selector` está mal o los Pods no están `Ready`.
> 4. **¿El Service funciona por dentro?** Pruébalo con `kubectl port-forward svc/<svc> 9001:8080` o desde un Pod efímero con `curl`.

#### Cómo funciona

```mermaid
flowchart LR
  Step1["1. port-forward pod/X -> falla?"] -->|"Sí"| AppFix["App caída o escucha solo en 127.0.0.1"]
  Step1 -->|"OK"| Step2["2. kubectl get endpoints svc"]
  Step2 -->|"Vacío <none>"| SelFix["Selector no coincide o readinessProbe falla"]
  Step2 -->|"Tiene IPs"| Step3["3. port-forward svc/X / curl DNS"]
```

1. **Atajo de depuración (`port-forward`):** Permite probar desde tu navegador o `curl` un Pod o Service privado `ClusterIP` sin crear un `NodePort` ni abrir puertos en el firewall.
2. **Inspección de `endpoints` / `endpointslices`:** Confirma al instante si el Service tiene backends saludables registrados.
3. **Trampa clásica de `127.0.0.1` dentro del Pod:** Si un servidor de desarrollo (como Vite o Flask sin `--host 0.0.0.0`) escucha solo en `127.0.0.1` dentro del contenedor, `port-forward pod/...` a veces engaña funcionando porque entra por loopback, pero el tráfico real desde otros Pods o el Service fallará siempre hasta enlazar en `0.0.0.0`.

#### Glosario del tema
- **`kubectl port-forward`:** Comando cliente que abre un túnel cifrado temporal a través de `kube-apiserver` desde un puerto local de tu máquina hacia un Pod o Service del clúster.
- **`Endpoints` / `EndpointSlice`:** Objetos de red mantenidos automáticamente por Kubernetes con las direcciones IP y puertos exactos de los Pods `Ready` que coinciden con el selector de un Service.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora en Kubernetes** · Carpeta `~/labs/kubernetes/m2` · Archivo/entorno terminal en `~/labs/kubernetes/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/kubernetes/m2` · Ejecución: `cd ~/k8s-lab-m2`.

Comprueba la cadena completa de verificación usando `kubectl get endpointslices`, `port-forward` en segundo plano temporal hacia el Service y limpia todo al terminar:

```bash
cd ~/k8s-lab-m2
kubectl get endpointslices -l kubernetes.io/service-name=api-web-svc
kubectl port-forward svc/api-web-svc 18080:8080 >/tmp/pf-k8s.log 2>&1 &
PF_PID=$!
sleep 2
curl -sI http://127.0.0.1:18080 | head -n 4
kill $PF_PID 2>/dev/null || true

# Limpieza del módulo
kubectl delete -f ingress.yaml -f backend-svc.yaml
```

> **Salida esperada:** `endpointslices` muestra las IPs activas y `READY=true`; `curl` contra `127.0.0.1:18080` devuelve `HTTP/1.1 200 OK` atravesando el Service `api-web-svc` mediante el túnel de `kubectl port-forward`.

> **Trampa común:** Dejar procesos `kubectl port-forward` corriendo olvidados en segundo plano o usarlos como exposición permanente para usuarios reales: `port-forward` pasa todo el tráfico por la API de control y se corta si el Pod se reinicia; es exclusivamente una herramienta de diagnóstico y desarrollo local.

> **Si algo falla:**
> - **El puerto `18080` ya está en uso en tu PC (`bind: address already in use`):** Cambia el puerto izquierdo (`18081:8080`) o cierra sesiones anteriores de `port-forward`.

> **Dudas frecuentes:**
> - *¿Cómo veo rápidamente qué puertos escucha un servidor dentro de un Pod?* Puedes correr `kubectl exec <pod> -- ss -tlnp` (o `netstat -tln`) o revisar los logs de arranque de la aplicación buscando `0.0.0.0:<puerto>`.

#### Ejercicio verificable 3
Si `kubectl port-forward pod/mi-api 8080:3000` responde bien desde tu PC, pero otros Pods del clúster no logran conectar vía `Service` y `kubectl get endpoints mi-api-svc` muestra `<none>`, ¿qué dos causas son las más probables?

**Respuesta esperada:** El selector del Service no coincide con las etiquetas del Pod, o el Pod aún no supera su readinessProbe (o la app escucha solo en 127.0.0.1)
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu práctica de redes en Kubernetes verificando:
1. Dos Pods replicados accesibles por nombre DNS interno (`servicio.namespace.svc.cluster.local`) mediante un `Service ClusterIP`.
2. Un manifiesto `Ingress` apuntando al puerto lógico (`port`) del Service en el mismo Namespace.
3. Uso fluido de `kubectl get endpoints` y `kubectl port-forward` para aislar dónde falla una conexión.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Servicios comunicados por CoreDNS e Ingress HTTP verificado con endpoints activos* en `~/labs/kubernetes/m2`. En el [Módulo 3: Config y persistencia](/curso/kubernetes/3) tomarás exactamente esta base para construir **ConfigMaps, Secrets, Namespaces y almacenamiento persistente**.
