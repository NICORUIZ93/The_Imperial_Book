# Módulo 10: API Gateway, patrón BFF y políticas de borde en Node

> **De dónde venimos:** En el [Módulo 9: Observabilidad Node](/curso/node-microservices/9) dejaste listo en `~/labs/node-microservices/aurora-node-ms`: *Logger estructurado JSON con correlación traceId y contador de métricas RED en node-pedidos*. Seguimos trabajando dentro de **la misma carpeta `~/labs/node-microservices/aurora-node-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Node · API Gateway, patrón BFF y políticas de borde en Node**.

## Aprende construyendo

### Tema 1: Qué pertenece al API Gateway y qué pertenece a un BFF · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener el borde delgado (*thin edge*): Cero acceso directo a bases de datos desde el Gateway o BFF
- adaptar y comprimir payloads por canal: Ahorra batería y datos en móvil
- establecer timeouts estrictos por llamada agregada: Ningún servicio lento debe colgar toda la vista

> **Antes de empezar:** Una app móvil necesita un JSON compacto con 4 campos; un panel web de administración necesita 20 campos y métricas. Un BFF adapta la respuesta para cada cliente.

> **Problema real:** Un equipo mete reglas de cálculo de impuestos dentro del Gateway y termina creando un monolito gigante en el borde.

> **Modelo mental:** El **Gateway** es el control de seguridad del aeropuerto (TLS, enrutamiento, rate limit); el **BFF** es un recepcionista dedicado que arma la bandeja exacta para móvil o para web, sin cocinar las reglas de negocio.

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

#### Glosario del tema
- **BFF (Backend for Frontend):** Servicio de borde dedicado a adaptar y agregar llamadas para un tipo de interfaz concreta (móvil o web).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-bff/ficha-producto.mjs` · Qué tienes listo antes de este paso: tu proyecto vivo en `~/labs/node-microservices/aurora-node-ms` (ya tienes `node-pedidos/logger.mjs`, `node-pedidos/traza-contexto.mjs`, `node-pedidos/metricas-red.mjs`) · Comando para probarlo: `node --check node-bff/ficha-producto.mjs`.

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

> **Salida esperada:**
> ```text
> Sintaxis válida en ficha-producto.mjs
> ```

> **Trampa común:** Usar `Promise.all` para combinar datos críticos (producto) con datos opcionales (reseñas): si fallan las reseñas, falla toda la pantalla.

> **Si algo falla:**
> - **El BFF crece sin control:** Si ves lógica de negocio (`if (cliente.esOro) descuento = ...`) dentro del BFF, muévela al microservicio de dominio correspondiente.

> **Dudas frecuentes:**
> - *¿Todo proyecto necesita un BFF?* No: incorpóralo cuando las necesidades de móvil, web y terceros divergen claramente.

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

> **Antes de empezar:** Al evolucionar APIs necesitas convivir con versiones `/v1/` y `/v2/` mientras las apps móviles antiguas se actualizan.

> **Problema real:** Despliegas cambios incompatibles en `/api/productos` y todas las apps instaladas en teléfonos dejan de funcionar el mismo día.

> **Modelo mental:** El enrutamiento por versión en el borde dirige `/api/v1/*` a la ruta compatible y `/api/v2/*` a la nueva, midiendo cuándo baja a cero el uso de `v1` para retirarla con seguridad.

#### Cómo funciona

```mermaid
flowchart LR
  Edge["Gateway / BFF"] -->|"/v1/"| V1["Contrato v1 (deprecado con Sunset)"]
  Edge -->|"/v2/"| V2["Contrato v2"]
```

1. **Anunciar deprecación con cabeceras estándar `Deprecation` y `Sunset`:** Avisa con meses de antelación a clientes integrados.
2. **Medir uso real por versión en métricas:** Nunca apagues `v1` sin confirmar que el tráfico es casi cero.
3. **Aplicar límites de tamaño de payload en el borde:** Detiene abusos antes de que lleguen a los servicios internos.

#### Glosario del tema
- **Cabecera `Sunset`:** Cabecera HTTP estándar (RFC 8594) que indica la fecha prevista de retiro de un endpoint.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-bff/versionado.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-bff/package.json` · Comando para probarlo: `node --check node-bff/versionado.mjs`.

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

> **Salida esperada:**
> ```text
> Sintaxis válida en versionado.mjs
> ```

> **Trampa común:** Mantener 5 versiones vivas simultáneamente durante años por no tener una política clara de retiro.

> **Si algo falla:**
> - **Versionado en URL vs cabeceras:** El prefijo `/api/v1/` es el más explícito, fácil de cachear y enrutar en gateways.

> **Dudas frecuentes:**
> - *¿Cuándo NO hace falta crear `/v2/`?* Cuando solo añades campos nuevos opcionales (cambio compatible hacia atrás).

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

> **Antes de empezar:** El Gateway valida el tráfico externo, pero los servicios internos tampoco deben confiar ciegamente en cabeceras manipulables.

> **Problema real:** Un atacante dentro de la red interna envía `X-User-Role: ADMIN` directamente al puerto interno y el servicio obedece.

> **Modelo mental:** En arquitectura Zero-Trust, el borde frena ataques externos y reenvía el token firmado (`Authorization: Bearer ...`) para que cada microservicio verifique la firma criptográfica real.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["Cliente externo"] -->|"HTTPS + JWT"| Edge["Gateway / BFF"]
  Edge -->|"Propaga Bearer JWT"| Int["node-pedidos verifica firma"]
```

1. **Eliminar cabeceras internas no confiables al entrar por el borde:** Limpia cualquier `x-internal-*` que venga de internet.
2. **Propagar el JWT original o emitir un token interno firmado de vida corta:** Evita cabeceras planas falsificables.
3. **Exponer solo el borde a internet; mantener `node-catalogo` y `node-pedidos` en red privada:** Reduce drásticamente la superficie de ataque.

#### Glosario del tema
- **Trust Boundary:** Frontera donde cambia el nivel de confianza de los datos y deben validarse identidad y entradas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-bff/limpiar-cabeceras.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-bff/package.json` · Comando para probarlo: `node --check node-bff/limpiar-cabeceras.mjs`.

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

> **Salida esperada:**
> ```text
> Sintaxis válida en limpiar-cabeceras.mjs
> ```

> **Trampa común:** Publicar los puertos internos (`3001`, `3002`, `5432`) en `0.0.0.0` directo a internet saltándose el Gateway.

> **Si algo falla:**
> - **¿mTLS entre BFF y servicios?** En Kubernetes con service mesh o certificados internos, mTLS añade autenticación mutua automática.

> **Dudas frecuentes:**
> - *¿El BFF puede cachear respuestas públicas?* Sí, respuestas de catálogo público con TTL corto reducen carga en picos.

#### Ejercicio verificable 3
¿Por qué el borde (Gateway/BFF) debe eliminar cabeceras internas como `x-internal-*` recibidas desde internet?

**Respuesta esperada:** Para impedir que un atacante externo falsifique cabeceras de confianza dirigidas a servicios internos

</details>

> **Hacia dónde vamos:** Ya tienes listo *Agregador BFF en Node con degradación parcial vía Promise.allSettled sin bloquear la ficha de producto* dentro de `~/labs/node-microservices/aurora-node-ms`. En el [Módulo 11: Mensajería y datos Node](/curso/node-microservices/11) continuaremos sobre estos mismos archivos para avanzar a **Ruta Node · Mensajería avanzada: Outbox, consumidores idempotentes, Sagas y CQRS**.
