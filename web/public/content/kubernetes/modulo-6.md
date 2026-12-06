# Módulo 6: Exposición externa: Ingress, cert-manager (TLS) y Gateway API

> **De dónde venimos:** En el [Módulo 5: PVC y StatefulSets](/curso/kubernetes/5) dejaste listo en `~/labs/kubernetes/aurora-k8s`: *Manifiestos de almacenamiento manifests/07-pvc.yaml y StatefulSet de datos*. Seguimos trabajando dentro de **la misma carpeta `~/labs/kubernetes/aurora-k8s`** de **Plataforma Tienda Aurora K8s (aurora-k8s)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Exposición externa: Ingress, cert-manager (TLS) y Gateway API**.

## Aprende construyendo

### Tema 1: Ingress: enrutamiento HTTP/HTTPS por dominio y ruta hacia Services ClusterIP · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- especificar `ingressclassname` (ej. `nginx`): Indica qué Ingress Controller atiende este manifiesto
- definir reglas por `host` y `pathtype: prefix`: Enrutamiento limpio y explícito
- añadir sección `tls:` referenciando el secret del certificado gestionado por `cert-manager`: HTTPS automático renovado sin intervención humana

> **Antes de empezar:** Tus servicios internos (`aurora-api`, `aurora-web`) son `ClusterIP`. Un `Ingress` le dice a un controlador frontal (Nginx Ingress, Traefik, Envoy) cómo repartir peticiones según dominio y ruta.

> **Problema real:** Exponer cada servicio con su propia IP pública complica certificados, CORS y costos.

> **Modelo mental:** El `Ingress` es el directorio en la recepción de un edificio: `tienda.aurora.com/api` va al piso de `aurora-api` y `tienda.aurora.com/` va a `aurora-web`, todo tras una única puerta HTTPS.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["HTTPS tienda.aurora.com/api"] --> Ing["Ingress Controller (TLS)"] --> Svc["Service aurora-api (:80)"]
```

1. **Especificar `ingressClassName` (ej. `nginx`):** Indica qué Ingress Controller atiende este manifiesto.
2. **Definir reglas por `host` y `pathType: Prefix`:** Enrutamiento limpio y explícito.
3. **Añadir sección `tls:` referenciando el Secret del certificado gestionado por `cert-manager`:** HTTPS automático renovado sin intervención humana.

#### Glosario del tema
- **`Ingress`:** Recurso de Kubernetes que define reglas HTTP/HTTPS de entrada (hosts, rutas y TLS) hacia Services internos.
- **`cert-manager`:** Operador estándar que solicita y renueva certificados Let's Encrypt automáticamente como Secrets TLS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `manifests/10-ingress.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/03-service.yaml` · Comando para probarlo: `test -f manifests/10-ingress.yaml && echo "Ingress TLS listo"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/10-ingress.yaml`:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: aurora-ingress
  namespace: aurora
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  ingressClassName: nginx
  tls:
    - hosts: ["tienda.aurora.example"]
      secretName: aurora-tls-cert
  rules:
    - host: tienda.aurora.example
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: aurora-api
                port:
                  number: 80
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/10-ingress.yaml && echo "Ingress TLS listo"
```

Observa cómo conecta directo con el `Service aurora-api` del Módulo 2 y automatiza TLS mediante la anotación de `cert-manager`.

> **Salida esperada:**
> ```text
> Ingress TLS listo
> ```

> **Trampa común:** Olvidar instalar un Ingress Controller en el clúster: crear solo el YAML `kind: Ingress` sin un controlador instalado no enruta nada.

> **Si algo falla:**
> - **Verificar dirección asignada:** `kubectl -n aurora get ingress aurora-ingress`.

> **Dudas frecuentes:**
> - *¿Qué es Gateway API?* La evolución oficial moderna de Ingress en Kubernetes.

#### Ejercicio verificable 1
¿Por qué crear un manifiesto `kind: Ingress` por sí solo no sirve tráfico si no existe un Ingress Controller instalado en el clúster?

**Respuesta esperada:** Porque el Ingress es solo una declaración de reglas que necesita un controlador (como Nginx, Envoy o Traefik) para configurar el proxy real

</details>

### Tema 2: Gateway API: el estándar moderno para Canary, división de tráfico y roles · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conocer la separación `gatewayclass` -> `gateway` -> `httproute`: Mejor gobernanza entre equipos
- usar `weight: 95` y `weight: 5` en `backendrefs` para entregas canary nativas: Sin anotaciones frágiles
- adoptar gateway api en proyectos nuevos de kubernetes 1.29+: Futuro oficial de Kubernetes networking

> **Antes de empezar:** `Ingress` clásico obligaba a usar docenas de anotaciones propietarias distintas para cada controlador. **Gateway API** (`Gateway` + `HTTPRoute`) estandariza todo de forma tipada y nativa.

> **Problema real:** Cambiar de Nginx Ingress a Envoy obliga a reescribir 40 anotaciones específicas.

> **Modelo mental:** Gateway API separa responsabilidades limpiamente: el equipo de plataforma gestiona el `Gateway` (puertos y certificados) y los equipos de producto escriben sus `HTTPRoute` (rutas, cabeceras y pesos Canary 95 % / 5 %).

#### Cómo funciona

```mermaid
flowchart LR
  GW["Gateway (Plataforma · HTTPS)"] --> HR["HTTPRoute (Equipo App: 95% v1 / 5% v2)"]
```

1. **Conocer la separación `GatewayClass` -> `Gateway` -> `HTTPRoute`:** Mejor gobernanza entre equipos.
2. **Usar `weight: 95` y `weight: 5` en `backendRefs` para entregas Canary nativas:** Sin anotaciones frágiles.
3. **Adoptar Gateway API en proyectos nuevos de Kubernetes 1.29+:** Futuro oficial de Kubernetes networking.

#### Glosario del tema
- **Gateway API:** API oficial sucesora de Ingress con soporte nativo para división de tráfico ponderada, cabeceras, gRPC y separación de roles.
- **`HTTPRoute`:** Recurso de Gateway API que define cómo enrutar peticiones HTTP hacia uno o más Services con pesos opcionales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `docs/gateway-api-canary.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/10-ingress.yaml` · Comando para probarlo: `test -f docs/gateway-api-canary.yaml && echo "HTTPRoute Canary listo"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/gateway-api-canary.yaml`:

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: aurora-canary
  namespace: aurora
spec:
  parentRefs:
    - name: aurora-gateway
  rules:
    - backendRefs:
        - name: aurora-api
          port: 80
          weight: 95
        - name: aurora-api-canary
          port: 80
          weight: 5
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/gateway-api-canary.yaml && echo "HTTPRoute Canary listo"
```

En 15 líneas estándar envías el 5 % del tráfico a la versión nueva y el 95 % a la estable.

> **Salida esperada:**
> ```text
> HTTPRoute Canary listo
> ```

> **Trampa común:** Intentar aplicar `HTTPRoute` sin haber instalado antes los CRDs de Gateway API y un controlador compatible (Envoy Gateway, Cilium, Traefik, Istio).

> **Si algo falla:**
> - **Nota:** En clústeres existentes `Ingress` sigue siendo totalmente válido; usa Gateway API cuando necesites tráfico ponderado o estandarización.

> **Dudas frecuentes:**
> - *¿Gateway API soporta gRPC y TCP?* Sí: incluye `GRPCRoute`, `TCPRoute` y `TLSRoute`.

#### Ejercicio verificable 2
¿Qué dos ventajas principales ofrece **Gateway API** frente al recurso clásico `Ingress`?

**Respuesta esperada:** Estandariza funciones avanzadas como tráfico ponderado Canary sin anotaciones propietarias y separa la gestión del Gateway (plataforma) de las HTTPRoute (equipos de app)

</details>

### Tema 3: Certificados automáticos con cert-manager y renovación sin interrupciones · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar primero con el `clusterissuer` de **staging** de let's encrypt: Evita agotar los límites de tasa (*rate limits*) de producción al depurar
- cambiar a `letsencrypt-prod` solo cuando el flujo de staging entregue el certificado: Práctica obligatoria
- alertar si algún certificado tiene menos de 14 días restantes: Red de seguridad en observabilidad

> **Antes de empezar:** Configurar HTTPS manualmente renovando archivos cada 90 días es receta segura para caídas de fin de semana.

> **Problema real:** Un certificado TLS caduca sin aviso y los navegadores bloquean el acceso a Tienda Aurora.

> **Modelo mental:** `cert-manager` vigila la fecha de expiración de `aurora-tls-cert` y 30 días antes renueva automáticamente contra Let's Encrypt mediante protocolo ACME sin que nadie haga clic.

#### Cómo funciona

```mermaid
flowchart LR
  CM["cert-manager"] -->|"ACME HTTP-01 / DNS-01"| LE["Lets Encrypt"] --> Sec["Secret aurora-tls-cert renovado"]
```

1. **Probar primero con el `ClusterIssuer` de **staging** de Let's Encrypt:** Evita agotar los límites de tasa (*rate limits*) de producción al depurar.
2. **Cambiar a `letsencrypt-prod` solo cuando el flujo de staging entregue el certificado:** Práctica obligatoria.
3. **Alertar si algún certificado tiene menos de 14 días restantes:** Red de seguridad en observabilidad.

#### Glosario del tema
- **ACME:** Protocolo automatizado de emisión y renovación de certificados TLS (usado por Let's Encrypt).
- **`ClusterIssuer`:** Recurso de `cert-manager` que define contra qué autoridad certificadora emitir certificados en todo el clúster.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Plataforma Tienda Aurora K8s (aurora-k8s)** · Carpeta única `~/labs/kubernetes/aurora-k8s` · Archivo que creas o editas ahora: `docs/cert-manager-guia.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/kubernetes/aurora-k8s`: `manifests/10-ingress.yaml` · Comando para probarlo: `test -f docs/cert-manager-guia.md && echo "Guia cert-manager lista"`.

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/cert-manager-guia.md`:

```markdown
# Flujo seguro con cert-manager
1. Probar primero con `letsencrypt-staging` para evitar rate limits.
2. Confirmar `kubectl -n aurora get certificate` -> `READY: True`.
3. Cambiar anotación a `letsencrypt-prod`.
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/cert-manager-guia.md && echo "Guia cert-manager lista"
```

Automatizar TLS desde el inicio elimina para siempre las caídas por certificados vencidos.

> **Salida esperada:**
> ```text
> Guia cert-manager lista
> ```

> **Trampa común:** Apuntar directamente a `letsencrypt-prod` con un DNS mal configurado y bloquear tu dominio una semana por exceder intentos fallidos.

> **Si algo falla:**
> - **Diagnosticar fallo de certificado:** `kubectl -n aurora describe certificate aurora-tls-cert` y `describe challenge`.

> **Dudas frecuentes:**
> - *¿Cómo emito certificados wildcard (`*.aurora.com`)?* Usando reto `DNS-01` en lugar de `HTTP-01`.

#### Ejercicio verificable 3
¿Por qué debes probar primero tu configuración de `cert-manager` contra `letsencrypt-staging` antes de usar `letsencrypt-prod`?

**Respuesta esperada:** Para verificar DNS y retos ACME sin arriesgarte a agotar los estrictos rate limits de emisión de producción

</details>

> **Hacia dónde vamos:** Ya tienes listo *Manifiesto manifests/10-ingress.yaml enrutando tienda.aurora.local con TLS hacia aurora-api* dentro de `~/labs/kubernetes/aurora-k8s`. En el [Módulo 7: RBAC y Seguridad K8s](/curso/kubernetes/7) continuaremos sobre estos mismos archivos para avanzar a **Seguridad en Kubernetes: ServiceAccounts, RBAC y Pod Security Standards**.
