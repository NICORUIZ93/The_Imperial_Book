# Módulo 14: Gobernanza, DDD, Strangler Fig y operación sostenible

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Gobernanza, DDD, Strangler Fig y operación sostenible**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **SLIs, SLOs, Error Budgets y alertas que sí merecen despertar a alguien**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Gobernanza, DDD, Strangler Fig y operación sostenible**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Gobernanza, DDD, Strangler Fig y operación sostenible**.

**Ficha conceptual (las 5 preguntas clave para Gobernanza, DDD, Strangler Fig y operación sostenible):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Gobernanza, DDD, Strangler Fig y operación sostenible** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Gobernanza, DDD, Strangler Fig y operación sostenible** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Gobernanza, DDD, Strangler Fig y operación sostenible** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Gobernanza, DDD, Strangler Fig y operación sostenible**. |


### Tema 1: SLIs, SLOs, Error Budgets y alertas que sí merecen despertar a alguien · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- medir slis desde la perspectiva del usuario: Disponibilidad de `/api/v1/pedidos` y latencia p95 < 300 ms
- alertar por tasa de quemado (*burn rate*) del error budget: Reduce ruido en más de un 80 %
- enlazar cada alerta a un runbook claro: Quien atiende sabe qué comprobar en los primeros 2 minutos

**Problema real:** Un equipo recibe 90 alertas falsas por semana y no ve la única alerta que indicaba fallos en el checkout.

**Modelo mental:** Un **SLO** (ej. 99,9 % de peticiones exitosas en 30 días) te da un **Error Budget** (0,1 % de margen): si el presupuesto se consume rápido, alertas y frenas despliegues riesgosos; si sobra, innovas con velocidad.

#### Cómo funciona

```mermaid
flowchart LR
  SLI["SLI real: % éxito + latencia p95"] --> SLO["Objetivo SLO: 99.9%"]
  SLO --> EB["Error Budget decide velocidad vs estabilidad"]
```

1. **Medir SLIs desde la perspectiva del usuario:** Disponibilidad de `/api/v1/pedidos` y latencia p95 < 300 ms.
2. **Alertar por tasa de quemado (*burn rate*) del Error Budget:** Reduce ruido en más de un 80 %.
3. **Enlazar cada alerta a un Runbook claro:** Quien atiende sabe qué comprobar en los primeros 2 minutos.

#### Conceptos clave
- **SLO (Service Level Objective):** Meta cuantitativa de confiabilidad acordada entre ingeniería y negocio.
- **Error Budget:** Margen aceptable de fallo (`100% - SLO`) que equilibra velocidad de entrega y estabilidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p docs
```

**Paso 2 — Escribe `docs/slo-node-pedidos.md`** dentro de `~/labs/node-microservices/aurora-node-ms`:

```markdown
# SLO de node-pedidos (Tienda Aurora)
- **SLI Disponibilidad:** porcentaje de peticiones no-5xx en `/api/v1/pedidos`.
- **SLO:** 99.9 % mensual (Error Budget: ~43 min de caída equivalente al mes).
- **SLI Latencia:** 95 % de peticiones completadas en < 300 ms.
- **Acción si se agota el Error Budget:** pausar nuevas features y priorizar estabilidad.
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f docs/slo-node-pedidos.md && echo "SLO documentado"
```

Documentar SLOs medibles evita discusiones subjetivas sobre «si el servicio va lento o bien».

**Salida esperada:**
```text
SLO documentado
```

> **Trampa común:** Prometer 100 % de disponibilidad: es físicamente imposible y paraliza cualquier despliegue o mejora.

**Si algo falla:**
- **¿Cuántos SLOs por servicio?** Entre 2 y 3 centrados en los recorridos críticos del usuario.

#### Ejercicio verificable 1
¿Qué ventaja tiene alertar por consumo acelerado de Error Budget (SLO) frente a alertar por picos puntuales de CPU?

**Respuesta esperada:** Avisa solo cuando el usuario real está sufriendo impacto sostenido, eliminando falsas alarmas y fatiga operativa

</details>

### Tema 2: DDD, Bounded Contexts y migración segura con Strangler Fig · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir un bounded context con pocas dependencias primero: Catálogo suele ser mejor primer candidato que Facturación
- mantener un solo dueño de escritura por tabla: Evita conflictos imposibles de sincronización bidireccional
- conservar rollback inmediato en el gateway: Si sube la tasa de error, vuelves al monolito en 10 segundos

**Problema real:** Un equipo pasa un año reescribiendo el monolito entero y al cambiar el tráfico el día del lanzamiento todo colapsa.

**Modelo mental:** El patrón **Strangler Fig** desvía primero una sola ruta (`/api/v1/productos`) del monolito hacia `node-catalogo`, valida en producción real con rollback en segundos y solo después pasa a la siguiente pieza.

#### Cómo funciona

```mermaid
flowchart LR
  GW["Gateway"] -->|"/api/v1/productos"| New["node-catalogo (nuevo)"]
  GW -->|"resto de rutas"| Old["Monolito legado"]
```

1. **Elegir un Bounded Context con pocas dependencias primero:** Catálogo suele ser mejor primer candidato que Facturación.
2. **Mantener un solo dueño de escritura por tabla:** Evita conflictos imposibles de sincronización bidireccional.
3. **Conservar rollback inmediato en el Gateway:** Si sube la tasa de error, vuelves al monolito en 10 segundos.

#### Conceptos clave
- **Strangler Fig:** Estrategia de migración gradual que reemplaza un sistema legado ruta por ruta sin apagarlo de golpe.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `docs/adr-node-strangler.md`:

```markdown
# ADR-002: Extracción incremental de catálogo hacia node-catalogo
- **Estado:** Aceptado
- **Contexto:** El catálogo recibe 10x más lecturas que los pedidos y sufre contención en el monolito.
- **Decisión:** Extraer `/api/v1/productos` usando Strangler Fig detrás del Gateway con caché Redis.
- **Consecuencias:** Escalado independiente del catálogo; requiere mantener contrato OpenAPI estable.
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f docs/adr-node-strangler.md && echo "ADR Strangler Fig listo"
```

Un ADR de 6 líneas deja documentado para futuros ingenieros por qué se tomó la decisión y qué compromisos acepta.

**Salida esperada:**
```text
ADR Strangler Fig listo
```

> **Trampa común:** Dividir un monolito en 15 microservicios a la vez sin tener todavía CI/CD ni observabilidad madura.

**Si algo falla:**
- **¿Cuándo NO usar microservicios?** Con equipos pequeños (<6 personas) o dominio aún inmaduro: un monolito modular bien estructurado entrega valor mucho más rápido.

#### Ejercicio verificable 2
¿Por qué el patrón Strangler Fig es mucho más seguro que reescribir todo un monolito de golpe (*Big Bang*)?

**Respuesta esperada:** Porque migra una capacidad a la vez con tráfico real, feedback temprano y posibilidad de rollback inmediato

</details>

### Tema 3: Seguridad de cadena de suministro (SBOM, npm audit) y FinOps · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar siempre `npm ci` en ci/docker (nunca `npm install`): Instala exactamente el árbol verificado en `package-lock.json`
- ejecutar `npm audit --audit-level=high` en el pipeline: Detecta vulnerabilidades conocidas antes de publicar
- ajustar `requests` de cpu/ram a uso real (right-sizing): Evita pagar por memoria reservada que nunca se usa

**Problema real:** Un paquete de utilidad desactualizado introduce una vulnerabilidad crítica y nadie sabe en qué microservicios está instalado.

**Modelo mental:** Generar un **SBOM** (lista completa de ingredientes de software) y fijar versiones con `package-lock.json` te permite auditar y parchar en minutos, mientras FinOps evita pagar por CPU y logs ociosos.

#### Cómo funciona

```mermaid
flowchart LR
  Lock["package-lock.json + npm ci"] --> Audit["npm audit + SBOM"]
  Audit --> Fin["FinOps: right-sizing pods y logs"]
```

1. **Usar siempre `npm ci` en CI/Docker (nunca `npm install`):** Instala exactamente el árbol verificado en `package-lock.json`.
2. **Ejecutar `npm audit --audit-level=high` en el pipeline:** Detecta vulnerabilidades conocidas antes de publicar.
3. **Ajustar `requests` de CPU/RAM a uso real (Right-Sizing):** Evita pagar por memoria reservada que nunca se usa.

#### Conceptos clave
- **SBOM (Software Bill of Materials):** Inventario formal de todas las librerías directas y transitivas incluidas en un servicio.
- **FinOps:** Práctica de medir y optimizar el coste en nube de cómputo, red y observabilidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `docs/checklist-operacion-node.md`:

```markdown
# Checklist de producción — Ruta Node (aurora-ms)
- [x] `node --test` y auditoría de dependencias en verde
- [x] Graceful shutdown (`SIGTERM`) y `readinessProbe` activos
- [x] Logs JSON con `traceId` y métricas RED sin alta cardinalidad
- [x] Secretos fuera de Git y validación de propiedad BOLA verificada
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f docs/checklist-operacion-node.md && echo "Checklist operativo listo"
```

Convertir las buenas prácticas en una checklist corta y verificable eleva el piso de calidad de todo el equipo.

**Salida esperada:**
```text
Checklist operativo listo
```

**Trampa común:** Instalar una librería de npm de 40 dependencias solo para hacer una validación de 5 líneas.

**Si algo falla:**
- **¿Cómo reducir costes de observabilidad?** Muestrea el 100 % de errores y peticiones lentas, y solo un porcentaje pequeño (ej. 5 %) de peticiones sanas rápidas.

#### Ejercicio verificable 3
¿Por qué en CI y Docker debes ejecutar `npm ci` en lugar de `npm install`?

**Respuesta esperada:** Porque npm ci instala las versiones exactas bloqueadas en package-lock.json de forma determinista y sin modificarlo

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **SLIs, SLOs, Error Budgets y alertas que sí merecen despertar a alguien**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Gobernanza, DDD, Strangler Fig y operación sostenible** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Los logs se escriben en texto plano sin `correlationId`, haciendo imposible rastrear una petición a través de 4 servicios.

#### Procedimiento recomendado antes de programar (Gobernanza, DDD, Strangler Fig y operación sostenible)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Gobernanza, DDD, Strangler Fig y operación sostenible** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Gobernanza, DDD, Strangler Fig y operación sostenible** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Gobernanza, DDD, Strangler Fig y operación sostenible** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Gobernanza, DDD, Strangler Fig y operación sostenible** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Gobernanza, DDD, Strangler Fig y operación sostenible** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Gobernanza, DDD, Strangler Fig y operación sostenible** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 13](/curso/node-microservices/13) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 15](/curso/node-microservices/15).
