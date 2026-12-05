# Módulo 7: Arquitectura evolutiva, ADRs, resiliencia distribuida y trade-offs a escala

> **Tu punto de partida real:** Llegas al nivel de arquitecto senior. Aquí combinas gobernanza ligera mediante **ADRs** y **Fitness Functions** automáticas, proteges la red contra fallos en cascada usando **Circuit Breaker**, **Bulkhead** y **Fallbacks**, y planificas migraciones sin paradas usando **Strangler Fig** y análisis honesto de **trade-offs a escala**.

> **De dónde venimos:** En el [Módulo 6: CAP, consenso y SLOs](/curso/arquitectura/6) cerraste *Matriz PACELC de componentes críticos, reloj lógico simulado y tablero de SLOs con Error Budget*. Ahora abres `~/labs/arquitectura/m7` dentro del proyecto **Arquitectura de Tienda Aurora** para dar el siguiente paso lógico: **Arquitectura evolutiva, ADRs, resiliencia distribuida y trade-offs a escala**.

## Aprende construyendo

### Tema 1: Architecture Decision Records (ADRs) y Fitness Functions automatizadas en el pipeline · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- redactar un **ADR (*Architecture Decision Record*)** corto, vivo y versionado en Git explicando **el porqué** y las alternativas descartadas;
- proteger decisiones clave mediante **Fitness Functions** automáticas que fallen en CI si alguien viola una regla arquitectónica;
- evitar documentos de arquitectura de 80 páginas que nadie vuelve a abrir.

> **Antes de seguir:** Dentro de 18 meses nadie recordará por qué elegisteis PostgreSQL en vez de DynamoDB o por qué prohibisteis que `Facturación` importe clases de `Marketing`. Si esa decisión no queda registrada junto al código ni protegida en CI, tarde o temprano alguien la deshará por desconocimiento.

> **Problema real:** Un desarrollador nuevo ve una regla de separación modular en una wiki vieja desactualizada, no entiende su razón y conecta directamente dos módulos internos en un PR urgente. Seis meses después el sistema vuelve a ser una bola de lodo.

> **Modelo mental:** Un **ADR** es la entrada del diario de a bordo del capitán: en una página explica qué decisión se tomó, en qué contexto, qué otras dos opciones se descartaron y qué consecuencias (buenas y malas) aceptamos. Una **Fitness Function** es el detector de humo conectado a ese ADR en tu pipeline CI: si un PR rompe el límite modular, supera el presupuesto de latencia o introduce una dependencia circular, el build falla automáticamente en segundos.

#### Cómo funciona

```mermaid
flowchart LR
  Dec["Decisión: 'Módulos independientes + <150ms p95'"] --> ADR["ADR-004.md en Git (Contexto + Trade-offs)"]
  Dec --> Fit["Fitness Function en CI (test automático)"]
  PR["Nuevo Pull Request"] --> Fit
  Fit -->|"Viola frontera o umbral"| Fail["CI en rojo -> Regla protegida sin revisión manual constante"]
```

1. **Estructura mínima de un ADR:** Título con estado (`Aceptado`, `Superado por ADR-012`), **Contexto**, **Decisión**, **Alternativas consideradas** y **Consecuencias / Trade-offs**. Nunca borres ADRs viejos: márcalos como `Superado por...`.
2. **Fitness Functions continuas:** Pruebas automáticas que validan propiedades arquitectónicas: ausencia de ciclos de importación, aislamiento entre Contextos Delimitados, peso máximo de bundle frontend o tiempo de respuesta `p95` bajo carga sintética.
3. **Gobernanza sin burocracia:** En lugar de comités mensuales que aprueban diagramas, delega la verificación mecánica al CI y reserva las revisiones humanas para decisiones de alto costo de reversión.

#### Glosario del tema
- **ADR (Architecture Decision Record):** Documento breve versionado junto al código que captura una decisión arquitectónica significativa, su contexto y sus consecuencias.
- **Fitness Function:** Prueba automatizada ejecutada en CI/CD o monitoreo para medir objetivamente si el sistema mantiene una propiedad arquitectónica deseada conforme evoluciona.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m7` · Archivo/entorno terminal en `~/labs/arquitectura/m7` · Estado previo: arrancas limpio en `~/labs/arquitectura/m7` tras completar la preparación inicial del capítulo · Ejecución: `node - << 'EOF'`.

Ejecuta una **Fitness Function** real en Node.js que analice un grafo de dependencias entre módulos (`catalogo`, `pedidos`, `pagos`, `shared`) y falle el build si detecta dependencias circulares o cruces prohibidos:

```bash
node - << 'EOF'
const grafo = {
  pedidos: ['shared', 'catalogo'],
  catalogo: ['shared'],
  pagos: ['pedidos'], // Supongamos que ADR-003 prohíbe a pagos depender directo de pedidos
  shared: [],
};

// Fitness Function 1: sin ciclos (DFS)
function hayCiclo(nodo, visitados = new Set(), enPila = new Set()) {
  if (enPila.has(nodo)) return true;
  if (visitados.has(nodo)) return false;
  visitados.add(nodo); enPila.add(nodo);
  for (const dep of grafo[nodo] || []) {
    if (hayCiclo(dep, visitados, enPila)) return true;
  }
  enPila.delete(nodo);
  return false;
}

// Fitness Function 2: regla de ADR-003 (pagos no puede importar pedidos)
const violacionAdr = (grafo.pagos || []).includes('pedidos');
console.log('¿Dependencias circulares?:', Object.keys(grafo).some((n) => hayCiclo(n)));
console.log('¿Violación de ADR-003 (pagos -> pedidos)?:', violacionAdr);
EOF
```

> **Salida esperada:** Verifica ausencia de ciclos (`false`) y detecta exactamente la violación `true` de `ADR-003` (`pagos -> pedidos`), permitiendo bloquear el merge automáticamente en CI.

> **Trampa común:** Editar un ADR antiguo cambiando su texto cuando cambias de opinión años después: los ADRs son un historial inmutable de decisiones; si cambias de rumbo, crea un nuevo `ADR-015` indicando que reemplaza (`Supersedes`) al `ADR-003`.

> **Si algo falla:**
> - **Las Fitness Functions en CI son demasiado lentas o inestables:** Separa las estáticas rápidas (dependencias, tamaño, esquemas) para cada PR (< 5 segundos) y deja las dinámicas pesadas (pruebas de carga p95 con k6) para nightly o pre-producción.

> **Dudas frecuentes:**
> - *¿Para qué tipo de decisiones vale la pena escribir un ADR?* Para decisiones difíciles o costosas de revertir (motor de datos, protocolo de comunicación, límites de contextos, estrategia de autenticación), no para elegir el nombre de una variable o librería trivial.

#### Ejercicio verificable 1
¿Qué debes hacer con un `ADR-002` aprobado hace un año cuando el equipo decide tomar una nueva dirección arquitectónica distinta?

**Respuesta esperada:** Crear un nuevo ADR que lo reemplace marcando ADR-002 como superado sin borrar ni reescribir su historia
</details>

### Tema 2: Resiliencia distribuida: Circuit Breaker, Bulkhead, Timeouts acotados y Fallback elegante · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- implementar una máquina de estados **Circuit Breaker** (`CLOSED` -> `OPEN` -> `HALF_OPEN`);
- aislar piscinas de recursos (**Bulkhead**) para que una dependencia lenta no agote todo tu servidor;
- diseñar **Fallbacks** realistas sin esconder fallos críticos silenciosamente.

> **Antes de seguir:** Cuando una dependencia externa se vuelve muy lenta (responde en `15 segundos` en vez de `50 ms`), es mucho más peligrosa que si estuviera caída (`connection refused`), porque retiene tus hilos y conexiones abiertas hasta colapsar toda tu aplicación en cascada.

> **Problema real:** El servicio de recomendación de productos empieza a tardar 20 segundos por petición. Cada usuario que entra a la portada bloquea un worker/conexión de tu API durante 20 segundos esperando recomendaciones. En 90 segundos, todo tu sitio web (incluido el checkout y el login) queda caído por falta de conexiones.

> **Modelo mental:**
> - **Bulkhead (Mamparo estanco):** En un barco, el casco se divide en compartimentos cerrados: si se inunda el compartimento de «Recomendaciones» (máximo `5` peticiones simultáneas permitidas), el barco entero sigue flotando porque «Checkout» y «Login» tienen sus propios compartimentos intactos.
> - **Circuit Breaker (Disyuntor eléctrico):** Si el compartimento de Recomendaciones falla repetidamente, el interruptor salta a **`OPEN`**: durante los próximos 30 segundos ni siquiera intentas llamar por red y devuelves al instante un **Fallback** (`[]` o caché previa). Pasados 30s pasa a **`HALF_OPEN`** dejando pasar 1 o 2 pruebas para ver si ya se recuperó antes de volver a **`CLOSED`**.

#### Cómo funciona

```mermaid
stateDiagram-v2
  [*] --> CLOSED
  CLOSED --> OPEN: "Fallos consecutivos >= umbral"
  OPEN --> HALF_OPEN: "Expira cooldown (ej. 30s)"
  HALF_OPEN --> CLOSED: "Sonda de prueba exitosa"
  HALF_OPEN --> OPEN: "Sonda falla (reinicia cooldown)"
```

1. **Orden correcto de capas defensivas:** Envuelve en este orden: `Fallback` -> `Circuit Breaker` -> `Bulkhead` -> `Retry` -> `Timeout por intento`. Así el retry respeta el timeout, no satura el bulkhead ni golpea un circuito ya abierto.
2. **Bulkhead real:** Limita concurrencia máxima (semáforo/pool separado) por cada cliente externo distinto.
3. **Fallback honesto:** Usa fallbacks para datos no esenciales (recomendaciones por defecto, caché vencida tolerable); **nunca** devuelvas un «pago aprobado falso» como fallback si la pasarela de pagos está caída!

#### Glosario del tema
- **Circuit Breaker:** Patrón de resiliencia que monitorea fallos hacia una dependencia y abre temporalmente el circuito para fallar rápido sin esperar timeouts ni empeorar la caída del destino.
- **Bulkhead:** Patrón de aislamiento que asigna cuotas o pools de recursos independientes por dependencia para evitar que el fallo lento de una agote la capacidad total del sistema.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m7` · Archivo/entorno terminal en `~/labs/arquitectura/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/arquitectura/m7` · Ejecución: `node - << 'EOF'`.

Implementa en Node.js un **Circuit Breaker** completo (`CLOSED` / `OPEN` / `HALF_OPEN`) con Fallback y verifica la transición automática de estados:

```bash
node - << 'EOF'
class CircuitBreaker {
  constructor(umbralFallos = 2, cooldownMs = 100) {
    this.estado = 'CLOSED';
    this.fallos = 0;
    this.umbralFallos = umbralFallos;
    this.cooldownMs = cooldownMs;
    this.abiertoHasta = 0;
  }
  async ejecutar(fn, fallback) {
    if (this.estado === 'OPEN') {
      if (Date.now() < this.abiertoHasta) return { via: 'FALLBACK_OPEN', data: fallback() };
      this.estado = 'HALF_OPEN';
    }
    try {
      const data = await fn();
      this.fallos = 0;
      this.estado = 'CLOSED';
      return { via: 'OK', data };
    } catch {
      this.fallos += 1;
      if (this.estado === 'HALF_OPEN' || this.fallos >= this.umbralFallos) {
        this.estado = 'OPEN';
        this.abiertoHasta = Date.now() + this.cooldownMs;
      }
      return { via: 'FALLBACK_ERR', data: fallback() };
    }
  }
}

(async () => {
  const cb = new CircuitBreaker(2, 50);
  const falla = () => Promise.reject(new Error('503'));
  const ok = () => Promise.resolve('Recomendaciones frescas');
  const fb = () => ['Top general'];

  console.log('1:', await cb.ejecutar(falla, fb), cb.estado);
  console.log('2:', await cb.ejecutar(falla, fb), cb.estado); // Abre circuito
  console.log('3 (inmediata, sin llamar fn):', await cb.ejecutar(ok, fb), cb.estado);
  await new Promise((r) => setTimeout(r, 60));
  console.log('4 (tras cooldown, HALF_OPEN -> CLOSED):', await cb.ejecutar(ok, fb), cb.estado);
})();
EOF
```

> **Salida esperada:** Tras 2 fallos pasa a `OPEN`, la llamada 3 ni siquiera invoca `ok` y responde al instante con `FALLBACK_OPEN`, y tras `60 ms` prueba `ok` cerrando el circuito nuevamente a `CLOSED`.

> **Trampa común:** Compartir el mismo pool HTTP o el mismo Circuit Breaker para todos los clientes/endpoints juntos, o poner un Circuit Breaker con ventana global cuando cada inquilino tiene dependencias distintas.

> **Si algo falla:**
> - **El Circuit Breaker pasa de `OPEN` a `CLOSED` y vuelve a abrirse al instante en bucle (*flapping*):** Exige 2 o 3 éxitos consecutivos en `HALF_OPEN` antes de pasar definitivamente a `CLOSED` y añade jitter al tiempo de espera.

> **Dudas frecuentes:**
> - *¿Debo contar errores de negocio `404` o `400` como fallos para abrir el Circuit Breaker?* ¡Jamás! Un `404 Not Found` o `400 Bad Request` significa que el servidor destino está sano respondiendo correctamente; abre el circuito únicamente ante errores de transporte, `timeout` o `5xx`.

#### Ejercicio verificable 2
¿Por qué los errores HTTP `400 Bad Request` o `404 Not Found` NO deben incrementar el contador de fallos de un Circuit Breaker?

**Respuesta esperada:** Porque indican que el servicio destino está operativo y respondió correctamente a una petición inválida o inexistente
</details>

### Tema 3: Migración gradual con `Strangler Fig` y análisis real de trade-offs a escala · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- reemplazar sistemas legados sin el suicidio de la «reescritura Big Bang desde cero» aplicando el patrón **Strangler Fig**;
- aplicar técnicas de validación en producción sin riesgo como **Dark Launch / Shadow Traffic** y **Branch by Abstraction**;
- sintetizar el criterio experto de arquitectura: **todo diseño intercambia complejidad operativa, consistencia, latencia y costo económico**.

> **Antes de seguir:** Casi todas las reescrituras totales desde cero («congelamos nuevas funciones 12 meses para rehacer todo en la nueva arquitectura») fracasan o se cancelan a mitad de camino porque el negocio sigue cambiando mientras tú persigues un blanco móvil.

> **Problema real:** Una empresa intenta reescribir durante un año un monolito legado completo antes de lanzar la primera pantalla. Al mes 10, el monolito viejo recibió 40 cambios urgentes del negocio, la nueva versión no está a la par en funcionalidades y la dirección cancela el proyecto perdiendo todo el año.

> **Modelo mental:** El patrón **Strangler Fig** (higuera estranguladora) crece rodeando poco a poco un árbol antiguo hasta sostenerse por sí mismo sin derribar el bosque de golpe. Colocas un proxy o fachada delante del sistema legado, extraes **una sola capacidad vertical** (por ejemplo, Cálculo de Envíos), la pruebas en producción con **Shadow Traffic** (copiando tráfico en paralelo sin afectar al usuario), desvías el `1% -> 10% -> 100%` de rutas hacia el módulo nuevo y repites pieza a pieza hasta poder apagar el código viejo sin estrés.

#### Cómo funciona

```mermaid
flowchart LR
  User["Tráfico Usuarios"] --> Proxy["Proxy / Router Strangler Fig"]
  Proxy -->|"/envios/* (100% migrado)"| New["Nuevo Servicio Envíos"]
  Proxy -->|"/facturas/* (aún en migración)"| Leg["Sistema Legado"]
  Proxy -.->|"Shadow traffic (comparar resultados sin riesgo)"| New2["Nuevo Servicio Facturas (en prueba)"]
```

1. **Interceptar en el borde (Strangler Fig):** Empieza migrando funcionalidades completas finas (un endpoint o flujo completo) detrás de un router/proxy para entregar valor en producción cada pocas semanas.
2. **Branch by Abstraction + Shadow Traffic:** Cuando migras internamente, define una interfaz abstracta, conecta el adaptador nuevo en paralelo, compara sus respuestas en silencio (*shadowing*) contra el legado y haz el corte gradual con *feature flags*.
3. **Mentalidad de Trade-Offs (Segunda Ley de la Arquitectura):** No existe la «mejor arquitectura absoluta»; cada pieza añadida (Kafka, microservicios, réplicas, caché, mTLS) compra un atributo de calidad a cambio de mayor complejidad operativa, latencia de red o costo financiero.

#### Glosario del tema
- **Strangler Fig Pattern:** Estrategia incremental de modernización donde nuevas capacidades se implementan alrededor del sistema legado e interceptan gradualmente sus rutas hasta reemplazarlo por completo.
- **Trade-off arquitectónico:** Compromiso inevitable donde mejorar una propiedad del sistema (ej. escalabilidad o consistencia fuerte) implica ceder en otra (ej. simplicidad, latencia o presupuesto).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m7` · Archivo/entorno terminal en `~/labs/arquitectura/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/arquitectura/m7` · Ejecución: `node - << 'EOF'`.

Simula en Node.js un router **Strangler Fig** con porcentaje gradual de migración (*canary*) más comparación en modo **Shadow Traffic** antes de conmutar el 100 % del tráfico:

```bash
node - << 'EOF'
function legadoCalcularEnvio(pesoKg) { return pesoKg * 5 + 2; }
function nuevoCalcularEnvio(pesoKg) { return pesoKg * 5 + 2; }

function routerStrangler(pesoKg, porcentajeNuevo = 20, shadowMode = true) {
  const resLegado = legadoCalcularEnvio(pesoKg);
  if (shadowMode) {
    const resNuevo = nuevoCalcularEnvio(pesoKg);
    if (resNuevo !== resLegado) console.log('ALERTA DISCREPANCIA Shadow:', { resLegado, resNuevo });
  }
  const usarNuevo = Math.random() * 100 < porcentajeNuevo;
  return usarNuevo ? { origen: 'NUEVO', precio: nuevoCalcularEnvio(pesoKg) } : { origen: 'LEGADO', precio: resLegado };
}

const muestras = Array.from({ length: 10 }, () => routerStrangler(3, 30, true));
console.log('Distribución gradual (30% nuevo):', muestras.map((m) => m.origen));
EOF
```

> **Salida esperada:** Verifica discrepancias en paralelo sin riesgo para el usuario y reparte aproximadamente el `30%` de las peticiones hacia el módulo nuevo mientras el `70%` sigue servido por el legado.

> **Trampa común:** Migrar solo la capa de código nueva dejando que siga compartiendo escrituras desordenadas en la vieja base de datos sin definir una fuente única de verdad (*source of truth*) ni sincronización temporal limpia (CDC/Outbox).

> **Si algo falla:**
> - **El modo Shadow Traffic duplica pagos o envía correos dobles durante las pruebas:** Aplica *Shadow Traffic* únicamente en operaciones de lectura (`GET` / cálculos puros) o sustituye los adaptadores de escritura externa del servicio sombra por *stubs/dry-run*.

> **Dudas frecuentes:**
> - *¿Cuál es la regla de oro final al diseñar cualquier arquitectura?* **Empieza tan simple como cumpla tus atributos de calidad medidos hoy (monolito modular + SQL bien indexado), documenta cada evolución en un ADR con su Fitness Function y distribuye solo cuando haya evidencia cuantitativa real.**

#### Ejercicio verificable 3
Al aplicar *Shadow Traffic* para validar un servicio nuevo frente al legado en producción, ¿por qué debes tener extremo cuidado con endpoints `POST` que modifican datos o llaman a APIs externas?

**Respuesta esperada:** Porque ejecutar tráfico sombra sobre mutaciones o pagos duplicaría escrituras, cobros o notificaciones reales
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra la ruta completa de arquitectura verificando:
1. Que documentas decisiones clave en **ADRs** versionados y las proteges en CI con **Fitness Functions** automáticas.
2. Que tus dependencias remotas están blindadas con timeouts, **Bulkheads**, **Circuit Breakers** y fallbacks honestos.
3. Que toda modernización o evolución a escala avanza de forma incremental (**Strangler Fig**) evaluando explícitamente sus *trade-offs* reales.

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *ADR versionado, Fitness Function ejecutable, Circuit Breaker probado y hoja de ruta Strangler Fig* cierras el proyecto integral **Arquitectura de Tienda Aurora** en `~/labs/arquitectura`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
