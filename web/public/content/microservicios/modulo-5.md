# Módulo 5 · Configuración portable y Service Discovery en Node.js

Un microservicio Node.js preparado para producción cambia de entorno (desarrollo, staging, producción) sin editar una sola línea de código fuente: puertos, URLs de bases de datos, timeouts y secretos se inyectan y validan estrictamente en arranque, mientras las ubicaciones dinámicas de servicios se resuelven mediante Service Discovery o DNS de plataforma sin IPs hardcodeadas.

## Objetivos del módulo

- Organizar proyectos Node.js por responsabilidades limpias (`api`, `app`, `domain`, `infra`, `config`) sin convertirse en carpetas vacías ni espagueti en `index.js`.
- Cargar y validar variables de entorno al inicio (esquema Zod + `dotenv` local, separando secretos en producción).
- Resolver direcciones efímeras mediante **Service Discovery** (Consul / Kubernetes DNS) respetando health checks y TTL.
- Aplicar configuración centralizada con esquema validado y rollouts seguros evitando caídas por typos en caliente.

> **De dónde venimos:** En el [Módulo 4: Node · Persistencia Node](/curso/microservicios/4) cerraste *Módulo de persistencia con trade-offs y notas de consistencia*. Ahora abres `~/labs/microservicios/m5` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Config y service discovery en Node**.

## Aprende construyendo

### Tema 1: Estructura de proyecto escalable en Node.js · Intermedio · 90 min

> **Problema real:** Todo empieza en `index.js` con 150 líneas; al año el archivo supera 3.000 líneas mezclando rutas Express, consultas SQL, lógica fiscal y lectura suelta de `process.env`.

> **Modelo mental:** Organiza cada microservicio en cinco capas claras (`api -> app -> domain <- infra` + `config`), de modo que las reglas de negocio en `domain` jamás dependan de Express, Fastify ni de los drivers concretos de base de datos.

```mermaid
flowchart TD
  A[src/] --> B[api/: HTTP y validacion]
  A --> C[app/: Casos de uso]
  A --> D[domain/: Reglas puras]
  A --> E[infra/: DB, HTTP, Brokers]
  A --> F[config/: Env validado]
```

<details>
<summary>Capa 1: Versión esencial — Responsabilidades por carpeta</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m5` · Archivo/entorno `index.js` · Estado previo: arrancas limpio en `~/labs/microservicios/m5` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p nm4-structure/src/{api,app,domain,infra,config}`.

```bash
mkdir -p nm4-structure/src/{api,app,domain,infra,config}
find nm4-structure/src -maxdepth 2 -type d | sort
```

- `api/`: controladores HTTP, middlewares y esquemas Zod/DTO de frontera.
- `app/`: orquestación de casos de uso, transacciones y puertos.
- `domain/`: entidades, políticas e invariantes testables sin red ni BD.
- `infra/`: implementaciones concretas de PostgreSQL/Prisma, Redis, Kafka y clientes externos.
- `config/`: lectura y validación estricta de variables de entorno al arrancar.

</details>

<details>
<summary>Capa 2: Profundización profesional — Cuándo agrupar por feature/módulo</summary>

Si un servicio alberga varios subdominios claros (p. ej. un monolito modular en Node), estructura primero por **módulo de negocio** (`modules/orders/{api,domain,infra}`) y solo al final separa infraestructura compartida; evita obligar a navegar 15 carpetas globales separadas para tocar una sola regla de pedido.

</details>

> **Trampa común:** Importar `process.env.DATABASE_URL` o `express.Request` directamente dentro de funciones en `domain/`: vuelve imposibles los tests unitarios puros y esconde dependencias implícitas.

#### Glosario del tema

- **Separación de capas**: organización del código que obliga a depender desde detalles técnicos (`api`/`infra`) hacia el núcleo estable (`domain`).
- **Configuración fail-fast**: lectura y validación central de todas las variables requeridas en `config/` antes de abrir el puerto HTTP.

#### Ejercicio verificable

Si necesitas cambiar el driver de caché de memoria local a Redis, ¿qué única carpeta interna debería modificarse si aplicaste capas limpias?

<details>
<summary>Ver solución comentada</summary>

Exclusivamente `infra/` (y el registro/inyección en arranque junto con `config/` si añade URL Redis). Los archivos dentro de `domain/` y `app/` dependen de una interfaz/puerto de caché y no cambian ni una línea.

</details>

---

### Tema 2: Variables de entorno con `dotenv` y validación en arranque · Básico · 60 min

> **Problema real:** Un microservicio arranca "sano" en producción sin `PAYMENT_WEBHOOK_SECRET`; pasa el health check y tres horas después explota silenciosamente al recibir el primer cobro real, o peor: alguien sube por accidente el `.env` con claves AWS a GitHub.

> **Modelo mental:** Los archivos `.env` + `dotenv` son solo una comodidad de **desarrollo local** ignorada en `.gitignore`. En producción las variables vienen del sistema operativo/orquestador y se validan con **Zod** en la línea 1 del arranque (o falla rápido antes de escuchar tráfico).

<details>
<summary>Capa 1: Versión esencial — Carga local `.env` y validación fail-fast</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m5` · Archivo/entorno `config.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m5` · Ejecución: `node config.mjs`.

```js
// config.mjs (ejemplo con Zod)
import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().url(),
});

export function loadConfig(rawEnv = process.env) {
  return EnvSchema.parse(rawEnv); // Lanza ZodError en el segundo 0 si falta algo
}
```

Recuerda: añade `.env` al `.gitignore`, mantén un **`.env.example`** sin secretos reales documentando qué claves espera el servicio, y en Node 20.6+/24 incluso dispones del flag nativo `node --env-file=.env app.mjs`.

</details>

<details>
<summary>Capa 2: Profundización profesional — Gestión de secretos en producción</summary>

Nunca empaquetes archivos `.env` dentro de imágenes Docker ni pongas claves privadas en variables visibles en logs de despliegue sin máscara. En nube usa secret managers reales (AWS Secrets Manager, GCP Secret Manager, Vault, Kubernetes Secrets cifrados en reposo / External Secrets Operator).

</details>

> **Trampa común:** Leer `const secret = process.env.JWT_SECRET || 'dev-secret'` como fallback: si olvidas definir `JWT_SECRET` en producción, el servicio arranca firmando tokens JWT con el texto público `'dev-secret'`.

#### Glosario del tema

- **`--env-file` / `dotenv`**: carga de pares clave/valor desde archivo local hacia `process.env` para desarrollo.
- **`.env.example`**: plantilla versionada sin valores sensibles que sirve de contrato documental del entorno necesario.

#### Ejercicio verificable

¿Por qué `const port = process.env.PORT || 'dev'` o un fallback inseguro de secreto `process.env.API_KEY ?? 'test'` es peligroso en producción?

<details>
<summary>Ver solución comentada</summary>

Enmascara configuraciones faltantes en el despliegue: en vez de detener inmediatamente el contenedor durante el rollout permitiendo que Kubernetes aborte el despliegue roto, deja corriendo un servicio vulnerable o defectuoso aceptando tráfico real.

</details>

---

### Tema 3: Service Discovery con Consul / DNS dinámico · Intermedio · 90 min

> **Problema real:** Configuraste `BILLING_URL=http://10.0.0.2:3000` al arrancar; durante un pico el autoescalador crea nuevas instancias en `.4` y `.5` y destruye la `.2`, dejando a `orders` enviando tráfico al vacío.

> **Modelo mental:** Service Discovery (Consul, etcd o Kubernetes DNS) mantiene actualizado un directorio vivo de instancias sanas tras health checks activos. Los clientes consultan periódicamente con TTL breve o resolución DNS sin retener IPs obsoletas.

```mermaid
flowchart LR
  B[Billing Instance] -->|Register + Health| C[Consul / Registry]
  O[Orders Service] -->|Lookup billing| C
  O -->|HTTP / gRPC| B
```

<details>
<summary>Capa 1: Versión esencial — Simulación de lookup y selección balanceada</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m5` · Archivo/entorno `lookup.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m5` · Ejecución: `node lookup.mjs`.

```js
// lookup.mjs
const catalog = {
  billing: ['http://10.0.0.2:3000', 'http://10.0.0.3:3000'],
};

function pickRoundRobin(name, counter) {
  const instances = catalog[name] ?? [];
  if (instances.length === 0) throw new Error(`No healthy instances for ${name}`);
  return instances[counter % instances.length];
}

console.log(pickRoundRobin('billing', 0));
console.log(pickRoundRobin('billing', 1));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Consul DNS vs Kubernetes Services</summary>

- En infraestructura basada en VMs o Nomad, **Consul** aporta registro dinámico + KV + health checks HTTP/TCP cada pocos segundos.
- En **Kubernetes**, `http://billing-service:3000` ya integra descubrimiento L4/DNS mediante Endpoints actualizados automáticamente por las sondas `readinessProbe`, evitando tener que añadir SDKs de Consul dentro de cada microservicio Node.

</details>

> **Trampa común:** Cachear indefinidamente la IP resuelta de un servicio al arrancar el servidor (`dns.lookup` único guardado en variable global).

#### Glosario del tema

- **Registro con Health Check**: comprobación periódica (`/health`) tras la cual el registro retira automáticamente nodos colgados del tráfico entrante.
- **Endpoints (Kubernetes)**: lista dinámica de IPs activas y listas asociada a un `Service` lógico.

#### Ejercicio verificable

¿Por qué un health check pasivo ("el proceso responde TCP") es insuficiente frente a un `readiness` HTTP real antes de recibir tráfico en discovery?

<details>
<summary>Ver solución comentada</summary>

Un proceso Node puede estar vivo aceptando conexiones TCP mientras aún no conecta a su pool PostgreSQL o está en drenado de apagado (`SIGTERM`). Solo un `readiness` real confirma capacidad de atender peticiones sanas.

</details>

---

### Tema 4: Configuración centralizada sin fallos por hot-reload · Intermedio · 90 min

> **Problema real:** Cambias dinámicamente un timeout en caliente en el Config Server sin validar el esquema; un typo (`"timeoutMs": "500O"` con letra O) tumba al instante las 20 réplicas vivas en producción simultáneamente.

> **Modelo mental:** La configuración centralizada aporta un único historial auditable y versionado (Consul KV, AWS AppConfig, ConfigMaps), pero los cambios deben **validarse contra esquema (Zod) antes de aplicarse** y desplegarse progresivamente (Canary), nunca mutar en vivo a ciegas en toda la flota a la vez.

<details>
<summary>Capa 1: Versión esencial — Lectura y validación defensiva en runtime</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m5` · Archivo/entorno `central-config.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m5` · Ejecución: `node central-config.mjs`.

```js
// central-config.mjs
function applyRemoteConfig(current, incoming) {
  if (typeof incoming.timeoutMs !== 'number' || incoming.timeoutMs <= 0) {
    throw new Error('Invalid config rejected; keeping last known good');
  }
  return { ...current, ...incoming };
}

let activeCfg = { timeoutMs: 5000, featureNewCheckout: false };
console.log(applyRemoteConfig(activeCfg, { timeoutMs: 2500 }));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Config inmutable vs Feature Flags</summary>

Distingue dos cosas diferentes:
1. **Parámetros estructurales** (conexiones BD, URLs, límites de pool): trata el cambio como configuración **inmutable** acompañada de rollout normal de pods en Kubernetes.
2. **Interruptores rápidos de producto (Feature Flags / Percentajes)**: usa plataformas específicas (OpenFeature, Unleash, LaunchDarkly, AppConfig) con rollback instantáneo y separación de blast radius sin reiniciar procesos.

</details>

> **Trampa común:** Permitir recarga en vivo sin fallback *Last Known Good* ni validación de tipos sobre cambios remotos en producción.

#### Glosario del tema

- **Configuration Drift**: divergencia progresiva entre entornos o réplicas cuando la configuración se edita manualmente por servidor en lugar de venir de fuente única versionada.
- **Feature Flag**: conmutador runtime auditado para activar, segmentar o apagar capacidades de negocio sin nuevo despliegue de código.

#### Ejercicio verificable

Si gestionas 20 réplicas en Kubernetes, ¿por qué conviene separar configuración estructural (ConfigMaps inmutables con rolling update) de feature flags de negocio en runtime?

<details>
<summary>Ver solución comentada</summary>

Porque cambiar URLs o tamaños de pool requiere validar arranque limpio (`readiness`) por etapas en rolling update, mientras que apagar una funcionalidad defectuosa al 1% de usuarios necesita efecto inmediato (< 1 s) vía Feature Flag sin esperar reinicios de contenedores.

</details>

---

## Cierre del módulo

La portabilidad y estabilidad de un microservicio Node.js nacen antes de recibir el primer request: separación limpia de capas, variables `.env` estrictas solo en desarrollo y validadas con Zod al arrancar en cualquier entorno, discovery conectado a salud real y cambios de configuración centralizada validados con rollback garantizado.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Servicio Node configurable por entorno y descubrible* en `~/labs/microservicios/m5`. En el [Módulo 6: Spring · Testing Java](/curso/microservicios/6) tomarás exactamente esta base para construir **Ruta Spring · Testing de microservicios Java**.
