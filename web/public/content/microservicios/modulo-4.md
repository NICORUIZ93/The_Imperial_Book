# Módulo 4 · Persistencia y aislamiento de datos en Node.js

La persistencia en microservicios Node.js no consiste solo en conectar un driver; define la frontera de propiedad de los datos (`database-per-service`), la disciplina sobre consultas SQL generadas por ORMs/ODMs para evitar N+1, el dimensionamiento estricto del pool de conexiones bajo concurrencia y los límites de las transacciones ACID locales frente a flujos distribuidos.

## Objetivos del módulo

- Aplicar validación de contrato en MongoDB/Mongoose sin caer en el mito de "todo vale sin esquema".
- Operar PostgreSQL desde Node.js (Prisma / Drizzle / Sequelize) vigilando el SQL real, migraciones y consultas N+1.
- Defender la regla **database-per-service** evitando tablas compartidas entre microservicios independientes.
- Dimensionar pools de conexiones entre réplicas y usar transacciones locales vs Sagas/Outbox entre servicios.

> **De dónde venimos:** En el [Módulo 3: Node · Express y NestJS](/curso/microservicios/3) cerraste *API Node con contrato, validación y estructura mantenible*. Ahora abres `~/labs/microservicios/m4` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Persistencia en Node.js**.

## Aprende construyendo

### Tema 1: MongoDB + Mongoose con validación estricta · Intermedio · 150 min

> **Problema real:** Aprovechando la flexibilidad "schemaless" de MongoDB, distintos endpoints insertan órdenes con `qty` como string `"2"`, entero `2` o campo ausente, rompiendo los reportes analíticos y procesos de cobro semanas después.

> **Modelo mental:** MongoDB es flexible a nivel de almacenamiento BSON, pero tu negocio exige estructura firme. Usa Mongoose (u otro ODM + Zod en frontera) como aduana estricta antes de tocar la colección, e indexa los campos de consulta frecuentes.

<details>
<summary>Capa 1: Versión esencial — Validación explícita de documentos</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m4` · Archivo/entorno `shape.mjs` · Estado previo: arrancas limpio en `~/labs/microservicios/m4` tras completar la preparación inicial del capítulo · Ejecución: `node shape.mjs`.

```js
// shape.mjs
function validateOrder(doc) {
  return typeof doc.sku === 'string' && doc.sku.length > 0 && Number.isInteger(doc.qty) && doc.qty > 0;
}
console.log(validateOrder({ sku: 'A1', qty: 2 }));
console.log(validateOrder({ sku: 'A1', qty: 0 }));
```

En Mongoose, define tipos estrictos (`required: true`, `min: 1`), desactiva campos no declarados (`strict: true`) y declara explícitamente índices (`schema.index({ sku: 1 })`).

</details>

<details>
<summary>Capa 2: Profundización profesional — `.lean()` en lecturas y tamaño de documento</summary>

1. En consultas de solo lectura masiva con Mongoose, usa **`.lean()`** para recibir objetos JavaScript planos en vez de instancias pesadas con tracking interno de Mongoose, ahorrando CPU y memoria.
2. Nunca incrustes colecciones sin cota dentro de un documento (p. ej. miles de eventos o comentarios en un solo documento): MongoDB impone un límite duro de **16 MB por documento** y las reasignaciones frecuentes fragmentan almacenamiento.

</details>

> **Trampa común:** Tratar MongoDB como cajón de sastre sin esquema ni índices: tarde o temprano las lecturas escanean la colección entera (`COLLSCAN`) y los campos inconsistentes provocan caídas en serialización.

#### Glosario del tema

- **BSON**: formato binario JSON enriquecido usado internamente por MongoDB con tipos como `ObjectId`, fechas e ints exactos.
- **`.lean()` (Mongoose)**: modificador de consulta que omite hidratar métodos y estado de documento ODM para acelerar lecturas.

#### Ejercicio verificable

¿Cuándo conviene embeber subdocumentos en MongoDB frente a referenciar otra colección?

<details>
<summary>Ver solución comentada</summary>

Embebe cuando los hijos pertenecen al ciclo de vida del padre, se leen juntos y su cardinalidad está acotada (ej. dirección de envío o 5 líneas de un pedido). Referencia cuando el volumen crece sin cota (ej. historial completo de auditoría o reseñas de producto) o se actualiza independientemente.

</details>

---

### Tema 2: PostgreSQL con Prisma o Sequelize · Intermedio · 150 min

> **Problema real:** Un listado de 100 pedidos tarda 3 segundos porque el ORM ejecuta `SELECT * FROM order_items WHERE order_id = ?` dentro de un `for` en memoria para cada pedido sin que el equipo lo note en pruebas locales con 3 filas.

> **Modelo mental:** Un ORM (Prisma, Sequelize) o query builder (Drizzle, Knex) te ahorra boilerplate SQL, nunca la responsabilidad de entender qué SQL se envía a PostgreSQL, qué índices existen y cuándo ocurre un problema N+1.

<details>
<summary>Capa 1: Versión esencial — Queries parametrizadas y prevención de N+1</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m4` · Archivo/entorno `sql-contract.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m4` · Ejecución: `node sql-contract.mjs`.

```js
// sql-contract.mjs
const sql = 'INSERT INTO orders(sku, qty) VALUES ($1, $2) RETURNING id';
const params = ['A1', 2];
console.log(sql.includes('RETURNING id'), params.length);
```

En **Prisma**, carga relaciones en bloque usando `include: { items: true }` (o `relationLoadStrategy: 'join'` en PostgreSQL) y mantén los archivos de migración (`prisma migrate deploy`) versionados en Git sin usar `db push` en producción.

</details>

<details>
<summary>Capa 2: Profundización profesional — Pooling en serverless/Node y logging de queries</summary>

- Activa logs de consultas lentas o query logging en desarrollo (`log: ['query', 'warn', 'error']` en `PrismaClient`) para detectar ráfagas repetitivas (`N+1`) antes de fusionar PRs.
- Reutiliza una sola instancia `PrismaClient` singleton por proceso Node.js: instanciar `new PrismaClient()` en cada petición HTTP crea pools nuevos hasta agotar `max_connections` en PostgreSQL.

</details>

> **Trampa común:** Crear un `new PrismaClient()` o `new Sequelize()` dentro de cada request handler o usar `SELECT` sin límite ni paginación bajo tráfico creciente.

#### Glosario del tema

- **N+1 Queries**: ejecutar 1 consulta principal seguida de N consultas individuales por cada fila relacionada dentro de un bucle o carga diferida.
- **Migración declarativa (`prisma migrate`)**: historial SQL versionado que evoluciona el esquema de forma reproducible entre desarrollo, CI y producción.

#### Ejercicio verificable

¿Por qué debes reutilizar una única instancia singleton de `PrismaClient` (o `Pool` de `pg`) a lo largo de la vida de un servidor Express/NestJS?

<details>
<summary>Ver solución comentada</summary>

Cada instancia mantiene su propio pool de conexiones TCP abiertas hacia PostgreSQL. Crearla por petición multiplica conexiones inactivas y provoca el error `FATAL: remaining connection slots are reserved` bajo carga concurrente.

</details>

---

### Tema 3: Patrón `database-per-service` y propiedad de datos · Intermedio · 90 min

> **Problema real:** `billing-service` empieza haciendo un `SELECT` directo sobre la tabla `orders` de `orders-service` "para ahorrar un endpoint"; seis meses después `orders-service` renombra una columna y tumba la facturación entera en producción sin enterarse.

> **Modelo mental:** En microservicios la base de datos es almacenamiento **privado de implementación**, igual que un campo `private` en una clase. Ningún servicio externo lee ni escribe en las tablas de otro: la comunicación cruza únicamente APIs públicas o eventos de dominio.

```mermaid
flowchart LR
  O[Orders Service] --> ODB[(Orders DB)]
  B[Billing Service] --> BDB[(Billing DB)]
  O -->|Evento OrderCreated / API| B
```

<details>
<summary>Capa 1: Versión esencial — Regla de ownership estricto</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m4` · Archivo/entorno `ownership.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m4` · Ejecución: `node ownership.mjs`.

```js
// ownership.mjs
const dbOwners = { orders: 'orders-service', billing: 'billing-service' };
function canAccessTable(service, table) { return dbOwners[table] === service; }
console.log(canAccessTable('orders-service', 'orders'));   // true
console.log(canAccessTable('billing-service', 'orders'));  // false
```

Si `billing-service` necesita saber el cliente o total de una orden para sus informes, `orders-service` emite `OrderCreated` y `billing` proyecta localmente sus propios campos relevantes (patrón **CQRS / Read Model local**).

</details>

<details>
<summary>Capa 2: Profundización profesional — Migración gradual desde base compartida</summary>

En monolitos en transición basta al principio separar **schemas lógicos** distintos dentro del mismo clúster PostgreSQL (`schema orders`, `schema billing` con credenciales y roles aislados que prohíben `SELECT` cruzado) antes de mover servidores físicos, logrando el mismo desacoplamiento de código con menor costo operativo inicial.

</details>

> **Trampa común:** Compartir tablas SQL o librerías de modelos ORM comunes entre cinco microservicios: obtienes lo peor de dos mundos (**monolito distribuido** con acoplamiento en esquema más latencia de red).

#### Glosario del tema

- **`database-per-service`**: principio arquitectónico donde cada microservicio es dueño exclusivo de su esquema de datos y su ciclo de migraciones.
- **Monolito distribuido**: antipatrón donde múltiples servicios se despliegan por separado pero siguen acoplados mediante tablas compartidas o llamadas síncronas encadenadas.

#### Ejercicio verificable

Si `shipping-service` necesita mostrar en una pantalla la dirección del cliente junto al estado del envío, ¿cuál es la solución correcta respetando `database-per-service`?

<details>
<summary>Ver solución comentada</summary>

O bien `shipping-service` guarda una copia proyectada actualizada mediante eventos (`CustomerAddressUpdated` / `OrderPlaced` -> autonomía total aunque caiga `customers-service`), o realiza composición mediante API Gateway / cliente HTTP con caché y fallback controlado — nunca con `JOIN` directo entre tablas de distintos servicios.

</details>

---

### Tema 4: Connection pooling y transacciones locales vs distribuidas · Avanzado · 120 min

> **Problema real:** Despliegas 20 réplicas Node.js con `poolMax: 20` cada una sobre una base PostgreSQL con límite de 150 conexiones (`400 > 150`), provocando errores masivos de conexión al escalar; y un bloque `try/catch` sin `rollback` deja saldo descontado sin abono al fallar a mitad.

> **Modelo mental:** El pool de conexiones es un estacionamiento limitado cuyo tamaño total (**réplicas $\times$ pool por réplica**) jamás puede exceder las plazas del servidor SQL (dejando margen para migraciones y admins). Las transacciones ACID protegen invariantes **dentro de una sola BD**; entre dos servicios distintos usas **Outbox y Sagas**.

<details>
<summary>Capa 1: Versión esencial — Control de pool y rollback atómico</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m4` · Archivo/entorno `pool-and-tx.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m4` · Ejecución: `node pool-and-tx.mjs`.

```js
// pool-and-tx.mjs
class Pool {
  constructor(max) { this.max = max; this.used = 0; }
  acquire() {
    if (this.used >= this.max) return null;
    this.used++;
    return { release: () => this.used-- };
  }
}

function transfer(from, to, amount) {
  const snapshot = { from: from.balance, to: to.balance };
  try {
    if (from.balance < amount) throw new Error('insufficient');
    from.balance -= amount;
    to.balance += amount;
    return 'commit';
  } catch {
    from.balance = snapshot.from;
    to.balance = snapshot.to;
    return 'rollback';
  }
}

const pool = new Pool(1);
const conn = pool.acquire();
console.log('second-blocked:', pool.acquire() === null);
conn.release();
console.log('reacquired:', Boolean(pool.acquire()));

const a = { balance: 10 }, b = { balance: 0 };
console.log(transfer(a, b, 20), a.balance, b.balance);
```

En `pg`, usa siempre `try { await client.query('BEGIN'); ... await client.query('COMMIT'); } catch (e) { await client.query('ROLLBACK'); throw e; } finally { client.release(); }` (o `prisma.$transaction(...)`).

</details>

<details>
<summary>Capa 2: Profundización profesional — Fórmula de pooling y PgBouncer</summary>

1. Regla práctica de PostgreSQL: conexiones activas eficientes están cerca de `(núcleos CPU $\times$ 2) + discos`, no en miles de hilos compitiendo por locks.
2. Si escalas decenas de réplicas o funciones serverless efímeras, intercala un pooler externo en modo transacción (**PgBouncer** o **RDS Proxy**) entre Node.js y PostgreSQL.
3. Nunca mantengas una transacción SQL abierta esperando a una llamada HTTP `fetch()` lenta a un tercero (ej. pasarela de pagos): retiene locks y conexiones del pool durante segundos.

</details>

> **Trampa común:** Olvidar `client.release()` en el bloque `finally` al usar un `Pool` manual de `pg`, fugando conexiones ante cualquier excepción hasta colgar todo el microservicio.

#### Glosario del tema

- **Connection Pool**: conjunto reutilizable de conexiones TCP autenticadas para evitar el coste de handshake TLS/SQL en cada petición.
- **PgBouncer**: proxy ligero de pooling para PostgreSQL que multiplexa miles de conexiones de aplicación sobre decenas de conexiones reales de servidor.

#### Ejercicio verificable

Tienes PostgreSQL configurado con `max_connections = 100` (y reservas 20 para administración/migraciones). Si tu servicio corre con hasta 8 réplicas en Kubernetes, ¿qué `poolMax` máximo debe configurar cada réplica en Node.js?

<details>
<summary>Ver solución comentada</summary>

Disponibles: $100 - 20 = 80$ conexiones para pods de aplicación. Dividido entre 8 réplicas da un tope estricto de **`poolMax = 10`** por réplica (o un pooler intermedio como PgBouncer si necesitas escalar dinámicamente por encima de ese número de pods).

</details>

---

## Cierre del módulo

La persistencia sostenible en Node.js descansa en cuatro pilares: esquemas validados también en bases documentales, vigilancia activa sobre SQL y N+1 en ORMs relacionales, fronteras estrictas `database-per-service` y dimensionamiento matemático del pool junto con transacciones locales breves.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Módulo de persistencia con trade-offs y notas de consistencia* en `~/labs/microservicios/m4`. En el [Módulo 5: Node · Config y discovery Node](/curso/microservicios/5) tomarás exactamente esta base para construir **Ruta Node · Config y service discovery en Node**.
