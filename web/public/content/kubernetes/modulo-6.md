# Módulo 6: Exposición externa: Ingress, cert-manager (TLS) y Gateway API

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Exposición externa: Ingress, cert-manager (TLS) y Gateway API**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Ingress: enrutamiento HTTP/HTTPS por dominio y ruta hacia Services ClusterIP**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Exposición externa: Ingress, cert-manager (TLS) y Gateway API**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kubernetes funciona bajo un **bucle de reconciliación declarativo**: tú defines el estado deseado en manifiestos YAML (réplicas, sondas de salud, recursos) y los controladores observan continuamente el estado real del clúster para converger hacia él. Los Pods son efímeros por diseño; la estabilidad reside en Services, Deployments y probes bien configuradas. En este módulo aplicas exactamente ese principio al trabajar con **Exposición externa: Ingress, cert-manager (TLS) y Gateway API**.

**Ficha conceptual (las 5 preguntas clave para Exposición externa: Ingress, cert-manager (TLS) y Gateway API):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Exposición externa: Ingress, cert-manager (TLS) y Gateway API** dentro de `kubernetes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Exposición externa: Ingress, cert-manager (TLS) y Gateway API** en proyectos de kubernetes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kubernetes`. |
| **Por qué se aplica aquí** | Porque dominar **Exposición externa: Ingress, cert-manager (TLS) y Gateway API** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Exposición externa: Ingress, cert-manager (TLS) y Gateway API**. |


### Tema 1: Ingress: enrutamiento HTTP/HTTPS por dominio y ruta hacia Services ClusterIP · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- especificar `ingressclassname` (ej. `nginx`): Indica qué Ingress Controller atiende este manifiesto
- definir reglas por `host` y `pathtype: prefix`: Enrutamiento limpio y explícito
- añadir sección `tls:` referenciando el secret del certificado gestionado por `cert-manager`: HTTPS automático renovado sin intervención humana

**Problema real:** Exponer cada servicio con su propia IP pública complica certificados, CORS y costos.

**Modelo mental:** El `Ingress` es el directorio en la recepción de un edificio: `tienda.aurora.com/api` va al piso de `aurora-api` y `tienda.aurora.com/` va a `aurora-web`, todo tras una única puerta HTTPS.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["HTTPS tienda.aurora.com/api"] --> Ing["Ingress Controller (TLS)"] --> Svc["Service aurora-api (:80)"]
```

1. **Especificar `ingressClassName` (ej. `nginx`):** Indica qué Ingress Controller atiende este manifiesto.
2. **Definir reglas por `host` y `pathType: Prefix`:** Enrutamiento limpio y explícito.
3. **Añadir sección `tls:` referenciando el Secret del certificado gestionado por `cert-manager`:** HTTPS automático renovado sin intervención humana.

#### Conceptos clave
- **`Ingress`:** Recurso de Kubernetes que define reglas HTTP/HTTPS de entrada (hosts, rutas y TLS) hacia Services internos.
- **`cert-manager`:** Operador estándar que solicita y renueva certificados Let's Encrypt automáticamente como Secrets TLS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Ingress TLS listo
```

> **Trampa común:** Olvidar instalar un Ingress Controller en el clúster: crear solo el YAML `kind: Ingress` sin un controlador instalado no enruta nada.

**Si algo falla:**
- **Verificar dirección asignada:** `kubectl -n aurora get ingress aurora-ingress`.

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

**Problema real:** Cambiar de Nginx Ingress a Envoy obliga a reescribir 40 anotaciones específicas.

**Modelo mental:** Gateway API separa responsabilidades limpiamente: el equipo de plataforma gestiona el `Gateway` (puertos y certificados) y los equipos de producto escriben sus `HTTPRoute` (rutas, cabeceras y pesos Canary 95 % / 5 %).

#### Cómo funciona

```mermaid
flowchart LR
  GW["Gateway (Plataforma · HTTPS)"] --> HR["HTTPRoute (Equipo App: 95% v1 / 5% v2)"]
```

1. **Conocer la separación `GatewayClass` -> `Gateway` -> `HTTPRoute`:** Mejor gobernanza entre equipos.
2. **Usar `weight: 95` y `weight: 5` en `backendRefs` para entregas Canary nativas:** Sin anotaciones frágiles.
3. **Adoptar Gateway API en proyectos nuevos de Kubernetes 1.29+:** Futuro oficial de Kubernetes networking.

#### Conceptos clave
- **Gateway API:** API oficial sucesora de Ingress con soporte nativo para división de tráfico ponderada, cabeceras, gRPC y separación de roles.
- **`HTTPRoute`:** Recurso de Gateway API que define cómo enrutar peticiones HTTP hacia uno o más Services con pesos opcionales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
HTTPRoute Canary listo
```

> **Trampa común:** Intentar aplicar `HTTPRoute` sin haber instalado antes los CRDs de Gateway API y un controlador compatible (Envoy Gateway, Cilium, Traefik, Istio).

**Si algo falla:**
- **Nota:** En clústeres existentes `Ingress` sigue siendo totalmente válido; usa Gateway API cuando necesites tráfico ponderado o estandarización.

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

**Problema real:** Un certificado TLS caduca sin aviso y los navegadores bloquean el acceso a Tienda Aurora.

**Modelo mental:** `cert-manager` vigila la fecha de expiración de `aurora-tls-cert` y 30 días antes renueva automáticamente contra Let's Encrypt mediante protocolo ACME sin que nadie haga clic.

#### Cómo funciona

```mermaid
flowchart LR
  CM["cert-manager"] -->|"ACME HTTP-01 / DNS-01"| LE["Lets Encrypt"] --> Sec["Secret aurora-tls-cert renovado"]
```

1. **Probar primero con el `ClusterIssuer` de **staging** de Let's Encrypt:** Evita agotar los límites de tasa (*rate limits*) de producción al depurar.
2. **Cambiar a `letsencrypt-prod` solo cuando el flujo de staging entregue el certificado:** Práctica obligatoria.
3. **Alertar si algún certificado tiene menos de 14 días restantes:** Red de seguridad en observabilidad.

#### Conceptos clave
- **ACME:** Protocolo automatizado de emisión y renovación de certificados TLS (usado por Let's Encrypt).
- **`ClusterIssuer`:** Recurso de `cert-manager` que define contra qué autoridad certificadora emitir certificados en todo el clúster.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia cert-manager lista
```

**Trampa común:** Apuntar directamente a `letsencrypt-prod` con un DNS mal configurado y bloquear tu dominio una semana por exceder intentos fallidos.

**Si algo falla:**
- **Diagnosticar fallo de certificado:** `kubectl -n aurora describe certificate aurora-tls-cert` y `describe challenge`.

#### Ejercicio verificable 3
¿Por qué debes probar primero tu configuración de `cert-manager` contra `letsencrypt-staging` antes de usar `letsencrypt-prod`?

**Respuesta esperada:** Para verificar DNS y retos ACME sin arriesgarte a agotar los estrictos rate limits de emisión de producción

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Ingress: enrutamiento HTTP/HTTPS por dominio y ruta hacia Services ClusterIP**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Exposición externa: Ingress, cert-manager (TLS) y Gateway API** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Deployment` no define `readinessProbe` y recibe tráfico HTTP antes de que la aplicación termine de conectar a la base de datos, devolviendo errores 502/503 al usuario.

#### Procedimiento recomendado antes de programar (Exposición externa: Ingress, cert-manager (TLS) y Gateway API)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

#### Habilitar y probar NGINX Ingress Controller en Minikube

Para que tus manifiestos `Ingress` funcionen localmente en Minikube sin instalar Helm manualmente, habilita el addon oficial de NGINX Ingress:

```bash
minikube addons enable ingress
kubectl get pods -n ingress-nginx         # Espera a que el controller esté Running (1/1)

# Con driver Docker en macOS/Linux, abre el túnel para llegar por puerto 80/443:
minikube tunnel
```

Prueba el enrutamiento por dominio virtual sin editar `/etc/hosts` usando `curl --resolve`:

```bash
curl -i --resolve tienda.local:80:127.0.0.1 http://tienda.local/
```

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Exposición externa: Ingress, cert-manager (TLS) y Gateway API** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Exposición externa: Ingress, cert-manager (TLS) y Gateway API** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Exposición externa: Ingress, cert-manager (TLS) y Gateway API** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Exposición externa: Ingress, cert-manager (TLS) y Gateway API** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Exposición externa: Ingress, cert-manager (TLS) y Gateway API** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Exposición externa: Ingress, cert-manager (TLS) y Gateway API** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/kubernetes/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/kubernetes/7).
