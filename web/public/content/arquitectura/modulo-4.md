# Módulo 4: Borde del sistema, balanceo de carga, API Gateway y Rate Limiting

> **Tu punto de partida real:** Ya diseñaste el dominio y la persistencia interna. Ahora construyes la frontera exterior de la arquitectura: cómo entran las peticiones por Internet a través de **balanceadores L4/L7**, cómo separar rutas y clientes con **API Gateway / BFF**, y cómo proteger los recursos internos con **Rate Limiting** y degradación controlada.

> **De dónde venimos:** En el [Módulo 3: Datos, índices y caché](/curso/arquitectura/3) cerraste *Análisis de índices con EXPLAIN, estrategia Cache-Aside y matriz de decisión SQL/NoSQL/Sharding*. Ahora abres `~/labs/arquitectura/m4` dentro del proyecto **Arquitectura de Tienda Aurora** para dar el siguiente paso lógico: **Borde del sistema, balanceo de carga, API Gateway y Rate Limiting**.

## Aprende construyendo

### Tema 1: Balanceadores de carga (L4 vs L7), reverse proxy y health checks activos · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el balanceo en **Capa 4 (TCP/UDP)** frente al balanceo en **Capa 7 (HTTP/HTTPS)**;
- diseñar endpoints separados de salud: **`/livez` (liveness)** frente a **`/readyz` (readiness)**;
- configurar algoritmos de reparto (Round-Robin, Least Connections) y drenado limpio al desplegar.

> **Antes de seguir:** Un sistema con tres réplicas detrás de un balanceador no sirve de nada si el balanceador sigue mandando tráfico hacia una réplica que perdió la conexión a su base de datos.

> **Problema real:** Un equipo configura el health check del balanceador comprobando únicamente que el proceso responde `200 OK` en `/ping` estático. Cuando PostgreSQL se reinicia, la réplica sigue respondiendo `200 OK` en `/ping`, pero falla el 100 % de las peticiones reales de usuarios, o al revés: ponen una consulta lenta en `/livez` y Kubernetes mata el pod entero durante un pico temporal de la DB.

> **Modelo mental:** Un **balanceador L4** dirige coches en la autopista leyendo solo la matrícula de destino (IP + puerto) sin abrir las ventanillas: rapidísimo pero ciego al contenido. Un **balanceador L7** (como NGINX o Envoy) abre el sobre HTTP y lee la ruta (`/api/pagos` vs `/static/`), cabeceras y cookies para enrutar con inteligencia. Y sus dos semáforos son distintos: **`/livez`** pregunta «¿el proceso sigue vivo o está colgado?» (si falla, reiníciame); **`/readyz`** pregunta «¿estoy listo para recibir clientes ahora mismo?» (si falla, sáquenme del balanceador temporalmente sin matarme).

#### Cómo funciona

```mermaid
flowchart LR
  User["Clientes"] -->|"TLS + HTTP"| LB["Balanceador L7 (NGINX / Envoy)"]
  LB -->|"GET /readyz -> 200 OK"| App1["Instancia 1 (Activa)"]
  LB -.->|"GET /readyz -> 503 (DB saturada)"| App2["Instancia 2 (Excluida del tráfico sin reiniciar)"]
```

1. **Capa 4 vs Capa 7:** L4 reenvía paquetes TCP sin terminar TLS ni parsear HTTP (ideal para tráfico masivo o TCP puro); L7 termina TLS, aplica caché/compresión, inyecta `X-Request-Id` y enruta por path/host.
2. **Liveness vs Readiness:** `/livez` debe ser ultraligero (solo comprueba que el event loop / hilo principal responde, nunca dependencias externas); `/readyz` sí comprueba dependencias críticas o estado de drenado (*graceful shutdown*).
3. **Least Connections:** Para peticiones con duraciones desiguales (ej. reportes rápidos vs exportaciones lentas), repartir hacia la instancia con **menos conexiones activas** evita saturar un nodo.

#### Glosario del tema
- **Balanceador L7 (Capa de Aplicación):** Proxy inverso que inspecciona cabeceras, rutas y métodos HTTP para tomar decisiones de enrutamiento, terminación TLS y limitación de tráfico.
- **Readiness Probe (`/readyz`):** Comprobación periódica que indica al balanceador si una instancia está preparada para recibir tráfico nuevo sin errores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m4` · Archivo/entorno terminal en `~/labs/arquitectura/m4` · Estado previo: arrancas limpio en `~/labs/arquitectura/m4` tras completar la preparación inicial del capítulo · Ejecución: `node - << 'EOF'`.

Implementa un balanceador L7 mínimo en Node.js con soporte de `readiness` activo (que excluye automáticamente una instancia cuando su `/readyz` devuelve `503`) y reparto Round-Robin:

```bash
node - << 'EOF'
const instancias = [
  { id: 'app-1', ready: true, activa: true },
  { id: 'app-2', ready: false, activa: true }, // Aún calentando o DB caída
  { id: 'app-3', ready: true, activa: true },
];

let cursor = 0;
function elegirInstancia() {
  const sanas = instancias.filter((i) => i.activa && i.ready);
  if (!sanas.length) return { status: 503, body: 'Sin instancias listas' };
  const elegida = sanas[cursor % sanas.length];
  cursor++;
  return { status: 200, instance: elegida.id };
}

console.log([1, 2, 3, 4].map(() => elegirInstancia()));
instancias[1].ready = true;
console.log('Tras recuperar app-2:', [1, 2, 3].map(() => elegirInstancia()));
EOF
```

> **Salida esperada:** Las primeras 4 peticiones se reparten exclusivamente entre `app-1` y `app-3` sin tocar `app-2`; en cuanto `app-2` pasa `/readyz` a `true`, entra de nuevo en rotación limpia.

> **Trampa común:** Enlazar `/livez` a una consulta contra PostgreSQL o un servicio externo: si PostgreSQL parpadea 15 segundos, el orquestador mata y reinicia todos tus contenedores API a la vez causando una tormenta de arranque en frío (*cold-start storm*).

> **Si algo falla:**
> - **Errores `502 Bad Gateway` durante despliegues:** Tu instancia cerró conexiones abruptamente al recibir `SIGTERM`. Implementa *graceful shutdown*: marca `/readyz = false` primero, espera unos segundos a que el balanceador deje de mandar tráfico nuevo y cierra solo tras terminar peticiones en curso.

> **Dudas frecuentes:**
> - *¿Sticky sessions (afinidad por IP/cookie) es buena práctica?* Evítalas siempre que puedas: impiden repartir carga uniformemente y rompen sesiones al escalar o reiniciar nodos. Guarda el estado de sesión en Redis/DB compartida.

#### Ejercicio verificable 1
¿Qué diferencia práctica existe entre `/livez` (liveness) y `/readyz` (readiness) respecto a consultar la base de datos dentro del health check?

**Respuesta esperada:** /livez no debe consultar dependencias externas para no reiniciar el pod en vano, mientras /readyz sí valida si puede recibir tráfico
</details>

### Tema 2: API Gateway y Backend for Frontend (BFF): agregación, autenticación y desacople de clientes · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir las responsabilidades transversales de un **API Gateway** (TLS, autenticación, rate limit, enrutamiento) frente a un **BFF (*Backend for Frontend*)**;
- evitar convertir el API Gateway en un monolito inteligente lleno de reglas de negocio;
- componer respuestas en un BFF con **degradación elegante** cuando falla una fuente secundaria.

> **Antes de seguir:** La pantalla de inicio de una app móvil necesita datos del usuario, saldo y últimas 3 recomendaciones, pero darle al teléfono 6 llamadas distintas por red móvil 4G dispara la latencia y la batería.

> **Problema real:** Un equipo mete toda la lógica de agregación de pantallas, formateo de monedas y reglas de descuentos dentro de scripts complejos en un único API Gateway centralizado. Ahora el equipo de Web y el equipo de iOS se bloquean mutuamente para desplegar cualquier cambio de pantalla.

> **Modelo mental:** El **API Gateway** es la garita de seguridad del recinto: comprueba pases JWT, aplica límites de velocidad y dirige el tráfico hacia el edificio correcto sin saber nada del negocio. El **BFF (*Backend for Frontend*)** es el asistente personal exclusivo de cada cliente (un BFF para Web, otro para Móvil): agrupa 3 llamadas internas rápidas en una sola respuesta adaptada exactamente a esa pantalla y, si un bloque opcional falla, entrega el resto de la pantalla con un fallback elegante.

#### Cómo funciona

```mermaid
flowchart LR
  Mob["App Móvil"] -->|"1 petición ligera"| BFFM["BFF Móvil (agrega + degrada si falla reco)"]
  Web["Navegador Web"] -->|"1 petición rica"| BFFW["BFF Web"]
  BFFM --> S1["Servicio Pedidos (Crítico)"]
  BFFM -.->|"Timeout 150ms"| S2["Servicio Recomendaciones (Opcional)"]
```

1. **Gateway delgado:** El API Gateway resuelve preocupaciones de borde puras (terminación TLS, validación de firma JWT, enrutamiento, logging, rate limit), nunca lógica de dominio.
2. **Un BFF por experiencia distinta:** Separa BFF Web y BFF Móvil solo cuando las necesidades de payload, formato o cadencia de entrega difieran claramente; si ambos son idénticos, un solo BFF basta.
3. **Degradación elegante (*Graceful Degradation*):** En llamadas paralelas (`Promise.allSettled`), distingue datos críticos (si fallan, aborta) de datos opcionales (si fallan o vencen timeout, devuelve lista vacía o caché vieja).

#### Glosario del tema
- **API Gateway:** Punto único de entrada que centraliza enrutamiento, seguridad perimetral, cuotas y telemetría hacia servicios internos.
- **BFF (Backend for Frontend):** Capa backend dedicada a adaptar, agregar y optimizar respuestas específicamente para un tipo de interfaz cliente (ej. móvil vs web).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m4` · Archivo/entorno terminal en `~/labs/arquitectura/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/arquitectura/m4` · Ejecución: `node - << 'EOF'`.

Implementa un agregador BFF en Node.js usando `Promise.allSettled` que combine una fuente crítica (`perfil`) con una fuente secundaria lenta (`recomendaciones`) degradando limpiamente ante fallo:

```bash
node - << 'EOF'
async function cargarPantallaInicio(simularFalloReco) {
  const [perfilRes, recoRes] = await Promise.allSettled([
    Promise.resolve({ nombre: 'Carlos', plan: 'Pro' }),
    simularFalloReco ? Promise.reject(new Error('Timeout 150ms')) : Promise.resolve(['Curso Docker', 'Curso SQL']),
  ]);

  if (perfilRes.status === 'rejected') {
    return { status: 503, body: { error: 'Perfil no disponible' } };
  }
  return {
    status: 200,
    body: {
      perfil: perfilRes.value,
      recomendaciones: recoRes.status === 'fulfilled' ? recoRes.value : [],
      degradado: recoRes.status === 'rejected',
    },
  };
}

(async () => {
  console.log('Normal:', await cargarPantallaInicio(false));
  console.log('Con fallo secundario:', await cargarPantallaInicio(true));
})();
EOF
```

> **Salida esperada:** Aun cuando el servicio secundario de recomendaciones falla, el BFF devuelve `200 OK` con el perfil intacto, `recomendaciones: []` y `degradado: true`.

> **Trampa común:** Encadenar las llamadas dentro del BFF de forma secuencial (`await perfil; await pedidos; await reco;`) sumando las latencias en lugar de lanzarlas en paralelo con `Promise.allSettled` y timeout acotado.

> **Si algo falla:**
> - **Tu BFF empieza a contener cálculos de impuestos o cambios de estado de inventario:** Señal clara de fuga de dominio: mueve las reglas de negocio de vuelta al servicio de dominio correspondiente y deja el BFF solo para adaptación y composición.

> **Dudas frecuentes:**
> - *¿Puedo empezar sin API Gateway dedicado?* Sí: en un monolito modular detrás de un proxy inverso (NGINX / Cloud LB), ya tienes borde suficiente sin añadir otra capa de red innecesaria hasta tener múltiples servicios.

#### Ejercicio verificable 2
¿Por qué la lógica compleja de negocio (como calcular descuentos o validar stock) nunca debe vivir dentro de la configuración o plugins del API Gateway?

**Respuesta esperada:** Porque convierte el Gateway en un cuello de botella acoplado difícil de probar y desplegar independientemente
</details>

### Tema 3: Rate Limiting (`Token Bucket` y `Sliding Window`) y degradación controlada bajo picos de carga · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- comparar algoritmos de **Rate Limiting** en el borde (**Fixed Window**, **Sliding Window Log/Counter** y **Token Bucket**);
- aplicar **Load Shedding** (descarte rápido de peticiones excedentes) antes de que las colas internas agoten la RAM y tumbaran el servidor entero;
- diseñar cuotas por cliente (`API Key`, `tenant_id`, IP real) con cabeceras estándar `RateLimit-*` y `Retry-After`.

> **Antes de seguir:** Cuando un sistema recibe 10 veces su capacidad máxima, si intenta atender a todo el mundo a la vez, la latencia sube al infinito y nadie recibe respuesta; rechazar rápido el exceso salva al 100 % de los clientes dentro de cuota.

> **Problema real:** Un cliente automatiza un script sin pausa que dispara 2.000 peticiones/segundo a un endpoint caro de búsqueda. Sin Rate Limiting ni Load Shedding en el borde, la base de datos se satura y todos los demás clientes sufren caídas totales durante 20 minutos.

> **Modelo mental:** Imagina un restaurante con 20 mesas (**capacidad del backend**): si llegan 200 personas a la puerta y metes a las 200 dentro del comedor a esperar de pie encima de las mesas, los camareros no pueden moverse y nadie come. **Rate Limiting + Load Shedding** pone un recepcionista en la puerta: atiende fluidamente a las 20 mesas permitidas y a quien excede la cuota le dice amablemente en 1 milisegundo «vuelve en 5 segundos (`429 Retry-After: 5`)».

#### Cómo funciona

```mermaid
flowchart LR
  Traffic["Tráfico entrante (1.000 req/s)"] --> Edge["Borde: Rate Limiter (Sliding Window / Token Bucket)"]
  Edge -->|"Dentro de cuota (200 req/s)"| Backend["Backend saludable (latencia estable)"]
  Edge -->|"Exceso (800 req/s)"| Fast429["429 Too Many Requests (< 1 ms, protege CPU/DB)"]
```

1. **Fixed Window vs Sliding Window:** *Fixed Window* (reinicia contador cada minuto en punto) sufre ráfagas dobles en el segundo `59` y `00`; *Sliding Window Counter* pondera la ventana anterior y elimina esos picos fronterizos con memoria mínima (`O(1)`).
2. **Load Shedding por prioridad:** Bajo saturación severa, descarta primero peticiones no críticas (ej. autocompletado o analítica) reservando capacidad para operaciones críticas (ej. checkout).
3. **Estado compartido en Redis:** En arquitecturas con múltiples nodos detrás de un balanceador, los contadores de cuota viven en Redis (con scripts Lua atómicos) para evitar que cada instancia sume por separado.

#### Glosario del tema
- **Sliding Window Counter:** Algoritmo de limitación de tasa que estima el uso en la ventana móvil actual ponderando la ventana previa y la actual para suavizar saltos de borde.
- **Load Shedding:** Técnica de protección donde un sistema saturado rechaza intencionalmente el tráfico sobrante de forma inmediata para preservar su estabilidad y latencia para el resto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m4` · Archivo/entorno terminal en `~/labs/arquitectura/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/arquitectura/m4` · Ejecución: `python3 - << 'EOF'`.

Implementa en Python el algoritmo **Sliding Window Counter** (ponderación O(1) entre ventana previa y actual) y comprueba cómo suaviza el borde frente al cambio de minuto:

```bash
python3 - << 'EOF'
def permitir_sliding_window(prev_count, curr_count, elapsed_pct, limit):
    # Pondera lo que queda de la ventana anterior + la ventana actual
    estimado = prev_count * (1.0 - elapsed_pct) + curr_count
    if estimado + 1 > limit:
        return False, round(estimado, 2)
    return True, round(estimado + 1, 2)

# Límite: 100 req/min. Venimos de 80 req en el minuto previo y llevamos 25% del minuto actual (15s)
print("Caso A (curr=20):", permitir_sliding_window(80, 20, 0.25, 100))
print("Caso B (curr=45):", permitir_sliding_window(80, 45, 0.25, 100))
EOF
```

> **Salida esperada:** Con `curr=20` el peso estimado es `80*0.75 + 20 = 80.0 <= 100` (permite -> `81.0`); con `curr=45` alcanza `105.0 > 100` y frena la doble ráfaga en el borde (`False`).

> **Trampa común:** Bloquear con `500` cuando Redis del Rate Limiter falla: decide explícitamente si tu política ante caída de Redis es *fail-open* (dejar pasar para no tumbar tu negocio por culpa de la caché) o *fail-closed* (bloquear endpoints muy sensibles).

> **Si algo falla:**
> - **Clientes legítimos quedan bloqueados tras una IP corporativa compartida:** Aplica límites por `tenant_id` o `API Key` en endpoints autenticados y reserva los límites por IP únicamente para tráfico anónimo.

> **Dudas frecuentes:**
> - *¿Qué cabeceras HTTP ayudan a clientes buenos a respetar tus límites?* Devuelve `Retry-After: <segundos>` en errores `429` junto a `RateLimit-Limit`, `RateLimit-Remaining` y `RateLimit-Reset` para que los SDKs ajusten su ritmo sin golpear a ciegas.

#### Ejercicio verificable 3
¿Qué problema del algoritmo *Fixed Window* resuelve el enfoque *Sliding Window Counter* sin necesidad de almacenar el timestamp de cada petición individual?

**Respuesta esperada:** El pico de doble tráfico en el cambio entre una ventana y la siguiente|doble ráfaga en los bordes de ventana
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Audita el borde de entrada de tu arquitectura comprobando:
1. Que tu balanceador distingue `/livez` (sin dependencias externas) de `/readyz` y realiza apagado ordenado (*graceful shutdown*).
2. Que tu API Gateway / BFF mantiene la lógica de negocio en los servicios internos y degrada fuentes secundarias con timeouts acotados.
3. Que aplicas Rate Limiting por clave adecuada (`tenant_id`/`user_id` o IP real) con algoritmo sin picos de borde y respuesta `429`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Diseño del borde con health checks L7, BFF resiliente y política de límites por cuota* en `~/labs/arquitectura/m4`. En el [Módulo 5: REST, gRPC e idempotencia](/curso/arquitectura/5) tomarás exactamente esta base para construir **Comunicación entre servicios: REST, gRPC, eventos e idempotencia**.
