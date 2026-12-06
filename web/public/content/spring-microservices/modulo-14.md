# Módulo 14: Anti-patrones y migración segura con Strangler Fig

> **De dónde venimos:** En el [Módulo 13: Gobernanza y FinOps](/curso/spring-microservices/13) dejaste listo en `~/labs/spring-microservices/aurora-spring-ms`: *ADR versionado en Git, Fitness Function ArchUnit en CI y análisis FinOps de observabilidad y cómputo*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-microservices/aurora-spring-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Spring · Anti-patrones y migración segura con Strangler Fig**.

## Aprende construyendo

### Tema 1: Detectar el monolito distribuido, la BD compartida y los nano-servicios · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- identificar los síntomas del **monolito distribuido** (tener que desplegar 5 servicios juntos para liberar 1 cambio)
- explicar por qué compartir tablas SQL entre servicios destruye la autonomía
- corregir servicios demasiado granulares (*nano-servicios*) fusionando contextos fuertemente acoplados

> **Antes de empezar:** El peor resultado posible en arquitectura es un **monolito distribuido**: tienes toda la complejidad operativa de la red y Kubernetes, pero el mismo acoplamiento rígido de un monolito.

> **Problema real:** Un equipo divide en 20 microservicios de una tabla cada uno; cada nueva funcionalidad exige modificar 6 repositorios y coordinar 6 despliegues el domingo.

> **Modelo mental:** Si dos servicios siempre cambian juntos y conversan en cada petición (*chatty*), en realidad son **un solo servicio** artificialmente partido por la mitad: júntalos de nuevo.

#### Cómo funciona

```mermaid
flowchart LR
  Bad["Monolito distribuido: A <-> B <-> C comparten BD y despliegan juntos"] -.-> Pain["Lento + frágil"]
  Good["Servicios cohesivos: límites claros + BD propia + despliegue independiente"] --> Fast["Rápido + resiliente"]
```

1. **Auditar acoplamiento de despliegue:** Si A no puede desplegarse sin desplegar B al mismo tiempo, revisa el contrato o fusiona ambos servicios.
2. **Eliminar lecturas directas a tablas ajenas:** Sustituye accesos SQL cruzados por una API versionada o vista replicada por eventos.
3. **Preferir menos servicios pero más cohesivos:** 3–5 servicios bien delimitados rinden mejor que 25 nano-servicios chatty.

#### Glosario del tema
- **Monolito distribuido:** Antipatrón donde servicios separados en red siguen acoplados en datos o despliegue, sumando lo peor de ambos mundos.
- **Nano-servicio:** Microservicio excesivamente pequeño cuya sobrecarga de red y operación supera el valor de su responsabilidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `docs/diagnostico-antipatrones.md` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `cat docs/diagnostico-antipatrones.md`.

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

> **Salida esperada:**
> ```text
> Matriz de anti-patrones documentada
> ```

> **Trampa común:** Dividir servicios guiándose por capas técnicas (`servicio-validacion`, `servicio-db`) en lugar de capacidades de negocio (`catalogo`, `pedidos`, `pagos`).

> **Si algo falla:**
> - **Ya tenemos BD compartida en producción:** No la separes de golpe; empieza prohibiendo nuevas queries cruzadas, extrae APIs de acceso y mueve las tablas gradualmente.

> **Dudas frecuentes:**
> - *¿Fusionar dos microservicios es un retroceso?* No: corregir un límite equivocado reduciendo latencia y complejidad operativa es una señal de madurez arquitectónica.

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

> **Antes de empezar:** Reescribir un monolito entero desde cero durante 18 meses («Big Rewrite») casi siempre fracasa porque el negocio sigue cambiando mientras reescribes.

> **Problema real:** Un equipo intenta reemplazar un sistema de ventas de 8 años en un solo lanzamiento nocturno y tiene que abortar tras 4 horas de caída.

> **Modelo mental:** La **higuera estranguladora (*Strangler Fig*)** crece poco a poco alrededor del árbol viejo: colocas `gateway-service` delante del monolito, migras solo `/api/v1/productos/**` al nuevo `catalogo-service`, verificas en producción, y solo después pasas a la siguiente ruta.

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

#### Glosario del tema
- **Patrón Strangler Fig:** Migración incremental donde nuevas capacidades se construyen en microservicios y un proxy redirige progresivamente rutas desde el monolito legado hasta retirarlo.
- **Dark Launch / Shadow Traffic:** Envío de copias de peticiones de lectura al servicio nuevo para comparar resultados contra el legado sin afectar al usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `gateway-service/src/main/resources/application-strangler.yml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `cat gateway-service/src/main/resources/application-strangler.yml`.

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

> **Salida esperada:**
> ```text
> Enrutamiento Strangler Fig listo con rollback en 1 línea
> ```

> **Trampa común:** Empezar una migración Strangler Fig extrayendo el núcleo más enredado y crítico del monolito (como facturación acoplada a 40 tablas) en vez de un módulo de borde más limpio.

> **Si algo falla:**
> - **Sesiones de usuario no se comparten entre monolito y nuevo servicio:** Migra primero a autenticación stateless JWT emitida por un proveedor común antes de extraer rutas autenticadas.

> **Dudas frecuentes:**
> - *¿Cuándo retiro el monolito?* Cuando todas las rutas relevantes han migrado, o si el resto legado es estable y apenas cambia, puedes dejarlo en paz sin gastar tiempo innecesario.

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

> **Antes de empezar:** Mover código con Strangler Fig es la mitad fácil; mover los datos de una tabla compartida sin perder una sola venta requiere disciplina de fases.

> **Problema real:** Durante la migración, tanto el monolito como el nuevo servicio escriben sobre los mismos productos en dos bases distintas y los precios se desincronizan.

> **Modelo mental:** Nunca tengas dos capitanes girando el timón a la vez: primero el monolito es el dueño de escritura y CDC replica hacia el nuevo servicio (lectura); luego pasas la escritura al nuevo servicio y replicas de vuelta solo si el legado aún necesita leer; al final cortas el puente.

#### Cómo funciona

```mermaid
flowchart LR
  P1["Fase 1: Monolito escribe -> CDC -> Nuevo servicio lee"] --> P2["Fase 2: Verificar paridad 100%"]
  P2 --> P3["Fase 3: Nuevo servicio es único dueño de escritura -> retirar tabla legada"]
```

1. **Hacer backfill inicial + CDC:** Cargas datos históricos y activas Debezium para mantener al día la nueva BD en tiempo real.
2. **Comparar lecturas en paralelo:** Auditas diferencias entre la base legada y la nueva hasta lograr 0 discrepancias.
3. **Cambiar el dueño de escritura en un corte breve controlado:** A partir de ahí, solo el nuevo microservicio escribe su tabla.

#### Glosario del tema
- **Backfill:** Carga inicial de datos históricos desde el sistema legado hacia la base de datos del nuevo microservicio.
- **Split-brain de datos:** Inconsistencia grave causada cuando dos sistemas escriben concurrentemente sobre copias separadas de la misma entidad sin árbitro único.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `docs/plan-migracion-datos.md` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `cat docs/plan-migracion-datos.md`.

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

> **Salida esperada:**
> ```text
> Plan de migración de datos sin split-brain documentado
> ```

> **Trampa común:** Hacer doble escritura desde el código de aplicación sin reconciliación ni CDC: cualquier fallo parcial deja diferencias silenciosas entre ambas bases.

> **Si algo falla:**
> - **Aparecen filas faltantes en la auditoría de paridad:** Ejecuta un script de reconciliación idempotente antes de mover las escrituras.

> **Dudas frecuentes:**
> - *¿Cuánto suele durar esta coexistencia?* Desde unos días hasta varias semanas según el volumen y criticidad de la tabla.

#### Ejercicio verificable 3
¿Por qué durante una migración de datos entre un monolito y un microservicio siempre debe haber un único «dueño de escritura» a la vez?

**Respuesta esperada:** Para evitar conflictos de escritura concurrente y corrupción de datos (split-brain) entre ambas bases

</details>

> **Hacia dónde vamos:** Ya tienes listo *Plan de extracción incremental Strangler Fig desde monolito a catalogo-service con tráfico sombra y rollback* dentro de `~/labs/spring-microservices/aurora-spring-ms`. En el [Módulo 15: Capstone Spring](/curso/spring-microservices/15) continuaremos sobre estos mismos archivos para avanzar a **Ruta Spring · Proyecto final: capstone Spring microservicios (aurora-ms)**.
