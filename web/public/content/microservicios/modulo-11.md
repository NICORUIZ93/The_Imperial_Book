# Módulo 11: Spring Cloud y patrones de sistemas distribuidos

> Aprende paso a paso cuándo introducir descubrimiento de servicios, configuración centralizada, API Gateway, resiliencia con timeouts/circuit breakers y trazabilidad distribuida — y cuándo mantener la arquitectura simple sin infraestructura innecesaria.

## Aprende construyendo

### Tema 1: Service discovery y configuración centralizada · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar por qué codificar IPs estáticas falla cuando los contenedores escalan o se reinician;
- distinguir entre descubrimiento en cliente, descubrimiento por DNS de plataforma (Kubernetes) y configuración externa;
- aplicar buenas prácticas mínimas para separar secretos de la configuración normal.

**Conceptos clave:** `service discovery`, `configuración centralizada`, `DNS interno`, `secret manager`

> **Problema real:** Un servicio de pedidos apunta a `http://10.0.4.18:8081` guardado en un archivo local. Al reiniciar el contenedor de pagos en la nube recibe otra IP y toda la facturación cae durante veinte minutos hasta que alguien vuelve a desplegar con la nueva IP.

> **Modelo mental:** Service discovery funciona como la recepción de un hotel: en lugar de memorizar en qué habitación duerme cada huésped (IP que cambia), preguntas en recepción por su nombre de servicio y te dan la extensión vigente.

#### Glosario del tema

**service discovery**
- **Definición técnica:** Mecanismo mediante el cual las instancias de un servicio registran su dirección actual y los clientes resuelven un nombre lógico hacia instancias sanas.
- **En palabras sencillas:** Una guía telefónica automática que siempre sabe en qué dirección vive cada servicio en este instante.
- **Dónde se rompe la comparación:** Si ya ejecutas en Kubernetes o ECS con Service Connect, la plataforma resuelve nombres por DNS interno y no necesitas desplegar otro servidor Eureka aparte.
- **Ejemplo:** Llamar a `http://pagos-service/cobros` en vez de `http://10.0.4.18:8081/cobros`.
- **Error típico:** Duplicar sistemas de registro (Eureka encima de DNS de Kubernetes) añadiendo latencia y otro punto de fallo sin necesidad.

#### ► CÓMO FUNCIONA

Cuando una instancia arranca, pasa su comprobación de salud (*healthcheck*) antes de recibir tráfico. Si falla o se destruye, el registro o el balanceador la retira de la lista de destinos válidos.

La configuración centralizada sigue la regla de los *12-Factor Apps*: el mismo binario compilado viaja por desarrollo, staging y producción, cambiando únicamente sus variables externas o perfiles.

```mermaid
flowchart LR
  P1["pagos-1 (sano)"] --> R["Registro / DNS interno"]
  P2["pagos-2 (sano)"] --> R
  O["Servicio Pedidos"] -->|"Consulta pagos-service"| R
  R -->|"Devuelve instancia sana"| O
```

> **Trampa común:** Nunca subas contraseñas ni claves privadas en texto plano a un repositorio de Git compartido de configuración. La configuración no sensible va separada de un gestor de secretos cifrado.

#### Problema resuelto 1.1
Necesitas resolver un servicio por nombre lógico con fallback configurable sin acoplar IPs en el código de negocio.

**Razonamiento:** Inyectar el nombre/URL base desde configuración externa permite usar `localhost` en desarrollo y DNS del entorno en producción sin recompilar.

```js
// resolver-destino.mjs (Node.js)
const BASE_PAGOS = process.env.PAGOS_URL ?? 'http://pagos-service:8080';

export function construirEndpointCobro(pedidoId) {
  return new URL(`/api/cobros/${encodeURIComponent(pedidoId)}`, BASE_PAGOS).toString();
}

console.log(construirEndpointCobro('PED-42'));
```

#### Checkpoint 1.1
Si ya despliegas tus microservicios dentro de Kubernetes con `Service` de tipo `ClusterIP`, ¿necesitas instalar obligatoriamente Eureka para resolver nombres internos?

Respuesta: No; Kubernetes ya provee resolución DNS interna (`nombre-servicio.namespace.svc.cluster.local`) y balanceo entre pods sanos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Valida resolución configurable por entorno
Ejecuta el helper anterior cambiando `PAGOS_URL` por línea de comandos para verificar que el código no depende de direcciones fijas.

#### Ejercicio verificable 1
Intermedio. ¿Qué componente guarda y resuelve dinámicamente qué instancias sanas atienden a un nombre lógico de servicio cuando las IPs cambian?

<details>
<summary>Ver solución comentada</summary>

Un mecanismo de **service discovery** (registro de servicios o DNS interno gestionado por el orquestador) mantiene el mapa actualizado entre nombre lógico e instancias sanas.

</details>

**Respuesta esperada:** service discovery

</details>

### Tema 2: API Gateway y composición de borde · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- identificar qué responsabilidades transversales pertenecen al API Gateway y cuáles al dominio interno;
- evitar el antipatrón de meter lógica de negocio compleja dentro del gateway;
- diseñar un enrutamiento limpio con autenticación, límites de tasa (*rate limiting*) y encabezados de trazabilidad.

**Conceptos clave:** `API Gateway`, `rate limiting`, `cross-cutting concerns`, `BFF`

> **Problema real:** Diez microservicios distintos implementan cada uno su propia validación de JWT y límite de peticiones con reglas inconsistentes. Un bug en uno de los diez deja abierta una ruta administrativa al público.

> **Modelo mental:** El API Gateway es la aduana del aeropuerto: revisa pasaportes (autenticación), controla cuántos pasajeros pasan por minuto (rate limit) y dirige a cada viajero hacia la puerta correcta, sin cocinar la comida de los vuelos.

#### Glosario del tema

**API Gateway**
- **Definición técnica:** Punto único de entrada en el borde de la arquitectura que enruta peticiones externas hacia servicios internos aplicando políticas transversales.
- **En palabras sencillas:** La puerta única de entrada que filtra, protege y reparte las llamadas hacia cada microservicio interno.
- **Dónde se rompe la comparación:** Si el gateway empieza a calcular descuentos, unir cinco tablas o aplicar reglas de facturación, se convierte en un monolito distribuido difícil de desplegar.
- **Ejemplo:** Enrutar `/api/pedidos/**` al servicio de pedidos tras validar el token Bearer y limitar a 100 peticiones/minuto.
- **Error típico:** Programar validaciones de dominio o transformaciones pesadas de negocio en los filtros del gateway.

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  C["Cliente Web / Móvil"] --> G["API Gateway (Auth + Rate Limit + TraceId)"]
  G -->|"/pedidos/**"| S1["Servicio Pedidos"]
  G -->|"/catalogo/**"| S2["Servicio Catálogo"]
```

> **Trampa común:** Mantén el gateway delgado (*thin gateway*). Autentica, aplica cuotas, enruta y propaga `traceparent` / `X-Request-Id`, pero deja las reglas del negocio dentro de cada servicio dueño de sus datos.

#### Checkpoint 2.1
¿Por qué poner reglas complejas de negocio dentro del API Gateway suele convertirse en un cuello de botella organizacional?

Respuesta: Porque obliga a todos los equipos a modificar y desplegar el mismo componente central ante cualquier cambio de dominio, creando acoplamiento y riesgo global en cada deploy.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Tabla de decisión rápida
Revisa dónde ubicar cada regla:
- Validación de firma JWT y cuota IP → **API Gateway**.
- Verificar si un cliente tiene saldo o stock → **Servicio de dominio**.

#### Ejercicio verificable 2
Intermedio. ¿Cómo se llama el componente de borde que centraliza enrutamiento, autenticación inicial y rate limiting sin contener lógica de negocio?

<details>
<summary>Ver solución comentada</summary>

El **API Gateway** actúa como fachada única de entrada para preocupaciones transversales de borde (*cross-cutting concerns*), manteniendo la lógica del dominio desacoplada en los servicios internos.

</details>

**Respuesta esperada:** API Gateway

</details>

### Tema 3: Resiliencia distribuida: timeout, retry, circuit breaker y bulkhead · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- combinar **timeout**, **retry con backoff + jitter**, **circuit breaker** y **bulkhead** en llamadas remotas;
- evitar tormentas de reintentos (*retry storms*) cuando un servicio dependiente está degradado;
- elegir presupuestos realistas de espera de extremo a extremo.

**Conceptos clave:** `timeout`, `retry`, `circuit breaker`, `bulkhead`, `idempotencia`

> **Problema real:** El proveedor externo de correos tarda 45 segundos en responder. El servicio de pedidos no tiene timeout configurado y reintenta 3 veces sin pausa: todos los hilos quedan bloqueados esperando correos y se cae también la pantalla de login y el catálogo completo.

> **Modelo mental:** Un **circuit breaker** funciona exactamente igual que el breaker eléctrico de tu casa: cuando detecta un cortocircuito sostenido, corta el paso de inmediato para no incendiar toda la instalación, y después de un tiempo prudente prueba si el problema ya pasó.

#### Glosario del tema

**circuit breaker**
- **Definición técnica:** Máquina de estados (`Closed`, `Open`, `HalfOpen`) que monitoriza fallos recientes y corta llamadas salientes en cuanto superan un umbral para permitir la recuperación del destino.
- **En palabras sencillas:** Un interruptor automático que deja de insistir temporalmente contra un servicio caído y responde rápido con fallback o error controlado.
- **Dónde se rompe la comparación:** Un circuit breaker no reemplaza a los timeouts ni hace mágicamente idempotente una operación de cobro; los tres patrones trabajan juntos.
- **Ejemplo:** Si el 50% de las últimas 20 llamadas fallan o exceden 1.5 s, abrir el circuito 10 s antes de probar una petición en `HalfOpen`.
- **Error típico:** Configurar `retry` sin timeout previo ni idempotencia en operaciones `POST` que crean pagos o pedidos.

#### ► CÓMO FUNCIONA

```mermaid
stateDiagram-v2
  [*] --> Closed
  Closed --> Open: tasa de fallos supera umbral
  Open --> HalfOpen: expira ventana de espera
  HalfOpen --> Closed: llamadas de prueba exitosas
  HalfOpen --> Open: vuelve a fallar
```

> **Trampa común:** Reintentar sin *jitter* (variación aleatoria en la espera) hace que miles de clientes vuelvan a golpear exactamente en el mismo milisegundo al servicio que intentaba recuperarse.

#### Problema resuelto 3.1
Implementa una máquina de estados mínima de `CircuitBreaker` en Node.js para proteger una llamada remota.

**Razonamiento:** Contar fallos consecutivos y devolver error inmediato mientras `abiertoHasta` siga vigente evita saturar hilos cuando el destino está caído.

```js
class CircuitBreakerSimple {
  constructor(umbralFallos = 3, enfriamientoMs = 5000) {
    this.umbralFallos = umbralFallos;
    this.enfriamientoMs = enfriamientoMs;
    this.fallos = 0;
    this.abiertoHasta = 0;
  }

  async ejecutar(fn) {
    if (Date.now() < this.abiertoHasta) {
      throw new Error('CIRCUIT_OPEN');
    }
    try {
      const res = await fn();
      this.fallos = 0;
      return res;
    } catch (err) {
      this.fallos += 1;
      if (this.fallos >= this.umbralFallos) {
        this.abiertoHasta = Date.now() + this.enfriamientoMs;
      }
      throw err;
    }
  }
}
```

#### Checkpoint 3.1
¿En qué estado del circuit breaker se permite pasar un número reducido de peticiones de prueba para comprobar si el servicio dependiente ya se recuperó?

Respuesta: En el estado `HalfOpen` (semiabierto), una vez vencido el tiempo de enfriamiento del estado `Open`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Verifica la transición a `CIRCUIT_OPEN`
Instancia `CircuitBreakerSimple(2, 1000)` en Node, haz que falle dos veces seguidas y comprueba que la tercera llamada rechaza de inmediato con `CIRCUIT_OPEN` sin ejecutar `fn`.

#### Ejercicio verificable 3
Avanzado. ¿Qué patrón de resiliencia aísla recursos (por ejemplo, pools de hilos o semáforos separados) para que la lentitud de un proveedor no consuma la capacidad de todo el sistema?

<details>
<summary>Ver solución comentada</summary>

**Bulkhead** (mamparo estanco, como los compartimentos de un barco) limita cuántos recursos concurrentes puede consumir cada dependencia para contener el radio de fallo.

</details>

**Respuesta esperada:** bulkhead

</details>

### Tema 4: Observabilidad distribuida: logs, métricas y trazas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- diferenciar el papel de logs estructurados, métricas agregadas y trazas distribuidas;
- propagar un identificador de correlación (`traceId` / `traceparent`) entre servicios HTTP y eventos;
- diagnosticar en qué tramo exacto de una llamada encadenada se pierde tiempo o ocurre un error.

**Conceptos clave:** `observabilidad`, `traceId`, `OpenTelemetry`, `logs estructurados`

> **Problema real:** Un usuario reporta que su compra tardó 9 segundos y falló. Tienes logs sueltos en 4 microservicios distintos con miles de líneas por segundo y no hay ningún identificador común para saber cuáles logs pertenecen a esa compra.

> **Modelo mental:** Una traza distribuida es el código de seguimiento de un paquete postal: sin importar cuántas bodegas o camiones cruce, el mismo código registra la hora exacta de entrada y salida en cada parada.

#### Glosario del tema

**traceId**
- **Definición técnica:** Identificador único propagado entre todos los saltos de una operación distribuida para correlacionar sus *spans* y registros.
- **En palabras sencillas:** El número de seguimiento compartido que une todo lo que ocurrió durante una misma petición del usuario.
- **Dónde se rompe la comparación:** Un `traceId` que solo se imprime en el primer servicio y no se reenvía en cabeceras HTTP o mensajes de cola se pierde en el primer salto.
- **Ejemplo:** Propagar la cabecera estándar W3C `traceparent` entre Gateway, Pedidos y Pagos.
- **Error típico:** Escribir `console.log("Error pagando")` como texto plano sin `traceId` ni `pedidoId` en formato JSON estructurado.

#### ► CÓMO FUNCIONA

```mermaid
sequenceDiagram
  participant G as Gateway
  participant P as Pedidos
  participant B as Pagos
  G->>P: POST /pedidos (traceId: abc-123)
  P->>B: POST /cobros (traceId: abc-123)
  B-->>P: 504 Timeout (span pag-2 = 2000ms)
  P-->>G: 503 Servicio no disponible (traceId: abc-123)
```

> **Trampa común:** No confundas monitorización con observabilidad: registrar solo si un servidor está arriba (`CPU < 80%`) no te permite investigar fallos inéditos si no emites trazas y contexto estructurado en cada petición.

#### Checkpoint 4.1
¿Qué cabecera estándar de W3C permite propagar el contexto de traza entre servicios de distintos lenguajes (Java, Node, Go) sin inventar un formato propietario?

Respuesta: `traceparent` (definida en la especificación W3C Trace Context y soportada por OpenTelemetry / Micrometer Tracing).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Propaga y registra un identificador de correlación
Emite siempre objetos JSON por salida estándar (`{ ts, level, traceId, msg, durationMs }`) preservando el encabezado entrante `traceparent` o `x-correlation-id` al llamar a servicios aguas abajo.

#### Resumen
- Evita acoplar IPs usando descubrimiento por DNS de plataforma o registro gestionado, separando secretos de configuración.
- Mantén el API Gateway delgado para políticas transversales, nunca para lógica compleja de dominio.
- Combina timeout + idempotencia + retry con jitter + circuit breaker + bulkhead y correlaciona todo con `traceId`.

#### Ejercicio verificable 4
Avanzado. ¿Cómo se llama el identificador único que conecta todos los logs y spans generados por una misma petición a través de múltiples microservicios?

<details>
<summary>Ver solución comentada</summary>

El `traceId` identifica toda la traza distribuida de extremo a extremo, permitiendo reconstruir en segundos la secuencia completa de saltos y latencias.

</details>

**Respuesta esperada:** traceId

#### En el trabajo
En sistemas reales, primero defines límites claros de dominio, timeouts conservadores y observabilidad con `traceId`; solo después añades piezas de Spring Cloud o service mesh cuando la escala operativa realmente las justifica.

</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Al terminar este módulo debes poder decidir cuándo usar discovery/config/gateway, proteger una llamada saliente con timeout + circuit breaker sin causar retry storms y correlacionar eventos entre servicios mediante `traceId`.
