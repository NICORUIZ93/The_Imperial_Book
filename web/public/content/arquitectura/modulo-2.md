# Módulo 2: Monolito modular, límites de dominio (DDD) y agregados

> **Tu punto de partida real:** Ya sabes aislar un módulo con puertos y adaptadores. Ahora resuelves una de las decisiones más caras de la industria: **cómo dividir un sistema entero en partes manejables** antes de caer en la trampa de crear microservicios distribuidos prematuramente. Aquí dominas el **monolito modular**, el **Lenguaje Ubicuo**, los **Contextos Delimitados** y los **Agregados** con invariantes.

> **De dónde venimos:** En el [Módulo 1: Calidad y puertos/adaptadores](/curso/arquitectura/1) cerraste *Especificación de calidad verificable y núcleo de dominio aislado con dos adaptadores probados*. Ahora abres `~/labs/arquitectura/m2` dentro del proyecto **Arquitectura de Tienda Aurora** para dar el siguiente paso lógico: **Monolito modular, límites de dominio (DDD) y agregados**.

## Aprende construyendo

### Tema 1: Monolito bien estructurado frente a microservicios prematuros: la falacia de distribuir pronto · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- desmontar el mito de que «monolito = código desordenado» y «microservicios = código limpio»;
- comparar el costo operativo de una llamada en memoria (nanosegundos + transacción ACID) frente a una llamada por red (latencia, fallos parciales, trazas, despliegues);
- diseñar un **monolito modular** con fronteras estrictas listas para extraer un servicio solo cuando haya evidencia real.

> **Antes de seguir:** Si un equipo de 4 personas no logra mantener ordenadas las dependencias entre carpetas dentro de un mismo repositorio, partir ese proyecto en 12 microservicios solo convierte un monolito desordenado en un **monolito distribuido** cien veces más lento y difícil de depurar.

> **Problema real:** Una startup con 5 desarrolladores arranca con 8 microservicios desde el día 1. Para añadir un simple campo a un pedido tienen que coordinar 4 repositorios, actualizar 3 contratos de eventos, mantener un clúster complejo y esperar 25 minutos en CI por cada cambio pequeño.

> **Modelo mental:** Un **monolito modular** es una casa grande con habitaciones bien separadas por tabiques y puertas con cerradura (un solo tejado, una sola factura eléctrica y cero viajes por autopista entre la cocina y el comedor). Los **microservicios** son edificios independientes en distintos barrios: necesarios cuando tienes equipos enormes, ritmos de despliegue incompatibles o escalado radicalmente distinto por módulo, pero carísimos en transporte y coordinación si los separas antes de entender dónde están los límites.

#### Cómo funciona

```mermaid
flowchart LR
  subgraph MonolitoModular["Monolito Modular (1 Despliegue, Límites Estrictos)"]
    ModA["Módulo Catálogo (Tablas catálogo)"] -->|"Interfaz pública / Evento interno"| ModB["Módulo Pedidos (Tablas pedidos)"]
    ModA -.->|"PROHIBIDO: JOIN directo a tabla de Pedidos"| ModB
  end
```

1. **Módulos autónomos en un solo despliegue:** Cada módulo expone únicamente una fachada o API interna pública y oculta sus tablas y entidades internas al resto.
2. **Prohibido cruzar esquemas SQL:** Aunque compartan el mismo servidor PostgreSQL, el módulo `Pedidos` nunca hace `JOIN` directo contra la tabla privada de `Inventario`; pide el dato por la API del módulo o conserva su propia copia proyectada.
3. **Extracción con bisturí:** Cuando un módulo concreto necesita escalar CPU 50x por separado o pertenece a un equipo distinto, como ya tiene fronteras y contratos limpios, extraerlo a servicio propio es mecánico.

#### Glosario del tema
- **Monolito Modular:** Arquitectura de un único artefacto desplegable dividido internamente en módulos independientes con fronteras estrictas y sin acceso directo a los datos internos ajenos.
- **Monolito Distribuido:** Antipatrones donde un sistema se divide en múltiples servicios de red tan acoplados entre sí que deben desplegarse y fallar juntos como si fueran uno solo, pagando toda la complejidad de la red sin sus beneficios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m2` · Archivo/entorno terminal en `~/labs/arquitectura/m2` · Estado previo: arrancas limpio en `~/labs/arquitectura/m2` tras completar la preparación inicial del capítulo · Ejecución: `node - << 'EOF'`.

Escribe una regla verificadora automática en Node.js (base de una *Fitness Function* modular) que inspeccione importaciones entre módulos y falle si `pedidos` intenta importar archivos internos de `inventario` en lugar de su API pública `index`:

```bash
node - << 'EOF'
const importsEnPedidos = [
  '../inventario/index',
  '../inventario/internal/stockRepository', // VIOLACIÓN de frontera modular
];

const violaciones = importsEnPedidos.filter((imp) => {
  const m = /^\.\.\/([^/]+)\/(.+)$/.exec(imp);
  return m && m[1] !== 'pedidos' && m[2] !== 'index';
});

console.log('Importaciones analizadas:', importsEnPedidos.length);
console.log('Violaciones de frontera modular:', violaciones);
EOF
```

> **Salida esperada:** Detecta exactamente `['../inventario/internal/stockRepository']` como violación de límite modular mientras permite el acceso a la fachada pública `../inventario/index`.

> **Trampa común:** Separar el código en microservicios pero mantener una única base de datos compartida donde todos los servicios leen y escriben en las mismas tablas: pierdes la independencia de despliegue y acoplas todos los servicios al mismo esquema SQL.

> **Si algo falla:**
> - **Dos módulos necesitan datos del otro en una consulta de reporte/listado:** Mantén el dominio separado y resuelve listados de lectura mediante vistas/consultas de composición dedicadas o proyecciones alimentadas por eventos internos.

> **Dudas frecuentes:**
> - *¿Qué evidencia real justifica extraer un microservicio?* Necesidades claras de **escalado independiente** (ej. procesamiento de video frente a API ligera), **autonomía de equipos grandes** (> 20–30 devs pisándose despliegues) o **aislamiento de fallos/tecnología** (ej. módulo de ML en Python junto a backend en Go/Node).

#### Ejercicio verificable 1
¿Qué error arquitectónico aparece cuando divides tu sistema en 6 servicios por red pero todos comparten y hacen `JOIN` sobre la misma base de datos central?

**Respuesta esperada:** Monolito distribuido|acoplamiento por base de datos compartida
</details>

### Tema 2: Lenguaje ubicuo y Contextos Delimitados (`Bounded Contexts`) para separar significados · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- construir un **Lenguaje Ubicuo** compartido entre negocio y código eliminando traducciones ambiguas;
- detectar cuándo una misma palabra («Cliente», «Producto», «Envío») significa cosas distintas en dos áreas y exige **Contextos Delimitados** separados;
- dibujar un **Mapa de Contextos (*Context Map*)** explicando cómo se traducen conceptos entre fronteras.

> **Antes de seguir:** La causa número uno de modelos gigantes imposibles de mantener es intentar diseñar **una única clase `Producto` o `Usuario` universal** que sirva para Catálogo, Inventario, Facturación y Envíos a la vez.

> **Problema real:** La clase `Producto` empieza con `id, nombre, precio`. Seis meses después tiene 48 columnas mezclando `pesoGramos`, `pasilloAlmacen`, `codigoFiscalIVA`, `metaDescripcionSEO` y `stockReservado`. Cuando Logística cambia el peso de una caja, rompe accidentalmente la validación de Catálogo web.

> **Modelo mental:** La palabra **«Carta»** no significa lo mismo para un cartero (sobre con dirección y peso), para un jugador de póker (palo y valor) o para un restaurante (platos y alérgenos). Intentar fusionar los tres conceptos en una sola entidad «Carta» es absurdo. Un **Contexto Delimitado (*Bounded Context*)** traza un círculo alrededor de cada diccionario: en *Catálogo* el producto tiene foto y descripción; en *Envíos* ese mismo ID es un *Bulto* con peso y dimensiones; en *Facturación* es una *LíneaImponible* con tipo de IVA.

#### Cómo funciona

```mermaid
flowchart LR
  Cat["Contexto Catálogo: Producto (título, foto, precioLista)"] -->|"ID compartido + DTO/Evento"| Inv["Contexto Almacén: ÍtemStock (sku, pasillo, cantidad)"]
  Cat -->|"ID compartido + Evento"| Env["Contexto Envíos: Paquete (pesoKg, dimensiones)"]
```

1. **Lenguaje Ubicuo:** El código usa exactamente los mismos verbos y sustantivos que usa el experto del negocio dentro de ese contexto (`ConfirmarReserva`, `DescontarStock`, no `procesarData2()`).
2. **Modelos separados por frontera:** Cada Contexto Delimitado tiene su propio modelo limpio y ligero con únicamente los atributos relevantes para su trabajo.
3. **Capa Anticorrupción (*ACL*):** Cuando integras un sistema legado feo o un proveedor externo con nombres extraños, colocas un traductor en la frontera (*Anticorruption Layer*) para que su modelo sucio no contamine tu lenguaje ubicuo.

#### Glosario del tema
- **Contexto Delimitado (Bounded Context):** Límite explícito dentro del cual un término, modelo de dominio y conjunto de reglas tienen un significado único y coherente.
- **Lenguaje Ubicuo:** Vocabulario común riguroso compartido entre desarrolladores y expertos de negocio, reflejado directamente en el código y pruebas del contexto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m2` · Archivo/entorno terminal en `~/labs/arquitectura/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/arquitectura/m2` · Ejecución: `node - << 'EOF'`.

Modela en Node.js cómo el mismo identificador `SKU-100` se representa con modelos pequeños y enfocados en dos Contextos Delimitados (`Catalogo` vs `Logistica`), unidos mediante traducción explícita en frontera:

```bash
node - << 'EOF'
// Contexto Catálogo: foco comercial
class ProductoCatalogo {
  constructor(sku, titulo, precioCents) {
    this.sku = sku;
    this.titulo = titulo;
    this.precioCents = precioCents;
  }
}

// Contexto Logística: foco físico (ignora título SEO o precio)
class BultoLogistica {
  constructor(sku, pesoGramos, fragil) {
    this.sku = sku;
    this.pesoGramos = pesoGramos;
    this.fragil = fragil;
  }
  requiereEmbalajeEspecial() { return this.fragil || this.pesoGramos > 10000; }
}

const cat = new ProductoCatalogo('SKU-100', 'Monitor 27" 4K', 39900);
const log = new BultoLogistica(cat.sku, 6200, true);
console.log('Catálogo:', cat);
console.log('Logística requiere embalaje especial:', log.requiereEmbalajeEspecial());
EOF
```

> **Salida esperada:** Muestra dos modelos limpios compartiendo únicamente el identificador estable `SKU-100`, con lógica física encapsulada exclusivamente en `BultoLogistica`.

> **Trampa común:** Crear un paquete compartido `common-domain` lleno de clases gigantes reutilizadas por todos los contextos: al primer cambio de cualquier equipo se rompen todos los demás. Comparte solo contratos de eventos o IDs primitivos, no entidades ricas internas.

> **Si algo falla:**
> - **No sabes dónde trazar el límite entre dos Contextos Delimitados:** Observa cuándo una misma palabra cambia de definición en reuniones entre dos equipos (por ejemplo Ventas vs Contabilidad) o cuándo dos partes tienen ciclos de vida distintos (un producto se edita 1 vez al mes; su stock cambia 100 veces por minuto).

> **Dudas frecuentes:**
> - *¿Cada Contexto Delimitado debe ser un microservicio separado?* No! Un monolito modular puede albergar perfectamente 4 o 5 Contextos Delimitados en carpetas/módulos separados dentro del mismo proceso.

#### Ejercicio verificable 2
¿Por qué diseñar una única clase universal `Usuario` o `Producto` compartida por toda la empresa termina generando modelos gigantes y acoplados?

**Respuesta esperada:** Porque el término tiene distintos significados y responsabilidades según cada contexto del negocio
</details>

### Tema 3: Agregados, invariantes de negocio y comunicación interna mediante eventos de dominio · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- identificar una **invariante de negocio** (una regla que nunca puede quedar rota tras guardar);
- delimitar un **Agregado** como frontera de consistencia transaccional;
- desacoplar reacciones entre agregados mediante **eventos de dominio** en lugar de mutar múltiples agregados en cascada.

> **Antes de seguir:** Si cualquiera puede modificar libremente `pedido.lineas.push(...)` desde fuera saltándose las comprobaciones de estado, tu dominio no tiene garantías ni integridad.

> **Problema real:** Un cliente confirma un pedido y el sistema permite que otro proceso concurrente añada un ítem más cuando el pedido ya estaba marcado como `ENVIADO` o supere el límite máximo permitido de crédito.

> **Modelo mental:** Un **Agregado** es una cápsula blindada encabezada por su **Raíz (*Aggregate Root*)**: nadie desde fuera puede tocar directamente las piezas internas (`LineaPedido`); toda orden debe pasar por la puerta de la raíz (`pedido.agregarLinea(...)`), la cual verifica la **invariante** («no se modifican pedidos ya pagados y el total <= límite») antes de aceptar el cambio. Además, en lugar de que `Pedido` edite directamente al agregado `Inventario`, publica un hecho (`PedidoConfirmado`) para que `Inventario` actualice su propia consistencia aparte.

#### Cómo funciona

```mermaid
flowchart LR
  Call["Servicio Aplicación"] -->|"1. pedido.confirmar()"| Root["Aggregate Root: Pedido (protege invariantes)"]
  Root -->|"2. Valida líneas > 0 y estado == BORRADOR"| State["Cambia estado + registra Evento interno"]
  State -->|"3. Tras COMMIT, publica"| Evt["Evento: PedidoConfirmado"]
  Evt -->|"4. Actualiza en su propia transacción"| Inv["Agregado Inventario"]
```

1. **Invariantes dentro del Agregado:** Todo lo que deba ser consistente **inmediatamente en la misma transacción** vive dentro del mismo Agregado (ej. `Pedido` y sus `LineasPedido` para mantener coherente el total).
2. **Agregados pequeños y referencias por ID:** Un Agregado referencia a otros Agregados únicamente por su identificador (`clienteId`, nunca guardando el objeto `Cliente` entero anidado).
3. **Regla de modificación por transacción:** Idealmente modifica **un solo Agregado por transacción**; los efectos secundarios sobre otros Agregados se propagan mediante eventos de dominio (eventualmente consistentes o vía Outbox).

#### Glosario del tema
- **Agregado (Aggregate):** Grupo de entidades y objetos de valor tratados como una única unidad de cambio y consistencia transaccional bajo el control de una Raíz.
- **Invariante de negocio:** Regla de dominio que debe cumplirse sin excepción en todo estado válido del agregado tras completar cualquier operación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m2` · Archivo/entorno terminal en `~/labs/arquitectura/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/arquitectura/m2` · Ejecución: `node - << 'EOF'`.

Implementa un Agregado `Pedido` en Node.js que encapsula sus líneas, protege dos invariantes estrictas (no editar tras confirmar, no superar tope de ítems) y emite un evento de dominio al confirmarse:

```bash
node - << 'EOF'
class Pedido {
  #lineas = [];
  #eventos = [];
  constructor(id, clienteId) {
    this.id = id;
    this.clienteId = clienteId;
    this.estado = 'BORRADOR';
  }
  agregarLinea(sku, cantidad, precioCents) {
    if (this.estado !== 'BORRADOR') throw new Error('Invariante violada: pedido ya cerrado');
    if (cantidad <= 0 || this.#lineas.length >= 10) throw new Error('Invariante violada: cantidad o tope de líneas');
    this.#lineas.push({ sku, cantidad, precioCents });
  }
  confirmar() {
    if (this.#lineas.length === 0) throw new Error('Invariante violada: pedido vacío');
    this.estado = 'CONFIRMADO';
    const totalCents = this.#lineas.reduce((s, l) => s + l.cantidad * l.precioCents, 0);
    this.#eventos.push({ tipo: 'PedidoConfirmado', pedidoId: this.id, totalCents });
  }
  extraerEventos() { return this.#eventos.splice(0); }
}

const p = new Pedido('P-1', 'C-9');
p.agregarLinea('SKU-A', 2, 1500);
p.confirmar();
console.log('Eventos emitidos:', p.extraerEventos());
try { p.agregarLinea('SKU-B', 1, 500); } catch (e) { console.log('Bloqueado:', e.message); }
EOF
```

> **Salida esperada:** Emite `[{ tipo: 'PedidoConfirmado', pedidoId: 'P-1', totalCents: 3000 }]` y bloquea el intento posterior de modificar un pedido ya confirmado (`Invariante violada: pedido ya cerrado`).

> **Trampa común:** Hacer un Agregado gigante como `Empresa` que contenga dentro a todos los `Empleados` y `Facturas`: cada edición en una factura bloquearía por concurrencia optimista a toda la empresa completa. Mantén los Agregados lo más pequeños posible.

> **Si algo falla:**
> - **Errores frecuentes de concurrencia optimista entre dos peticiones simultáneas:** Añade un campo `version` al Agregado (`UPDATE pedidos SET ..., version = version + 1 WHERE id = ? AND version = ?`) para rechazar escrituras basadas en estado obsoleto.

> **Dudas frecuentes:**
> - *¿Si una regla involucra a dos agregados distintos, cómo se resuelve?* Evalúa si realmente necesitan consistencia inmediata (entonces tal vez forman un único agregado) o si basta con validación + evento compensable (consistencia eventual).

#### Ejercicio verificable 3
¿Cómo debe referenciar un Agregado `Pedido` a otro Agregado como `Cliente` para evitar transacciones gigantes y acoplamiento excesivo?

**Respuesta esperada:** Por su identificador único (clienteId)|por ID en lugar de embeber el objeto completo
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Audita los límites estructurales de tu proyecto comprobando:
1. Que tus módulos dentro del monolito modular solo se llaman mediante su fachada pública o eventos internos, sin `JOIN` cruzado de tablas privadas.
2. Que cada área de negocio tiene su propio modelo enfocado (Contexto Delimitado) usando el vocabulario exacto del dominio.
3. Que tus entidades críticas encapsulan sus invariantes dentro de Agregados pequeños protegidos por versión.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Diseño de monolito modular con contextos delimitados, agregado con invariantes y eventos internos* en `~/labs/arquitectura/m2`. En el [Módulo 3: Datos, índices y caché](/curso/arquitectura/3) tomarás exactamente esta base para construir **Persistencia a escala: SQL vs NoSQL, índices, réplicas y caché**.
