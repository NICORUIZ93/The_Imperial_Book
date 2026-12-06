# Módulo 15: Proyecto final: capstone microservicios Node/TypeScript

> **De dónde venimos:** En el [Módulo 14: Gobernanza Node](/curso/node-microservices/14) dejaste listo en `~/labs/node-microservices/aurora-node-ms`: *ADR versionado, definición de SLOs y runbook operativo para la ruta Node de aurora-ms*. Seguimos trabajando dentro de **la misma carpeta `~/labs/node-microservices/aurora-node-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Node · Proyecto final: capstone microservicios Node/TypeScript**.

## Aprende construyendo

### Tema 1: Orquestación completa de la Ruta Node con Docker Compose · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- conectar servicios por nombre dns interno: `CATALOGO_URL=http://node-catalogo:3001`
- añadir `healthcheck` a postgresql y servicios: Asegura arranque ordenado
- exponer solo el borde (`3000`) en producción: En local puedes mapear los puertos para depurar

> **Antes de empezar:** Llegaste al cierre de la Ruta Node habiendo construido paso a paso `node-catalogo`, `node-pedidos` y `node-bff` dentro de `~/labs/node-microservices/aurora-node-ms`. Ahora los levantamos juntos con un solo comando.

> **Problema real:** Probar 3 servicios y PostgreSQL abriendo 5 terminales manuales hace que nadie reproduzca el sistema completo.

> **Modelo mental:** `compose-node-ms.yaml` es la partitura de orquesta: arranca PostgreSQL, `node-catalogo`, `node-pedidos` y `node-bff` en la misma red privada con sus variables de entorno y chequeos de salud.

#### Cómo funciona

```mermaid
flowchart LR
  BFF["node-bff :3000"] --> Cat["node-catalogo :3001"]
  BFF --> Ped["node-pedidos :3002"]
  Ped --> PG["PostgreSQL"]
```

1. **Conectar servicios por nombre DNS interno:** `CATALOGO_URL=http://node-catalogo:3001`.
2. **Añadir `healthcheck` a PostgreSQL y servicios:** Asegura arranque ordenado.
3. **Exponer solo el borde (`3000`) en producción:** En local puedes mapear los puertos para depurar.

#### Glosario del tema
- **Orquestación local:** Levantamiento reproducible de todos los servicios y dependencias con un solo archivo Compose.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `compose-node-ms.yaml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-catalogo/Dockerfile`, `node-pedidos/config.mjs`, `node-bff/ficha-producto.mjs` · Comando para probarlo: `test -f compose-node-ms.yaml && echo "Compose Ruta Node listo"`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `compose-node-ms.yaml`:

```yaml
services:
  postgres-pedidos:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: aurora
      POSTGRES_PASSWORD: aurora
      POSTGRES_DB: node_pedidos
  node-catalogo:
    build: ./node-catalogo
    ports: ["3001:3001"]
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f compose-node-ms.yaml && echo "Compose Ruta Node listo"
```

Este archivo une el `Dockerfile` de `node-catalogo` y PostgreSQL en una sola red privada reproducible.

> **Salida esperada:**
> ```text
> Compose Ruta Node listo
> ```

> **Trampa común:** Dejar contraseñas de desarrollo en un Compose usado en producción: en producción se inyectan desde un gestor de secretos.

> **Si algo falla:**
> - **Puerto `3001` ocupado en local:** Cambia el mapeo del host a `"3101:3001"` sin tocar el código del contenedor.

> **Dudas frecuentes:**
> - *¿Puedo mezclar servicios Spring y Node en el mismo Compose?* ¡Sí! Esa es una de las mayores fortalezas reales de los microservicios políglotas.

#### Ejercicio verificable 1
¿Cómo se comunican `node-pedidos` y `node-catalogo` dentro de una red de Docker Compose sin conocer sus direcciones IP?

**Respuesta esperada:** Mediante el nombre del servicio en compose.yaml resuelto automáticamente por el DNS interno de Docker

</details>

### Tema 2: Prueba integral de resiliencia: caída controlada y degradación limpia · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- probar `armarfichamovil` con un servicio de reseñas que rechaza la promesa: Confirma que el producto sigue entregándose íntegro
- probar `circuitbreakersimple` abriendo tras 3 fallos: Confirma fallo rápido y ejecución del fallback
- ejecutar toda la suite de golpe con `node --test`: Valida todos los módulos construidos en la Ruta Node

> **Antes de empezar:** Un sistema distribuido solo es resiliente si probaste qué ocurre cuando falla una pieza clave.

> **Problema real:** El equipo asume que el Circuit Breaker y el BFF funcionan, pero nunca apagó un servicio para verificarlo.

> **Modelo mental:** Simular la caída de reseñas o catálogo en una prueba automatizada demuestra con evidencia real que tu degradación parcial y tus fallbacks responden sin romper la app.

#### Cómo funciona

```mermaid
flowchart LR
  Sim["Simular caída de reseñas"] --> BFF["armarFichaMovil()"]
  BFF --> Res["Producto OK + resenas: [] (sin 500)"]
```

1. **Probar `armarFichaMovil` con un servicio de reseñas que rechaza la promesa:** Confirma que el producto sigue entregándose íntegro.
2. **Probar `CircuitBreakerSimple` abriendo tras 3 fallos:** Confirma fallo rápido y ejecución del fallback.
3. **Ejecutar toda la suite de golpe con `node --test`:** Valida todos los módulos construidos en la Ruta Node.

#### Glosario del tema
- **Prueba de caos controlada:** Experimento seguro para verificar que el sistema degrada correctamente ante un fallo real de dependencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-bff/ficha-producto.test.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-bff/ficha-producto.mjs`, `node-pedidos/validador-pedido.test.mjs` · Comando para probarlo: `node --test node-pedidos/*.test.mjs node-bff/*.test.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-bff/ficha-producto.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { armarFichaMovil } from './ficha-producto.mjs';

test('degrada limpiamente si falla el servicio de resenas', async () => {
  const ficha = await armarFichaMovil({
    obtenerProducto: async () => ({ sku: 'CAF-001', nombre: 'Cafe Origen', precioCentavos: 1490 }),
    obtenerResenas: async () => { throw new Error('Servicio resenas caido'); },
  });
  assert.equal(ficha.sku, 'CAF-001');
  assert.deepEqual(ficha.resenas, []);
});
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --test node-pedidos/*.test.mjs node-bff/*.test.mjs
```

Acabas de verificar en una sola corrida todos los contratos, validaciones, errores y la degradación resiliente del BFF.

> **Salida esperada:**
> ```text
> All tests passed (4/4 tests en verde)
> ```

> **Trampa común:** Hacer pruebas de caos directamente en producción sin haber probado primero en pruebas automatizadas y staging.

> **Si algo falla:**
> - **Un test falla por ruta relativa:** Ejecuta el comando desde la raíz `~/labs/node-microservices/aurora-node-ms`.

> **Dudas frecuentes:**
> - *¿Cómo ejecuto pruebas de carga reales?* Con `k6` o `autocannon` midiendo p95, tasa de error y Event Loop lag bajo tráfico sostenido.

#### Ejercicio verificable 2
¿Qué verifica la prueba `degrada limpiamente si falla el servicio de resenas`?

**Respuesta esperada:** Que el BFF sigue devolviendo la ficha del producto con una lista vacía de reseñas en vez de responder error 500

</details>

### Tema 3: Defensa arquitectónica ante comité (ARB) y cierre de portafolio · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mostrar el mapa de servicios y propiedad de datos: Cada servicio posee su esquema; cero tablas compartidas
- explicar los modos de fallo y compensaciones: Outbox + consumidor idempotente + Saga + Circuit Breaker
- documentar en `readme-node.md` los comandos exactos de verificación: Reproducible por cualquier evaluador en 2 minutos

> **Antes de empezar:** En un rol senior/master no basta con escribir código: debes saber explicar con criterio cuándo NO usar microservicios, qué compromisos aceptaste y cómo evolucionaría el sistema.

> **Problema real:** Un ingeniero propone 12 microservicios en una entrevista y no sabe defender el coste operativo ni la consistencia de datos.

> **Modelo mental:** Una defensa arquitectónica sólida responde 4 preguntas con evidencia: límites de datos, modo de fallo, observabilidad y retorno real frente a un monolito modular.

#### Cómo funciona

```mermaid
flowchart LR
  Ev["Código + Tests + SLOs + ADRs"] --> ARB["Defensa ante Architecture Review Board"]
```

1. **Mostrar el mapa de servicios y propiedad de datos:** Cada servicio posee su esquema; cero tablas compartidas.
2. **Explicar los modos de fallo y compensaciones:** Outbox + consumidor idempotente + Saga + Circuit Breaker.
3. **Documentar en `README-NODE.md` los comandos exactos de verificación:** Reproducible por cualquier evaluador en 2 minutos.

#### Glosario del tema
- **ARB (Architecture Review Board):** Revisión técnica donde se evalúan riesgos, trade-offs y sostenibilidad de una arquitectura antes de invertir en ella.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `docs/README-NODE.md` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `docs/slo-node-pedidos.md`, `docs/adr-node-strangler.md`, `compose-node-ms.yaml` · Comando para probarlo: `test -f docs/README-NODE.md && echo "Portafolio Ruta Node completo"`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `docs/README-NODE.md`:

```markdown
# Tienda Aurora Microservicios — Ruta Node
1. Servicios independientes en `~/labs/node-microservices/aurora-node-ms`: `node-catalogo`, `node-pedidos`, `node-bff`.
2. Pruebas automatizadas: `node --test node-pedidos/*.test.mjs node-bff/*.test.mjs`.
3. Decisiones y operación documentadas en `docs/slo-node-pedidos.md` y `docs/adr-node-strangler.md`.
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f docs/README-NODE.md && echo "Portafolio Ruta Node completo"
```

Cierras la Ruta Node con código real, pruebas verificables, SLOs, ADR y criterio claro de arquitecto.

> **Salida esperada:**
> ```text
> Portafolio Ruta Node completo
> ```

> **Trampa común:** Defender una arquitectura por moda tecnológica en lugar de por restricciones reales de negocio, equipo y escala.

> **Si algo falla:**
> - **¿Qué sigue ahora?** Puedes combinar esta ruta con [Kubernetes](/curso/kubernetes/0), [Observabilidad](/curso/observabilidad/0) o [Seguridad](/curso/seguridad/0).

> **Dudas frecuentes:**
> - *¿Puedo usar este mismo proyecto en entrevistas técnicas?* Sí: explica los trade-offs del Outbox, el BFF y por qué empezaste separando catálogo y pedidos.

#### Ejercicio verificable 3
¿Qué evidencia concreta fortalece una defensa ante un Architecture Review Board (ARB)?

**Respuesta esperada:** Límites claros de datos, análisis de modos de fallo, pruebas de resiliencia, SLOs medibles y ADRs con compromisos explícitos

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Tienda Aurora Microservicios (aurora-ms)** dentro de `~/labs/node-microservices/aurora-node-ms` con *Stack integrado aurora-ms Ruta Node verificable con pruebas automatizadas, Docker Compose y defensa de arquitectura* verificado y listo para portafolio o producción.
