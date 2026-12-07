# Módulo 0: Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Haber completado la capa previa de fundamentos correspondiente en `learning-paths`.
> - **Resultado verificable:** Construir y verificar soluciones prácticas en **arquitectura** con pruebas reproducibles.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña Git (`git`), Linux (`linux`), SQL (`sql`), Seguridad JWT/OAuth2 (`seguridad`), Mensajería Kafka/RabbitMQ (`mensajeria`) ni Observabilidad (`observabilidad`): consulta los cursos dueños.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué es arquitectura de software explicado con la construcción de una casa**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura de software trata sobre las **decisiones difíciles de cambiar**: fronteras entre módulos, dirección de dependencias y flujo de datos. La regla de oro es proteger las reglas del negocio (dominio) de los detalles cambiantes (frameworks, bases de datos, APIs externas) logrando alta cohesión interna y bajo acoplamiento entre fronteras. En este módulo aplicas exactamente ese principio al trabajar con **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento**.

**Ficha conceptual (las 5 preguntas clave para Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento** dentro de `arquitectura`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento** en proyectos de arquitectura. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `arquitectura`. |
| **Por qué se aplica aquí** | Porque dominar **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento**. |


### Tema 1: Qué es arquitectura de software explicado con la construcción de una casa · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear tu carpeta viva `~/labs/arquitectura/aurora-arq`: Un solo proyecto evolutivo de cero hasta Master
- separar una regla de negocio pura (`calculartotal`) del detalle de impresión/bd en `src/01_reglas_puras.mjs`: Verás lo fácil que es probar reglas sin infraestructura
- ejecutar `node src/01_reglas_puras.mjs`: Confirmas tu primera separación limpia

**Problema real:** Un proyecto crece sin estructura: cambiar el cálculo de un impuesto obliga a editar 18 archivos y rompe el envío de correos.

#### Cómo funciona

```mermaid
flowchart LR
  Esp["Código mezclado (1 bloque)"] -.->|"Refactor arquitectónico"| Mod["Piezas claras: Reglas de Negocio | Datos | Interfaz"]
```

1. **Crear tu carpeta viva `~/labs/arquitectura/aurora-arq`:** Un solo proyecto evolutivo de cero hasta Master.
2. **Separar una regla de negocio pura (`calcularTotal`) del detalle de impresión/BD en `src/01_reglas_puras.mjs`:** Verás lo fácil que es probar reglas sin infraestructura.
3. **Ejecutar `node src/01_reglas_puras.mjs`:** Confirmas tu primera separación limpia.

#### Conceptos clave
- **Arquitectura de software:** Conjunto de decisiones estructurales sobre cómo se organiza un sistema, sus módulos y fronteras para que pueda evolucionar sin colapsar.
- **Lógica de dominio:** Las reglas reales del negocio (descuentos, impuestos, estados de un pedido) independientes de frameworks o bases de datos.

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

**Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.

[Laboratorio visual interactivo: Arquitectura Hexagonal + Máquina Circuit Breaker](/visuals/temas/arquitectura/hexagonal-circuit-breaker.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Total con 10% descuento: 90
```

> **Trampa común:** Creer que «arquitectura» significa meter 15 carpetas vacías y microservicios en un proyecto de 2 personas.

**Si algo falla:**
- **Regla de oro:** La buena arquitectura reduce el costo de cambiar el software a lo largo del tiempo.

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

**Problema real:** Una clase `PedidoManager` de 2 400 líneas valida JWT, arma SQL, calcula descuentos, genera HTML y manda correos.

#### Cómo funciona

```mermaid
flowchart LR
  C1["Módulo Precios (alta cohesión)"] -->|"Contrato simple"| C2["Módulo Factura (bajo acoplamiento)"]
```

1. **Agrupar código por **capacidad de negocio** (pedidos, inventario, clientes) antes que en cajones gigantes genéricos:** Lo que cambia junto, vive junto.
2. **Conectar módulos por interfaces pequeñas en vez de compartir variables globales o tablas internas:** Cambiar el interior no rompe a los vecinos.
3. **Probar bajo acoplamiento en `src/02_cohesion_acoplamiento.mjs`:** Verás dos piezas colaborando por un contrato mínimo.

#### Conceptos clave
- **Cohesión:** Grado en que los elementos dentro de un mismo módulo pertenecen a una misma responsabilidad clara y cambian juntos.
- **Acoplamiento:** Grado de dependencia entre dos módulos: cuanto más bajo sea, más fácil es modificar o reemplazar uno sin romper el otro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
{ pedidoId: 'PED-1', total: 60, estado: 'EMITIDA' }
```

> **Trampa común:** Dividir una función de 10 líneas en 12 archivos minúsculos que se llaman en cadena: eso destruye la cohesión y añade acoplamiento artificial.

**Si algo falla:**
- **Heurística práctica:** Si cada vez que agregas un campo debes tocar 7 módulos distintos, tu acoplamiento es demasiado alto.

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

**Problema real:** Un equipo copia la arquitectura de microservicios de Netflix siendo 3 desarrolladores y termina pasando el 80 % del tiempo peleando con despliegue en vez de entregar valor.

#### Cómo funciona

```mermaid
flowchart LR
  Dec["Decisión arquitectónica"] --> Pro["Ganas (ej. autonomía de equipos)"]
  Dec --> Con["Pagas (ej. latencia de red + complejidad operativa)"]
```

1. **Identificar siempre qué ganas y qué pagas antes de adoptar un patrón o tecnología:** Cero modas sin criterio.
2. **Ajustar la complejidad arquitectónica al tamaño real del equipo y del negocio:** Lo simple que funciona vence a lo complejo sobrediseñado.
3. **Documentar tus primeros principios en `docs/principios-arquitectura.md`:** Base de decisiones de Tienda Aurora.

#### Conceptos clave
- **Trade-off:** Compromiso inevitable donde mejorar una cualidad (por ejemplo rendimiento con caché) introduce un costo en otra (consistencia e invalidación).
- **Ley de Conway:** Principio que señala que la estructura técnica del software tiende a espejar la estructura de comunicación de los equipos que lo diseñan.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Principios listos
```

**Trampa común:** Adoptar tecnologías por *Resume-Driven Development* (meter Kafka + K8s + GraphQL en un blog pequeño).

**Si algo falla:**
- **Maniobra inversa de Conway:** Organiza los equipos pequeños alrededor de capacidades de negocio (ej. Equipo Checkout) para que el software salga modular naturalmente.

#### Ejercicio verificable 3
¿Qué establece la Ley de Conway en ingeniería de software?

**Respuesta esperada:** Que las organizaciones tienden a diseñar sistemas cuya estructura técnica refleja las líneas de comunicación internas de sus equipos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué es arquitectura de software explicado con la construcción de una casa**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
La capa de dominio importa anotaciones de JPA/HTTP directamente, acoplando las reglas de negocio al framework y a la base de datos.

#### Procedimiento recomendado antes de programar (Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura de software desacopla el dominio del detalle de infraestructura (Arquitectura Hexagonal / Clean), define contratos explícitos entre módulos y evalúa *trade-offs* de latencia, consistencia y acoplamiento.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la capa de dominio no importe frameworks/DB y que los contratos se prueben con adaptadores en memoria.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Qué es arquitectura de software desde cero: modularidad, cohesión y acoplamiento** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/arquitectura/1).
