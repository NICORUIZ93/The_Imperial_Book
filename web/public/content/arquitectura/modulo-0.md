# Módulo 0: Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/arquitectura/aurora-arq` construyendo paso a paso **Tienda Aurora Arquitectura (aurora-arq)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Qué es arquitectura de software explicado con la construcción de una casa · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear tu carpeta viva `~/labs/arquitectura/aurora-arq`: Un solo proyecto evolutivo de cero hasta Master
- separar una regla de negocio pura (`calculartotal`) del detalle de impresión/bd en `src/01_reglas_puras.mjs`: Verás lo fácil que es probar reglas sin infraestructura
- ejecutar `node src/01_reglas_puras.mjs`: Confirmas tu primera separación limpia

> **Antes de empezar:** Cuando construyes una casa, pintar una pared de azul es barato de cambiar mañana; mover los cimientos o las tuberías maestras cuesta una fortuna.

> **Problema real:** Un proyecto crece sin estructura: cambiar el cálculo de un impuesto obliga a editar 18 archivos y rompe el envío de correos.

> **En palabras sencillas:** **Arquitectura de software** son las decisiones difíciles de cambiar después: cómo divides el sistema en piezas, qué habla con qué y qué detalles técnicos (base de datos, framework) mantienes reemplazables.

#### Cómo funciona

```mermaid
flowchart LR
  Esp["Código mezclado (1 bloque)"] -.->|"Refactor arquitectónico"| Mod["Piezas claras: Reglas de Negocio | Datos | Interfaz"]
```

1. **Crear tu carpeta viva `~/labs/arquitectura/aurora-arq`:** Un solo proyecto evolutivo de cero hasta Master.
2. **Separar una regla de negocio pura (`calcularTotal`) del detalle de impresión/BD en `src/01_reglas_puras.mjs`:** Verás lo fácil que es probar reglas sin infraestructura.
3. **Ejecutar `node src/01_reglas_puras.mjs`:** Confirmas tu primera separación limpia.

#### Glosario del tema
- **Arquitectura de software:** Conjunto de decisiones estructurales sobre cómo se organiza un sistema, sus módulos y fronteras para que pueda evolucionar sin colapsar.
- **Lógica de dominio:** Las reglas reales del negocio (descuentos, impuestos, estados de un pedido) independientes de frameworks o bases de datos.


[Laboratorio visual interactivo: Arquitectura Hexagonal + Máquina Circuit Breaker](/visuals/temas/arquitectura/hexagonal-circuit-breaker.html)


> **En 60 segundos:** **Qué resuelve:** mantener tu software fácil de entender, probar y evolucionar durante años eligiendo fronteras claras y trade-offs honestos. **Úsalo** proporcionalmente al tamaño de tu equipo y dominio. **Evita** la sobreingeniería prematura (*Arquitectura Astronauta*).

> **Sí vs No:**
> - Sí — Protege las reglas de negocio con alta cohesión, bajo acoplamiento, ADRs breves en Git y Fitness Functions automatizadas en CI.
> - No — Copiar la arquitectura de una empresa de 500 ingenieros en un equipo de 4 personas ni crear 5 capas de mapeo vacías para un CRUD trivial.

> **Predice antes de ejecutar:** ¿Cuál es la prueba más rápida para saber si tu aplicación realmente sigue Arquitectura Hexagonal?
>
> Respuesta: Intentar ejecutar todos tus casos de uso de negocio en tests unitarios **sin levantar base de datos, servidor HTTP ni Docker**; si el núcleo lo permite usando adaptadores en memoria, es Hexagonal real.

> **Consejo de comunidad y producción:** Consejo de **HolaMundo** y referentes de ingeniería como Mark Richards y Neal Ford: toda decisión arquitectónica es un **trade-off**; si alguien te vende una arquitectura sin mencionar sus desventajas, desconfía. Referente en YouTube: [HolaMundo](https://www.youtube.com/@HolaMundoDev).

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Node.js 22 LTS (o Python 3), Git y editor Markdown/Mermaid** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id OpenJS.NodeJS.LTS Git.Git` |
| **macOS** (Terminal + Homebrew) | `brew install node git` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y nodejs npm git` |

**Verificación rápida en tu terminal:**
```bash
node -v && git --version
```

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `src/01_reglas_puras.mjs` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/arquitectura/aurora-arq` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `node src/01_reglas_puras.mjs`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p ~/labs/arquitectura/aurora-arq/src ~/labs/arquitectura/aurora-arq/docs ~/labs/arquitectura/aurora-arq/scripts && cd ~/labs/arquitectura/aurora-arq && echo '{"name":"aurora-arq","type":"module"}' > package.json
```

**Paso 2 — Escribe `src/01_reglas_puras.mjs`** dentro de `~/labs/arquitectura/aurora-arq`:

```js
export function calcularTotalPedido(items, porcentajeDescuento = 0) {
  const subtotal = items.reduce((acc, it) => acc + it.precio * it.cantidad, 0);
  return Number((subtotal * (1 - porcentajeDescuento / 100)).toFixed(2));
}

const total = calcularTotalPedido([{ nombre: 'Teclado', precio: 50, cantidad: 2 }], 10);
console.log('Total con 10% descuento:', total);
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/01_reglas_puras.mjs
```

Tu regla de negocio no depende de HTTP, SQL ni consola: puedes probarla en 1 milisegundo y reutilizarla en web, móvil o CLI.

> **Salida esperada:**
> ```text
> Total con 10% descuento: 90
> ```

> **Trampa común:** Creer que «arquitectura» significa meter 15 carpetas vacías y microservicios en un proyecto de 2 personas.

> **Si algo falla:**
> - **Regla de oro:** La buena arquitectura reduce el costo de cambiar el software a lo largo del tiempo.

> **Dudas frecuentes:**
> - *¿Cuándo empieza la arquitectura en un proyecto?* Desde la primera línea que decides separar el «qué hace el negocio» del «cómo se guarda o muestra».

#### Ejercicio verificable 1
Según la definición práctica en ingeniería, ¿qué tipo de decisiones forman la arquitectura de un sistema?

**Respuesta esperada:** Las decisiones estructurales y de fronteras entre módulos que resultan costosas de cambiar después y determinan atributos como mantenibilidad y escalabilidad

</details>

### Tema 2: Alta Cohesión y Bajo Acoplamiento: las dos brújulas de todo diseño · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- agrupar código por **capacidad de negocio** (pedidos, inventario, clientes) antes que en cajones gigantes genéricos: Lo que cambia junto, vive junto
- conectar módulos por interfaces pequeñas en vez de compartir variables globales o tablas internas: Cambiar el interior no rompe a los vecinos
- probar bajo acoplamiento en `src/02_cohesion_acoplamiento.mjs`: Verás dos piezas colaborando por un contrato mínimo

> **Antes de empezar:** Imagina una cocina donde los cubiertos están guardados dentro del armario de la ropa y la sal está en el baño: cocinar toma el triple de esfuerzo.

> **Problema real:** Una clase `PedidoManager` de 2 400 líneas valida JWT, arma SQL, calcula descuentos, genera HTML y manda correos.

> **En palabras sencillas:** **Alta cohesión** significa poner juntas las cosas que cambian juntas por la misma razón. **Bajo acoplamiento** significa que dos módulos se comunican por un contrato pequeño sin espiar las tripas internas del otro.

#### Cómo funciona

```mermaid
flowchart LR
  C1["Módulo Precios (alta cohesión)"] -->|"Contrato simple"| C2["Módulo Factura (bajo acoplamiento)"]
```

1. **Agrupar código por **capacidad de negocio** (pedidos, inventario, clientes) antes que en cajones gigantes genéricos:** Lo que cambia junto, vive junto.
2. **Conectar módulos por interfaces pequeñas en vez de compartir variables globales o tablas internas:** Cambiar el interior no rompe a los vecinos.
3. **Probar bajo acoplamiento en `src/02_cohesion_acoplamiento.mjs`:** Verás dos piezas colaborando por un contrato mínimo.

#### Glosario del tema
- **Cohesión:** Grado en que los elementos dentro de un mismo módulo pertenecen a una misma responsabilidad clara y cambian juntos.
- **Acoplamiento:** Grado de dependencia entre dos módulos: cuanto más bajo sea, más fácil es modificar o reemplazar uno sin romper el otro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `src/02_cohesion_acoplamiento.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `src/01_reglas_puras.mjs` · Comando para probarlo: `node src/02_cohesion_acoplamiento.mjs`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `src/02_cohesion_acoplamiento.mjs`:

```js
import { calcularTotalPedido } from './01_reglas_puras.mjs';

export function crearResumenFactura(pedidoId, items, calcularTotal = calcularTotalPedido) {
  const total = calcularTotal(items, 0);
  return { pedidoId, total, estado: 'EMITIDA' };
}

console.log(crearResumenFactura('PED-1', [{ precio: 30, cantidad: 2 }]));
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/02_cohesion_acoplamiento.mjs
```

`crearResumenFactura` recibe el calculador como dependencia inyectada: está desacoplada de la implementación concreta.

> **Salida esperada:**
> ```text
> { pedidoId: 'PED-1', total: 60, estado: 'EMITIDA' }
> ```

> **Trampa común:** Dividir una función de 10 líneas en 12 archivos minúsculos que se llaman en cadena: eso destruye la cohesión y añade acoplamiento artificial.

> **Si algo falla:**
> - **Heurística práctica:** Si cada vez que agregas un campo debes tocar 7 módulos distintos, tu acoplamiento es demasiado alto.

> **Dudas frecuentes:**
> - *¿Cómo se mide el acoplamiento?* Observando cuántos módulos se ven obligados a cambiar cuando modificas la implementación interna de uno solo.

#### Ejercicio verificable 2
¿Qué significa la regla arquitectónica «alta cohesión y bajo acoplamiento»?

**Respuesta esperada:** Mantener juntas dentro de un módulo las responsabilidades relacionadas que cambian juntas, y minimizar las dependencias internas entre módulos distintos

</details>

### Tema 3: Ley de Conway y por qué los trade-offs lo son todo en arquitectura · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- identificar siempre qué ganas y qué pagas antes de adoptar un patrón o tecnología: Cero modas sin criterio
- ajustar la complejidad arquitectónica al tamaño real del equipo y del negocio: Lo simple que funciona vence a lo complejo sobrediseñado
- documentar tus primeros principios en `docs/principios-arquitectura.md`: Base de decisiones de Tienda Aurora

> **Antes de empezar:** En arquitectura casi nunca existe «la solución perfecta»: casi toda decisión gana algo a cambio de ceder otra cosa (*trade-off*).

> **Problema real:** Un equipo copia la arquitectura de microservicios de Netflix siendo 3 desarrolladores y termina pasando el 80 % del tiempo peleando con despliegue en vez de entregar valor.

> **En palabras sencillas:** La **Ley de Conway** observa que los sistemas terminan reflejando la estructura de comunicación de la organización que los construye. Un arquitecto Master nunca pregunta «¿cuál es la mejor arquitectura?», sino **«¿cuál es el conjunto de trade-offs menos malo para ESTE contexto?»**.

#### Cómo funciona

```mermaid
flowchart LR
  Dec["Decisión arquitectónica"] --> Pro["Ganas (ej. autonomía de equipos)"]
  Dec --> Con["Pagas (ej. latencia de red + complejidad operativa)"]
```

1. **Identificar siempre qué ganas y qué pagas antes de adoptar un patrón o tecnología:** Cero modas sin criterio.
2. **Ajustar la complejidad arquitectónica al tamaño real del equipo y del negocio:** Lo simple que funciona vence a lo complejo sobrediseñado.
3. **Documentar tus primeros principios en `docs/principios-arquitectura.md`:** Base de decisiones de Tienda Aurora.

#### Glosario del tema
- **Trade-off:** Compromiso inevitable donde mejorar una cualidad (por ejemplo rendimiento con caché) introduce un costo en otra (consistencia e invalidación).
- **Ley de Conway:** Principio que señala que la estructura técnica del software tiende a espejar la estructura de comunicación de los equipos que lo diseñan.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `docs/principios-arquitectura.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `docs/` · Comando para probarlo: `test -f docs/principios-arquitectura.md && echo "Principios listos"`.

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/principios-arquitectura.md`:

```markdown
# Principios de Arquitectura — Tienda Aurora
1. Toda decisión es un trade-off explícito (documentar pros y contras).
2. Simplicidad evolutiva: empezar con módulos claros antes de distribuir por red.
3. Proteger las reglas de negocio de cambios en frameworks y bases de datos.
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/principios-arquitectura.md && echo "Principios listos"
```

Ya piensas como arquitecto: priorizas evolución y trade-offs medibles sobre complejidad accidental.

> **Salida esperada:**
> ```text
> Principios listos
> ```

> **Trampa común:** Adoptar tecnologías por *Resume-Driven Development* (meter Kafka + K8s + GraphQL en un blog pequeño).

> **Si algo falla:**
> - **Maniobra inversa de Conway:** Organiza los equipos pequeños alrededor de capacidades de negocio (ej. Equipo Checkout) para que el software salga modular naturalmente.

> **Dudas frecuentes:**
> - *¿Existe una arquitectura buena para siempre?* No: una startup con 3 devs y una empresa con 200 devs necesitan arquitecturas diferentes en etapas distintas.

#### Ejercicio verificable 3
¿Qué establece la Ley de Conway en ingeniería de software?

**Respuesta esperada:** Que las organizaciones tienden a diseñar sistemas cuya estructura técnica refleja las líneas de comunicación internas de sus equipos

</details>

> **Hacia dónde vamos:** Ya tienes listo *Carpeta viva ~/labs/arquitectura/aurora-arq con separación modular inicial ejecutable* dentro de `~/labs/arquitectura/aurora-arq`. En el [Módulo 1: SOLID y Patrones](/curso/arquitectura/1) continuaremos sobre estos mismos archivos para avanzar a **Principios SOLID y patrones de diseño prácticos (sin sobreingeniería)**.
