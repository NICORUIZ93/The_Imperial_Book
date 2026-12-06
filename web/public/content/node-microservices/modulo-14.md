# Módulo 14: Gobernanza, DDD, Strangler Fig y operación sostenible

> **De dónde venimos:** En el [Módulo 13: Performance Node](/curso/node-microservices/13) dejaste listo en `~/labs/node-microservices/aurora-node-ms`: *Monitor de Event Loop delay en perf_hooks y estrategia Cache-Aside segura para node-catalogo*. Seguimos trabajando dentro de **la misma carpeta `~/labs/node-microservices/aurora-node-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Node · Gobernanza, DDD, Strangler Fig y operación sostenible**.

## Aprende construyendo

### Tema 1: SLIs, SLOs, Error Budgets y alertas que sí merecen despertar a alguien · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- medir slis desde la perspectiva del usuario: Disponibilidad de `/api/v1/pedidos` y latencia p95 < 300 ms
- alertar por tasa de quemado (*burn rate*) del error budget: Reduce ruido en más de un 80 %
- enlazar cada alerta a un runbook claro: Quien atiende sabe qué comprobar en los primeros 2 minutos

> **Antes de empezar:** Alertar cada vez que la CPU sube al 85 % durante 1 minuto quema al equipo y hace que ignoren las alertas reales.

> **Problema real:** Un equipo recibe 90 alertas falsas por semana y no ve la única alerta que indicaba fallos en el checkout.

> **Modelo mental:** Un **SLO** (ej. 99,9 % de peticiones exitosas en 30 días) te da un **Error Budget** (0,1 % de margen): si el presupuesto se consume rápido, alertas y frenas despliegues riesgosos; si sobra, innovas con velocidad.

#### Cómo funciona

```mermaid
flowchart LR
  SLI["SLI real: % éxito + latencia p95"] --> SLO["Objetivo SLO: 99.9%"]
  SLO --> EB["Error Budget decide velocidad vs estabilidad"]
```

1. **Medir SLIs desde la perspectiva del usuario:** Disponibilidad de `/api/v1/pedidos` y latencia p95 < 300 ms.
2. **Alertar por tasa de quemado (*burn rate*) del Error Budget:** Reduce ruido en más de un 80 %.
3. **Enlazar cada alerta a un Runbook claro:** Quien atiende sabe qué comprobar en los primeros 2 minutos.

#### Glosario del tema
- **SLO (Service Level Objective):** Meta cuantitativa de confiabilidad acordada entre ingeniería y negocio.
- **Error Budget:** Margen aceptable de fallo (`100% - SLO`) que equilibra velocidad de entrega y estabilidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `docs/slo-node-pedidos.md` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `test -f docs/slo-node-pedidos.md && echo "SLO documentado"`.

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

> **Salida esperada:**
> ```text
> SLO documentado
> ```

> **Trampa común:** Prometer 100 % de disponibilidad: es físicamente imposible y paraliza cualquier despliegue o mejora.

> **Si algo falla:**
> - **¿Cuántos SLOs por servicio?** Entre 2 y 3 centrados en los recorridos críticos del usuario.

> **Dudas frecuentes:**
> - *¿Qué es un postmortem blameless?* Analizar fallos buscando mejoras de proceso y sistema, nunca culpables personales.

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

> **Antes de empezar:** Nunca reescribas un sistema en producción con un «Big Bang» de 12 meses: extrae una capacidad pequeña a la vez con Strangler Fig.

> **Problema real:** Un equipo pasa un año reescribiendo el monolito entero y al cambiar el tráfico el día del lanzamiento todo colapsa.

> **Modelo mental:** El patrón **Strangler Fig** desvía primero una sola ruta (`/api/v1/productos`) del monolito hacia `node-catalogo`, valida en producción real con rollback en segundos y solo después pasa a la siguiente pieza.

#### Cómo funciona

```mermaid
flowchart LR
  GW["Gateway"] -->|"/api/v1/productos"| New["node-catalogo (nuevo)"]
  GW -->|"resto de rutas"| Old["Monolito legado"]
```

1. **Elegir un Bounded Context con pocas dependencias primero:** Catálogo suele ser mejor primer candidato que Facturación.
2. **Mantener un solo dueño de escritura por tabla:** Evita conflictos imposibles de sincronización bidireccional.
3. **Conservar rollback inmediato en el Gateway:** Si sube la tasa de error, vuelves al monolito en 10 segundos.

#### Glosario del tema
- **Strangler Fig:** Estrategia de migración gradual que reemplaza un sistema legado ruta por ruta sin apagarlo de golpe.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `docs/adr-node-strangler.md` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `docs/slo-node-pedidos.md` · Comando para probarlo: `test -f docs/adr-node-strangler.md && echo "ADR Strangler Fig listo"`.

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

> **Salida esperada:**
> ```text
> ADR Strangler Fig listo
> ```

> **Trampa común:** Dividir un monolito en 15 microservicios a la vez sin tener todavía CI/CD ni observabilidad madura.

> **Si algo falla:**
> - **¿Cuándo NO usar microservicios?** Con equipos pequeños (<6 personas) o dominio aún inmaduro: un monolito modular bien estructurado entrega valor mucho más rápido.

> **Dudas frecuentes:**
> - *¿Qué miden las métricas DORA?* Frecuencia de despliegue, lead time, tasa de fallos en cambios y tiempo de recuperación (MTTR).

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

> **Antes de empezar:** En el ecosistema npm, una sola dependencia transitiva comprometida puede afectar a toda tu flota.

> **Problema real:** Un paquete de utilidad desactualizado introduce una vulnerabilidad crítica y nadie sabe en qué microservicios está instalado.

> **Modelo mental:** Generar un **SBOM** (lista completa de ingredientes de software) y fijar versiones con `package-lock.json` te permite auditar y parchar en minutos, mientras FinOps evita pagar por CPU y logs ociosos.

#### Cómo funciona

```mermaid
flowchart LR
  Lock["package-lock.json + npm ci"] --> Audit["npm audit + SBOM"]
  Audit --> Fin["FinOps: right-sizing pods y logs"]
```

1. **Usar siempre `npm ci` en CI/Docker (nunca `npm install`):** Instala exactamente el árbol verificado en `package-lock.json`.
2. **Ejecutar `npm audit --audit-level=high` en el pipeline:** Detecta vulnerabilidades conocidas antes de publicar.
3. **Ajustar `requests` de CPU/RAM a uso real (Right-Sizing):** Evita pagar por memoria reservada que nunca se usa.

#### Glosario del tema
- **SBOM (Software Bill of Materials):** Inventario formal de todas las librerías directas y transitivas incluidas en un servicio.
- **FinOps:** Práctica de medir y optimizar el coste en nube de cómputo, red y observabilidad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `docs/checklist-operacion-node.md` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `docs/adr-node-strangler.md` · Comando para probarlo: `test -f docs/checklist-operacion-node.md && echo "Checklist operativo listo"`.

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

> **Salida esperada:**
> ```text
> Checklist operativo listo
> ```

> **Trampa común:** Instalar una librería de npm de 40 dependencias solo para hacer una validación de 5 líneas.

> **Si algo falla:**
> - **¿Cómo reducir costes de observabilidad?** Muestrea el 100 % de errores y peticiones lentas, y solo un porcentaje pequeño (ej. 5 %) de peticiones sanas rápidas.

> **Dudas frecuentes:**
> - *¿Qué herramienta escanea imágenes Docker?* `trivy image aurora/node-catalogo:1.0.0`.

#### Ejercicio verificable 3
¿Por qué en CI y Docker debes ejecutar `npm ci` en lugar de `npm install`?

**Respuesta esperada:** Porque npm ci instala las versiones exactas bloqueadas en package-lock.json de forma determinista y sin modificarlo

</details>

> **Hacia dónde vamos:** Ya tienes listo *ADR versionado, definición de SLOs y runbook operativo para la ruta Node de aurora-ms* dentro de `~/labs/node-microservices/aurora-node-ms`. En el [Módulo 15: Capstone Node](/curso/node-microservices/15) continuaremos sobre estos mismos archivos para avanzar a **Ruta Node · Proyecto final: capstone microservicios Node/TypeScript**.
