# Módulo 3: Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Lenguaje Ubicuo y Value Objects inmutables (adiós a Primitive Obsession)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura de software trata sobre las **decisiones difíciles de cambiar**: fronteras entre módulos, dirección de dependencias y flujo de datos. La regla de oro es proteger las reglas del negocio (dominio) de los detalles cambiantes (frameworks, bases de datos, APIs externas) logrando alta cohesión interna y bajo acoplamiento entre fronteras. En este módulo aplicas exactamente ese principio al trabajar con **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados**.

**Ficha conceptual (las 5 preguntas clave para Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados** dentro de `arquitectura`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados** en proyectos de arquitectura. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `arquitectura`. |
| **Por qué se aplica aquí** | Porque dominar **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados**. |


### Tema 1: Lenguaje Ubicuo y Value Objects inmutables (adiós a Primitive Obsession) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- encapsular conceptos clave del negocio (`dinero`, `email`, `sku`) en value objects autovalidados: Imposible construir un `Dinero` negativo o sumar monedas incompatibles
- usar los mismos términos en reuniones de negocio, código y bd (**lenguaje ubicuo**): Cero traducciones mentales
- modelar `dinero` y el agregado `pedido` en `src/06_ddd_agregado.mjs`: Verás invariantes protegidas en acción

**Problema real:** Un bug silencioso suma precios de monedas distintas o acepta un email vacío `"   "` en medio del sistema.

**Modelo mental:** Un **Value Object** (como `Dinero`, `Email`, `RangoFechas`) es pequeño, **inmutable**, se valida al nacer y se compara por su **valor** (no por ID). Además usa exactamente las palabras del negocio (**Lenguaje Ubicuo**).

#### Cómo funciona

```mermaid
flowchart LR
  VO["Value Object: Dinero(monto, moneda)"] --> Inv["Valida monto >= 0 + misma moneda al sumar + Inmutable"]
```

1. **Encapsular conceptos clave del negocio (`Dinero`, `Email`, `SKU`) en Value Objects autovalidados:** Imposible construir un `Dinero` negativo o sumar monedas incompatibles.
2. **Usar los mismos términos en reuniones de negocio, código y BD (**Lenguaje Ubicuo**):** Cero traducciones mentales.
3. **Modelar `Dinero` y el Agregado `Pedido` en `src/06_ddd_agregado.mjs`:** Verás invariantes protegidas en acción.

#### Conceptos clave
- **Value Object:** Objeto de dominio inmutable sin identidad propia, definido únicamente por sus atributos y que valida sus propias reglas al crearse.
- **Lenguaje Ubicuo:** Vocabulario común compartido entre expertos del negocio y desarrolladores, reflejado directamente en clases, métodos y eventos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Total centavos: 4000
```

> **Trampa común:** Usar `float` (`0.1 + 0.2 === 0.30000000000000004`) para dinero en sistemas financieros: usa siempre enteros en centavos o `BigDecimal` dentro de un Value Object `Dinero`.

**Si algo falla:**
- **Nota:** Si un objeto se identifica por su continuidad a lo largo del tiempo (ej. `Pedido` con `pedidoId`, `Cliente` con `clienteId`), es una **Entidad**; si solo importa su valor (`Dinero`, `Direccion`), es un **Value Object**.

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

**Problema real:** Dos usuarios editan pedidos distintos del mismo cliente y se bloquean mutuamente por tener un Agregado gigante.

**Modelo mental:** Un **Agregado** es un pequeño clúster de objetos (ej. `Pedido` + sus `LineaPedido`) con una única puerta de entrada (**Aggregate Root** = `Pedido`). Reglas de oro: **1) Mantén agregados pequeños**, **2) Referencia otros agregados solo por ID (`clienteId`)**, **3) Una transacción SQL modifica 1 solo agregado**.

#### Cómo funciona

```mermaid
flowchart LR
  AR["Aggregate Root: Pedido"] --> L["LineaPedido (solo modificable vía Pedido)"]
  AR -.->|"Solo por ID: clienteId"| Cli["Otro Agregado: Cliente"]
```

1. **Encapsular las colecciones internas (`#items`) para que nadie haga `pedido.items.push(...)` saltándose validaciones:** El Aggregate Root es el guardián único.
2. **Referenciar otros agregados por ID (`clienteId`, `productoId`) y no por objeto completo en memoria:** Evita bloqueos y consultas gigantes.
3. **Coordinar cambios entre dos agregados distintos con Eventos de Dominio (consistencia eventual):** Escalabilidad limpia.

#### Conceptos clave
- **Aggregate Root:** Entidad principal de un Agregado que actúa como única puerta de acceso para garantizar todas las invariantes internas de forma atómica.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Reglas agregados DDD listas
```

> **Trampa común:** Tener un `Repositorio` independiente para `LineaPedido` que permita insertar líneas sin pasar por `Pedido`: rompe por completo las invariantes del Agregado (ej. límite máximo de monto del pedido).

**Si algo falla:**
- **Regla:** Existe **un Repositorio por cada Aggregate Root**, nunca por entidades hijas internas.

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

**Problema real:** Los desarrolladores acaban forzando la lógica dentro del primer agregado al azar o tirándola en un controlador HTTP.

**Modelo mental:** Cuando una operación pura del dominio no pertenece naturalmente a una sola entidad, vive en un **Domain Service** sin estado. El **Application Service (Caso de Uso)** orquesta repositorios y transacciones, mientras el **Domain Service** contiene exclusivamente reglas del negocio.

#### Cómo funciona

```mermaid
flowchart LR
  App["Application Service (orquesta: cargar -> dominio -> guardar)"] --> Dom["Domain Service / Agregado (reglas puras)"]
```

1. **Dejar el **Application Service** delgado: cargar agregados, invocar dominio, persistir, publicar eventos:** Cero reglas complejas de negocio escondidas en la capa de aplicación.
2. **Mantener el **Domain Service** libre de SQL y HTTP:** 100 % testeable en memoria.
3. **Diferenciar claramente Eventos de Dominio (internos) vs Eventos de Integración (públicos hacia otros sistemas):** Evita filtrar tu modelo interno al exterior.

#### Conceptos clave
- **Application Service:** Capa fina que coordina un caso de uso (transacción, repositorios, seguridad) delegando las decisiones de negocio al Dominio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Guia servicios DDD lista
```

**Trampa común:** Poner `if (cliente.esVip && total > 100)` dentro del controlador REST en vez del dominio: si mañana llega un pedido por CLI o cola, la regla no se aplica.

**Si algo falla:**
- **Nota:** Si tu dominio es sencillo, un Caso de Uso + Entidad rica suele bastar sin inventar Domain Services vacíos.

#### Ejercicio verificable 3
¿Qué responsabilidad tiene un *Application Service (Caso de Uso)* frente al Dominio?

**Respuesta esperada:** Orquestar la ejecución (cargar agregados, abrir transacción, invocar reglas del dominio, persistir y despachar eventos) sin duplicar las reglas de negocio dentro de sí

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Lenguaje Ubicuo y Value Objects inmutables (adiós a Primitive Obsession)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
La capa de dominio importa anotaciones de JPA/HTTP directamente, acoplando las reglas de negocio al framework y a la base de datos.

#### Procedimiento recomendado antes de programar (Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura de software desacopla el dominio del detalle de infraestructura (Arquitectura Hexagonal / Clean), define contratos explícitos entre módulos y evalúa *trade-offs* de latencia, consistencia y acoplamiento.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica que la capa de dominio no importe frameworks/DB y que los contratos se prueben con adaptadores en memoria.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Domain-Driven Design (DDD) táctico: Entidades, Value Objects y Agregados** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/arquitectura/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/arquitectura/4).
