# Módulo 3: Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados

> **De dónde venimos:** En el [Módulo 2: Capas vs Hexagonal](/curso/arquitectura/2) dejaste listo en `~/labs/arquitectura/aurora-arq`: *Caso de uso real de Tienda Aurora en Arquitectura Hexagonal ejecutable en src/05_hexagonal.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/arquitectura/aurora-arq`** de **Tienda Aurora Arquitectura (aurora-arq)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados**.

## Aprende construyendo

### Tema 1: Lenguaje Ubicuo y Value Objects inmutables (adiós a Primitive Obsession) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- encapsular conceptos clave del negocio (`dinero`, `email`, `sku`) en value objects autovalidados: Imposible construir un `Dinero` negativo o sumar monedas incompatibles
- usar los mismos términos en reuniones de negocio, código y bd (**lenguaje ubicuo**): Cero traducciones mentales
- modelar `dinero` y el agregado `pedido` en `src/06_ddd_agregado.mjs`: Verás invariantes protegidas en acción

> **Antes de empezar:** Si representas dinero como `number`, emails como `string` y monedas como `string`, pronto alguien sumará `10 USD + 5000 COP` sin que el programa proteste.

> **Problema real:** Un bug silencioso suma precios de monedas distintas o acepta un email vacío `"   "` en medio del sistema.

> **Modelo mental:** Un **Value Object** (como `Dinero`, `Email`, `RangoFechas`) es pequeño, **inmutable**, se valida al nacer y se compara por su **valor** (no por ID). Además usa exactamente las palabras del negocio (**Lenguaje Ubicuo**).

#### Cómo funciona

```mermaid
flowchart LR
  VO["Value Object: Dinero(monto, moneda)"] --> Inv["Valida monto >= 0 + misma moneda al sumar + Inmutable"]
```

1. **Encapsular conceptos clave del negocio (`Dinero`, `Email`, `SKU`) en Value Objects autovalidados:** Imposible construir un `Dinero` negativo o sumar monedas incompatibles.
2. **Usar los mismos términos en reuniones de negocio, código y BD (**Lenguaje Ubicuo**):** Cero traducciones mentales.
3. **Modelar `Dinero` y el Agregado `Pedido` en `src/06_ddd_agregado.mjs`:** Verás invariantes protegidas en acción.

#### Glosario del tema
- **Value Object:** Objeto de dominio inmutable sin identidad propia, definido únicamente por sus atributos y que valida sus propias reglas al crearse.
- **Lenguaje Ubicuo:** Vocabulario común compartido entre expertos del negocio y desarrolladores, reflejado directamente en clases, métodos y eventos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `src/06_ddd_agregado.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `src/05_hexagonal.mjs` · Comando para probarlo: `node src/06_ddd_agregado.mjs`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `src/06_ddd_agregado.mjs`:

```js
export class Dinero {
  constructor(centavos, moneda = 'USD') {
    if (!Number.isInteger(centavos) || centavos < 0) throw new Error('Centavos invalidos');
    this.centavos = centavos;
    this.moneda = moneda;
    Object.freeze(this);
  }
  sumar(otro) {
    if (this.moneda !== otro.moneda) throw new Error('Monedas incompatibles');
    return new Dinero(this.centavos + otro.centavos, this.moneda);
  }
}

export class Pedido {
  #items = [];
  #estado = 'BORRADOR';
  agregarItem(sku, dinero) {
    if (this.#estado !== 'BORRADOR') throw new Error('No se puede editar pedido confirmado');
    this.#items.push({ sku, dinero });
  }
  confirmar() {
    if (this.#items.length === 0) throw new Error('Pedido vacio');
    this.#estado = 'CONFIRMADO';
  }
  total() {
    return this.#items.reduce((acc, i) => acc.sumar(i.dinero), new Dinero(0));
  }
}

const p = new Pedido();
p.agregarItem('SKU-1', new Dinero(2500));
p.agregarItem('SKU-2', new Dinero(1500));
p.confirmar();
console.log('Total centavos:', p.total().centavos);
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/06_ddd_agregado.mjs
```

El Agregado `Pedido` protege sus invariantes (no confirmar vacío, no editar tras confirmar) y `Dinero` impide sumar monedas distintas.

> **Salida esperada:**
> ```text
> Total centavos: 4000
> ```

> **Trampa común:** Usar `float` (`0.1 + 0.2 === 0.30000000000000004`) para dinero en sistemas financieros: usa siempre enteros en centavos o `BigDecimal` dentro de un Value Object `Dinero`.

> **Si algo falla:**
> - **Nota:** Si un objeto se identifica por su continuidad a lo largo del tiempo (ej. `Pedido` con `pedidoId`, `Cliente` con `clienteId`), es una **Entidad**; si solo importa su valor (`Dinero`, `Direccion`), es un **Value Object**.

> **Dudas frecuentes:**
> - *¿Es obligatorio usar DDD táctico en toda la app?* No: úsalo en tu dominio complejo (facturación, reservas, logística), no en tablas de configuración simples.

#### Ejercicio verificable 1
¿Qué distingue principalmente a una **Entidad** de un **Value Object** en DDD táctico?

**Respuesta esperada:** La Entidad tiene identidad única y ciclo de vida a lo largo del tiempo, mientras el Value Object es inmutable, carece de ID propio y se define exclusivamente por sus valores

</details>

### Tema 2: Agregados (Aggregates): fronteras de consistencia transaccional · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- encapsular las colecciones internas (`#items`) para que nadie haga `pedido.items.push(...)` saltándose validaciones: El Aggregate Root es el guardián único
- referenciar otros agregados por id (`clienteid`, `productoid`) y no por objeto completo en memoria: Evita bloqueos y consultas gigantes
- coordinar cambios entre dos agregados distintos con eventos de dominio (consistencia eventual): Escalabilidad limpia

> **Antes de empezar:** Un error común es meter `Cliente -> Pedidos -> Items -> Productos -> Proveedores` en un solo grafo gigante cargado en memoria en cada transacción.

> **Problema real:** Dos usuarios editan pedidos distintos del mismo cliente y se bloquean mutuamente por tener un Agregado gigante.

> **Modelo mental:** Un **Agregado** es un pequeño clúster de objetos (ej. `Pedido` + sus `LineaPedido`) con una única puerta de entrada (**Aggregate Root** = `Pedido`). Reglas de oro: **1) Mantén agregados pequeños**, **2) Referencia otros agregados solo por ID (`clienteId`)**, **3) Una transacción SQL modifica 1 solo agregado**.

#### Cómo funciona

```mermaid
flowchart LR
  AR["Aggregate Root: Pedido"] --> L["LineaPedido (solo modificable vía Pedido)"]
  AR -.->|"Solo por ID: clienteId"| Cli["Otro Agregado: Cliente"]
```

1. **Encapsular las colecciones internas (`#items`) para que nadie haga `pedido.items.push(...)` saltándose validaciones:** El Aggregate Root es el guardián único.
2. **Referenciar otros agregados por ID (`clienteId`, `productoId`) y no por objeto completo en memoria:** Evita bloqueos y consultas gigantes.
3. **Coordinar cambios entre dos agregados distintos con Eventos de Dominio (consistencia eventual):** Escalabilidad limpia.

#### Glosario del tema
- **Aggregate Root:** Entidad principal de un Agregado que actúa como única puerta de acceso para garantizar todas las invariantes internas de forma atómica.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `docs/reglas-agregados.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `src/06_ddd_agregado.mjs` · Comando para probarlo: `test -f docs/reglas-agregados.md && echo "Reglas agregados DDD listas"`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/reglas-agregados.md`:

```markdown
# Las 4 reglas de Vaughn Vernon para Agregados DDD
1. Modela invariantes reales dentro de fronteras pequeñas.
2. Diseña agregados lo más pequeños posible.
3. Referencia otros agregados únicamente por su identificador (`clienteId`).
4. Actualiza otros agregados usando consistencia eventual mediante Eventos de Dominio.
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/reglas-agregados.md && echo "Reglas agregados DDD listas"
```

Estas 4 reglas evitan el 90 % de problemas de rendimiento y bloqueos cuando aplicas DDD.

> **Salida esperada:**
> ```text
> Reglas agregados DDD listas
> ```

> **Trampa común:** Tener un `Repositorio` independiente para `LineaPedido` que permita insertar líneas sin pasar por `Pedido`: rompe por completo las invariantes del Agregado (ej. límite máximo de monto del pedido).

> **Si algo falla:**
> - **Regla:** Existe **un Repositorio por cada Aggregate Root**, nunca por entidades hijas internas.

> **Dudas frecuentes:**
> - *¿Qué es un Domain Event?* Un objeto inmutable emitido por el agregado cuando cambia algo relevante (`PedidoConfirmado`) para que otros módulos reaccionen sin acoplarse.

#### Ejercicio verificable 2
¿Por qué en DDD los agregados deben referenciar a otros agregados solo mediante su identificador (`ID`) en lugar de incrustar el objeto completo?

**Respuesta esperada:** Para mantener los agregados pequeños, evitar transacciones gigantes con bloqueos cruzados y preservar fronteras claras de consistencia

</details>

### Tema 3: Domain Services, Repositorios y Eventos de Dominio bien ubicados · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- dejar el **application service** delgado: cargar agregados, invocar dominio, persistir, publicar eventos: Cero reglas complejas de negocio escondidas en la capa de aplicación
- mantener el **domain service** libre de sql y http: 100 % testeable en memoria
- diferenciar claramente eventos de dominio (internos) vs eventos de integración (públicos hacia otros sistemas): Evita filtrar tu modelo interno al exterior

> **Antes de empezar:** ¿Dónde pones una regla de negocio que involucra a dos agregados a la vez (como transferir fondos entre `CuentaA` y `CuentaB`, o calcular un descuento usando reglas de `Cliente` + `Pedido`)?

> **Problema real:** Los desarrolladores acaban forzando la lógica dentro del primer agregado al azar o tirándola en un controlador HTTP.

> **Modelo mental:** Cuando una operación pura del dominio no pertenece naturalmente a una sola entidad, vive en un **Domain Service** sin estado. El **Application Service (Caso de Uso)** orquesta repositorios y transacciones, mientras el **Domain Service** contiene exclusivamente reglas del negocio.

#### Cómo funciona

```mermaid
flowchart LR
  App["Application Service (orquesta: cargar -> dominio -> guardar)"] --> Dom["Domain Service / Agregado (reglas puras)"]
```

1. **Dejar el **Application Service** delgado: cargar agregados, invocar dominio, persistir, publicar eventos:** Cero reglas complejas de negocio escondidas en la capa de aplicación.
2. **Mantener el **Domain Service** libre de SQL y HTTP:** 100 % testeable en memoria.
3. **Diferenciar claramente Eventos de Dominio (internos) vs Eventos de Integración (públicos hacia otros sistemas):** Evita filtrar tu modelo interno al exterior.

#### Glosario del tema
- **Application Service:** Capa fina que coordina un caso de uso (transacción, repositorios, seguridad) delegando las decisiones de negocio al Dominio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `docs/servicios-dominio-vs-app.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `docs/reglas-agregados.md` · Comando para probarlo: `test -f docs/servicios-dominio-vs-app.md && echo "Guia servicios DDD lista"`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/servicios-dominio-vs-app.md`:

```markdown
# Application Service vs Domain Service
- **Domain Service:** lógica de negocio pura que abarca múltiples entidades/agregados.
- **Application Service (Use Case):** coordina infraestructura (abrir transacción, leer repositorio, llamar al dominio, guardar y emitir eventos).
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/servicios-dominio-vs-app.md && echo "Guia servicios DDD lista"
```

Sabes exactamente dónde colocar cada línea de código sin dudas.

> **Salida esperada:**
> ```text
> Guia servicios DDD lista
> ```

> **Trampa común:** Poner `if (cliente.esVip && total > 100)` dentro del controlador REST en vez del dominio: si mañana llega un pedido por CLI o cola, la regla no se aplica.

> **Si algo falla:**
> - **Nota:** Si tu dominio es sencillo, un Caso de Uso + Entidad rica suele bastar sin inventar Domain Services vacíos.

> **Dudas frecuentes:**
> - *¿Un Repositorio devuelve DTOs o Agregados?* El repositorio de escritura siempre carga y guarda el **Agregado completo**; para lecturas complejas/reportes puedes consultar vistas optimizadas aparte (CQRS ligero).

#### Ejercicio verificable 3
¿Qué responsabilidad tiene un *Application Service (Caso de Uso)* frente al Dominio?

**Respuesta esperada:** Orquestar la ejecución (cargar agregados, abrir transacción, invocar reglas del dominio, persistir y despachar eventos) sin duplicar las reglas de negocio dentro de sí

</details>

> **Hacia dónde vamos:** Ya tienes listo *Agregado Pedido con Value Object Dinero e invariantes estrictas en src/06_ddd_agregado.mjs* dentro de `~/labs/arquitectura/aurora-arq`. En el [Módulo 4: DDD Estratégico](/curso/arquitectura/4) continuaremos sobre estos mismos archivos para avanzar a **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping**.
