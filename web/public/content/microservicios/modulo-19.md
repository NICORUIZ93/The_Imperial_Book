# Módulo 19 · API Gateway, BFF y políticas de edge en Node.js

Cuando múltiples clientes (móvil, web, socios externos) consumen decenas de microservicios internos, exponer cada servicio directamente multiplica problemas de CORS, tokens JWT duplicados, rate limiting disperso y chats de red lentos. Este módulo enseña a diseñar la frontera **edge** con criterio: **API Gateway** delgado para políticas transversales, **BFF (Backend for Frontend)** adaptado por canal sin duplicar dominio, **Auth + Rate Limit + Request Shaping** en el borde y **Agregación resiliente con timeouts parciales**.

## Objetivos del módulo

- Diferenciar las responsabilidades exactas de un **API Gateway** (infraestructura transversal) frente a un **BFF** (adaptación de UX).
- Proteger el clúster en la frontera mediante validación JWT, **rate limiting (`429`)** y límites de tamaño/payload (`413`).
- Evitar la suplantación de cabeceras internas (`X-User-Id`) mediante fronteras de confianza explícitas (**trust boundary**).
- Orquestar agregaciones paralelas en edge con `Promise.allSettled` y degradación parcial para no tumbar toda la pantalla ante un fallo secundario.

> **De dónde venimos:** En el [Módulo 18: Spring · Cloud avanzado](/curso/microservicios/18) cerraste *Conjunto de servicios con gateway, resiliencia, comunicación HTTP/gRPC, trazas y contratos verificables*. Ahora abres `~/labs/microservicios/m19` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · API Gateway, BFF y edge en Node**.

## Aprende construyendo

### Tema 1: Patrón API Gateway sin lógica de dominio · Intermedio · 120 min

> **Problema real:** La aplicación móvil conoce 12 URLs de microservicios internos, y cuando el equipo mueve un módulo o cambia la verificación de JWT tiene que coordinar cambios en cada cliente y microservicio a la vez.

> **Modelo mental:** El **API Gateway** (Kong, Envoy, Nginx o Node Edge Proxy) actúa como la puerta de control única de entrada: autentica, limita abusos, inyecta `X-Request-Id` y enruta al microservicio correspondiente — jamás calcula precios ni aplica reglas de negocio.

<details>
<summary>Capa 1: Versión esencial — Tabla de enrutamiento limpia en borde</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m19` · Archivo/entorno `gateway.mjs` · Estado previo: arrancas limpio en `~/labs/microservicios/m19` tras completar la preparación inicial del capítulo · Ejecución: `node gateway.mjs`.

```js
// gateway.mjs
const routes = {
  '/orders': 'http://orders:3001',
  '/catalog': 'http://catalog:3002',
};

function resolveTarget(path) {
  return routes[path] ?? null;
}

console.log(resolveTarget('/orders'));
console.log(resolveTarget('/unknown') === null);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Separar routing de negocio</summary>

Señal clara de mala arquitectura: cada vez que el equipo de producto pide una regla nueva de checkout o descuentos hay que abrir un Pull Request en el repositorio del API Gateway. Mantén en el edge solo políticas transversales (TLS, AuthN, Rate Limiting, CORS, logging de acceso, routing por versión/path).

</details>

> **Trampa común:** Meter lógica condicional de negocio o transformaciones pesadas de entidad dentro del gateway central convirtiéndolo en un monolito cuello de botella compartido por toda la empresa.

#### Glosario del tema

- **API Gateway**: punto único de entrada HTTP que centraliza políticas transversales (routing, TLS, auth, rate limiting, observabilidad) hacia backends internos.
- **Cross-cutting concern**: preocupación técnica compartida por todos los servicios (autorización, logs, throttling) mejor gestionada de manera uniforme en infraestructura.

#### Ejercicio verificable

¿Por qué un bug en una regla de validación de facturas jamás debería vivir dentro del código del API Gateway?

<details>
<summary>Ver solución comentada</summary>

Porque mezcla dominio de negocio (`billing`) con infraestructura de tráfico compartida por todos los equipos, impidiendo despliegues independientes de facturación y aumentando el riesgo de tumbar el acceso completo del resto de la tienda.

</details>

---

### Tema 2: Patrón BFF (Backend for Frontend) · Intermedio · 120 min

> **Problema real:** Un mismo endpoint `GET /orders/123` devuelve un objeto gigante de 45 campos pensado para un panel admin web, penalizando ancho de banda y batería en la app móvil, mientras el equipo duplica cálculos de totales en el BFF web y móvil.

> **Modelo mental:** Un **BFF** es un adaptador dedicado a un tipo de experiencia (móvil, web pública, partners) que consulta servicios internos en paralelo, proyecta solo los campos necesarios y traduce formatos — mientras la **fuente única de verdad de reglas de negocio sigue en los microservicios**.

<details>
<summary>Capa 1: Versión esencial — Proyección por canal</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m19` · Archivo/entorno `bff.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m19` · Ejecución: `node bff.mjs`.

```js
// bff.mjs
const order = { id: 'o1', total: 100, items: [{ sku: 'A1' }], internalNote: 'auditoria-interna' };

const toMobileDto = ({ id, total }) => ({ id, total });
const toWebDto = ({ id, total, items }) => ({ id, total, items });

console.log('mobile-keys:', Object.keys(toMobileDto(order)));
console.log('web-has-items:', Object.keys(toWebDto(order)).includes('items'));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Evitar BFF por cada pantalla</summary>

Construye BFFs por **canal o experiencia diferenciada** (p. ej. `mobile-bff`, `web-bff`), propiedad directa del equipo frontend/producto de ese canal. Evita crear un micro-BFF por cada vista o pantalla, ya que multiplica infraestructura y despliegues sin beneficio.

</details>

> **Trampa común:** Corregir un cálculo de impuestos solo en el `mobile-bff` olvidando el `web-bff`, provocando que al usuario le cobren cifras distintas según desde qué dispositivo compre.

#### Glosario del tema

- **Over-fetching**: enviar decenas de atributos innecesarios al cliente desperdiciando red y tiempo de deserialización móvil.
- **BFF (Backend for Frontend)**: capa adaptadora específica por canal cliente mantenida junto a su cliente para agregar y simplificar llamadas.

#### Ejercicio verificable

¿Quién debe ser dueño del repositorio de un `mobile-bff` en equipos multidisciplinares?

<details>
<summary>Ver solución comentada</summary>

El equipo que construye el cliente móvil (con soporte de backend para estándares), ya que el BFF existe precisamente para evolucionar rápido al ritmo de las pantallas y necesidades del cliente móvil sin bloquear APIs de dominio compartidas.

</details>

---

### Tema 3: Autenticación en edge, Rate Limiting y Request Shaping · Avanzado · 120 min

![Rate limiter en el borde: Redis cuenta las peticiones por ventana y el limitador responde 429 sin tocar la API](content/figures/animados/limitador-de-peticiones.svg)

*Figura animada. La segunda petición desborda la ventana y se rechaza antes de llegar a los servidores.*

> **Problema real:** Un scraper o ataque envía 10.000 peticiones/segundo con payloads JSON de 50 MB contra tus endpoints de cálculo, o falsifica la cabecera `X-User-Id: admin` llamando directo a una ruta mal protegida detrás del borde.

> **Modelo mental:** El edge actúa como escudo triple: **Autentica** credenciales en la puerta (`401`), limita caudal por cliente/IP en Redis devolviendo **`429 Too Many Requests`** + `Retry-After` (**Rate Limiting**), y recorta tamaño máximo de body (`413`) o cabeceras (**Request Shaping**). Además, los servicios internos solo confían en cabeceras `X-User-Id` cuando vienen firmadas o vía red privada **mTLS**.

<details>
<summary>Capa 1: Versión esencial — Pipeline defensivo de entrada</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m19` · Archivo/entorno `edge.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m19` · Ejecución: `node edge.mjs`.

```js
// edge.mjs
function evaluateEdgePolicy(req) {
  if (!req.authValid) return { status: 401 };
  if (req.rateExceeded) return { status: 429, headers: { 'Retry-After': '30' } };
  if (req.bodyBytes > 1024 * 64) return { status: 413 };
  return {
    status: 200,
    forwardedHeaders: { 'x-authenticated-user': req.userId },
    targetPath: req.path,
  };
}

console.log(evaluateEdgePolicy({ authValid: false }).status);
console.log(evaluateEdgePolicy({ authValid: true, rateExceeded: true }).status);
console.log(evaluateEdgePolicy({ authValid: true, rateExceeded: false, bodyBytes: 120, userId: 'u1', path: '/orders' }).status);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Trust Boundary y autorización fina</summary>

1. **Sanitizar cabeceras entrantes**: en el Gateway externo **elimina o sobrescribe siempre** cualquier cabecera `X-User-Id` / `X-Roles` enviada por el cliente de Internet antes de inyectar la verificada desde el JWT.
2. **Autorización de recurso siempre en el servicio dueño**: validar en el edge que el JWT es válido (AuthN) **no reemplaza** comprobar dentro de `orders-service` que el usuario `u1` realmente es dueño del pedido `ord-99` (AuthZ / BOLA protection).

</details>

> **Trampa común:** Aceptar la cabecera HTTP `X-User-Id` dentro de un microservicio interno sin verificar mTLS/JWT ni limpiar esa cabecera en la puerta externa: cualquier atacante puede suplantar a cualquier usuario inyectando `X-User-Id`.

#### Glosario del tema

- **Trust Boundary**: límite arquitectónico que separa tráfico público no confiable de comunicación interna verificada.
- **Rate Limiting (`429`)**: restricción distribuida (usualmente Token Bucket / Sliding Window sobre Redis) para proteger servicios contra picos abusivos o DoS.

#### Ejercicio verificable

¿Por qué validar el JWT únicamente en el API Gateway no basta para evitar vulnerabilidades BOLA/IDOR (`GET /orders/otro-usuario`)?

<details>
<summary>Ver solución comentada</summary>

Porque el JWT solo certifica *quién* eres (`sub = u1`), no si el registro `ord-99` te pertenece. El Gateway desconoce las relaciones entre entidades; esa verificación de propiedad debe ejecutarse en `orders-service`.

</details>

---

### Tema 4: Agregación resiliente, Version Routing y degradación parcial · Avanzado · 120 min

> **Problema real:** El endpoint agregado del BFF usa `await Promise.all([orders, catalog, recommendations])`; cuando el servicio secundario `recommendations` falla o tarda 10 segundos, el checkout completo devuelve error `500` aunque el usuario podía comprar perfectamente sin recomendaciones.

> **Modelo mental:** Agrega llamadas paralelas con `Promise.allSettled` + **timeouts individuales por dependencia**: si falla lo esencial (`orders`), fallas; si falla lo accesorio (`recommendations`), devuelves **respuesta parcial degradada** (`recommendations: []`) y sigues operando. El Version Routing (`/v1/`, `/v2/` o cabecera) dirige gradualmente clientes sin romper integraciones antiguas.

<details>
<summary>Capa 1: Versión esencial — Agregación con fallback y enrutamiento por versión</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m19` · Archivo/entorno `agg.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m19` · Ejecución: `node agg.mjs`.

```js
// agg.mjs
async function aggregateWithFallback() {
  const [orderRes, recoRes] = await Promise.allSettled([
    Promise.resolve({ id: 'o1', sku: 'A1' }),
    Promise.reject(new Error('recommendations timeout')),
  ]);

  if (orderRes.status !== 'fulfilled') throw orderRes.reason;

  return {
    ...orderRes.value,
    recommendations: recoRes.status === 'fulfilled' ? recoRes.value : [],
  };
}

function routeVersion(v) {
  return v === '2' ? 'orders-v2' : 'orders-v1';
}

console.log(await aggregateWithFallback());
console.log(routeVersion('1'), routeVersion('2'));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Presupuesto de latencia del BFF</summary>

En agregaciones de BFF la latencia del endpoint equivale al **servicio más lento** del grupo paralelo (`max(latencia_i)`). Aplica timeouts individuales estrictos a cada subllamada (`AbortSignal.timeout(300)`) para que un downstream degradado corte a los 300 ms y no arrastre la experiencia de toda la pantalla.

</details>

> **Trampa común:** Usar `Promise.all(...)` sin `Promise.allSettled` ni timeouts individuales sobre servicios secundarios opcionales: convierte cualquier servicio periférico no crítico en un punto único de fallo para toda la aplicación.

#### Glosario del tema

- **Degradación elegante (Graceful Degradation)**: capacidad del sistema para continuar sirviendo su funcionalidad esencial devolviendo datos por defecto u omitiendo secciones secundarias cuando falla una dependencia no crítica.
- **`Promise.allSettled`**: primitiva estándar de JavaScript que espera todas las promesas indicando individualmente `fulfilled` o `rejected` sin abortar el lote ante el primer rechazo.

#### Ejercicio verificable

¿Por qué `Promise.allSettled` es casi siempre superior a `Promise.all` dentro de un endpoint BFF de inicio o ficha de producto?

<details>
<summary>Ver solución comentada</summary>

Porque en pantallas compuestas (datos de producto + stock + reseñas + recomendaciones personalizadas), la indisponibilidad de reseñas o recomendaciones jamás debería impedir que la ficha de producto cargue con `200 OK` degradando solo el bloque caído.

</details>

---

## Cierre del módulo

Un borde sólido en microservicios Node.js mantiene un **API Gateway** delgado (auth, rate limit `429`, límites de cuerpo `413`, sanitización de cabeceras), **BFFs** por experiencia sin duplicar lógica de dominio y **agregaciones paralelas** protegidas por timeouts individuales y degradación elegante (`Promise.allSettled`).

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Edge fino, observable y resiliente* en `~/labs/microservicios/m19`. En el [Módulo 20: Node · Mensajería y datos Node](/curso/microservicios/20) tomarás exactamente esta base para construir **Ruta Node · Mensajería y patrones de datos en Node**.
