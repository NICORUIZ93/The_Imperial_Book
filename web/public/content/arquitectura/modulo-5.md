# Módulo 5: Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Monolito Modular: el campeón subestimado que el 80 % de proyectos debería elegir primero**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura de software trata sobre las **decisiones difíciles de cambiar**: fronteras entre módulos, dirección de dependencias y flujo de datos. La regla de oro es proteger las reglas del negocio (dominio) de los detalles cambiantes (frameworks, bases de datos, APIs externas) logrando alta cohesión interna y bajo acoplamiento entre fronteras. En este módulo aplicas exactamente ese principio al trabajar con **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless**.

**Ficha conceptual (las 5 preguntas clave para Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless** dentro de `arquitectura`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless** en proyectos de arquitectura. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `arquitectura`. |
| **Por qué se aplica aquí** | Porque dominar **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless**. |


### Tema 1: Monolito Modular: el campeón subestimado que el 80 % de proyectos debería elegir primero · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- prohibir que un módulo importe archivos internos (`internal/`) de otro módulo: Solo hablan por su fachada pública (`index.mjs`)
- evitar `join` sql directos entre tablas de módulos distintos: Mantiene la opción de extraer a microservicio si el negocio lo exige
- comprobar la encapsulación modular en `src/08_monolito_modular.mjs`: Verás comunicación exclusivamente por API pública de módulo

**Problema real:** Una startup de 5 devs parte su app en 12 microservicios y termina con un «Monolito Distribuido» lento, caro y difícil de depurar.

**Modelo mental:** En un **Monolito Modular**, cada módulo (`catalogo`, `pedidos`, `facturacion`) tiene su propia API pública interna y sus propias tablas (sin `JOIN` salvajes entre tablas de otro módulo). Si un día necesitas extraer un módulo a microservicio, la frontera ya existe!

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

#### Conceptos clave
- **Monolito Modular:** Arquitectura desplegada como una sola unidad pero dividida internamente en módulos estrictamente encapsulados por Bounded Context con contratos públicos explícitos.
- **Monolito Distribuido:** Antipatrón donde varios microservicios están tan fuertemente acoplados que siempre deben desplegarse juntos, combinando lo peor del monolito y de la red.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Reserva 2: true | Reserva 4: false
```

> **Trampa común:** Permitir que el Módulo Facturación haga `SELECT * FROM pedidos JOIN usuarios JOIN inventario` saltándose las APIs de módulo: destruye la modularidad.

**Si algo falla:**
- **Regla de Sam Newman / Martin Fowler:** «Monolith First (Modular)»: extrae microservicios solo cuando tengas un motivo real (autonomía de múltiples equipos, escalado drásticamente distinto o aislamiento de fallos).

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

**Problema real:** Un equipo intenta reescribir un monolito legado desde cero durante 18 meses («Big Bang Rewrite») congelando el negocio y el proyecto se cancela antes de lanzar.

**Modelo mental:** Con **Strangler Fig** (higuera estranguladora), pones un **API Gateway / Proxy** frente al monolito y migras **una ruta/capacidad a la vez** hacia el nuevo servicio, en producción, con tráfico gradual y cero pausas de 1 año.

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

#### Conceptos clave
- **Strangler Fig Pattern:** Estrategia de migración incremental donde nuevas funcionalidades o módulos reemplazan poco a poco partes de un sistema legado detrás de un proxy sin reescrituras Big Bang.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Plan Strangler Fig listo
```

> **Trampa común:** Extraer microservicios compartiendo exactamente la misma base de datos y las mismas tablas entre todos: eso es un Monolito Distribuido disfrazado.

**Si algo falla:**
- **Nota:** Si extraes un microservicio, extrae también la **propiedad exclusiva de sus datos**.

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

**Problema real:** La app móvil Flutter necesita 1 payload ligero de 3 KB pero la API general le obliga a hacer 7 llamadas HTTP que devuelven 400 KB.

**Modelo mental:** **BFF (Backend for Frontend)** crea una capa fina dedicada a cada experiencia (Móvil vs Web Admin) que agrega datos y adapta respuestas. **Serverless (Lambda/Cloud Run)** es ideal para trabajos esporádicos o impredecibles (redimensionar imágenes, generar PDFs) donde pagas por uso y escalas a cero.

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

#### Conceptos clave
- **BFF (Backend for Frontend):** Capa backend intermedia optimizada específicamente para un tipo de cliente (ej. móvil o web), agregando y formateando datos sin contaminar los servicios core.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Matriz estilos arquitectonicos lista
```

**Trampa común:** Poner lógica crítica de negocio (reglas de precios, validaciones de inventario) dentro del BFF: el BFF solo **adapta y agrega**, nunca es dueño de reglas core.

**Si algo falla:**
- **Nota sobre Cloud Run / Fargate:** Ofrecen la experiencia «escala a cero / sin gestionar servidores» pero usando contenedores Docker estándar sin lock-in estricto de FaaS.

#### Ejercicio verificable 3
¿Qué responsabilidad debe tener un *BFF (Backend for Frontend)* y qué NO debe contener?

**Respuesta esperada:** Debe agregar y adaptar datos específicamente para su cliente (móvil o web), y NO debe contener reglas centrales de negocio que pertenecen a los servicios de dominio

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Monolito Modular: el campeón subestimado que el 80 % de proyectos debería elegir primero**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se introduce una arquitectura de microservicios distribuida para un equipo de 2 personas sin límites de dominio claros, multiplicando latencia y fallos parciales.

#### Procedimiento recomendado antes de programar (Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Estilos arquitectónicos: Monolito Modular vs Microservicios vs EDA vs Serverless** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/arquitectura/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/arquitectura/6).
