# Módulo 27 · Operación, Postmortems y evolución experta en Node.js

El verdadero reto de un sistema distribuido empieza tras el primer release en producción: definir qué anomalías despiertan a un ingeniero de guardia (**SLOs y Runbooks**), aprender sistémicamente de caídas sin cazas de brujas (**Postmortems blameless**), controlar la factura de nube y proteger la cadena de suministro (**FinOps y SBOM/CVE pinning**), y retirar versiones o campos de API sin romper integraciones externas (**Contratos y ventanas de deprecación**).

## Objetivos del módulo

- Diseñar alertas accionables basadas en **SLIs, SLOs y Burn Rate** vinculadas siempre a un **Runbook** operativo claro.
- Conducir **Postmortems blameless** orientados a corregir fallos del sistema y guardrails automáticos en vez de culpar a personas.
- Implementar controles de costes (**FinOps / Cardinalidad**) y seguridad continua de artefactos (**Digests pinneados, SBOM, cero CVEs críticos**).
- Planificar evolución retrocompatible y retiro controlado de endpoints mediante cabeceras `Deprecation` / `Sunset` y telemetría de consumidores.

> **De dónde venimos:** En el [Módulo 26: Spring · Gobernanza y FinOps](/curso/microservicios/26) cerraste *Decisiones y organización para sostener microservicios*. Ahora abres `~/labs/microservicios/m27` dentro del proyecto **Tienda Aurora distribuida** para dar el siguiente paso lógico: **Ruta Node · Gobernanza, operación y evolución experta en Node**.

## Aprende construyendo

### Tema 1: SLIs, SLOs, alertas sin ruido y Runbooks · Avanzado · 120 min

> **Problema real:** Un microservicio lanza 80 alertas diarias de "CPU > 80%" durante tareas legítimas de fondo sin que ningún usuario falle; a fuerza de ignorar alertas falsas, nadie responde cuando de verdad empieza a fallar el pago con 500s.

> **Modelo mental:** Alertar por síntomas que amenazan al usuario (**Error Rate > 1% o p99 > 300 ms** quemando el **Error Budget** del SLO), nunca por métricas internas intermedias sin impacto; y adjunta a toda alerta crítica un enlace al **Runbook** con pasos concretos de diagnóstico y mitigación rápida.

<details>
<summary>Capa 1: Versión esencial — Evaluador de SLO y disparador de alerta</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m27` · Archivo/entorno `slo.mjs` · Estado previo: arrancas limpio en `~/labs/microservicios/m27` tras completar la preparación inicial del capítulo · Ejecución: `node slo.mjs`.

```js
// slo.mjs
function evaluateSlo({ p99Ms, errorRate }) {
  const p99Ok = p99Ms <= 300;
  const errorsOk = errorRate <= 0.01;
  return { p99Ok, errorsOk, pageOnCall: !p99Ok || !errorsOk };
}

console.log('healthy:', evaluateSlo({ p99Ms: 220, errorRate: 0.002 }));
console.log('breach:', evaluateSlo({ p99Ms: 480, errorRate: 0.002 }));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Runbook mínimo útil</summary>

Un Runbook útil a las 3 AM no es una tesis: cabe en media pantalla con 4 bloques:
1. **Impacto esperado** ("Checkout lento / fallos al crear pedido").
2. **Enlaces directos** (Dashboard Grafana filtrado por servicio, vista logs Loki `level=error`).
3. **Verificación rápida de causa común** (¿acaba de haber deploy? -> rollback GitOps / revert Canary; ¿subió `hikari`/pool Postgres?).
4. **Acción de mitigación segura y contacto de escalado**.

</details>

> **Trampa común:** Configurar alertas PagerDuty/Slack sin enlace a dashboard ni Runbook, o enviar avisos informativos a canales críticos nocturnos provocando *alert fatigue*.

#### Glosario del tema

- **SLI / SLO**: métrica cuantitativa observada (*Service Level Indicator*, ej. % respuestas < 300 ms) frente al umbral objetivo acordado (*Service Level Objective*).
- **Runbook**: guía operativa concisa paso a paso enlazada a una alerta para diagnosticar y mitigar incidentes sin improvisar bajo estrés.

#### Ejercicio verificable

¿Por qué una alerta de página inmediata requiere demostrar impacto directo hacia usuarios (latencia o errores) mientras un aviso de disco al 80% o saturación tendencial debe ir a ticket diario sin despertar de madrugada?

<details>
<summary>Ver solución comentada</summary>

Porque las páginas nocturnas (*paging*) destruyen la sostenibilidad del equipo y generan fatiga; deben reservarse para degradación activa o inminente del SLO usuario, mientras el mantenimiento previsible (ampliar disco en días/horas) pertenece al trabajo diurno planificado.

</details>

---

### Tema 2: Postmortems blameless y guardrails sistémicos · Intermedio · 90 min

> **Problema real:** Un desarrollador ejecuta mal un comando manual o introduce un retry sin jitter causando una caída de 40 minutos; la dirección concluye "falta de atención individual" sin tocar el sistema, y tres meses después otra persona repite exactamente el mismo accidente.

> **Modelo mental:** El **Postmortem blameless** parte de que ingenieros competentes actuaron de buena fe con la información y herramientas disponibles en ese momento: jamás señala culpables humanos como "causa raíz"; analiza **línea de tiempo objetiva, fallos sistémicos de diseño** y genera **acciones correctivas preventivas concretas con responsable y fecha**.

<details>
<summary>Capa 1: Versión esencial — Modelo de acciones preventivas rastreables</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m27` · Archivo/entorno `postmortem.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/microservicios/m27` · Ejecución: `node postmortem.mjs`.

```js
// postmortem.mjs
const postmortem = {
  incidentId: 'INC-204',
  userImpact: '12% de errores 5xx durante 18 minutos en checkout',
  contributingRootCause: 'Cliente HTTP reintentó 5 veces sin backoff ni jitter provocando tormenta tras microcorte',
  preventiveActions: [
    { id: 'ACT-1', owner: 'orders-team', task: 'Imponer Exponential Backoff + Full Jitter en cliente centralizado' },
    { id: 'ACT-2', owner: 'platform-team', task: 'Añadir prueba de caos con latencia inyectada en staging' },
  ],
};

console.log(postmortem.incidentId, 'actions:', postmortem.preventiveActions.length);
```

</details>

<details>
<summary>Capa 2: Profundización profesional — De recomendaciones en papel a guardrails automáticos</summary>

Si la conclusión de tu postmortem es "recordar a la gente que revise mejor los PRs", no corregiste nada. Transforma siempre las lecciones en **guardrails automatizados**: chequeo en linter/CI, bloqueo por test de arquitectura, límite duro de conexión o alerta temprana de burn rate.

</details>

> **Trampa común:** Cerrar un postmortem diciendo "error humano" sin automatizar ningún mecanismo que haga ese error imposible o inocuo en el futuro.

#### Glosario del tema

- **Postmortem Blameless**: revisión retrospectiva objetiva sin culpabilización personal enfocada en entender fallos sistémicos y fortalecer defensas técnicas.
- **Near Miss**: incidente potencial o degradación contenida antes de afectar clientes que merece investigarse igual que un outage real para prevenir futuras caídas.

#### Ejercicio verificable

Si un despliegue accidental sin revisar rompió producción el viernes por error manual en consola, ¿cuál es una acción correctiva sistémica real frente a "pedir más cuidado"?

<details>
<summary>Ver solución comentada</summary>

Deshabilitar permisos manuales de escritura en el clúster productivo (`RBAC read-only` humano salvo break-glass auditado) y canalizar todo cambio vía GitOps con Pull Request revisado y Canary automático.

</details>

---

### Tema 3: FinOps, Supply Chain y Hardening operativo · Avanzado · 120 min

> **Problema real:** Un contenedor usa imagen flotante `node:24-alpine` sin digest SHA ni escaneo CVE en CI, y las métricas Prometheus crecen un 200% al mes por etiquetas sin acotar duplicando la factura cloud.

> **Modelo mental:** Combina higiene de costos (**presupuestos de series temporales y right-sizing**) con seguridad verificable de cadena de suministro: **digests inmutables**, generación de **SBOM**, escaneo automático **bloqueante ante CVEs críticos con fix disponible** y principio de **menor privilegio en runtime**.

<details>
<summary>Capa 1: Versión esencial — Gate automático de Supply Chain y presupuesto</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m27` · Archivo/entorno `package-lock.json` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/microservicios/m27` · Ejecución: `node package-lock.json`.

```js
// supply-and-finops.mjs
function auditRelease({ imagePinnedByDigest, hasSbom, criticalCves, activeSeries, seriesBudget }) {
  return {
    supplyChainPass: imagePinnedByDigest && hasSbom && criticalCves === 0,
    finOpsPass: activeSeries <= seriesBudget,
  };
}

console.log(auditRelease({
  imagePinnedByDigest: true,
  hasSbom: true,
  criticalCves: 0,
  activeSeries: 8500,
  seriesBudget: 10000,
}));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Pinning reproducible y alertas de coste temprano</summary>

1. Fija imágenes base sensibles con **SHA256 digest** (`FROM node:24-alpine@sha256:...`) gestionado por bots automáticos como **Renovate / Dependabot** para recibir parches de seguridad puntuales por PR verificable.
2. Configura alertas de **anomalía de presupuesto diario** en AWS/GCP y métricas de cardinalidad de Prometheus (`topk(10, count by (__name__)({__name__=~".+"}))`) para detectar explosiones de costos el primer día, no al llegar la factura mensual.

</details>

> **Trampa común:** Usar `FROM node:latest` o `:24` flotante sin digest ni lockfile `package-lock.json` estricto: un build el martes funciona y otro el miércoles rompe o inyecta regresiones externas sin cambiar código propio.

#### Glosario del tema

- **Image Digest Pinning**: referenciar imágenes OCI por su hash criptográfico SHA256 inmutable evitando mutaciones silenciosas en tags flotantes.
- **Supply Chain Security**: conjunto de controles (`npm ci`, lockfiles, SBOM, firma Cosign, escaneo CVE) sobre dependencias y pipeline de entrega.

#### Ejercicio verificable

¿Por qué herramientas como **Renovate** ayudan simultáneamente a mantener seguridad alta (`CVEs`) y reproducibilidad estricta al fijar digests SHA256?

<details>
<summary>Ver solución comentada</summary>

Porque aunque fijes versiones exactas y digests SHA256 para builds 100% reproducibles, Renovate abre automáticamente Pull Requests periódicos pasando tus tests en CI cada vez que la imagen base oficial o dependencia publica un parche de seguridad.

</details>

---

### Tema 4: Evolución de contratos y ventanas de deprecación · Avanzado · 120 min

> **Problema real:** Para limpiar código viejo, un backend elimina de golpe el campo `status` en JSON sustituyéndolo por `state` en un solo deploy; cinco integraciones de partners y versiones viejas de la app móvil caen al instante.

> **Modelo mental:** Evolucionar APIs y eventos públicos sigue una danza segura en cuatro pasos: **(1) Cambio aditivo** (emite ambos `status` + `state` en transición), **(2) Marca como deprecado** con cabeceras estándar (`Deprecation`, `Sunset`) y métricas de quién sigue consumiendo `v1`, **(3) Migra y notifica consumidores restantes** con tiempo real, y **(4) Retira `v1`** únicamente cuando las métricas confirmen uso nulo o cero impacto acordado.

<details>
<summary>Capa 1: Versión esencial — Convivencia segura de versiones</summary>


> **Origen del ejemplo:** Proyecto **Tienda Aurora distribuida** · Carpeta `~/labs/microservicios/m27` · Archivo/entorno `compat.mjs` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/microservicios/m27` · Ejecución: `node compat.mjs`.

```js
// compat.mjs
const orderDomain = { id: 'o1', state: 'paid' };

function serializeV1(order) { return { id: order.id, status: order.state }; }
function serializeV2(order) { return { id: order.id, state: order.state }; }
function serializeAdditiveTransition(order) {
  return { id: order.id, status: order.state, state: order.state };
}

console.log('v1:', serializeV1(orderDomain));
console.log('v2:', serializeV2(orderDomain));
console.log('additive:', serializeAdditiveTransition(orderDomain));
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Medir consumidores reales antes de apagar `v1`</summary>

Antes de borrar un endpoint antiguo o campo legado, instrumenta una métrica (`deprecated_endpoint_hits_total{endpoint="/v1/orders", client="mobile-2.1"}`) y devuelve cabeceras RFC 8594 / Deprecation (`Deprecation: true`, `Sunset: Sat, 01 Aug 2026 00:00:00 GMT`). Así apagas versiones obsoletas con certeza basada en tráfico observado, nunca adivinando.

</details>

> **Trampa común:** Renombrar o cambiar el tipo de un campo JSON directamente en producción sin fase aditiva ni observabilidad de consumidores activos.

#### Glosario del tema

- **Cambio Aditivo**: evolución retrocompatible que agrega campos nuevos manteniendo intactos los existentes durante la transición.
- **Sunset Window**: plazo comunicado formalmente mediante cabecera HTTP `Sunset` y changelog durante el cual coexisten versión antigua y nueva antes del retiro definitivo.

#### Ejercicio verificable

¿Por qué instrumentar tráfico por `User-Agent` / `client-version` sobre rutas marcadas `Deprecation` es esencial antes de apagar la `v1` de una API?

<details>
<summary>Ver solución comentada</summary>

Porque te indica con exactitud qué porcentaje de llamadas y qué aplicaciones concretas siguen dependiendo de la ruta antigua para avisarles o ayudarles a migrar antes de desconectarla, evitando sorpresas el día del corte.

</details>

---

## Cierre del módulo

Operar sistemas Node.js en madurez profesional cierra el círculo completo tras el lanzamiento: alertas orientadas al usuario vinculadas a runbooks claros, postmortems blameless convertidos en guardrails automáticos, vigilancia económica y de cadena de suministro con digests/SBOM, y evolución controlada de contratos sin rupturas sorpresa.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Operación y evolución sostenible* en `~/labs/microservicios/m27`. En el [Módulo 28: Spring · Anti-patrones y migración](/curso/microservicios/28) tomarás exactamente esta base para construir **Ruta Spring · Anti-patrones, migración y evolución**.
