# Módulo 6: Continuous Profiling, Chaos Engineering y Game Days

> **Tu punto de partida real:** Ya correlacionas métricas, logs y trazas (`MELT`). Sin embargo, cuando una traza muestra que el span interno `"procesar_calculo"` tardó 1.8 segundos de pura CPU dentro de un único servicio, las trazas no te dicen qué línea o función exacta dentro del código consumió esa CPU o asignó gigabytes de memoria. Aquí incorporas la cuarta dimensión (**Continuous Profiling con Flamegraphs / Pyroscope**), aprendes **Chaos Engineering** controlado para probar hipótesis bajo fallos reales, y diriges **Game Days** con postmortems *blameless*.

> **De dónde venimos:** En el [Módulo 5: Tail Sampling y MELT](/curso/observabilidad/5) cerraste *Pipeline MELT unificado con Tail Sampling selectivo, Exemplars activos y logs con trace_id*. Ahora abres `~/labs/observabilidad/m6` dentro del proyecto **Operar Tienda Aurora con SLO** para dar el siguiente paso lógico: **Continuous Profiling, Chaos Engineering y Game Days**.

## Aprende construyendo

### Tema 1: Perfiles continuos (CPU/memoria) y Flamegraphs con Pyroscope · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué aporta **Continuous Profiling** (pila de llamadas por función en producción con sobrecarga `< 1–2 %`) frente al profiling puntual local;
- leer e interpretar correctamente un **Flamegraph** distinguiendo el significado del **eje X**, el **eje Y**, el ancho total (*Total Time*) y el borde superior plano (*Self Time*);
- localizar fugas o cuellos de botella reales integrando **Grafana Pyroscope** junto a trazas (**Span Profiles**).

> **Antes de seguir:** Crear un perfil de rendimiento solo cuando el servidor ya está en `OOMKilled` o en tu portátil vacío suele llegar demasiado tarde; el **Continuous Profiling** muestrea continuamente la pila de ejecución en producción de forma segura y ultraligera.

> **Problema real:** Un microservicio de reportes consume el 95 % de la CPU de 8 réplicas en producción y las trazas únicamente muestran un único span largo `POST /reportes (2.4s)` sin ninguna llamada externa lenta a base de datos. En tu portátil con 10 registros responde en 8 ms y no logras reproducirlo.

> **Modelo mental:** Un **Flamegraph** es un mapa de **quién estaba en la CPU (o asignando RAM)** durante un intervalo, donde mucha gente confunde el significado de los ejes:
> - **Eje Y (vertical, de abajo hacia arriba):** Es la **profundidad de la pila de llamadas (*stack trace*)**: abajo está `main()`, encima `handleRequest()`, encima `parseJSON()`, hasta llegar arriba a la función hoja ejecutándose.
> - **Eje X (horizontal, ordenado alfabéticamente — NO es tiempo cronológico!):** El **ancho** de cada rectángulo representa qué **porcentaje total de muestras (CPU o memoria)** pasó el programa dentro de esa función y sus hijas.
> - Para encontrar al verdadero culpable, busca **mesetas anchas en la parte superior** (*Self Time* alto): una función ancha que no tiene nada más ancho encima es la que está quemando CPU ella misma (como un `regex` catastrófico o una copia de buffer innecesaria).

#### Cómo funciona

```mermaid
flowchart LR
  App["App en Producción (Agente eBPF o SDK Pyroscope, < 2% overhead)"] -->|"Envía perfiles cada 10s"| Pyro["Grafana Pyroscope"]
  Pyro -->|"Dibuja Flamegraph CPU / Alloc Bytes"| Graf["Grafana Explore (Flamegraph)"]
  Tempo["Traza lenta en Tempo"] -.->|"Span Profile link"| Pyro
```

1. **Bajo impacto (`eBPF` o sampling periódico):** Muestrea cientos de veces por segundo qué funciones están en la pila en vez de instrumentar cada llamada (que sería lentísimo), manteniendo el overhead por debajo del `1–2 %`.
2. **Diff Flamegraph (Comparar versiones):** En Pyroscope comparas el Flamegraph de ayer (`v1.4`) contra el de hoy (`v1.5`) superpuestos en rojo/verde para ver de golpe qué función nueva pasó de `2 %` a `35 %` de CPU tras el último deploy.
3. **Span Profiles (`MELT + P`):** Al unir OpenTelemetry con Pyroscope, cada span lento en Tempo muestra directamente su mini-flamegraph de exactamente esos milisegundos.

#### Glosario del tema
- **Continuous Profiling:** Recolección continua y de bajo impacto de perfiles de CPU, asignaciones de memoria, goroutines o bloqueos en entornos de producción reales.
- **Flamegraph:** Visualización jerárquica de pilas de llamadas donde el eje vertical indica profundidad del stack y el ancho horizontal de cada barra representa la proporción de tiempo de CPU o memoria consumida (nunca orden temporal).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m6` · Archivo/entorno terminal en `~/labs/observabilidad/m6` · Estado previo: arrancas limpio en `~/labs/observabilidad/m6` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/obs-lab-m6/profiling && cd ~/obs-lab-m6/profiling`.

Genera un formato estándar de perfil colapsado (*folded stacks*, el formato universal de Brendan Gregg que ingieren Flamegraphs y Pyroscope) y analízalo calculando *Total Time* frente a *Self Time* en terminal:

```bash
mkdir -p ~/obs-lab-m6/profiling && cd ~/obs-lab-m6/profiling
cat <<'EOF' > cpu-folded.txt
main;router;handlerPagos;validarRegexCatastrofica 720
main;router;handlerPagos;serializarJson 140
main;router;handlerPagos;dbQuery;esperarSocket 40
main;router;handlerSalud 10
EOF

cat <<'EOF' > analizar-flame.mjs
import fs from 'node:fs';

const lines = fs.readFileSync('cpu-folded.txt', 'utf8').trim().split('\n');
let totalSamples = 0;
const selfTime = {};
const totalTime = {};

for (const line of lines) {
  const [stackStr, countStr] = line.split(' ');
  const count = Number(countStr);
  const frames = stackStr.split(';');
  totalSamples += count;

  // La función hoja (última del stack) consume directamente la CPU (Self Time)
  const leaf = frames[frames.length - 1];
  selfTime[leaf] = (selfTime[leaf] || 0) + count;

  // Todas las funciones en la pila acumulan Total Time
  for (const fn of new Set(frames)) {
    totalTime[fn] = (totalTime[fn] || 0) + count;
  }
}

console.log(`Total de muestras CPU: ${totalSamples}`);
console.log('Top funciones por SELF TIME (culpables directos en la cima del Flamegraph):');
Object.entries(selfTime)
  .sort((a, b) => b[1] - a[1])
  .forEach(([fn, c]) => console.log(`  ${fn}: ${((c / totalSamples) * 100).toFixed(1)}% (${c} muestras)`));
EOF

node analizar-flame.mjs
```

> **Salida esperada:** Identifica de inmediato que `handlerPagos` tiene alto *Total Time* (`98.9 %`), pero la verdadera culpable con meseta ancha arriba (*Self Time*) es **`validarRegexCatastrofica` (`79.1 %`)**, no la base de datos (`4.4 %`).

> **Trampa común:** Leer un Flamegraph de izquierda a derecha pensando que la barra de la izquierda ocurrió a las 12:00 y la de la derecha a las 12:05: el **eje X no es tiempo**, los bloques en cada nivel suelen ordenarse alfabéticamente para poder agrupar y sumar pilas iguales; solo importa su **anchura relativa**.

> **Si algo falla:**
> - **El Flamegraph en producción muestra únicamente direcciones hexadecimales `[0x7ff9a210]` en lugar de nombres de funciones (Go/Rust/C++):** Compilaste el binario eliminando todas las tablas de símbolos (`strip`) sin conservar símbolos de depuración o sin subir los símbolos al servidor de profiling.

> **Dudas frecuentes:**
> - *¿Qué tipos de perfil existen además de CPU?* **Memory Allocations / Heap** (para descubrir quién crea millones de objetos temporales presionando al Garbage Collector), **Mutex/Lock contention** y **Goroutines / Threads**.

#### Ejercicio verificable 1
Al analizar un Flamegraph de CPU, ¿qué representa la **anchura horizontal** de una barra y cómo distingues la función que realmente consume CPU propia frente a una función intermedia que solo llama a otras?

**Respuesta esperada:** La anchura representa el porcentaje de muestras (CPU/recursos) en esa función y sus hijas; la culpable directa tiene una meseta ancha libre en su borde superior (alto Self Time) sin hijas anchas encima
</details>

### Tema 2: Chaos Engineering controlado: hipótesis, estado estable y blast radius · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar el método científico detrás de **Chaos Engineering** (no es "romper cosas al azar", sino validar una hipótesis sobre cómo resiste el sistema);
- definir **estado estable (*steady state*)**, **radio de impacto acotado (*blast radius*)** y **condición de aborto inmediata** antes de inyectar un fallo;
- diseñar experimentos seguros en local/staging o producción controlada (latencia de red, caída de una réplica, fallo de dependencia no crítica).

> **Antes de seguir:** Que tus diagramas de arquitectura tengan flechas de "alta disponibilidad", "circuit breaker" y "timeout 2s" en un PDF no significa que funcionen el día que falle un nodo de Redis real a las 4 de la mañana.

> **Problema real:** Un equipo configura un timeout de 500 ms y un respaldo en caché para su servicio de recomendaciones pensando que si cae Redis la página de producto seguirá cargando. Seis meses después, Redis sufre una degradación silenciosa (paquetes colgados): descubren que el cliente Redis no tenía timeout de conexión configurado y toda la tienda online queda caída por una recomendación secundaria.

> **Modelo mental:** **Chaos Engineering** es una **vacuna controlada en laboratorio o clínica supervisada**, nunca incendiar el edificio sin extintores:
> 1. **Define el Estado Estable:** Mide primero que el sistema está sano (`p95 < 200ms` y `error_rate < 0.5%`).
> 2. **Formula una Hipótesis:** *"Si matamos 1 de las 3 réplicas de `inventario`, o inyectamos `2s` de latencia hacia `recomendaciones`, la tienda sigue sirviendo el `100 %` de compras con `p95 < 300ms`"*.
> 3. **Acota el Blast Radius + Botón de Pánico:** Aplica el fallo solo en `staging` (o sobre el `1 %` de tráfico / 1 único Pod etiquetado) con un script de aborto automático si las métricas reales caen fuera de umbral.

#### Cómo funciona

```mermaid
flowchart LR
  SS["1. Mide Estado Estable (p95, error_rate)"] --> Hyp["2. Hipótesis de resiliencia"]
  Hyp --> Inj["3. Inyecta fallo acotado (blast radius mínimo)"]
  Inj --> Check{"¿Estado estable intacto?"}
  Check -->|"Sí"| Valid["Resiliencia demostrada"]
  Check -->|"No -> Abort inmediato!"| Fix["Debilidad encontrada a tiempo -> Corregir timeout/fallback"]
```

1. **No empieces inyectando caos en producción a ciegas:** Si todavía sabes que caer un Pod tumba el servicio porque no tienes réplicas ni probes, corrige primero lo obvio antes de hacer un experimento.
2. **Herramientas reales en Kubernetes:** Proyectos como **Chaos Mesh** o **LitmusChaos** inyectan pérdida de paquetes, latencia HTTP, estrés de CPU o borrado de un único Pod mediante manifiestos declarativos `PodChaos` / `NetworkChaos` con duración máxima (`duration: "2m"`).
3. **Duración fija + Abort automático:** Todo experimento debe incluir una expiración automática dura (`TTL`) para revertirse solo incluso si se pierde conectividad con el operador.

#### Glosario del tema
- **Chaos Engineering:** Disciplina empírica de experimentar sobre un sistema distribuido inyectando fallos controlados para verificar su resiliencia y descubrir debilidades ocultas antes de que ocurran incidentes reales.
- **Blast Radius en Caos:** Alcance máximo estricto (porcentaje de usuarios, un único Pod o Namespace aislado) que puede verse afectado durante un experimento controlado de fallos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m6` · Archivo/entorno `guardia-experimento.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/observabilidad/m6` · Ejecución: `mkdir -p ~/obs-lab-m6/chaos && cd ~/obs-lab-m6/chaos`.

Escribe la especificación estructurada de un experimento de Caos controlado (estilo `PodChaos` de Chaos Mesh + verificación automática de condición de aborto) demostrando acotamiento estricto de `blast radius` y duración expirante:

```bash
mkdir -p ~/obs-lab-m6/chaos && cd ~/obs-lab-m6/chaos
cat <<'EOF' > experimento-pod-kill.yaml
# Manifiesto declarativo estilo Chaos Mesh con blast radius acotado (1 solo Pod) y duración fija
apiVersion: chaos-mesh.org/v1alpha1
kind: PodChaos
metadata:
  name: probar-autoreparacion-inventario
  namespace: staging-chaos
spec:
  action: pod-kill
  mode: one # Blast radius estricto: exactamente 1 Pod aleatorio coincidente
  selector:
    namespaces:
      - staging-chaos
    labelSelectors:
      app: inventario-api
  duration: "60s"
EOF

cat <<'EOF' > guardia-experimento.mjs
// Simula verificación de estado estable durante un experimento de caos con aborto automático
const estadoEstable = { maxErrorRate: 0.01, maxP95Ms: 300 };
const telemetriaEnVivo = [
  { t: '00s (baseline)', errorRate: 0.002, p95: 110 },
  { t: '15s (post pod-kill)', errorRate: 0.004, p95: 190 },
  { t: '30s (recuperado)', errorRate: 0.002, p95: 115 },
];

for (const m of telemetriaEnVivo) {
  const viola = m.errorRate > estadoEstable.maxErrorRate || m.p95 > estadoEstable.maxP95Ms;
  console.log(`[${m.t}] error=${(m.errorRate*100).toFixed(2)}% p95=${m.p95}ms -> ${viola ? 'ABORTAR EXPERIMENTO' : 'ESTABLE'}`);
  if (viola) process.exit(1);
}
console.log('Hipotesis VALIDADA: la caida de 1 Pod no violo el estado estable.');
EOF

node guardia-experimento.mjs
```

> **Salida esperada:** `mode: one` limita el fallo exactamente a 1 único Pod dentro de `staging-chaos`, y `guardia-experimento.mjs` verifica el estado estable durante toda la ventana confirmando la hipótesis de resiliencia.

> **Trampa común:** Configurar `mode: all` en un experimento `PodChaos` en lugar de `mode: one` o `fixed-percent`: matas simultáneamente el 100 % de las réplicas de tu servicio convirtiendo un ensayo controlado en una caída total auto-infligida.

> **Si algo falla:**
> - **Al inyectar latencia de red en un experimento, se pierde también el tráfico de métricas o salud del propio clúster:** Excluye siempre las interfaces/puertos del plano de control y `metrics` (`--exclude-port 9090`) o aplica la regla únicamente sobre la ruta hacia la dependencia objetivo.

> **Dudas frecuentes:**
> - *¿Qué pasa si el experimento SÍ rompe el estado estable?* ¡Éxito del experimento! Acabas de descubrir un fallo grave de configuración (por ejemplo un `PDB` faltante o una `readinessProbe` lenta) a las 11 de la mañana con todo el equipo mirando, en vez de descubrirlo a las 3 AM del domingo.

#### Ejercicio verificable 2
Antes de ejecutar cualquier experimento de Chaos Engineering, ¿qué tres elementos debes dejar definidos y automatizados por escrito?

**Respuesta esperada:** El estado estable (métricas base), la hipótesis verificable y el blast radius acotado junto a la condición de aborto automático
</details>

### Tema 3: Game Days y redacción de Postmortems blameless con acciones reales · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- organizar un **Game Day** (simulacro programado en equipo donde se ejecuta un incidente realista siguiendo runbooks y tableros);
- redactar un **Postmortem *blameless* (sin culpas)** que investiga fallos de diseño y procesos en lugar de señalar personas;
- convertir hallazgos de incidentes en **acciones correctivas concretas, priorizadas y verificables** evitando promesas vagas como *"tener más cuidado"*.

> **Antes de seguir:** Las mejores herramientas de monitoreo fallan el día de la crisis si el equipo humano nunca ha practicado qué tablero abrir, quién coordina la comunicación y cómo se redacta un aprendizaje sin cacería de brujas.

> **Problema real:** Un desarrollador ejecuta un cambio que tira producción 40 minutos. En la reunión posterior la gerencia pregunta *"¿quién fue y por qué no revisó mejor?"* y cierran el informe diciendo *"el ingeniero X olvidó comprobar la variable; se le recuerda tener más atención"*. Meses después un ingeniero nuevo comete exactamente el mismo error porque nunca nadie añadió una regla automática ni una validación en CI que lo impidiera.

> **Modelo mental:**
> - Un **Game Day** es un **simulacro de incendio avisado** en horario de oficina: todo el equipo sabe el día (por ejemplo jueves 10:00–11:30), se inyecta un fallo realista sorpresa para los participantes (o conocido), se mide cuánto tardan en detectar la alerta, diagnosticar usando MELT+P y mitigar, descubriendo runbooks desactualizados o permisos rotos sin estrés nocturno.
> - Un **Postmortem *blameless*** parte de una premisa psicológica clave: **las personas actúan de buena fe con la información que tenían en ese momento; si un humano pudo tumbar producción con un clic, el fallo está en el sistema que permitió ese clic sin barreras**.

#### Cómo funciona

```mermaid
flowchart LR
  GD["Game Day / Incidente real"] --> TL["1. Línea temporal exacta (UTC): detección -> diagnóstico -> mitigación"]
  TL --> Impact["2. Impacto cuantificado (usuarios, duración, Error Budget)"]
  Impact --> FiveWhys["3. Causas sistémicas (sin señalar culpables)"]
  FiveWhys --> Actions["4. Acciones reales con responsable y fecha (CI gate / alarma / timeout)"]
```

1. **Estructura fija de Postmortem útil:** Resumen ejecutivo, Impacto medible, Línea temporal exacta en UTC (cuándo empezó el fallo, cuándo saltó la alerta, cuándo se mitigó), Qué funcionó bien, Qué falló, y **Tabla de Acciones** (`P0/P1`, dueño, ticket real).
2. **Prohibido "tener más cuidado":** Si una acción correctiva dice *"prestar más atención al revisar PRs"*, es una acción inútil; sustitúyela por *"añadir regla OPA en CI bloqueando cambios sin etiqueta X antes del viernes"*.
3. **Cierre del ciclo con el equipo:** Comparte el documento brevemente en una sesión semanal para que otros equipos aprendan y adopten los mismos controles preventivos en sus servicios.

#### Glosario del tema
- **Game Day:** Simulacro planificado de fallo o incidente en un entorno controlado para entrenar la respuesta operativa del equipo, validar alertas, probar runbooks y medir el MTTR real.
- **Postmortem *blameless*:** Análisis retrospectivo tras un incidente o Game Day enfocado exclusivamente en mejorar barreras técnicas, procesos y observabilidad, evitando culpabilizar a individuos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m6` · Archivo/entorno terminal en `~/labs/observabilidad/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/observabilidad/m6` · Ejecución: `cd ~/obs-lab-m6/chaos`.

Redacta una plantilla verificable de Postmortem *blameless* tras un Game Day completo (con tiempos reales de detección y mitigación en UTC y acciones sistémicas concretas con dueño):

```bash
cd ~/obs-lab-m6/chaos
cat <<'EOF' > postmortem-gameday-01.md
# Postmortem Blameless — Game Day #01: Degradación caché Redis

- **Fecha:** 2026-10-15 | **Duración impacto:** 11 min (10:14–10:25 UTC) | **Severidad:** SEV-2 (simulado)
- **Resumen:** Al inyectar pérdida de paquetes del 100 % hacia Redis en `staging`, la API de catálogo agotó el pool de hilos en 90 segundos porque el cliente Redis carecía de timeout explícito, elevando `p99` a 6.2 s.

## Línea temporal (UTC)
- `10:12` — Inicio experimento Chaos (`NetworkChaos` aislando Redis).
- `10:14` — Alerta Burn Rate dispara en Grafana/Alertmanager -> Equipo inicia diagnóstico.
- `10:17` — Traza Tempo + Flamegraph muestran hilos bloqueados esperando socket Redis sin timeout.
- `10:23` — Se detiene experimento y se activa fallback en memoria local.
- `10:25` — Estado estable restaurado (`p95 = 95 ms`, `0 %` errores).

## Análisis sistémico (sin culpas)
- El cliente Redis usaba el timeout infinito por defecto de la librería.
- No existía prueba automatizada en CI simulando caída de Redis con `fallback`.

## Acciones correctivas concretas
1. **[P0]** Configurar `connectTimeout: 250ms` y `commandTimeout: 300ms` más *circuit breaker* hacia catálogo en caché local (Responsable: Equipo API, Ticket: `PLAT-412`).
2. **[P1]** Añadir test de integración en CI verificando respuesta `200 OK` cuando Redis está caído (Responsable: QA/Platform, Ticket: `PLAT-413`).
EOF

grep -nE "^#|^##|^\- \*\*|\*\*\[P[01]\]\*\*" postmortem-gameday-01.md
```

> **Salida esperada:** Muestra una plantilla completa y profesional con tiempos UTC medibles (`detección en 2m`, `mitigación en 11m`), impacto cuantificado y acciones técnicas verificables con prioridad y ticket en lugar de reproches personales.

> **Trampa común:** Dejar las acciones `P0/P1` del postmortem anotadas solo en un documento olvidado en Confluence o Wiki donde nadie vuelve a abrirlo: cada acción del postmortem debe quedar enlazada a un ticket real en el tablero del sprint siguiente hasta completarse.

> **Si algo falla:**
> - **Al lanzar un Game Day descubres que la alerta llegó 12 minutos tarde o a un canal que nadie mira:** Eso es justamente una de las victorias más valiosas de un Game Day; corrige el enrutamiento en Alertmanager y reduce ventanas de evaluación si es necesario.

> **Dudas frecuentes:**
> - *¿Cuánto tiempo máximo tras un incidente real debería redactarse el postmortem?* Conviene redactar el borrador dentro de las primeras **24–48 horas** mientras la línea temporal, gráficos y recuerdos del equipo están frescos.

#### Ejercicio verificable 3
Si tras un incidente en producción el borrador de postmortem propone como acción correctiva *"pedir a los desarrolladores que revisen con más cuidado antes de desplegar los viernes"*, ¿por qué viola el principio de postmortem *blameless* y mejora sistémica?

**Respuesta esperada:** Porque culpa al factor humano en lugar de corregir el sistema añadiendo barreras técnicas automatizadas (gates en CI, pruebas o bloqueos de despliegue)
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo consolidando las prácticas SRE avanzadas:
1. Analizaste pilas colapsadas (`node analizar-flame.mjs`) diferenciando *Total Time* frente a *Self Time* en Flamegraphs.
2. Estructuraste un experimento de caos acotado (`mode: one`, `duration: 60s`) validado por estado estable y condición de aborto automático.
3. Redactaste un postmortem *blameless* con línea temporal UTC e ítems de acción técnicos verificables.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Diseño de experimento Game Day con condiciones de aborto, análisis Flamegraph y postmortem blameless* en `~/labs/observabilidad/m6`. En el [Módulo 7: SLO, Alertas y Runbooks](/curso/observabilidad/7) tomarás exactamente esta base para construir **SLO/SLI, error budgets, alertas sin fatiga, runbooks y diagnóstico unificado**.
