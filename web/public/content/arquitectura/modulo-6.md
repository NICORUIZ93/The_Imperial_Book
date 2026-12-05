# Módulo 6: Consistencia distribuida, CAP/PACELC, consenso y observabilidad

> **Tu punto de partida real:** Ya sabes comunicar servicios y hacerlos idempotentes. Ahora entras en el terreno donde la física y la red imponen reglas inquebrantables: el teorema **CAP y PACELC**, la dificultad del **tiempo y el consenso** sin split-brain, y cómo gobernar la fiabilidad operativa mediante **SLIs, SLOs y Error Budgets**.

> **De dónde venimos:** En el [Módulo 5: REST, gRPC e idempotencia](/curso/arquitectura/5) cerraste *Tabla de decisión comunicacional y endpoint idempotente probado contra reintentos concurrentes*. Ahora abres `~/labs/arquitectura/m6` dentro del proyecto **Arquitectura de Tienda Aurora** para dar el siguiente paso lógico: **Consistencia distribuida, CAP/PACELC, consenso y observabilidad**.

## Aprende construyendo

### Tema 1: Teorema CAP y PACELC: elegir entre consistencia y disponibilidad ante particiones de red · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- enunciar correctamente el **Teorema CAP** sin caer en mitos simplistas («elige 2 de 3» es falso);
- completar el análisis con **PACELC**, explicando qué decide un sistema **cuando no hay particiones de red**;
- clasificar casos de negocio concretos en **CP** (consistencia ante partición) frente a **AP** (disponibilidad ante partición).

> **Antes de seguir:** En una red distribuida real las particiones de red (**P**) van a ocurrir tarde o temprano: no puedes «renunciar a P». La única decisión real en CAP aparece *cuando* la red entre dos nodos se corta.

> **Problema real:** Un equipo afirma «nuestra base de datos es CA» y se sorprende cuando un corte de fibra entre dos zonas de disponibilidad congela toda la aplicación o deja que ambos lados vendan el último asiento del avión dos veces.

> **Modelo mental:** Imagina dos sucursales bancarias conectadas por teléfono que venden el mismo boleto único. De pronto se corta la línea telefónica (**Partición P**). Tienes solo dos opciones:
> - **CP (Consistencia):** Dejas de vender boletos en la sucursal aislada hasta que vuelva el teléfono (sacrificas **Disponibilidad A** para no vender doble).
> - **AP (Disponibilidad):** Sigues vendiendo en ambas sucursales asumiendo que luego tocará resolver el conflicto (sacrificas **Consistencia C** inmediata).
> Y **PACELC** añade la pregunta que falta en días normales sin cortes (**Else**): ¿prefieres baja **Latencia (L)** respondiendo rápido desde un nodo local aunque tenga cierto retraso, o **Consistencia (C)** fuerte esperando a replicar síncronamente a otros nodos?

#### Cómo funciona

```mermaid
flowchart LR
  Sys["Sistema Distribuido (PACELC)"] -->|"Si hay Partición (P)"| PChoice{"¿Elegir A o C?"}
  PChoice -->|"CP (ej. Inventario único / Consenso)"| CP["Rechaza escritura en minoría"]
  PChoice -->|"AP (ej. Carrito / Feed)"| AP["Acepta y reconcilia luego"]
  Sys -->|"Si NO hay Partición (Else)"| EChoice{"¿Elegir L o C?"}
  EChoice -->|"EL (Latencia)"| EL["Replicación asíncrona rápida"]
  EChoice -->|"EC (Consistencia)"| EC["Replicación por quórum síncrono"]
```

1. **Por qué «CA» no existe en redes distribuidas:** Un sistema de un solo nodo no es distribuido; en cuanto replicas datos por red, las particiones ocurren y solo eliges entre **CP** y **AP**.
2. **Decisiones por caso de uso, no para toda la empresa:** En un mismo e-commerce, el **stock y pagos** suelen ser **CP**, mientras el **catálogo, vistas y carrito** suelen ser **AP/EL** para responder rápido siempre.
3. **Resolución de conflictos en AP:** Cuando permites escrituras divergentes durante una partición, necesitas estrategia explícita al reconectar (*Last-Write-Wins* por vector de versiones, *CRDTs* o resolución por lógica de negocio).

#### Glosario del tema
- **Teorema CAP:** Principio según el cual, ante una partición de red (`P`), un almacén distribuido debe elegir entre garantizar consistencia linealizable (`C`) o disponibilidad total (`A`).
- **PACELC:** Extensión del teorema CAP que establece: ante Partición (`P`) se elige `A` o `C`; de lo contrario (`E`, operación normal), se elige entre Latencia (`L`) o Consistencia (`C`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m6` · Archivo/entorno terminal en `~/labs/arquitectura/m6` · Estado previo: arrancas limpio en `~/labs/arquitectura/m6` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Implementa en Python una simulación de quórum distribuidor (`N`, `W`, `R`) que demuestra cómo exigir `W + R > N` garantiza consistencia fuerte (estilo EC/CP) mientras `W = 1, R = 1` prioriza latencia/disponibilidad (EL/AP) exponiendo lecturas obsoletas:

```bash
python3 - << 'EOF'
nodos = [{"v": 0, "val": "inicial"} for _ in range(3)] # N = 3 réplicas

def escribir(valor, W):
    nueva_v = max(n["v"] for n in nodos) + 1
    for i in range(W):
        nodos[i] = {"v": nueva_v, "val": valor}

def leer(R, indices_leidos):
    muestra = [nodos[i] for i in indices_leidos[:R]]
    mas_reciente = max(muestra, key=lambda x: x["v"])
    return mas_reciente

# Caso 1: W=1, R=1 (W+R <= N) -> Rápido pero arriesga lectura obsoleta
escribir("precio_v2", W=1)
print("Lectura en nodo 2 con W=1, R=1 (obsoleto!):", leer(1, [2]))

# Caso 2: Quórum estricto W=2, R=2 (W+R > N=3) -> Siempre intersecta al menos 1 nodo actualizado
escribir("precio_v3", W=2)
print("Lectura con quórum W=2, R=2 (en nodos 1 y 2):", leer(2, [1, 2]))
EOF
```

> **Salida esperada:** Con `W=1, R=1` leer del nodo 2 devuelve el valor obsoleto `inicial`; con quórum `W=2, R=2` (`2 + 2 > 3`), cualquier par de nodos consultados (`[1, 2]`) contiene al menos un nodo actualizado y devuelve `precio_v3`.

> **Trampa común:** Asumir que «Consistencia Eventual» significa que los datos mágicamente se arreglan solos sin código: si dos nodos modificaron el saldo a la vez sin quórum ni CRDT, *Last-Write-Wins* puede borrar silenciosamente un pago legítimo.

> **Si algo falla:**
> - **Aumentar `W` y `R` eleva demasiado la latencia:** Aplica quórum estricto únicamente en operaciones financieras o de inventario crítico; sirve lecturas de catálogo desde caché/réplicas locales.

> **Dudas frecuentes:**
> - *¿Si uso `W=2, R=2` en un clúster de 3 nodos y caen 2 nodos, qué ocurre?* El sistema rechaza la operación (comportamiento **CP**), protegiendo la consistencia al negarse a escribir o leer sin quórum.

#### Ejercicio verificable 1
En una base distribuida con `N = 5` réplicas y escrituras confirmadas por `W = 3` réplicas, ¿cuál es el valor mínimo de `R` (réplicas consultadas al leer) necesario para garantizar intersección con la última escritura (`W + R > N`)?

**Respuesta esperada:** 3|R = 3
</details>

### Tema 2: Tiempo lógico, elección de líder y por qué evitar bloqueos distribuidos (2PC) en web · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- demostrar por qué los **relojes físicos de pared (`Date.now()`) no sirven** para ordenar eventos entre máquinas distintas;
- aplicar **relojes lógicos de Lamport** para establecer orden causal sin relojes atómicos;
- explicar qué es **split-brain** en elección de líder y cómo lo resuelven **fencing tokens** más quórum (Raft/Paxos).

> **Antes de seguir:** Aunque todos tus servidores usen NTP, los relojes del sistema sufren desfases (*clock skew*) y saltos hacia atrás; confiar en timestamps físicos para resolver conflictos entre nodos corruptos provoca pérdida silenciosa de datos.

> **Problema real:** Dos nodos A y B creen ambos ser el líder del procesador de facturación tras una pausa de Garbage Collection (*stop-the-world*) de 10 segundos en A, y ambos modifican el mismo registro a la vez causando **split-brain**. O dos servidores usan `Date.now()` para decidir qué actualización ganó, y el reloj atrasado 400 ms del servidor B sobreescribe una cancelación más reciente.

> **Modelo mental:** Si dos árbitros en estadios distintos anotan la hora con relojes de pulsera mal calibrados, no puedes saber quién marcó primero. Un **reloj lógico de Lamport** funciona como pasar una pelota numerada: cada vez que un nodo hace algo sube su contador `+1`, y cuando envía un mensaje pega su número actual; quien recibe ese mensaje ajusta su contador a `max(mio, recibido) + 1`, garantizando que toda causa tiene número menor que su efecto. Y contra **split-brain**, un **Fencing Token** es un número de turno creciente entregado al líder: el almacenamiento rechaza cualquier escritura que llegue con un número de turno viejo.

#### Cómo funciona

```mermaid
flowchart LR
  Lock["Servicio Consenso (etcd / ZooKeeper / Raft)"] -->|"Emite Lease + Token #33"| L1["Líder Viejo (pausa GC -> Token #33)"]
  Lock -->|"Expira Lease -> Emite Token #34"| L2["Nuevo Líder (Token #34)"]
  L2 -->|"Escribe con Token #34 (OK)"| DB["Almacén verifica max_token"]
  L1 -.->|"Despierta e intenta escribir con Token #33 (Rechazado!)"| DB
```

1. **Relojes lógicos de Lamport:** Garantizan la propiedad causal `A -> B => L(A) < L(B)`, útiles para detectar causalidad aunque dos eventos concurrentes no relacionados puedan empatar.
2. **Consenso por mayoría (*Quorum*) frente a 2PC:** Protocolos modernos como **Raft** eligen un único líder si tiene mayoría (`N/2 + 1` votos), impidiendo que dos mitades partidas elijan dos líderes a la vez. En cambio, **2PC (*Two-Phase Commit*)** bloquea recursos esperando al coordinador y escala muy mal entre microservicios web.
3. **Fencing Tokens obligatorios:** Un simple *lock* con TTL en Redis (`SET NX PX`) **no evita split-brain** si un worker lento despierta tras expirar su TTL; el almacenamiento destino debe validar un token monótono creciente (*fencing token*).

#### Glosario del tema
- **Split-Brain:** Situación grave en la que dos nodos aislados creen simultáneamente ser el único líder activo y escriben cambios incompatibles.
- **Fencing Token:** Entero estrictamente creciente otorgado junto a un arrendamiento (*lease*) de liderazgo que permite al almacenamiento rechazar escrituras tardías de líderes expirados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m6` · Archivo/entorno terminal en `~/labs/arquitectura/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/arquitectura/m6` · Ejecución: `node - << 'EOF'`.

Implementa en Node.js la simulación de un **Reloj Lógico de Lamport** entre dos procesos y un almacenamiento protegido por **Fencing Token** rechazando a un líder viejo tras una pausa:

```bash
node - << 'EOF'
// 1. Reloj de Lamport
let lamportA = 0, lamportB = 0;
lamportA += 1; // Evento local en A -> t=1
const msgA = { ts: lamportA, dato: 'Orden creada' };
lamportB = Math.max(lamportB, msgA.ts) + 1; // B recibe msg -> t=2
console.log('Orden causal Lamport: A=', msgA.ts, '-> B=', lamportB);

// 2. Almacén protegido con Fencing Token contra split-brain
let ultimoToken = 0;
function escribirConFencing(lider, token, valor) {
  if (token < ultimoToken) {
    return `RECHAZADO ${lider} (token ${token} < vigente ${ultimoToken})`;
  }
  ultimoToken = token;
  return `ACEPTADO ${lider} (token ${token}): ${valor}`;
}

console.log(escribirConFencing('Líder-Nuevo', 34, 'Saldo=500'));
console.log(escribirConFencing('Líder-Viejo-GC', 33, 'Saldo=0'));
EOF
```

> **Salida esperada:** Muestra orden causal estricto `A=1 -> B=2` y cómo el almacén acepta al líder nuevo (`token 34`) y rechaza la escritura zombi del líder viejo (`RECHAZADO Líder-Viejo-GC (token 33 < vigente 34)`).

> **Trampa común:** Implementar exclusión mutua distribuida usando únicamente `Redis SET lock true NX EX 10` sin *fencing token*: si el worker que tomó el lock sufre una pausa de red de 12 segundos, otro worker toma el lock y ambos escriben en la base de datos al mismo tiempo.

> **Si algo falla:**
> - **Tienes un clúster de consenso (Raft/etcd) con 2 nodos:** Un clúster de 2 nodos es **peor** que 1 nodo en disponibilidad, porque si cae 1 nodo el otro no tiene mayoría (`2/2 + 1 = 2` votos). Usa siempre números impares (`3` o `5` nodos).

> **Dudas frecuentes:**
> - *¿Cuándo usar 2PC entonces?* Únicamente en bases de datos distribuidas internas diseñadas específicamente para ello (como Spanner/CockroachDB sobre Raft) o XA dentro de una red corporativa muy controlada, casi nunca entre microservicios HTTP independientes.

#### Ejercicio verificable 2
¿Por qué un clúster de consenso tipo Raft requiere un número impar de nodos (ej. `3` o `5`) en lugar de `2` o `4`?

**Respuesta esperada:** Porque 3 nodos toleran 1 fallo manteniendo mayoría (2/3), igual que 4 nodos (que requieren 3/4), sin desperdiciar un nodo extra ni empatar votos
</details>

### Tema 3: Observabilidad arquitectónica: SLIs, SLOs, Error Budgets y trazas distribuidas W3C · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente **SLI** (métrica real medida), **SLO** (objetivo interno acordado) y **SLA** (contrato externo con penalización);
- calcular el **Error Budget** (presupuesto de fallo permitido) para arbitrar entre velocidad de entrega y estabilidad;
- conectar métricas, logs estructurados y trazas distribuidas (`traceparent`) por **causa** en lugar de por intuición.

> **Antes de seguir:** Buscar el 100 % de disponibilidad paraliza la innovación porque todo despliegue conlleva riesgo; los SLOs convierten la fiabilidad en un presupuesto medible compartido entre desarrollo y operación.

> **Problema real:** Producto exige «cero caídas nunca» mientras quiere desplegar 15 funcionalidades nuevas cada semana. Cuando ocurre un incidente menor de 10 minutos, se prohíben los despliegues manualmente durante un mes por pánico sin datos objetivos.

> **Modelo mental:** El **SLI** es el velocímetro del coche (ej. «% de peticiones respondidas bien en < 200 ms»). El **SLO** es tu meta de conducción («mantener >= 99,9 % en ventanas de 30 días»). La diferencia hasta el 100 % (`0,1 % = 43,2 minutos` al mes) es tu **Error Budget**: dinero en tu cartera para gastar conscientemente en despliegues rápidos y experimentos. Si ya gastaste todo tu presupuesto este mes, frenas nuevas features y dedicas el sprint exclusivamente a estabilidad.

#### Cómo funciona

```mermaid
flowchart LR
  M["SLI Medido (ej. 99.94% éxitos)"] --> SLO{"SLO Meta: 99.9% (Budget: 43.2 min)"}
  SLO -->|"Budget restante > 0"| Fast["Despliegues continuos y experimentos permitidos"]
  SLO -->|"Budget agotado (0%)"| Freeze["Congelar features -> Priorizar fiabilidad y tests"]
```

1. **Buenos SLIs desde la perspectiva del usuario:** Mide proporción `eventos_buenos / eventos_totales` (disponibilidad real y latencia de respuestas vistas en el borde, no uso de CPU).
2. **SLO interno más estricto que el SLA:** Si tu contrato comercial (SLA) promete `99,5 %`, fija tu SLO interno en `99,9 %` para tener margen de reacción antes de pagar penalizaciones.
3. **Los 3 pilares correlacionados:** Toda traza lleva `traceId` en cabecera W3C `traceparent`; los logs estructurados incluyen ese `traceId` y las métricas exponen dimensiones acotadas (sin alta cardinalidad como `userId` dentro de etiquetas Prometheus).

#### Glosario del tema
- **SLI / SLO:** *Service Level Indicator* (medición cuantitativa real del comportamiento del servicio) y *Service Level Objective* (valor objetivo que el SLI debe cumplir en una ventana temporal).
- **Error Budget:** Margen de error o indisponibilidad tolerable (`100% - SLO`) que equilibra objetivamente la velocidad de entrega de producto con la estabilidad operativa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m6` · Archivo/entorno terminal en `~/labs/arquitectura/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/arquitectura/m6` · Ejecución: `python3 - << 'EOF'`.

Calcula en Python un tablero automático de **Error Budget** sobre una ventana de 30 días (43.200 minutos) y decide automáticamente si el equipo puede desplegar nuevas funcionalidades o debe priorizar estabilidad:

```bash
python3 - << 'EOF'
def evaluar_error_budget(slo_objetivo, total_peticiones, peticiones_fallidas, dias=30):
    presupuesto_tasa = 1.0 - slo_objetivo
    errores_permitidos = total_peticiones * presupuesto_tasa
    budget_restante_pct = max(0.0, (errores_permitidos - peticiones_fallidas) / errores_permitidos * 100)
    minutos_permitidos = dias * 24 * 60 * presupuesto_tasa
    politica = "APROBADO: Despliegue continuo normal" if budget_restante_pct > 0 else "BLOQUEADO: Congelar features, solo estabilidad"
    return {
        "slo": f"{slo_objetivo*100:.2f}%",
        "minutos_caida_mes": round(minutos_permitidos, 1),
        "errores_permitidos": int(errores_permitidos),
        "budget_restante_pct": round(budget_restante_pct, 1),
        "politica": politica,
    }

print("Mes saludable:", evaluar_error_budget(0.999, 1_000_000, 350))
print("Mes saturado: ", evaluar_error_budget(0.999, 1_000_000, 1_200))
EOF
```

> **Salida esperada:** Con `350` errores de `1.000.000` (budget de `1.000` errores) queda `65.0%` de presupuesto y se aprueban despliegues; con `1.200` errores el presupuesto llega a `0.0%` y se activa foco exclusivo en estabilidad.

> **Trampa común:** Meter `userId` o `requestId` dentro de las etiquetas (*labels*) de una métrica de Prometheus (`http_requests_total{user="..."}`): provoca explosión de cardinalidad y tumba por memoria el servidor de monitoreo. Los IDs individuales van en **logs y trazas**, no en etiquetas de métricas.

> **Si algo falla:**
> - **Las alertas despiertan al equipo de madrugada por picos de CPU de 30 segundos que no afectaron a ningún usuario:** Reemplaza alertas basadas en síntomas internos (CPU/RAM) por alertas basadas en **tasa de consumo (*burn rate*) del Error Budget** del SLO.

> **Dudas frecuentes:**
> - *¿El 100 % es un buen SLO?* Nunca; ni la red eléctrica ni los proveedores cloud garantizan 100 %. Un SLO realista permite mantenimiento, iteración y pruebas sin paralizar el negocio.

#### Ejercicio verificable 3
Si tu SLO mensual de disponibilidad es `99,9 %` sobre un mes de 30 días (`43.200` minutos), ¿cuántos minutos aproximados de Error Budget tienes en el mes?

**Respuesta esperada:** 43.2 minutos|43 minutos
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Evalúa la madurez distribuida de tu arquitectura verificando:
1. Que cada almacén/servicio tiene clasificado su comportamiento bajo **PACELC** (`CP` vs `AP` en partición, `EL` vs `EC` en normalidad).
2. Que ninguna coordinación crítica confía en relojes de pared físicos ni bloqueos sin *fencing token*.
3. Que tienes definidos **SLIs, SLOs y Error Budget** medidos desde la perspectiva real del usuario junto a `traceId` correlacionado.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Matriz PACELC de componentes críticos, reloj lógico simulado y tablero de SLOs con Error Budget* en `~/labs/arquitectura/m6`. En el [Módulo 7: ADRs, Resiliencia y Escala](/curso/arquitectura/7) tomarás exactamente esta base para construir **Arquitectura evolutiva, ADRs, resiliencia distribuida y trade-offs a escala**.
