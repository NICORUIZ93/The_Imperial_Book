# Módulo 10: API Gateway, patrón BFF y políticas de borde en Node

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **API Gateway, patrón BFF y políticas de borde en Node**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué pertenece al API Gateway y qué pertenece a un BFF**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **API Gateway, patrón BFF y políticas de borde en Node**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **API Gateway, patrón BFF y políticas de borde en Node**.

**Ficha conceptual (las 5 preguntas clave para API Gateway, patrón BFF y políticas de borde en Node):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **API Gateway, patrón BFF y políticas de borde en Node** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **API Gateway, patrón BFF y políticas de borde en Node** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **API Gateway, patrón BFF y políticas de borde en Node** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **API Gateway, patrón BFF y políticas de borde en Node**. |


### Tema 1: Qué pertenece al API Gateway y qué pertenece a un BFF · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener el borde delgado (*thin edge*): Cero acceso directo a bases de datos desde el Gateway o BFF
- adaptar y comprimir payloads por canal: Ahorra batería y datos en móvil
- establecer timeouts estrictos por llamada agregada: Ningún servicio lento debe colgar toda la vista

**Problema real:** Un equipo mete reglas de cálculo de impuestos dentro del Gateway y termina creando un monolito gigante en el borde.

**Modelo mental:** El **Gateway** es el control de seguridad del aeropuerto (TLS, enrutamiento, rate limit); el **BFF** es un recepcionista dedicado que arma la bandeja exacta para móvil o para web, sin cocinar las reglas de negocio.

#### Cómo funciona

```mermaid
flowchart LR
  Mob["aurora-app móvil"] --> BFF["node-bff-movil (:3000)"]
  BFF --> Cat["node-catalogo (:3001)"]
  BFF --> Ped["node-pedidos (:3002)"]
```

1. **Mantener el borde delgado (*thin edge*):** Cero acceso directo a bases de datos desde el Gateway o BFF.
2. **Adaptar y comprimir payloads por canal:** Ahorra batería y datos en móvil.
3. **Establecer timeouts estrictos por llamada agregada:** Ningún servicio lento debe colgar toda la vista.

#### Conceptos clave
- **BFF (Backend for Frontend):** Servicio de borde dedicado a adaptar y agregar llamadas para un tipo de interfaz concreta (móvil o web).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p node-bff && echo '{"name":"node-bff","type":"module"}' > node-bff/package.json
```

**Paso 2 — Escribe `node-bff/ficha-producto.mjs`** dentro de `~/labs/node-microservices/aurora-node-ms`:

```js
export async function armarFichaMovil({ obtenerProducto, obtenerResenas }) {
  const [prodRes, resenasRes] = await Promise.allSettled([obtenerProducto(), obtenerResenas()]);
  if (prodRes.status !== 'fulfilled' || !prodRes.value) return null;
  return {
    sku: prodRes.value.sku,
    nombre: prodRes.value.nombre,
    precioCentavos: prodRes.value.precioCentavos,
    resenas: resenasRes.status === 'fulfilled' ? resenasRes.value : [],
  };
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-bff/ficha-producto.mjs
```

Usando `Promise.allSettled`, si el servicio de reseñas cae o da timeout, el cliente móvil sigue viendo el producto y puede comprar normalmente.

**Salida esperada:**
```text
Sintaxis válida en ficha-producto.mjs
```

> **Trampa común:** Usar `Promise.all` para combinar datos críticos (producto) con datos opcionales (reseñas): si fallan las reseñas, falla toda la pantalla.

**Si algo falla:**
- **El BFF crece sin control:** Si ves lógica de negocio (`if (cliente.esOro) descuento = ...`) dentro del BFF, muévela al microservicio de dominio correspondiente.

#### Ejercicio verificable 1
¿Por qué `Promise.allSettled` es mejor que `Promise.all` en un BFF al combinar un dato crítico (producto) con uno opcional (reseñas)?

**Respuesta esperada:** Porque permite devolver el producto con lista vacía de reseñas si el servicio opcional falla, logrando degradación parcial limpia

</details>

### Tema 2: Enrutamiento por versión y límites de payload en el borde · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- anunciar deprecación con cabeceras estándar `deprecation` y `sunset`: Avisa con meses de antelación a clientes integrados
- medir uso real por versión en métricas: Nunca apagues `v1` sin confirmar que el tráfico es casi cero
- aplicar límites de tamaño de payload en el borde: Detiene abusos antes de que lleguen a los servicios internos

**Problema real:** Despliegas cambios incompatibles en `/api/productos` y todas las apps instaladas en teléfonos dejan de funcionar el mismo día.

**Modelo mental:** El enrutamiento por versión en el borde dirige `/api/v1/*` a la ruta compatible y `/api/v2/*` a la nueva, midiendo cuándo baja a cero el uso de `v1` para retirarla con seguridad.

#### Cómo funciona

```mermaid
flowchart LR
  Edge["Gateway / BFF"] -->|"/v1/"| V1["Contrato v1 (deprecado con Sunset)"]
  Edge -->|"/v2/"| V2["Contrato v2"]
```

1. **Anunciar deprecación con cabeceras estándar `Deprecation` y `Sunset`:** Avisa con meses de antelación a clientes integrados.
2. **Medir uso real por versión en métricas:** Nunca apagues `v1` sin confirmar que el tráfico es casi cero.
3. **Aplicar límites de tamaño de payload en el borde:** Detiene abusos antes de que lleguen a los servicios internos.

#### Conceptos clave
- **Cabecera `Sunset`:** Cabecera HTTP estándar (RFC 8594) que indica la fecha prevista de retiro de un endpoint.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-bff/versionado.mjs`:

```js
export function marcarDeprecacion(res, fechaRetiroIso) {
  res.setHeader('Deprecation', 'true');
  res.setHeader('Sunset', fechaRetiroIso);
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-bff/versionado.mjs
```

Comunicar retiros por cabeceras estándar y métricas evita sorpresas a equipos integradores.

**Salida esperada:**
```text
Sintaxis válida en versionado.mjs
```

> **Trampa común:** Mantener 5 versiones vivas simultáneamente durante años por no tener una política clara de retiro.

**Si algo falla:**
- **Versionado en URL vs cabeceras:** El prefijo `/api/v1/` es el más explícito, fácil de cachear y enrutar en gateways.

#### Ejercicio verificable 2
¿Qué cabecera HTTP estándar anuncia a los clientes la fecha programada en que se retirará una versión antigua de un endpoint?

**Respuesta esperada:** Sunset

</details>

### Tema 3: Frontera de confianza (Trust Boundary) y propagación de identidad · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- eliminar cabeceras internas no confiables al entrar por el borde: Limpia cualquier `x-internal-*` que venga de internet
- propagar el jwt original o emitir un token interno firmado de vida corta: Evita cabeceras planas falsificables
- exponer solo el borde a internet; mantener `node-catalogo` y `node-pedidos` en red privada: Reduce drásticamente la superficie de ataque

**Problema real:** Un atacante dentro de la red interna envía `X-User-Role: ADMIN` directamente al puerto interno y el servicio obedece.

**Modelo mental:** En arquitectura Zero-Trust, el borde frena ataques externos y reenvía el token firmado (`Authorization: Bearer ...`) para que cada microservicio verifique la firma criptográfica real.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["Cliente externo"] -->|"HTTPS + JWT"| Edge["Gateway / BFF"]
  Edge -->|"Propaga Bearer JWT"| Int["node-pedidos verifica firma"]
```

1. **Eliminar cabeceras internas no confiables al entrar por el borde:** Limpia cualquier `x-internal-*` que venga de internet.
2. **Propagar el JWT original o emitir un token interno firmado de vida corta:** Evita cabeceras planas falsificables.
3. **Exponer solo el borde a internet; mantener `node-catalogo` y `node-pedidos` en red privada:** Reduce drásticamente la superficie de ataque.

#### Conceptos clave
- **Trust Boundary:** Frontera donde cambia el nivel de confianza de los datos y deben validarse identidad y entradas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-bff/limpiar-cabeceras.mjs`:

```js
export function limpiarCabecerasEntrada(headers = {}) {
  const resultado = {};
  for (const [k, v] of Object.entries(headers)) {
    if (!k.toLowerCase().startsWith('x-internal-')) resultado[k] = v;
  }
  return resultado;
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-bff/limpiar-cabeceras.mjs
```

Descartar cabeceras `x-internal-*` en la frontera evita inyecciones de identidad desde clientes externos.

**Salida esperada:**
```text
Sintaxis válida en limpiar-cabeceras.mjs
```

**Trampa común:** Publicar los puertos internos (`3001`, `3002`, `5432`) en `0.0.0.0` directo a internet saltándose el Gateway.

**Si algo falla:**
- **¿mTLS entre BFF y servicios?** En Kubernetes con service mesh o certificados internos, mTLS añade autenticación mutua automática.

#### Ejercicio verificable 3
¿Por qué el borde (Gateway/BFF) debe eliminar cabeceras internas como `x-internal-*` recibidas desde internet?

**Respuesta esperada:** Para impedir que un atacante externo falsifique cabeceras de confianza dirigidas a servicios internos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué pertenece al API Gateway y qué pertenece a un BFF**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **API Gateway, patrón BFF y políticas de borde en Node** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Dos servicios validan contratos JSON de memoria sin esquemas compartidos ni pruebas de contrato; un cambio de campo rompe al consumidor en producción.

#### Procedimiento recomendado antes de programar (API Gateway, patrón BFF y políticas de borde en Node)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **API Gateway, patrón BFF y políticas de borde en Node** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **API Gateway, patrón BFF y políticas de borde en Node** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **API Gateway, patrón BFF y políticas de borde en Node** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **API Gateway, patrón BFF y políticas de borde en Node** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **API Gateway, patrón BFF y políticas de borde en Node** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **API Gateway, patrón BFF y políticas de borde en Node** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/node-microservices/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/node-microservices/11).
