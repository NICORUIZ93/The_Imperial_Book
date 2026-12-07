# Módulo 4: DDD estratégico: Bounded Contexts, Subdominios y Context Mapping

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué fracasa el «Modelo Único de Empresa» y nacen los Bounded Contexts**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura de software trata sobre las **decisiones difíciles de cambiar**: fronteras entre módulos, dirección de dependencias y flujo de datos. La regla de oro es proteger las reglas del negocio (dominio) de los detalles cambiantes (frameworks, bases de datos, APIs externas) logrando alta cohesión interna y bajo acoplamiento entre fronteras. En este módulo aplicas exactamente ese principio al trabajar con **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping**.

**Ficha conceptual (las 5 preguntas clave para DDD estratégico: Bounded Contexts, Subdominios y Context Mapping):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping** dentro de `arquitectura`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping** en proyectos de arquitectura. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `arquitectura`. |
| **Por qué se aplica aquí** | Porque dominar **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping**. |


### Tema 1: Por qué fracasa el «Modelo Único de Empresa» y nacen los Bounded Contexts · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- separar modelos distintos cuando dos áreas usan la misma palabra con reglas diferentes: Modelos pequeños, claros y autónomos
- identificar los 3 tipos de **subdominios**: **core** (tu ventaja competitiva -> inversión máxima), **supporting** (necesario a medida pero simple) y **generic** (pagos, email, auth -> comprar/saas): Ahorra años de ingeniería construyendo lo que sí importa
- documentar los bounded contexts de tienda aurora en `docs/bounded-contexts.md`: Base de toda arquitectura escalable

**Problema real:** Un equipo intenta meter los 80 campos de Ventas, Almacén y Contabilidad en una sola clase `Producto` compartida por toda la compañía: cada cambio rompe a otro departamento.

**Modelo mental:** Un **Bounded Context (Contexto Delimitado)** es una frontera explícita dentro de la cual un término tiene un significado único y preciso. Así, Ventas tiene su `ProductoCatalogo` y Almacén tiene su `ArticuloInventario`, comunicándose por contratos limpios.

#### Cómo funciona

```mermaid
flowchart LR
  BC1["BC Ventas: Producto(precio, foto)"] <-->|"Contrato / Evento"| BC2["BC Almacén: Articulo(peso, ubicación)"]
  BC1 <-->|"Contrato"| BC3["BC Facturación: ItemFiscal(impuesto)"]
```

1. **Separar modelos distintos cuando dos áreas usan la misma palabra con reglas diferentes:** Modelos pequeños, claros y autónomos.
2. **Identificar los 3 tipos de **Subdominios**: **Core** (tu ventaja competitiva -> inversión máxima), **Supporting** (necesario a medida pero simple) y **Generic** (pagos, email, auth -> comprar/SaaS):** Ahorra años de ingeniería construyendo lo que sí importa.
3. **Documentar los Bounded Contexts de Tienda Aurora en `docs/bounded-contexts.md`:** Base de toda arquitectura escalable.

#### Conceptos clave
- **Bounded Context:** Frontera lógica y organizativa dentro de la cual un modelo de dominio y su lenguaje ubicuo son consistentes y autónomos.
- **Core Domain:** Subdominio central que diferencia a la empresa de su competencia y donde debe concentrarse el mejor diseño e ingeniería.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/bounded-contexts.md`:

```markdown
# Subdominios y Bounded Contexts — Tienda Aurora
- **Core Domain:** Catálogo Inteligente y Motor de Pedidos/Precios (Hexagonal + DDD).
- **Supporting:** Logística de Envíos y Devoluciones (Capas limpias).
- **Generic:** Pasarela de Pagos (Stripe), Envío de Correos (SES/Resend), Autenticación (OIDC).
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/bounded-contexts.md && echo "Bounded Contexts documentados"
```

Ya sabes dónde invertir diseño profundo y dónde usar soluciones listas del mercado.

**Salida esperada:**
```text
Bounded Contexts documentados
```

> **Trampa común:** Construir desde cero un proveedor de correo o un motor de autenticación propio (subdominio genérico) descuidando tu Core Domain.

**Si algo falla:**
- **Dato clave:** Cada Bounded Context es candidato natural a ser un **módulo aislado** en un Monolito Modular o, cuando la organización crezca, un **microservicio independiente**.

#### Ejercicio verificable 1
¿Por qué DDD propone separar el concepto «Producto» en modelos distintos dentro de Ventas y Almacén en lugar de compartir una única clase gigante?

**Respuesta esperada:** Porque cada Bounded Context tiene reglas, atributos y ritmo de cambio diferentes; separarlos evita acoplamiento entre equipos y mantiene cada modelo pequeño y claro

</details>

### Tema 2: Context Mapping y Anti-Corruption Layer (ACL) para protegerte de sistemas legados · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- identificar la relación entre contextos en tu **context map**: *customer-supplier*, *open host service*, *published language*, *conformist* o *acl*: Claridad sobre quién dicta los contratos
- implementar una **acl** ejecutable en `src/07_acl_traductor.mjs`: Traduce un payload legado feo a tu dominio limpio
- nunca dejar que un modelo de terceros entre crudo a tu núcleo: Protección permanente

**Problema real:** Tu nuevo dominio moderno empieza a llenar sus clases de códigos crípticos `MOV_04` heredados del ERP antiguo.

**Modelo mental:** Una **Anti-Corruption Layer (ACL)** es una capa traductora en tu frontera que convierte el modelo confuso del sistema externo a tu Lenguaje Ubicuo limpio (y viceversa), impidiendo que la deuda técnica ajena contamine tu dominio.

#### Cómo funciona

```mermaid
flowchart LR
  Dom["Tu Dominio Limpio (PedidoConfirmado)"] <--> ACL["Anti-Corruption Layer (Traductor)"] <--> ERP["ERP Legado (TBL_MOV_04_X)"]
```

1. **Identificar la relación entre contextos en tu **Context Map**: *Customer-Supplier*, *Open Host Service*, *Published Language*, *Conformist* o *ACL*:** Claridad sobre quién dicta los contratos.
2. **Implementar una **ACL** ejecutable en `src/07_acl_traductor.mjs`:** Traduce un payload legado feo a tu dominio limpio.
3. **Nunca dejar que un modelo de terceros entre crudo a tu núcleo:** Protección permanente.

#### Conceptos clave
- **Anti-Corruption Layer (ACL):** Capa aislante que traduce entre el modelo de un sistema externo o legado y tu propio dominio limpio para evitar que las inconsistencias ajenas se filtren adentro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `src/07_acl_traductor.mjs`:

```js
export function traducirPedidoDesdeErpLegado(erpRow) {
  return {
    pedidoId: `PED-${erpRow.DOC_NUM}`,
    clienteId: erpRow.CLI_COD,
    totalCentavos: Math.round(Number(erpRow.IMP_TOT_BRU) * 100),
    estado: erpRow.EST_FLG === 'A' ? 'CONFIRMADO' : 'CANCELADO',
  };
}

console.log(traducirPedidoDesdeErpLegado({ DOC_NUM: 901, CLI_COD: 'C-55', IMP_TOT_BRU: '49.90', EST_FLG: 'A' }));
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/07_acl_traductor.mjs
```

Todo tu sistema trabaja con `pedidoId` y `totalCentavos` limpios; solo esta función conoce `IMP_TOT_BRU` y `EST_FLG`.

**Salida esperada:**
```text
{ pedidoId: 'PED-901', clienteId: 'C-55', totalCentavos: 4990, estado: 'CONFIRMADO' }
```

> **Trampa común:** Adoptar el patrón *Shared Kernel* (compartir una librería con entidades y tablas comunes entre 5 equipos): crea un cuello de botella brutal en cada despliegue.

**Si algo falla:**
- **Mejor práctica:** Prefiere **Published Language** (contratos OpenAPI / JSON Schema versionados) en lugar de compartir modelos internos de BD entre contextos.

#### Ejercicio verificable 2
¿Cuál es el propósito principal de una *Anti-Corruption Layer (ACL)* al integrarse con un sistema externo o legado?

**Respuesta esperada:** Traducir los datos y conceptos del sistema externo a tu propio lenguaje de dominio limpio, evitando que las malas abstracciones ajenas contaminen tu código

</details>

### Tema 3: Event Storming: descubrir tu arquitectura en 2 horas con negocio · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- empezar siempre por los **eventos de negocio** en línea de tiempo (izquierda a derecha): Cualquier persona no técnica entiende hechos en pasado
- marcar en rojo (*hotspots*) las reglas ambiguas o conflictos entre áreas: Descubre errores caros antes de programar
- detectar las fronteras de bounded context donde cambia el vocabulario o el dueño del proceso: Arquitectura guiada por la realidad del negocio

**Problema real:** Desarrollo construye durante 3 meses algo distinto a lo que Operaciones y Finanzas realmente necesitaban.

**Modelo mental:** En **Event Storming**, negocio y tecnología pegan notas cronológicas de **Eventos de Dominio** (naranja, pasado: `PedidoPagado`), los **Comandos** que los disparan (azul: `PagarPedido`), los **Agregados** (amarillo) y los **Puntos conflictivos** (rojo). Los grupos naturales revelan tus Bounded Contexts.

#### Cómo funciona

```mermaid
flowchart LR
  Cmd["Comando (Azul): ConfirmarPedido"] --> Agg["Agregado (Amarillo): Pedido"] --> Ev["Evento (Naranja): PedidoConfirmado"] --> Pol["Política (Lila): Descontar Stock"]
```

1. **Empezar siempre por los **Eventos de negocio** en línea de tiempo (izquierda a derecha):** Cualquier persona no técnica entiende hechos en pasado.
2. **Marcar en rojo (*Hotspots*) las reglas ambiguas o conflictos entre áreas:** Descubre errores caros antes de programar.
3. **Detectar las fronteras de Bounded Context donde cambia el vocabulario o el dueño del proceso:** Arquitectura guiada por la realidad del negocio.

#### Conceptos clave
- **Event Storming:** Taller visual colaborativo creado por Alberto Brandolini que explora flujos complejos de negocio mediante eventos en línea de tiempo para descubrir agregados y bounded contexts.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/event-storming-aurora.md`:

```markdown
# Event Storming resumido — Checkout Tienda Aurora
1. `[Cmd] AgregarAlCarrito` -> `[Agg] Carrito` -> `[Ev] ItemAgregado`
2. `[Cmd] ConfirmarCompra` -> `[Agg] Pedido` -> `[Ev] PedidoConfirmado`
3. `[Política] Cuando PedidoConfirmado` -> `[Cmd] CobrarTarjeta` -> `[Ev] PagoAprobado`
4. `[Política] Cuando PagoAprobado` -> `[Cmd] PrepararEnvio` -> `[Ev] EnvioDespachado`
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/event-storming-aurora.md && echo "Event Storming documentado"
```

En 4 líneas ves todo el flujo de negocio, comandos, eventos y fronteras de equipo sin ambigüedad.

**Salida esperada:**
```text
Event Storming documentado
```

**Trampa común:** Hacer Event Storming solo entre programadores sin invitar a nadie de producto/negocio: solo confirmas tus propias suposiciones erróneas.

**Si algo falla:**
- **Nota:** Puedes hacerlo en físico con post-its o remoto en Miro/FigJam en sesiones enfocadas de 90 minutos.

#### Ejercicio verificable 3
¿Por qué un taller de *Event Storming* comienza listando Eventos de Dominio en tiempo pasado (ej. `PedidoPagado`) junto con personas de negocio?

**Respuesta esperada:** Porque los hechos concretos del negocio son fáciles de entender para perfiles técnicos y no técnicos, revelando rápidamente procesos reales, ambigüedades y fronteras de contexto

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué fracasa el «Modelo Único de Empresa» y nacen los Bounded Contexts**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un controlador HTTP contiene 300 líneas con validaciones, SQL directo y envío de correos mezclados, impidiendo probar la lógica sin levantar servidor y BD.

#### Procedimiento recomendado antes de programar (DDD estratégico: Bounded Contexts, Subdominios y Context Mapping)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura de software desacopla el dominio del detalle de infraestructura (Arquitectura Hexagonal / Clean), define contratos explícitos entre módulos y evalúa *trade-offs* de latencia, consistencia y acoplamiento.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la capa de dominio no importe frameworks/DB y que los contratos se prueben con adaptadores en memoria.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **DDD estratégico: Bounded Contexts, Subdominios y Context Mapping** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/arquitectura/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/arquitectura/5).
