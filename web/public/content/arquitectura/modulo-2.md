# Módulo 2: Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)

> **De dónde venimos:** En el [Módulo 1: SOLID y Patrones](/curso/arquitectura/1) dejaste listo en `~/labs/arquitectura/aurora-arq`: *Implementación limpia de DIP y patrón Strategy ejecutable en src/03_solid_strategy.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/arquitectura/aurora-arq`** de **Tienda Aurora Arquitectura (aurora-arq)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)**.

## Aprende construyendo

### Tema 1: Arquitectura en Capas (N-Tier): cuándo brilla y dónde empieza a doler · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar n-tier simple cuando construyes cruds directos con pocas reglas complejas: Rápido, familiar y sin fricción
- nunca saltar capas haciendo sql directo desde el controlador http: Mantén al menos esa disciplina básica
- detectar el momento de evolucionar a hexagonal cuando el orm y los mocks de bd empiezan a frenar tus pruebas: Señal clara de madurez

> **Antes de empezar:** La arquitectura en 3 capas (**Presentación -> Negocio -> Acceso a Datos**) es la puerta de entrada natural porque todo el mundo la entiende en 5 minutos.

> **Problema real:** En proyectos grandes en capas clásicas, la capa de Negocio importa directamente anotaciones de Hibernate/Prisma y tablas SQL: tu negocio queda casado con la base de datos.

> **En palabras sencillas:** En **N-Tier clásico**, las flechas apuntan hacia abajo hasta la BD (`UI -> Negocio -> BD`), por lo que la BD termina dictando el diseño del negocio. Es excelente para CRUDs sencillos, pero en dominios complejos conviene invertir esa última flecha.

#### Cómo funciona

```mermaid
flowchart TB
  UI["1. Presentación (HTTP / CLI)"] --> Neg["2. Lógica de Negocio"] --> DB["3. Datos (SQL / ORM)"]
```

1. **Usar N-Tier simple cuando construyes CRUDs directos con pocas reglas complejas:** Rápido, familiar y sin fricción.
2. **Nunca saltar capas haciendo SQL directo desde el controlador HTTP:** Mantén al menos esa disciplina básica.
3. **Detectar el momento de evolucionar a Hexagonal cuando el ORM y los mocks de BD empiezan a frenar tus pruebas:** Señal clara de madurez.

#### Glosario del tema
- **Arquitectura en Capas (N-Tier):** Organización horizontal donde cada capa solo habla con la capa inmediatamente inferior (Presentación -> Servicio -> Repositorio).


[Laboratorio visual interactivo: Intercambia adaptadores sin tocar el dominio](/visuals/temas/arquitectura/hexagonal-circuit-breaker.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `docs/capas-vs-hexagonal.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `docs/antipatrones.md` · Comando para probarlo: `test -f docs/capas-vs-hexagonal.md && echo "Comparativa Capas vs Hexagonal lista"`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/capas-vs-hexagonal.md`:

```markdown
# Capas (N-Tier) vs Hexagonal
- **Capas:** ideal para CRUDs directos y prototipos rápidos.
- **Hexagonal:** ideal para dominios con reglas ricas, múltiples canales (REST, cola, CLI) y pruebas unitarias ultrarrápidas sin levantar BD.
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/capas-vs-hexagonal.md && echo "Comparativa Capas vs Hexagonal lista"
```

Entiendes exactamente el problema que motivó la creación de la Arquitectura Hexagonal.

> **Salida esperada:**
> ```text
> Comparativa Capas vs Hexagonal lista
> ```

> **Trampa común:** Tratar la arquitectura en capas como «mala» en todos los casos: miles de sistemas exitosos funcionan con capas bien disciplinadas.

> **Si algo falla:**
> - **Nota:** Lo que arruina a N-Tier no son las capas, sino el «efecto pasamanos» donde el esquema de tablas SQL se convierte en la API pública.

> **Dudas frecuentes:**
> - *¿Por qué se llama «Arquitectura Hexagonal» si tiene 6 lados?* Alistair Cockburn eligió el hexágono solo para dibujar espacio visual alrededor del núcleo donde enchufar múltiples puertos (HTTP, CLI, BD, colas, tests) —el número 6 no tiene significado mágico.

#### Ejercicio verificable 1
¿Cuál es la principal limitación de la arquitectura clásica en capas cuando un dominio de negocio se vuelve complejo?

**Respuesta esperada:** Que la capa de negocio depende directamente de la capa de base de datos/ORM, acoplando las reglas del negocio a la persistencia y dificultando las pruebas rápidas

</details>

### Tema 2: Arquitectura Hexagonal real: Puertos primarios, Puertos secundarios y Adaptadores · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir el caso de uso `crearpedido` recibiendo `pedidorepo` y `notificador` (puertos secundarios): Cero imports de SQL, HTTP o SMTP dentro del núcleo
- implementar un adaptador en memoria para pruebas instantáneas en `src/05_hexagonal.mjs`: Verás el caso de uso funcionando en 1 ms
- reutilizar exactamente el mismo caso de uso desde http, cli o una cola sin duplicar reglas: El superpoder real de Hexagonal

> **Antes de empezar:** En **Arquitectura Hexagonal** el centro sagrado es tu **Dominio + Casos de Uso**; la web, la base de datos y los correos son simples enchufes intercambiables alrededor.

> **Problema real:** Un equipo quiere ejecutar el mismo caso de uso `CrearPedido` desde HTTP, desde un consumidor Kafka y desde tests unitarios, pero todo estaba pegado a `req` y `res` de Express.

> **En palabras sencillas:** Existen dos lados: **Puertos Primarios (Driving)** —quién llama a tu app (HTTP, CLI, Kafka, Tests)— y **Puertos Secundarios (Driven)** —a quién llama tu app (Repositorio BD, Pasarela Pago, Email)—. **TODAS las dependencias apuntan hacia adentro.**

#### Cómo funciona

```mermaid
flowchart LR
  HTTP["Adaptador HTTP (Driving)"] --> UC["Núcleo: Caso de Uso + Dominio"]
  UC -->|"Puerto (Interfaz)"| RepoPort["PedidoRepository"]
  SQL["Adaptador Postgres (Driven)"] -.->|"Implementa"| RepoPort
  Mem["Adaptador Memoria (Tests)"] -.->|"Implementa"| RepoPort
```

1. **Definir el caso de uso `CrearPedido` recibiendo `pedidoRepo` y `notificador` (puertos secundarios):** Cero imports de SQL, HTTP o SMTP dentro del núcleo.
2. **Implementar un adaptador en memoria para pruebas instantáneas en `src/05_hexagonal.mjs`:** Verás el caso de uso funcionando en 1 ms.
3. **Reutilizar exactamente el mismo caso de uso desde HTTP, CLI o una cola sin duplicar reglas:** El superpoder real de Hexagonal.

#### Glosario del tema
- **Puerto (Port):** Contrato/interfaz definida por la aplicación que describe qué necesita (puerto secundario) o qué operaciones ofrece (puerto primario).
- **Adaptador (Adapter):** Implementación concreta que conecta el mundo exterior (PostgreSQL, Express, Spring Web, Stripe) con un puerto del núcleo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `src/05_hexagonal.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `src/04_adapter_decorator.mjs` · Comando para probarlo: `node src/05_hexagonal.mjs`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `src/05_hexagonal.mjs`:

```js
// NUCLEO (sin HTTP ni SQL)
export function crearCasoUsoPedido({ repo, notificador }) {
  return function ejecutar({ id, cliente, total }) {
    if (total <= 0) throw new Error('Total debe ser positivo');
    const pedido = { id, cliente, total, estado: 'CONFIRMADO' };
    repo.guardar(pedido);
    notificador.enviar(cliente, `Pedido ${id} confirmado por $${total}`);
    return pedido;
  };
}

// ADAPTADORES (enchufables)
const bdMemoria = new Map();
const repoMem = { guardar: (p) => bdMemoria.set(p.id, p) };
const notifConsola = { enviar: (c, msg) => console.log(`[Notif a ${c}] ${msg}`) };

const crearPedido = crearCasoUsoPedido({ repo: repoMem, notificador: notifConsola });
crearPedido({ id: 'PED-7', cliente: 'ana@aurora.com', total: 85 });
console.log('Guardado en repo:', bdMemoria.get('PED-7').estado);
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/05_hexagonal.mjs
```

Cambiar mañana `repoMem` por PostgreSQL y `notifConsola` por SendGrid no toca ni una sola coma del caso de uso.

> **Salida esperada:**
> ```text
> [Notif a ana@aurora.com] Pedido PED-7 confirmado por $85
> Guardado en repo: CONFIRMADO
> ```

> **Trampa común:** Importar `@Entity` de JPA o tipos de Express dentro de tu carpeta `domain/` diciendo que «usamos Hexagonal»: eso rompe la regla de independencia del núcleo.

> **Si algo falla:**
> - **Prueba ácida de Hexagonal:** ¿Puedes correr todos los casos de uso de negocio desde `node`/`junit` sin levantar Docker, HTTP ni base de datos? Si sí, es Hexagonal real.

> **Dudas frecuentes:**
> - *¿Hexagonal, Onion y Clean Architecture son enemigas?* ¡No! Son tres formas casi hermanas de expresar la misma idea: **Regla de Dependencia hacia el centro (Dominio)**.

#### Ejercicio verificable 2
En Arquitectura Hexagonal, ¿qué diferencia existe entre un adaptador *Driving* (primario) y un adaptador *Driven* (secundario)?

**Respuesta esperada:** El adaptador Driving inicia la interacción hacia la aplicación (HTTP, CLI, consumidor de cola), mientras el adaptador Driven es invocado por la aplicación (BD, email, API externa)

</details>

### Tema 3: Clean Architecture y pruebas ultrarrápidas en pirámide · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir tests unitarios del núcleo usando adaptadores en memoria (*fakes*): Feedback en milisegundos
- escribir tests de contrato/integración para verificar el adaptador sql real: Garantiza que las queries reales sí funcionan
- no confundir «clean architecture» con crear 40 archivos por cada endpoint trivial: Agrupa por módulo de negocio

> **Antes de empezar:** Clean Architecture (Uncle Bob) formaliza el núcleo en 4 anillos concéntricos: **Entidades -> Casos de Uso -> Adaptadores de Interfaz -> Frameworks y Drivers**.

> **Problema real:** Una suite de pruebas tarda 45 minutos porque cada prueba levanta Spring/Express + base de datos completa solo para validar un descuento.

> **En palabras sencillas:** Al aislar Entidades y Casos de Uso, el 70 % de tus pruebas son **unitarias puras (< 5 ms)**, el 20 % son **pruebas de integración** sobre adaptadores reales (SQL/HTTP con Testcontainers) y solo un 10 % son **E2E**.

#### Cómo funciona

```mermaid
flowchart LR
  E["1. Entidades (Reglas puras)"] --- U["2. Casos de Uso"] --- A["3. Adaptadores"] --- F["4. Frameworks/BD"]
```

1. **Escribir tests unitarios del núcleo usando adaptadores en memoria (*fakes*):** Feedback en milisegundos.
2. **Escribir tests de contrato/integración para verificar el adaptador SQL real:** Garantiza que las queries reales sí funcionan.
3. **No confundir «Clean Architecture» con crear 40 archivos por cada endpoint trivial:** Agrupa por módulo de negocio.

#### Glosario del tema
- **Regla de Dependencia:** Principio central de Clean/Hexagonal: el código fuente de los anillos internos jamás conoce ni importa nada de los anillos externos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `docs/clean-y-piramide.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `src/05_hexagonal.mjs` · Comando para probarlo: `test -f docs/clean-y-piramide.md && echo "Guia Clean y pruebas lista"`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/clean-y-piramide.md`:

```markdown
# Clean Architecture + Pirámide de Pruebas
- **Base (70%):** Entidades y Casos de Uso probados en memoria en milisegundos.
- **Medio (20%):** Adaptadores SQL/HTTP/Broker probados contra infraestructura real (Testcontainers).
- **Cima (10%):** Flujos críticos de extremo a extremo.
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/clean-y-piramide.md && echo "Guia Clean y pruebas lista"
```

Unes diseño limpio con una estrategia de testing rápida y confiable.

> **Salida esperada:**
> ```text
> Guia Clean y pruebas lista
> ```

> **Trampa común:** Mockear tanto cada línea interna que tus tests se rompen con cualquier refactor pero nunca detectan bugs reales: prueba el **comportamiento del puerto**, no detalles privados.

> **Si algo falla:**
> - **Nota:** Prefiere *Fakes* en memoria simples (como `repoMem`) sobre cadenas frágiles de `mock.verifyCalledTimes(1)`.

> **Dudas frecuentes:**
> - *¿Cómo organizo carpetas en Clean/Hexagonal?* Mejor por **feature/módulo** (`pedidos/domain`, `pedidos/application`, `pedidos/infra`) que por capa global gigante (`controllers/`, `services/`, `repositories/`).

#### Ejercicio verificable 3
¿Qué establece la *Regla de Dependencia* en Clean Architecture?

**Respuesta esperada:** Que las dependencias del código fuente solo pueden apuntar hacia adentro, de modo que las entidades y casos de uso nunca dependan de frameworks, UI ni bases de datos

</details>

> **Hacia dónde vamos:** Ya tienes listo *Caso de uso real de Tienda Aurora en Arquitectura Hexagonal ejecutable en src/05_hexagonal.mjs* dentro de `~/labs/arquitectura/aurora-arq`. En el [Módulo 3: DDD Táctico](/curso/arquitectura/3) continuaremos sobre estos mismos archivos para avanzar a **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados**.
