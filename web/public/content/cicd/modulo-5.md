# Módulo 5: Estrategias de despliegue continuo y Feature Flags

> **Tu punto de partida real:** Ya empaquetas imágenes reproducibles y despliegas entornos efímeros por PR. Ahora te enfrentas al momento crítico: **llevar código nuevo a usuarios reales en producción sin tiempo de caída y con retorno inmediato**. Aquí dominas las diferencias prácticas entre **Rolling Update** y **Blue-Green**, aplicas **Canary Releases** progresivos, y desacoplas el despliegue técnico de la activación comercial mediante **Feature Flags**.

> **De dónde venimos:** En el [Módulo 4: Build OCI en CI](/curso/cicd/4) cerraste *Workflow de build OCI multi-arch con caché remota, digest inmutable y preview environments*. Ahora abres `~/labs/cicd/m5` dentro del proyecto **Pipeline de la API** para dar el siguiente paso lógico: **Estrategias de despliegue continuo y Feature Flags**.

## Aprende construyendo

### Tema 1: `Rolling Update` frente a `Blue-Green` para cero tiempo de caída · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- comparar **Rolling Update** (reemplazo gradual en el mismo entorno) frente a **Blue-Green** (dos entornos idénticos paralelos con conmutación instantánea de tráfico);
- explicar por qué un rollback en Blue-Green tarda menos de un segundo y qué coste doble de recursos implica;
- aplicar la regla de compatibilidad **Expand-Contract** en bases de datos para evitar romper la versión anterior durante un rollback.

> **Antes de seguir:** Reemplazar todas las instancias a la vez (`Recreate`) apaga la web entera durante el arranque; tanto Rolling Update como Blue-Green buscan cero caída, pero resuelven problemas muy distintos.

> **Problema real:** Lanzan la versión `v2` con Blue-Green junto a una migración SQL que **renombra** la columna `nombre` a `nombre_completo`. Cinco minutos después descubren un fallo grave en `v2` y conmutan el balanceador de vuelta a `Blue (v1)` en un segundo... pero `Blue (v1)` empieza a devolver errores 500 porque busca la columna `nombre` que la migración ya borró.

> **Modelo mental:**
> - **Rolling Update** es cambiar las cuatro ruedas de un autobús mientras sigue circulando, sustituyendo pasajeros de un vagón a otro (`v1` y `v2` conviven un rato). Usa poca capacidad extra, pero revertir requiere volver a rodar pods viejos.
> - **Blue-Green** es construir una **autopista gemela (`Green`, v2)** vacía al lado de la actual (**`Blue`, v1**): pruebas `Green` en privado con tráfico sintético; cuando estás 100 % seguro, giras la señal de desvío del balanceador (`Selector Service` o `ALB Target Group`) hacia `Green`. Si algo sale mal, giras la señal de vuelta a `Blue` al instante porque `Blue` seguía intacto esperando.

#### Cómo funciona

```mermaid
flowchart LR
  LB["Balanceador / Service (selector: version=green)"] -->|"100% tráfico tras validar"| Green["Entorno Green (v2.0 lista y probada)"]
  LB -.->|"Rollback en < 1s si falla"| Blue["Entorno Blue (v1.9 en espera caliente)"]
  Green --> DB["Base de datos compartida (Esquema compatible v1 y v2!)"]
  Blue --> DB
```

1. **Validación oscura en Green:** Antes de abrir el grifo a clientes reales, pruebas `Green` contra su URL privada o cabeceras de prueba verificando salud y contratos API.
2. **Coste frente a velocidad de rollback:** Blue-Green duplica temporalmente el consumo de cómputo (2x réplicas activas hasta apagar Blue), a cambio de conmutación y rollback instantáneos sin convivencia mixta para el usuario final.
3. **Regla Expand-Contract en BD:** Toda migración entre `v1` y `v2` debe ser compatible hacia atrás: **Expande** añadiendo la nueva columna `nombre_completo` (mientras `v1` sigue usando `nombre`), despliega `v2` escribiendo en ambas o leyendo la nueva, y solo en un release posterior (**Contract**) cuando `v1` ya está retirada para siempre, borras `nombre`.

#### Glosario del tema
- **Blue-Green Deployment:** Estrategia que mantiene dos entornos de producción completos (`Blue` activo y `Green` nuevo) y realiza la transición y eventual rollback conmutando el enrutamiento del balanceador de golpe.
- **Patrón Expand-Contract:** Técnica de migración de esquemas de bases de datos en fases compatibles hacia atrás para permitir que `v1` y `v2` funcionen simultáneamente sobre la misma base sin errores ante un rollback.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m5` · Archivo/entorno terminal en `~/labs/cicd/m5` · Estado previo: arrancas limpio en `~/labs/cicd/m5` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/cicd-lab-m5/blue-green && cd ~/cicd-lab-m5/blue-green`.

Simula en Kubernetes (o analiza el mecanismo de conmutación exacta) un despliegue **Blue-Green** usando dos Deployments etiquetados (`slot: blue` y `slot: green`) y un `Service` cuyo selector conmuta al instante entre ambos mediante `kubectl patch`:

```bash
mkdir -p ~/cicd-lab-m5/blue-green && cd ~/cicd-lab-m5/blue-green
cat <<'EOF' > blue-green.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app-blue
spec:
  replicas: 2
  selector:
    matchLabels:
      app: tienda
      slot: blue
  template:
    metadata:
      labels:
        app: tienda
        slot: blue
    spec:
      containers:
        - name: web
          image: nginx:1.26-alpine
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app-green
spec:
  replicas: 2
  selector:
    matchLabels:
      app: tienda
      slot: green
  template:
    metadata:
      labels:
        app: tienda
        slot: green
    spec:
      containers:
        - name: web
          image: nginx:1.27-alpine
---
apiVersion: v1
kind: Service
metadata:
  name: tienda-activa
spec:
  selector:
    app: tienda
    slot: blue
  ports:
    - port: 80
      targetPort: 80
EOF

kubectl apply -f blue-green.yaml
kubectl rollout status deployment/app-blue deployment/app-green
echo "Apuntando inicialmente a:"
kubectl get svc tienda-activa -o jsonpath='{.spec.selector}{"\n"}'

# Conmutación instantánea de tráfico a Green
kubectl patch svc tienda-activa -p '{"spec":{"selector":{"app":"tienda","slot":"green"}}}'
kubectl get svc tienda-activa -o jsonpath='{.spec.selector}{"\n"}'

# Rollback instantáneo de vuelta a Blue si hay incidente
kubectl patch svc tienda-activa -p '{"spec":{"selector":{"app":"tienda","slot":"blue"}}}'
kubectl delete -f blue-green.yaml
```

> **Salida esperada:** `kubectl patch` cambia en milisegundos el destino de `tienda-activa` de `slot: blue` a `slot: green` y de vuelta a `blue` sin recrear ni reiniciar ningún Pod.

> **Trampa común:** Apagar inmediatamente `app-blue` un segundo después de cambiar el selector a `green`: espera un periodo prudencial de enfriamiento (por ejemplo 15–30 minutos observando métricas y drenando conexiones activas en vuelo) antes de escalar `blue` a `0`, conservando así tu botón de rollback instantáneo.

> **Si algo falla:**
> - **Si no tienes clúster Kubernetes encendido en este instante:** Revisa el comando `kubectl patch svc ...` y el JSON de selector: exactamente ese cambio atómico de etiqueta es el que ejecutan pipelines Blue-Green tanto en Services de Kubernetes como en Target Groups de AWS ALB.

> **Dudas frecuentes:**
> - *¿Qué ocurre con sesiones en memoria de usuarios al saltar de Blue a Green?* Las aplicaciones web modernas en contenedores deben ser **sin estado (stateless)** guardando sesiones en Redis o JWT; así cambiar entre Blue y Green es totalmente transparente para el usuario.

#### Ejercicio verificable 1
Si necesitas ejecutar una migración SQL que renombra o elimina una columna usada por la versión `v1` durante un despliegue Blue-Green o Canary, ¿qué patrón debes seguir para que un rollback hacia `v1` no rompa la base de datos?

**Respuesta esperada:** Expand-Contract (cambios compatibles hacia atrás antes de eliminar la columna vieja en un despliegue posterior)
</details>

### Tema 2: `Canary releases` progresivos y validación con tráfico real · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar en qué consiste un **Canary Release** (exponer `v2` progresivamente al `5 % -> 25 % -> 50 % -> 100 %` del tráfico);
- comparar **Canary**, **Shadow Traffic (Dark Launch)** y **A/B Testing**;
- medir señales de salud clave (*latencia p99*, *tasa de errores 5xx*) antes de ampliar el porcentaje del canario.

> **Antes de seguir:** Las pruebas sintéticas en staging jamás reproducen el 100 % de los casos raros de usuarios reales (navegadores antiguos, datos sucios en base de datos, picos de concurrencia).

> **Problema real:** Despliegas `v2` al 100 % de los usuarios de golpe con Blue-Green. Un bug oculto que solo ocurre con carritos de compra internacionales provoca errores 500 en el 100 % de las compras durante los primeros 4 minutos hasta que alguien se da cuenta y revierte.

> **Modelo mental:** El **Canary Release** toma su nombre de los canarios que llevaban los mineros antiguamente para detectar gases tóxicos antes de que entrara toda la cuadrilla:
> - Despliegas una pequeña flota `v2` y desvías solo el **5 %** de usuarios reales hacia ella mientras el **95 %** sigue en `v1` segura.
> - Observas durante 10 minutos errores HTTP `5xx` y latencia `p99` comparando `v2` contra `v1`. Si todo va bien, subes a `25 %`, `50 %` y `100 %`; si el canario muestra fallos, **solo afectaste al 5 %** durante unos minutos y cierras ese 5 % de inmediato.

#### Cómo funciona

```mermaid
flowchart LR
  Users["100% Tráfico usuarios"] --> Router["Ingress / Gateway / Service Mesh"]
  Router -->|"95% tráfico estable"| V1["Versión estable v1.0"]
  Router -->|"5% tráfico canario"| V2["Versión canaria v2.0"]
  V2 -->|"Evalúa errores 5xx y latencia p99"| Decision{"¿Sano?"}
  Decision -->|"Sí"| Promote["Sube 25% -> 50% -> 100%"]
  Decision -->|"No"| Abort["Corta a 0% en segundos (95% nunca afectado)"]
```

1. **Canary vs A/B Testing vs Shadow Traffic:**
   - **Canary:** Busca validar estabilidad técnica (`5xx`, CPU, latencia) en un porcentaje creciente hasta llegar al `100 %`.
   - **A/B Testing:** Enruta por segmento o cookie (*usuarios de país X o plan Pro*) para medir conversión de negocio comparando dos variantes simultáneas.
   - **Shadow Traffic (Dark Launch):** Clona peticiones reales en espejo enviándolas a `v2` **descartando su respuesta al cliente** (el usuario recibe siempre la respuesta de `v1`), ideal para probar carga real sin ningún riesgo para el usuario.
2. **Anotaciones Ingress / Gateway API:** Con `nginx.ingress.kubernetes.io/canary: "true"` y `canary-weight: "10"` o con `HTTPRoute` de Gateway API (`weight: 90` vs `weight: 10`) repartes tráfico L7 preciso al porcentaje deseado.

#### Glosario del tema
- **Canary Release:** Despliegue gradual que dirige un pequeño porcentaje inicial de tráfico real hacia la nueva versión para validar métricas antes de extenderla al 100 %.
- **Shadow Traffic:** Técnica de prueba en producción que duplica tráfico real hacia una versión nueva de forma asíncrona sin devolver su respuesta al usuario final.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m5` · Archivo/entorno terminal en `~/labs/cicd/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/cicd/m5` · Ejecución: `mkdir -p ~/cicd-lab-m5/canary && cd ~/cicd-lab-m5/canary`.

Modela una definición de reparto porcentual ponderado estándar (`HTTPRoute` / NGINX Canary Ingress) pasando el `10 %` inicial de tráfico al canario `v2` y verifica cómo escala a `100 %` o se revierte a `0 %`:

```bash
mkdir -p ~/cicd-lab-m5/canary && cd ~/cicd-lab-m5/canary
cat <<'EOF' > ingress-canary.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: api-estable
spec:
  ingressClassName: nginx
  rules:
    - host: api.ejemplo.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: api-v1-svc
                port:
                  number: 80
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: api-canary
  annotations:
    nginx.ingress.kubernetes.io/canary: "true"
    nginx.ingress.kubernetes.io/canary-weight: "10"
spec:
  ingressClassName: nginx
  rules:
    - host: api.ejemplo.local
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: api-v2-svc
                port:
                  number: 80
EOF

grep -nE "name:|canary:|canary-weight:" ingress-canary.yaml
```

> **Salida esperada:** La configuración dirige el `90 %` del tráfico a `api-v1-svc` y el `10 %` a `api-v2-svc`; para abortar el canario basta cambiar `canary-weight: "0"` (o borrar `api-canary`) recuperando el `100 %` en `v1` al instante.

> **Trampa común:** En un Canary Release tradicional usando un único `Service` Kubernetes con 9 Pods `v1` y 1 Pod `v2` sin proxy L7: el reparto queda atado al número de Pods (no puedes hacer `1 %` sin lanzar 99 Pods `v1`!) y además con conexiones HTTP/2 persistentes el balanceo L4 manda muchas peticiones por la misma conexión a `v2`. Para porcentajes finos reales usa pesos L7 en Ingress, Gateway API, Service Mesh o Argo Rollouts.

> **Si algo falla:**
> - **El tráfico siempre va a `v1` ignorando `canary-weight: "10"`:** Comprueba que tanto el Ingress estable como el Canary comparten exactamente el mismo `host:` y `path:` dentro del mismo Ingress Controller.

> **Dudas frecuentes:**
> - *¿Cuánto tiempo debo mantener cada escalón del canario (`5 % -> 25 %`)?* Lo suficiente para acumular significancia estadística de tráfico real (habitualmente 5–15 minutos en servicios de alto tráfico) vigilando errores `5xx` y latencia `p95`/`p99`.

#### Ejercicio verificable 2
¿Qué técnica de despliegue envía una copia espejo de las peticiones reales de producción hacia `v2` para medir errores y rendimiento bajo carga real, pero descarta la respuesta de `v2` y entrega al usuario siempre la respuesta de `v1`?

**Respuesta esperada:** Shadow Traffic (o Dark Launch)
</details>

### Tema 3: `Feature flags` y `trunk-based development` para desacoplar release de deploy · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el acto técnico de **desplegar código (*Deploy*)** del acto comercial de **activar una funcionalidad (*Release*)**;
- implementar un **Feature Flag** limpio en código con porcentaje o lista de usuarios y **Kill Switch** inmediato;
- explicar por qué **Trunk-Based Development + Feature Flags** sustituye a las ramas largas eternas por entorno (`env/dev`, `env/staging`, `env/prod`).

> **Antes de seguir:** Si para lanzar una función nueva el viernes por la mañana tienes que lanzar todo un pipeline de compilación y despliegue bajo presión de marketing, estás mezclando ingeniería con calendario comercial.

> **Problema real:** Tres equipos crean ramas de funcionalidades que duran 6 semanas sin integrarse en `main`, además de mantener ramas fijas `dev`, `qa` y `prod`. Al intentar integrar la funcionalidad de facturación dos días antes del evento anual, estallan cientos de conflictos de merge y, cuando la activan en producción y falla un proveedor externo, necesitan 20 minutos haciendo un rollback del código completo perdiendo otras tres mejoras que iban en el mismo deploy.

> **Modelo mental:** Un **Feature Flag** es un **interruptor de luz conectado en la pared**:
> - Los electricistas (**el equipo y el pipeline CI/CD**) ya tiraron los cables nuevos detrás de la pared y los desplegaron en `main` el martes (**Deploy**, con el interruptor apagado `false` -> riesgo cero).
> - El viernes a las 10:00 AM, el equipo de producto pulsa el interruptor para el 5 % de usuarios beta o solo usuarios internos (**Release**, sin tocar Git ni reiniciar contenedores).
> - Si falla a los 30 segundos, apagan el interruptor (**Kill Switch** instantáneo en `< 1` segundo) sin hacer rollback de ningún código ni afectar al resto de funciones desplegadas esa semana.

#### Cómo funciona

```mermaid
flowchart LR
  Code["Merge diario a main (Trunk-Based)"] --> Deploy["Deploy en producción con flag=false"]
  Deploy -->|"Activa para beta testers"| Rollout["Release gradual (flag=10% -> 100%)"]
  Rollout -->|"Incidencia detectada"| Kill["Kill Switch flag=false en < 1s (sin redeploy)"]
```

1. **Trunk-Based Development:** Ramas cortas (< 1–2 días) integradas a diario en `main`; código incompleto viaja protegido detrás de un `if (flags.isEnabled('nuevo_checkout', user))` apagado por defecto.
2. **Tipos de flags:** *Release toggles* (temporales para funciones nuevas, se borran tras llegar al 100 %), *Ops toggles / Kill Switches* (circuit breakers para degradar funciones no críticas en picos de tráfico) y *Experiment toggles* (A/B testing).
3. **Higiene obligatoria (Deuda Técnica):** Un Feature Flag de lanzamiento debe tener fecha de caducidad: en cuanto la función alcanza el 100 % estable, abre un ticket para **retirar el `if` del código** y no acabar con mil ramas muertas dentro de un año.

#### Glosario del tema
- **Feature Flag (Feature Toggle):** Mecanismo de configuración dinámica que permite activar, desactivar o graduar una funcionalidad en tiempo de ejecución sin redesplegar código ni reiniciar la aplicación.
- **Trunk-Based Development:** Flujo de trabajo en Git donde todo el equipo integra pequeños cambios frecuentes en una única rama principal (`main`) apoyándose en CI y Feature Flags en lugar de ramas largas de larga duración.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Pipeline de la API** · Carpeta `~/labs/cicd/m5` · Archivo/entorno `flags.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/cicd/m5` · Ejecución: `mkdir -p ~/cicd-lab-m5/flags-demo && cd ~/cicd-lab-m5/flags-demo`.

Implementa un gestor determinista de Feature Flags (con lista explícita de usuarios beta + porcentaje por hash estable para que un mismo usuario no parpadee entre encendido y apagado) en Node.js estándar y pruébalo en terminal:

```bash
mkdir -p ~/cicd-lab-m5/flags-demo && cd ~/cicd-lab-m5/flags-demo
cat <<'EOF' > flags.mjs
import crypto from 'node:crypto';

const config = {
  nuevo_checkout: {
    enabled: true,
    rolloutPercent: 20,
    allowUsers: ['ana@empresa.com'],
  },
};

export function isFeatureEnabled(flagName, userId) {
  const rule = config[flagName];
  if (!rule || !rule.enabled) return false; // Kill switch global inmediato
  if (rule.allowUsers.includes(userId)) return true;

  // Hash determinista 0..99 para evitar que el usuario cambie de variante al recargar
  const hash = crypto.createHash('sha256').update(`${flagName}:${userId}`).digest();
  const bucket = hash[0] % 100;
  return bucket < rule.rolloutPercent;
}

for (const u of ['ana@empresa.com', 'u1', 'u2', 'u3', 'u4', 'u5']) {
  console.log(`${u} -> nuevo_checkout=${isFeatureEnabled('nuevo_checkout', u)}`);
}
EOF

node flags.mjs
```

> **Salida esperada:** `ana@empresa.com` recibe `true` garantizado por `allowUsers`, y cada usuario `u1..u5` cae siempre de forma estable en su porcentaje (`bucket < 20`) sin alternar al recargar; si cambias `enabled: false`, el 100 % se apaga al instante.

> **Trampa común:** Usar `Math.random() * 100 < 20` para porcentajes de Feature Flags o mantener ramas Git separadas `rama-dev`, `rama-staging`, `rama-prod` en lugar de Feature Flags: `Math.random()` hace que el usuario vea el botón nuevo al cargar y le desaparezca al pulsar F5, y las ramas por entorno acumulan conflictos de merge imposibles de depurar.

> **Si algo falla:**
> - **Al apagar un Feature Flag almacenado en caché de configuración, los contenedores tardan 10 minutos en enterarse:** En sistemas reales (LaunchDarkly, Unleash, AWS AppConfig o Redis pub/sub), escucha eventos de cambio o fija TTL cortos de caché (5–15 segundos) para que el Kill Switch sea realmente instantáneo.

> **Dudas frecuentes:**
> - *¿Cómo pruebo en CI un código que tiene un Feature Flag?* Tus tests unitarios y de integración deben probar **ambas** ramas (`flag = false` y `flag = true`) antes de fusionar a `main` para garantizar que ni el camino antiguo ni el nuevo están rotos.

#### Ejercicio verificable 3
¿Cuál es la diferencia fundamental entre **Deploy** y **Release** cuando trabajas con Trunk-Based Development y Feature Flags?

**Respuesta esperada:** Deploy es subir e instalar el código compilado en los servidores de producción (con el flag apagado), mientras Release es activar gradualmente esa funcionalidad para los usuarios reales
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo verificando las estrategias de despliegue seguro:
1. Comprueba cómo conmuta un Service de `slot: blue` a `slot: green` en Blue-Green y recuerda el patrón Expand-Contract para la base de datos.
2. Revisa la configuración de porcentaje L7 (`canary-weight`) frente a Shadow Traffic.
3. Verifica en `flags.mjs` por qué el cálculo determinista por hash evita el parpadeo de usuarios y sirve como Kill Switch instantáneo.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Estrategia de entrega gradual documentada con Canary, Blue-Green y feature flag operativo* en `~/labs/cicd/m5`. En el [Módulo 6: GitOps y DORA](/curso/cicd/6) tomarás exactamente esta base para construir **GitOps, entregas progresivas y métricas DORA**.
