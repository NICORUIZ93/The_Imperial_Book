# Módulo 14: Anti-patrones y migración segura con Strangler Fig

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Anti-patrones y migración segura con Strangler Fig**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Detectar el monolito distribuido, la BD compartida y los nano-servicios**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Anti-patrones y migración segura con Strangler Fig**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Anti-patrones y migración segura con Strangler Fig**.

**Ficha conceptual (las 5 preguntas clave para Anti-patrones y migración segura con Strangler Fig):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Anti-patrones y migración segura con Strangler Fig** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Anti-patrones y migración segura con Strangler Fig** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Anti-patrones y migración segura con Strangler Fig** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Anti-patrones y migración segura con Strangler Fig**. |


### Tema 1: Detectar el monolito distribuido, la BD compartida y los nano-servicios · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- identificar los síntomas del **monolito distribuido** (tener que desplegar 5 servicios juntos para liberar 1 cambio)
- explicar por qué compartir tablas SQL entre servicios destruye la autonomía
- corregir servicios demasiado granulares (*nano-servicios*) fusionando contextos fuertemente acoplados

**Problema real:** Un equipo divide en 20 microservicios de una tabla cada uno; cada nueva funcionalidad exige modificar 6 repositorios y coordinar 6 despliegues el domingo.

**Modelo mental:** Si dos servicios siempre cambian juntos y conversan en cada petición (*chatty*), en realidad son **un solo servicio** artificialmente partido por la mitad: júntalos de nuevo.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["Monolito distribuido: A <-> B <-> C comparten BD y despliegan juntos"] -.-> Pain["Lento + frágil"]
  Good["Servicios cohesivos: límites claros + BD propia + despliegue independiente"] --> Fast["Rápido + resiliente"]
```

1. **Auditar acoplamiento de despliegue:** Si A no puede desplegarse sin desplegar B al mismo tiempo, revisa el contrato o fusiona ambos servicios.
2. **Eliminar lecturas directas a tablas ajenas:** Sustituye accesos SQL cruzados por una API versionada o vista replicada por eventos.
3. **Preferir menos servicios pero más cohesivos:** 3–5 servicios bien delimitados rinden mejor que 25 nano-servicios chatty.

#### Conceptos clave
- **Monolito distribuido:** Antipatrón donde servicios separados en red siguen acoplados en datos o despliegue, sumando lo peor de ambos mundos.
- **Nano-servicio:** Microservicio excesivamente pequeño cuya sobrecarga de red y operación supera el valor de su responsabilidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p docs
```

**Paso 2 — Escribe `docs/diagnostico-antipatrones.md`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```markdown
| Síntoma observado | Anti-patrón | Corrección recomendada |
|---|---|---|
| 4 servicios deben desplegarse a la vez | Monolito distribuido | Aplicar Expand & Contract o fusionar servicios |
| Servicio A lee tabla de Servicio B | Base de datos compartida | Exponer API/eventos y migrar propiedad de tabla |
| 1 petición dispara 15 llamadas HTTP en serie | Nano-servicios chatty | Consolidar capacidades del mismo Bounded Context |
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat docs/diagnostico-antipatrones.md
```

Usar esta matriz en revisiones de arquitectura evita caer en sobre-descomposición antes de que el daño sea costoso.

**Salida esperada:**
```text
Matriz de anti-patrones documentada
```

> **Trampa común:** Dividir servicios guiándose por capas técnicas (`servicio-validacion`, `servicio-db`) en lugar de capacidades de negocio (`catalogo`, `pedidos`, `pagos`).

**Si algo falla:**
- **Ya tenemos BD compartida en producción:** No la separes de golpe; empieza prohibiendo nuevas queries cruzadas, extrae APIs de acceso y mueve las tablas gradualmente.

#### Ejercicio verificable 1
¿Cuál es la señal más clara de que un equipo ha construido un «monolito distribuido»?

**Respuesta esperada:** Que un cambio funcional obliga a coordinar y desplegar múltiples servicios juntos en el mismo momento

</details>

### Tema 2: Migración sin riesgo con el patrón Strangler Fig · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- extraer una capacidad de un monolito paso a paso colocando un Gateway/proxy delante
- validar el nuevo microservicio en silencio con tráfico paralelo (*shadow/dark launch*) antes de cambiar el tráfico real
- mantener un interruptor de vuelta atrás instantáneo en el Gateway durante toda la migración

**Problema real:** Un equipo intenta reemplazar un sistema de ventas de 8 años en un solo lanzamiento nocturno y tiene que abortar tras 4 horas de caída.

**Modelo mental:** La **higuera estranguladora (*Strangler Fig*)** crece poco a poco alrededor del árbol viejo: colocas `gateway-service` delante del monolito, migras solo `/api/v1/productos/**` al nuevo `catalogo-service`, verificas en producción, y solo después pasas a la siguiente ruta.

#### Cómo funciona

```mermaid
flowchart LR
  Cli["Clientes"] --> GW["gateway-service (Strangler Proxy)"]
  GW -->|"/api/v1/productos/** (migrado)"| New["catalogo-service (nuevo)"]
  GW -->|"Resto de rutas (legado)"| Old["Monolito legado (se reduce gradualmente)"]
```

1. **Poner el Gateway delante del monolito:** Inicialmente el 100 % del tráfico sigue yendo al monolito sin que los clientes noten nada.
2. **Extraer el borde más simple y de mayor valor primero:** Normalmente una capacidad de alta lectura y bajo acoplamiento como `catalogo-service`.
3. **Migrar tráfico gradualmente (5 % -> 25 % -> 100 %):** Si aparece cualquier anomalía, devuelves la ruta al monolito en segundos cambiando 1 regla del Gateway.

#### Conceptos clave
- **Patrón Strangler Fig:** Migración incremental donde nuevas capacidades se construyen en microservicios y un proxy redirige progresivamente rutas desde el monolito legado hasta retirarlo.
- **Dark Launch / Shadow Traffic:** Envío de copias de peticiones de lectura al servicio nuevo para comparar resultados contra el legado sin afectar al usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p gateway-service/src/main/resources
```

**Paso 2 — Escribe `gateway-service/src/main/resources/application-strangler.yml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
spring:
  cloud:
    gateway:
      routes:
        - id: nuevo-catalogo
          uri: ${CATALOGO_URI:http://catalogo-service:8081}
          predicates:
            - Path=/api/v1/productos/**
        - id: monolito-legado-fallback
          uri: ${MONOLITO_URI:http://monolito-legado:8090}
          predicates:
            - Path=/api/**
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat gateway-service/src/main/resources/application-strangler.yml
```

Como Spring Cloud Gateway evalúa rutas en orden, `/api/v1/productos/**` va al nuevo `catalogo-service` y todo el resto (`/api/**`) continúa funcionando intacto en el monolito.

**Salida esperada:**
```text
Enrutamiento Strangler Fig listo con rollback en 1 línea
```

> **Trampa común:** Empezar una migración Strangler Fig extrayendo el núcleo más enredado y crítico del monolito (como facturación acoplada a 40 tablas) en vez de un módulo de borde más limpio.

**Si algo falla:**
- **Sesiones de usuario no se comparten entre monolito y nuevo servicio:** Migra primero a autenticación stateless JWT emitida por un proveedor común antes de extraer rutas autenticadas.

#### Ejercicio verificable 2
¿Por qué el patrón Strangler Fig es mucho más seguro que una reescritura total (*Big Rewrite*)?

**Respuesta esperada:** Porque migra y valida capacidades pequeñas una a una en producción con rollback inmediato en el Gateway

</details>

### Tema 3: Coexistencia segura de datos durante una extracción (CDC y sincronización) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- sincronizar datos entre la base legada y la nueva base del microservicio durante la transición sin cortes
- definir un único «dueño de escritura» en cada fase para evitar conflictos *split-brain*
- cortar las escrituras hacia la tabla legada solo tras verificar paridad de datos al 100 %

**Problema real:** Durante la migración, tanto el monolito como el nuevo servicio escriben sobre los mismos productos en dos bases distintas y los precios se desincronizan.

**Modelo mental:** Nunca tengas dos capitanes girando el timón a la vez: primero el monolito es el dueño de escritura y CDC replica hacia el nuevo servicio (lectura); luego pasas la escritura al nuevo servicio y replicas de vuelta solo si el legado aún necesita leer; al final cortas el puente.

#### Cómo funciona

```mermaid
flowchart LR
  P1["Fase 1: Monolito escribe -> CDC -> Nuevo servicio lee"] --> P2["Fase 2: Verificar paridad 100%"]
  P2 --> P3["Fase 3: Nuevo servicio es único dueño de escritura -> retirar tabla legada"]
```

1. **Hacer backfill inicial + CDC:** Cargas datos históricos y activas Debezium para mantener al día la nueva BD en tiempo real.
2. **Comparar lecturas en paralelo:** Auditas diferencias entre la base legada y la nueva hasta lograr 0 discrepancias.
3. **Cambiar el dueño de escritura en un corte breve controlado:** A partir de ahí, solo el nuevo microservicio escribe su tabla.

#### Conceptos clave
- **Backfill:** Carga inicial de datos históricos desde el sistema legado hacia la base de datos del nuevo microservicio.
- **Split-brain de datos:** Inconsistencia grave causada cuando dos sistemas escriben concurrentemente sobre copias separadas de la misma entidad sin árbitro único.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p docs
```

**Paso 2 — Escribe `docs/plan-migracion-datos.md`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```markdown
1. Crear esquema propio en nuevo microservicio (Flyway) y poblar histórico (backfill).
2. Activar replicación CDC (monolito -> nuevo) y verificar paridad de 100% de filas.
3. Redirigir lecturas GET al nuevo servicio vía Gateway y observar p99/errores.
4. Redirigir escrituras POST/PUT al nuevo servicio (único dueño) y retirar tabla legada.
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat docs/plan-migracion-datos.md
```

Este orden garantiza que en ningún momento existen dos dueños de escritura simultáneos ni ventanas largas de mantenimiento.

**Salida esperada:**
```text
Plan de migración de datos sin split-brain documentado
```

**Trampa común:** Hacer doble escritura desde el código de aplicación sin reconciliación ni CDC: cualquier fallo parcial deja diferencias silenciosas entre ambas bases.

**Si algo falla:**
- **Aparecen filas faltantes en la auditoría de paridad:** Ejecuta un script de reconciliación idempotente antes de mover las escrituras.

#### Ejercicio verificable 3
¿Por qué durante una migración de datos entre un monolito y un microservicio siempre debe haber un único «dueño de escritura» a la vez?

**Respuesta esperada:** Para evitar conflictos de escritura concurrente y corrupción de datos (split-brain) entre ambas bases

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Detectar el monolito distribuido, la BD compartida y los nano-servicios**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Anti-patrones y migración segura con Strangler Fig** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un evento de dominio se publica en Kafka fuera de la transacción de base de datos sin patrón *Outbox*, quedando inconsistente si falla el broker.

#### Procedimiento recomendado antes de programar (Anti-patrones y migración segura con Strangler Fig)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Anti-patrones y migración segura con Strangler Fig** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Anti-patrones y migración segura con Strangler Fig** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Anti-patrones y migración segura con Strangler Fig** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Anti-patrones y migración segura con Strangler Fig** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Anti-patrones y migración segura con Strangler Fig** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Anti-patrones y migración segura con Strangler Fig** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 13](/curso/spring-microservices/13) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 15](/curso/spring-microservices/15).
