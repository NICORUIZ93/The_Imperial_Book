# Módulo 5: Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless

> **De dónde venimos:** En el [Módulo 4: DDD Estratégico](/curso/arquitectura/4) dejaste listo en `~/labs/arquitectura/aurora-arq`: *Mapa estratégico de Bounded Contexts y Anti-Corruption Layer (ACL) de Tienda Aurora*. Seguimos trabajando dentro de **la misma carpeta `~/labs/arquitectura/aurora-arq`** de **Tienda Aurora Arquitectura (aurora-arq)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless**.

## Aprende construyendo

### Tema 1: Monolito Modular: el campeón subestimado que el 80 % de proyectos debería elegir primero · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- prohibir que un módulo importe archivos internos (`internal/`) de otro módulo: Solo hablan por su fachada pública (`index.mjs`)
- evitar `join` sql directos entre tablas de módulos distintos: Mantiene la opción de extraer a microservicio si el negocio lo exige
- comprobar la encapsulación modular en `src/08_monolito_modular.mjs`: Verás comunicación exclusivamente por API pública de módulo

> **Antes de empezar:** Mucha gente confunde «Monolito» con «código espagueti desordenado». Un **Monolito Modular** tiene fronteras tan limpias como los microservicios, pero desplegado en **1 solo proceso** sin latencia de red ni transacciones distribuidas.

> **Problema real:** Una startup de 5 devs parte su app en 12 microservicios y termina con un «Monolito Distribuido» lento, caro y difícil de depurar.

> **Modelo mental:** En un **Monolito Modular**, cada módulo (`catalogo`, `pedidos`, `facturacion`) tiene su propia API pública interna y sus propias tablas (sin `JOIN` salvajes entre tablas de otro módulo). Si un día necesitas extraer un módulo a microservicio, la frontera ya existe!

#### Cómo funciona

```mermaid
flowchart TB
  subgraph App["1 Solo Despliegue: Monolito Modular"]
    M1["Módulo Catálogo (API + tablas catálogo)"]
    M2["Módulo Pedidos (API + tablas pedidos)"]
    M1 <-->|"Llamada en proceso / Bus interno"| M2
  end
```

1. **Prohibir que un módulo importe archivos internos (`internal/`) de otro módulo:** Solo hablan por su fachada pública (`index.mjs`).
2. **Evitar `JOIN` SQL directos entre tablas de módulos distintos:** Mantiene la opción de extraer a microservicio si el negocio lo exige.
3. **Comprobar la encapsulación modular en `src/08_monolito_modular.mjs`:** Verás comunicación exclusivamente por API pública de módulo.

#### Glosario del tema
- **Monolito Modular:** Arquitectura desplegada como una sola unidad pero dividida internamente en módulos estrictamente encapsulados por Bounded Context con contratos públicos explícitos.
- **Monolito Distribuido:** Antipatrón donde varios microservicios están tan fuertemente acoplados que siempre deben desplegarse juntos, combinando lo peor del monolito y de la red.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `src/08_monolito_modular.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `docs/event-storming-aurora.md` · Comando para probarlo: `node src/08_monolito_modular.mjs`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `src/08_monolito_modular.mjs`:

```js
// Modulo Inventario (estado privado encapsulado)
const moduloInventario = (() => {
  const stock = new Map([['SKU-1', 5]]);
  return {
    reservar(sku, qty) {
      const disp = stock.get(sku) ?? 0;
      if (disp < qty) return false;
      stock.set(sku, disp - qty);
      return true;
    },
  };
})();
// Modulo Pedidos SOLO llama a la API publica de Inventario
console.log('Reserva 2:', moduloInventario.reservar('SKU-1', 2), '| Reserva 4:', moduloInventario.reservar('SKU-1', 4));
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/08_monolito_modular.mjs
```

El estado interno del inventario es inaccesible desde Pedidos: solo puede interactuar mediante la API pública `reservar`.

> **Salida esperada:**
> ```text
> Reserva 2: true | Reserva 4: false
> ```

> **Trampa común:** Permitir que el Módulo Facturación haga `SELECT * FROM pedidos JOIN usuarios JOIN inventario` saltándose las APIs de módulo: destruye la modularidad.

> **Si algo falla:**
> - **Regla de Sam Newman / Martin Fowler:** «Monolith First (Modular)»: extrae microservicios solo cuando tengas un motivo real (autonomía de múltiples equipos, escalado drásticamente distinto o aislamiento de fallos).

> **Dudas frecuentes:**
> - *¿Cómo evito en CI que un módulo importe internos de otro?* Con herramientas de *Fitness Functions* como **ArchUnit** (Java), **Spring Modulith** o **eslint-plugin-boundaries / dependency-cruiser** (JS/TS).

#### Ejercicio verificable 1
¿Por qué el *Monolito Modular* suele ser superior a empezar directamente con microservicios para equipos pequeños o medianos?

**Respuesta esperada:** Ofrece fronteras claras por dominio y facilidad de evolución futura sin pagar desde el día 1 el costo operativo, de red y de consistencia distribuida de los microservicios

</details>

### Tema 2: Cuándo SÍ usar Microservicios y cómo migrar con el patrón Strangler Fig · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- extraer primero un borde de bajo riesgo o alto valor de cambio frecuente (nunca el núcleo más enredado al primer intento): Ganas experiencia con bajo riesgo
- enrutar tráfico por ruta o feature flag desde el gateway hacia el servicio nuevo: Rollback instantáneo si algo falla
- retirar el código muerto del monolito en cuanto el servicio nuevo se estabiliza: Evita mantener dos versiones eternamente

> **Antes de empezar:** Los microservicios brillan cuando tienes varios equipos independientes que se pisan al desplegar, o un componente (ej. procesamiento de video/IA) con requisitos de escala y tecnología radicalmente distintos.

> **Problema real:** Un equipo intenta reescribir un monolito legado desde cero durante 18 meses («Big Bang Rewrite») congelando el negocio y el proyecto se cancela antes de lanzar.

> **Modelo mental:** Con **Strangler Fig** (higuera estranguladora), pones un **API Gateway / Proxy** frente al monolito y migras **una ruta/capacidad a la vez** hacia el nuevo servicio, en producción, con tráfico gradual y cero pausas de 1 año.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Clientes"] --> GW["API Gateway / Proxy"]
  GW -->|"/pagos (migrado)"| New["Nuevo Servicio Pagos"]
  GW -->|"/resto (aún legado)"| Old["Monolito Legado"]
```

1. **Extraer primero un borde de bajo riesgo o alto valor de cambio frecuente (nunca el núcleo más enredado al primer intento):** Ganas experiencia con bajo riesgo.
2. **Enrutar tráfico por ruta o feature flag desde el Gateway hacia el servicio nuevo:** Rollback instantáneo si algo falla.
3. **Retirar el código muerto del monolito en cuanto el servicio nuevo se estabiliza:** Evita mantener dos versiones eternamente.

#### Glosario del tema
- **Strangler Fig Pattern:** Estrategia de migración incremental donde nuevas funcionalidades o módulos reemplazan poco a poco partes de un sistema legado detrás de un proxy sin reescrituras Big Bang.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `docs/strangler-fig.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `src/08_monolito_modular.mjs` · Comando para probarlo: `test -f docs/strangler-fig.md && echo "Plan Strangler Fig listo"`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/strangler-fig.md`:

```markdown
# Plan de migración Strangler Fig
1. Identificar 1 Bounded Context candidato (ej. Notificaciones o Pagos).
2. Colocar Gateway/Proxy frente al sistema actual.
3. Desplegar nuevo servicio en paralelo (shadow traffic / canary) y migrar 10% -> 100%.
4. Eliminar código sustituido del monolito.
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/strangler-fig.md && echo "Plan Strangler Fig listo"
```

Tienes la estrategia probada de la industria para modernizar sistemas legados sin detener el negocio.

> **Salida esperada:**
> ```text
> Plan Strangler Fig listo
> ```

> **Trampa común:** Extraer microservicios compartiendo exactamente la misma base de datos y las mismas tablas entre todos: eso es un Monolito Distribuido disfrazado.

> **Si algo falla:**
> - **Nota:** Si extraes un microservicio, extrae también la **propiedad exclusiva de sus datos**.

> **Dudas frecuentes:**
> - *¿Qué es el patrón Branch by Abstraction?* Es el equivalente al Strangler Fig pero **dentro del código** para reemplazar una librería o módulo interno sin mantener ramas gigantes de Git.

#### Ejercicio verificable 2
¿Qué ventaja crítica ofrece el patrón *Strangler Fig* frente a una reescritura total (*Big Bang Rewrite*) de un sistema legado?

**Respuesta esperada:** Permite migrar funcionalidad gradualmente en producción reduciendo el riesgo, obteniendo valor temprano y manteniendo capacidad de rollback inmediato

</details>

### Tema 3: Serverless, Event-Driven y BFF (Backend for Frontend) en arquitecturas híbridas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar **serverless / cloud run** para tareas esporádicas, webhooks y procesamiento elástico por eventos: Cero servidores ociosos de madrugada
- usar **bff** cuando web y móvil tienen necesidades de datos, red o autenticación muy distintas: Mantiene limpios los servicios core
- evaluar *cold starts*, límites de tiempo de ejecución y costos a tráfico constante alto antes de meter todo en faas: Trade-off realista

> **Antes de empezar:** Las arquitecturas reales de empresas maduras rara vez son de un solo estilo puro: combinan un núcleo modular o microservicios con funciones Serverless para picos esporádicos y un **BFF** por tipo de cliente.

> **Problema real:** La app móvil Flutter necesita 1 payload ligero de 3 KB pero la API general le obliga a hacer 7 llamadas HTTP que devuelven 400 KB.

> **Modelo mental:** **BFF (Backend for Frontend)** crea una capa fina dedicada a cada experiencia (Móvil vs Web Admin) que agrega datos y adapta respuestas. **Serverless (Lambda/Cloud Run)** es ideal para trabajos esporádicos o impredecibles (redimensionar imágenes, generar PDFs) donde pagas por uso y escalas a cero.

#### Cómo funciona

```mermaid
flowchart LR
  Mob["App Flutter"] --> BFFM["BFF Móvil (payload ligero)"] --> Core["Servicios Core"]
  Web["Admin Web"] --> BFFW["BFF Web"] --> Core
  Core -.->|"Evento"| FaaS["Función Serverless (PDF / Miniaturas)"]
```

1. **Usar **Serverless / Cloud Run** para tareas esporádicas, webhooks y procesamiento elástico por eventos:** Cero servidores ociosos de madrugada.
2. **Usar **BFF** cuando Web y Móvil tienen necesidades de datos, red o autenticación muy distintas:** Mantiene limpios los servicios core.
3. **Evaluar *cold starts*, límites de tiempo de ejecución y costos a tráfico constante alto antes de meter todo en FaaS:** Trade-off realista.

#### Glosario del tema
- **BFF (Backend for Frontend):** Capa backend intermedia optimizada específicamente para un tipo de cliente (ej. móvil o web), agregando y formateando datos sin contaminar los servicios core.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `docs/estilos-hibridos.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `docs/strangler-fig.md` · Comando para probarlo: `test -f docs/estilos-hibridos.md && echo "Matriz estilos arquitectonicos lista"`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/estilos-hibridos.md`:

```markdown
# Matriz de estilos arquitectónicos
- **Monolito Modular:** opción #1 por defecto para productividad y simplicidad.
- **Microservicios:** cuando múltiples equipos necesitan despliegues, escalas o stacks independientes.
- **Serverless / Cloud Run:** cargas intermitentes, webhooks, procesadores de archivos.
- **BFF:** adaptar contratos a clientes Web vs Móvil.
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/estilos-hibridos.md && echo "Matriz estilos arquitectonicos lista"
```

Puedes combinar estilos con criterio de arquitecto en vez de forzar una sola herramienta a todo.

> **Salida esperada:**
> ```text
> Matriz estilos arquitectonicos lista
> ```

> **Trampa común:** Poner lógica crítica de negocio (reglas de precios, validaciones de inventario) dentro del BFF: el BFF solo **adapta y agrega**, nunca es dueño de reglas core.

> **Si algo falla:**
> - **Nota sobre Cloud Run / Fargate:** Ofrecen la experiencia «escala a cero / sin gestionar servidores» pero usando contenedores Docker estándar sin lock-in estricto de FaaS.

> **Dudas frecuentes:**
> - *¿GraphQL puede sustituir a un BFF?* Muchas veces sí: un GraphQL Gateway permite que móvil y web pidan exactamente los campos que necesitan en una sola petición.

#### Ejercicio verificable 3
¿Qué responsabilidad debe tener un *BFF (Backend for Frontend)* y qué NO debe contener?

**Respuesta esperada:** Debe agregar y adaptar datos específicamente para su cliente (móvil o web), y NO debe contener reglas centrales de negocio que pertenecen a los servicios de dominio

</details>

> **Hacia dónde vamos:** Ya tienes listo *Simulador de fronteras de Monolito Modular y guía de migración Strangler Fig* dentro de `~/labs/arquitectura/aurora-arq`. En el [Módulo 6: Escala, Caché y CAP](/curso/arquitectura/6) continuaremos sobre estos mismos archivos para avanzar a **Escalabilidad, Caching, Teorema CAP y Resiliencia en sistemas distribuidos**.
