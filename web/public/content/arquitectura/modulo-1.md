# Módulo 1: Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)

> **De dónde venimos:** En el [Módulo 0: Arquitectura desde cero](/curso/arquitectura/0) dejaste listo en `~/labs/arquitectura/aurora-arq`: *Carpeta viva ~/labs/arquitectura/aurora-arq con separación modular inicial ejecutable*. Seguimos trabajando dentro de **la misma carpeta `~/labs/arquitectura/aurora-arq`** de **Tienda Aurora Arquitectura (aurora-arq)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)**.

## Aprende construyendo

### Tema 1: SRP, OCP y el poder real de DIP (Inversión de Dependencias) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- inyectar dependencias externas (bd, pasarela de pago, reloj) como parámetros/constructor: Hace tus tests 100× más rápidos
- usar el patrón **strategy** (mapa o funciones intercambiables) para eliminar cadenas interminables de `if/else`: Cumple OCP limpiamente
- ejecutar la demostración de dip + strategy en `src/03_solid_strategy.mjs`: Verás cero acoplamiento a proveedores concretos

> **Antes de empezar:** Los 5 principios SOLID se resumen en una idea práctica: **código fácil de entender, extender y probar sin romper lo que ya funciona**.

> **Problema real:** Un servicio de pagos hace `new StripeClient()` directamente adentro; ahora es imposible correr tests sin tarjeta real ni soportar PayPal.

> **En palabras sencillas:** **SRP** = una razón clara de cambio por módulo. **OCP** = agregar un nuevo medio de pago sin reescribir un `if/else` gigante. **DIP** = tu lógica de negocio depende de una **abstracción/contrato** (`pasarela.cobrar(monto)`), no de la librería concreta de Stripe.

#### Cómo funciona

```mermaid
flowchart LR
  Biz["ServicioPagos (Negocio)"] -->|"Depende de contrato"| Port["Interfaz PasarelaPago"]
  Stripe["Adaptador Stripe"] -.->|"Implementa"| Port
  Fake["FakePago (Tests)"] -.->|"Implementa"| Port
```

1. **Inyectar dependencias externas (BD, pasarela de pago, reloj) como parámetros/constructor:** Hace tus tests 100× más rápidos.
2. **Usar el patrón **Strategy** (mapa o funciones intercambiables) para eliminar cadenas interminables de `if/else`:** Cumple OCP limpiamente.
3. **Ejecutar la demostración de DIP + Strategy en `src/03_solid_strategy.mjs`:** Verás cero acoplamiento a proveedores concretos.

#### Glosario del tema
- **DIP (Dependency Inversion Principle):** Principio por el cual los módulos de negocio de alto nivel no dependen de detalles concretos de infraestructura, sino de contratos/abstracciones.
- **Strategy:** Patrón de diseño que encapsula variantes de un algoritmo (ej. distintos cálculos de envío o descuento) para intercambiarlas sin modificar el código cliente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `src/03_solid_strategy.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `src/02_cohesion_acoplamiento.mjs` · Comando para probarlo: `node src/03_solid_strategy.mjs`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `src/03_solid_strategy.mjs`:

```js
const estrategiasEnvio = {
  ESTANDAR: (pesoKg) => 5 + pesoKg * 1.5,
  EXPRESS: (pesoKg) => 12 + pesoKg * 3,
  RETIRO_TIENDA: () => 0,
};

export function cotizarEnvio(tipo, pesoKg, catalogo = estrategiasEnvio) {
  const fn = catalogo[tipo];
  if (!fn) throw new Error(`Tipo de envio no soportado: ${tipo}`);
  return fn(pesoKg);
}

console.log('Estandar 2kg:', cotizarEnvio('ESTANDAR', 2), '| Express 2kg:', cotizarEnvio('EXPRESS', 2));
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/03_solid_strategy.mjs
```

Añadir mañana un envío `DRON` requiere sumar 1 entrada al catálogo sin tocar la lógica de `cotizarEnvio`.

> **Salida esperada:**
> ```text
> Estandar 2kg: 8 | Express 2kg: 18
> ```

> **Trampa común:** Crear una `AbstractFactoryBuilderInterfaceImpl` cuando un simple objeto de funciones o un parámetro inyectado resolvía el problema en 5 líneas.

> **Si algo falla:**
> - **Regla pragmática (YAGNI):** Aplica abstracciones donde ya ves variabilidad real o frontera de infraestructura (BD, HTTP, pagos), no en cada función trivial.

> **Dudas frecuentes:**
> - *¿Y Liskov (LSP) e Interface Segregation (ISP)?* LSP: toda implementación sustituta debe respetar el contrato sin lanzar sorpresas (`throw NotImplemented`). ISP: prefiere interfaces pequeñas y enfocadas en vez de una interfaz gigante con 30 métodos.

#### Ejercicio verificable 1
¿Qué ventaja práctica directa obtienes al aplicar *Dependency Inversion (DIP)* en tu servicio de cobros?

**Respuesta esperada:** El negocio deja de depender de la librería concreta del proveedor, permitiendo probar con dobles en memoria y cambiar o añadir pasarelas sin modificar la lógica central

</details>

### Tema 2: Patrones estructurales que usarás toda tu carrera: Adapter, Facade y Decorator · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- envolver toda api de terceros tras un **adapter** propio: Si mañana cambias de proveedor, editas solo 1 archivo
- usar **decorator** para añadir logging/métricas/caché alrededor de un repositorio sin ensuciar la lógica: Composición sobre herencia
- probar un adapter + decorator real en `src/04_adapter_decorator.mjs`: Verás composición limpia en 15 líneas

> **Antes de empezar:** Hay 23 patrones clásicos del libro *Gang of Four*, pero en el día a día de ingeniería moderna unos 6 resuelven el 90 % de los problemas reales.

> **Problema real:** Una librería externa de facturación devuelve un formato XML horrible con nombres en alemán y ese formato empieza a infiltrarse por todo tu backend.

> **En palabras sencillas:** **Adapter** traduce una API externa fea al contrato limpio de tu negocio (protegiendo tu dominio). **Facade** ofrece una puerta simple sobre un subsistema complejo. **Decorator** envuelve una función/servicio para añadir caché, logs o reintentos sin tocar su código original.

#### Cómo funciona

```mermaid
flowchart LR
  Dom["Tu Dominio limpio"] --> Adp["Adapter (traduce formato)"] --> Ext["API externa fea"]
```

1. **Envolver toda API de terceros tras un **Adapter** propio:** Si mañana cambias de proveedor, editas solo 1 archivo.
2. **Usar **Decorator** para añadir logging/métricas/caché alrededor de un repositorio sin ensuciar la lógica:** Composición sobre herencia.
3. **Probar un Adapter + Decorator real en `src/04_adapter_decorator.mjs`:** Verás composición limpia en 15 líneas.

#### Glosario del tema
- **Adapter:** Patrón estructural que envuelve un componente externo o legado para exponer una interfaz limpia compatible con tu dominio.
- **Decorator:** Patrón que añade comportamiento adicional (como caché, auditoría o reintentos) envolviendo un objeto o función con el mismo contrato.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `src/04_adapter_decorator.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `src/03_solid_strategy.mjs` · Comando para probarlo: `node src/04_adapter_decorator.mjs`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `src/04_adapter_decorator.mjs`:

```js
// API externa con formato heredado
const apiEnviosLegacy = { send_pkg: (kg) => ({ cost_cents: kg * 400 }) };
// Adapter limpio para nuestro dominio
const servicioEnvio = { calcularUsd: (kg) => apiEnviosLegacy.send_pkg(kg).cost_cents / 100 };
// Decorator de logging sin tocar el adapter
const conLog = (srv) => ({
  calcularUsd: (kg) => { const r = srv.calcularUsd(kg); console.log(`[Log] ${kg}kg -> $${r}`); return r; },
});
conLog(servicioEnvio).calcularUsd(3);
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/04_adapter_decorator.mjs
```

Tu dominio habla en dólares limpios y el Decorator suma trazabilidad sin modificar una sola línea del Adapter.

> **Salida esperada:**
> ```text
> [Log] 3kg -> $12
> ```

> **Trampa común:** Usar herencia profunda de 5 niveles (`Animal -> Mamifero -> Domestico -> Perro -> PerroGuardian`) en aplicaciones de negocio: es rígida y frágil; prefiere siempre **composición**.

> **Si algo falla:**
> - **Regla clásica:** «Favorece la composición de objetos sobre la herencia de clases».

> **Dudas frecuentes:**
> - *¿Por qué suele ser antipatrón el Singleton global mutable?* Porque introduce estado global oculto que acopla todos los módulos y hace que los tests interfieran entre sí.

#### Ejercicio verificable 2
¿Qué problema arquitectónico resuelve envolver un SDK externo de pagos o envíos detrás de un patrón **Adapter** propio?

**Respuesta esperada:** Aísla tu dominio del formato y cambios del proveedor externo, permitiendo sustituir el proveedor modificando únicamente el adaptador

</details>

### Tema 3: Antipatrones clásicos a evitar: Big Ball of Mud, Modelo Anémico y Sobre-abstracción · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener invariantes de negocio cerca de los datos que protegen (ej. `pedido.cancelar()` valida si ya fue enviado): Evita lógica duplicada por toda la app
- justificar cada capa adicional por un beneficio concreto (testing, sustitución, aislamiento): Cero burocracia sin valor
- registrar el catálogo de antipatrones en `docs/antipatrones.md`: Guía de revisiones de código (PRs)

> **Antes de empezar:** Saber qué NO hacer evita más deuda técnica que memorizar diagramas bonitos.

> **Problema real:** Un equipo crea 4 capas de mapeadores idénticos (`DTO -> Model -> Entity -> Record`) para un CRUD simple de 2 campos, triplicando el trabajo sin ningún beneficio.

> **En palabras sencillas:** Reconoce los 3 extremos peligrosos: **Big Ball of Mud** (sin fronteras, todo llama a todo), **Modelo Anémico extremo** (entidades vacías de reglas mientras un servicio gigante concentra toda la lógica) y **Arquitectura Astronauta** (capas e interfaces innecesarias sin un problema real detrás).

#### Cómo funciona

```mermaid
flowchart LR
  Caos["Big Ball of Mud (0 estructura)"] --- Punto["Punto dulce: Simple + Fronteras claras"] --- Astro["Sobreingeniería (exceso de capas)"]
```

1. **Mantener invariantes de negocio cerca de los datos que protegen (ej. `pedido.cancelar()` valida si ya fue enviado):** Evita lógica duplicada por toda la app.
2. **Justificar cada capa adicional por un beneficio concreto (testing, sustitución, aislamiento):** Cero burocracia sin valor.
3. **Registrar el catálogo de antipatrones en `docs/antipatrones.md`:** Guía de revisiones de código (PRs).

#### Glosario del tema
- **Big Ball of Mud:** Sistema carente de estructura reconocible donde cualquier módulo accede directamente a los detalles internos de cualquier otro.
- **Invariante de dominio:** Regla de negocio que debe cumplirse SIEMPRE sin excepción (ej. «un pedido cancelado no puede cobrarse»).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `docs/antipatrones.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `docs/principios-arquitectura.md` · Comando para probarlo: `test -f docs/antipatrones.md && echo "Catalogo antipatrones listo"`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/antipatrones.md`:

```markdown
# Antipatrones vigilados en PRs — Tienda Aurora
1. **Big Ball of Mud:** controladores HTTP escribiendo SQL y lógica de negocio mezclados.
2. **Sobreingeniería:** crear interfaces con una sola implementación sin cruce de frontera ni necesidad de test.
3. **Modelo Anémico en reglas críticas:** permitir cambiar `pedido.estado = "ENTREGADO"` saltándose validaciones de negocio.
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/antipatrones.md && echo "Catalogo antipatrones listo"
```

El criterio de un buen arquitecto es el equilibrio: tanta estructura como necesites, nunca más.

> **Salida esperada:**
> ```text
> Catalogo antipatrones listo
> ```

> **Trampa común:** Aplicar el mismo nivel de ceremonial arquitectónico a un formulario de contacto que al motor central de facturación.

> **Si algo falla:**
> - **Regla de oro:** Pon máxima disciplina arquitectónica en tu **Core Domain** (donde ganas dinero y cambian las reglas) y simplicidad absoluta en partes genéricas.

> **Dudas frecuentes:**
> - *¿Cuándo sí vale la pena tener DTO + Entidad separados?* Cuando la forma en que expones tu API pública difiere de tu modelo interno de BD y quieres evolucionarlos sin romper clientes.

#### Ejercicio verificable 3
¿Qué es una *invariante de dominio* y dónde conviene protegerla?

**Respuesta esperada:** Es una regla de negocio que siempre debe mantenerse válida (ej. stock >= 0), y conviene encapsularla dentro de la propia entidad/agregado del dominio para que nadie pueda violarla

</details>

> **Hacia dónde vamos:** Ya tienes listo *Implementación limpia de DIP y patrón Strategy ejecutable en src/03_solid_strategy.mjs* dentro de `~/labs/arquitectura/aurora-arq`. En el [Módulo 2: Capas vs Hexagonal](/curso/arquitectura/2) continuaremos sobre estos mismos archivos para avanzar a **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)**.
