# Módulo 1: Logging centralizado con Loki, Promtail y LogQL

> **Tu punto de partida real:** Ya emites logs JSON limpios con `request_id`, pero si tu sistema corre en doce contenedores distintos o en Kubernetes, entrar uno por uno ejecutando `docker logs` o `kubectl logs` durante una caída es lento y se pierde cuando un Pod muere. Aquí centralizas todos los logs con **Grafana Loki + Promtail** en Docker Compose, entiendes por qué Loki indexa solo etiquetas, y escribes consultas **LogQL** para filtrar campos JSON y calcular tasas de error.

> **De dónde venimos:** En el [Módulo 0: Logs estructurados JSON](/curso/observabilidad/0) cerraste *Servicio instrumentado con logs JSON estructurados, rotación acotada y propagación de request_id*. Ahora abres `~/labs/observabilidad/m1` dentro del proyecto **Operar Tienda Aurora con SLO** para dar el siguiente paso lógico: **Logging centralizado con Loki, Promtail y LogQL**.

## Aprende construyendo

### Tema 1: Arquitectura de Loki: indexar etiquetas y no el cuerpo completo · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar la diferencia arquitectónica clave entre **Elasticsearch/OpenSearch** (indexación de texto completo) y **Grafana Loki** (indexación exclusiva de etiquetas de flujo);
- elegir qué campos son seguros como **labels** de Loki (`service`, `env`, `namespace`) y qué campos pertenecen al cuerpo JSON (`request_id`, `user_id`, `path`);
- prevenir la **explosión de cardinalidad** en Loki antes de colapsar el almacén.

> **Antes de seguir:** Buscar logs no debería costar más en servidores y RAM que la propia aplicación que estás monitoreando.

> **Problema real:** Un equipo despliega Elasticsearch para indexar cada palabra de 200 GB diarios de logs y pronto gasta más dinero en nodos de Elasticsearch con mucha RAM que en sus microservicios. Luego migran a Loki, pero el desarrollador mete `request_id` y `ip_cliente` como *labels* indexados: crean millones de flujos (*streams*) únicos y Loki se cae igualmente por falta de memoria.

> **Modelo mental:**
> - **Elasticsearch** es como crear un **índice alfabético detallado de absolutamente cada palabra** en todos los libros de una biblioteca: encuentras cualquier palabra al instante, pero ese índice ocupa casi tanto espacio y memoria como los propios libros.
> - **Grafana Loki** es como clasificar los libros únicamente por **estantería y etiqueta en el lomo** (`service="pagos"`, `env="prod"`), guardando el texto comprimido en bloques económicos tipo S3. Cuando buscas `request_id="req-99"`, Loki abre solo la estantería de `pagos + prod` y escanea en paralelo ese texto comprimido en segundos con una fracción mínima de memoria y coste.

#### Cómo funciona

```mermaid
flowchart LR
  App["Contenedores emitiendo JSON"] --> Promtail["Promtail / Alloy (agente recolector)"]
  Promtail -->|"Asigna labels bajos: service, env"| Loki["Grafana Loki (solo indexa labels + chunks comprimidos)"]
  Loki -->|"LogQL: {service='pagos'} | json | level='error'"| Graf["Grafana Explore"]
```

1. **Regla de oro de etiquetas (*low cardinality*):** Un *label* de Loki debe tener pocos valores acotados y estables (`service`, `env`, `cluster`, `container`).
2. **Cardinalidad prohibida en labels:** Jamás pongas `request_id`, `trace_id`, `user_id`, `order_id`, `ip` ni marcas de tiempo como labels de Loki; déjalos dentro del cuerpo JSON donde LogQL los extrae al vuelo con `| json`.
3. **Agente recolector (`Promtail` / `Grafana Alloy`):** Corre como contenedor o DaemonSet en cada nodo leyendo `/var/lib/docker/containers` o API de Docker/Kubernetes y enviando lotes comprimidos hacia Loki HTTP (`:3100/loki/api/v1/push`).

#### Glosario del tema
- **Grafana Loki:** Sistema de agregación de logs horizontal inspirado en Prometheus que indexa únicamente metadatos (*labels*) en lugar del texto completo de los mensajes.
- **Explosión de cardinalidad:** Crecimiento descontrolado del número de series o flujos únicos causado por incluir valores de alta variabilidad (UUIDs, usuarios, URLs) dentro de etiquetas indexadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m1` · Archivo/entorno `loki-config.yaml` · Estado previo: arrancas limpio en `~/labs/observabilidad/m1` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/obs-lab-m1/loki-stack && cd ~/obs-lab-m1/loki-stack`.

Comprueba las buenas y malas etiquetas diseñando la configuración mínima válida de `loki-config.yaml` (almacenamiento local en disco/chunks TSDB moderno) y revisando qué labels extrae Promtail:

```bash
mkdir -p ~/obs-lab-m1/loki-stack && cd ~/obs-lab-m1/loki-stack
cat <<'EOF' > loki-config.yaml
auth_enabled: false

server:
  http_listen_port: 3100

common:
  instance_addr: 127.0.0.1
  path_prefix: /loki
  storage:
    filesystem:
      chunks_directory: /loki/chunks
      rules_directory: /loki/rules
  replication_factor: 1
  ring:
    kvstore:
      store: inmemory

schema_config:
  configs:
    - from: 2024-01-01
      store: tsdb
      object_store: filesystem
      schema: v13
      index:
        prefix: index_
        period: 24h
EOF

grep -nE "http_listen_port:|store:|schema:" loki-config.yaml
```

> **Salida esperada:** Configuración limpia de Loki v3 usando el esquema moderno **`tsdb` (`v13`)** con retención de índice cada 24h listo para arrancar sin base externa en Compose.

> **Trampa común:** Crear una regla en `promtail` (`pipeline_stages: - json: ... - labels: { request_id: "" }`) pensando que así las búsquedas por `request_id` serán más rápidas: destruirás el rendimiento de Loki creando un stream distinto en disco por cada petición individual. Usa `| json | request_id="abc"` en la consulta, **nunca** promociones `request_id` a label.

> **Si algo falla:**
> - **Loki falla al iniciar con `schema_config` incompatible en imágenes Loki 3.x:** Las imágenes Loki 3+ exigen `store: tsdb` con `schema: v13` (el esquema antiguo `boltdb-shipper` fue deprecado).

> **Dudas frecuentes:**
> - *¿Promtail sigue manteniéndose o qué recomienda Grafana actualmente?* Promtail sigue funcionando ampliamente, y Grafana impulsa **Grafana Alloy** como agente unificado moderno capaz de recolectar logs para Loki, métricas para Prometheus y trazas OpenTelemetry en un solo binario.

#### Ejercicio verificable 1
Tienes un log JSON con `{ "service": "pagos", "env": "prod", "level": "error", "user_id": "u-98234", "request_id": "f47ac10b" }`. ¿Cuáles de esos campos **NO** debes convertir nunca en etiquetas indexadas (*labels*) de Loki para evitar explosión de cardinalidad?

**Respuesta esperada:** user_id y request_id
</details>

### Tema 2: Pila local Compose con app JSON, Promtail y Grafana Loki · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- levantar una pila completa de logging centralizado en Docker Compose: **Generador JSON + Promtail/Alloy + Loki + Grafana**;
- configurar `promtail-config.yaml` con `docker_sd_configs` para descubrir automáticamente contenedores locales y etiquetarlos con su nombre de servicio Compose;
- enviar logs directos o recolectados hacia Loki y verificar su ingesta real por API HTTP.

> **Antes de seguir:** Entender Loki sobre diapositivas no basta; levantar el stack en un único `compose.yaml` de 50 líneas te deja un laboratorio real que puedes probar en segundos en tu portátil.

> **Problema real:** Levantas Loki y Grafana en Compose, entras a Grafana Explore y no aparece ningún log de tu aplicación porque faltaba el puente recolector (`Promtail`), o Promtail no tenía permisos para leer el socket de Docker y nadie configuró el *datasource* en Grafana automáticamente.

> **Modelo mental:** La tubería local tiene cuatro piezas ordenadas:
> 1. **App emisora** escribe JSON puro a `stdout`.
> 2. **Promtail** lee el socket Docker (`/var/run/docker.sock`), descubre cada contenedor activo, lee su flujo `stdout`/`stderr`, añade los labels limpios (`service`, `container`) y los empuja por HTTP hacia Loki.
> 3. **Loki (`:3100`)** recibe, comprime y almacena los bloques de logs.
> 4. **Grafana (`:3000`)** viene preconfigurada (*provisioning*) apuntando a `http://loki:3100` para explorar al instante sin clics manuales.

#### Cómo funciona

```mermaid
flowchart LR
  App["Contenedor App (JSON stdout)"] -->|"Leído vía Docker Socket"| PT["Promtail (:9080)"]
  PT -->|"POST /loki/api/v1/push"| Loki["Loki (:3100)"]
  Graf["Grafana (:3000)"] -->|"Consulta LogQL"| Loki
```

1. **Autodiscovery en Compose (`docker_sd_configs`):** Promtail consulta al demonio Docker qué contenedores existen y extrae automáticamente la etiqueta `com.docker.compose.service` como label `service`.
2. **Provisioning de Grafana:** Colocar un archivo `datasources.yaml` montado en `/etc/grafana/provisioning/datasources/` registra Loki automáticamente al arrancar Grafana.
3. **Healthcheck antes de consultar:** Verifica `/ready` en Loki (`http://127.0.0.1:3100/ready`) antes de lanzar consultas para evitar falsos errores en el arranque frío (Loki tarda ~10s en inicializar el ring).

#### Glosario del tema
- **Grafana Provisioning:** Mecanismo declarativo mediante archivos YAML montados en `/etc/grafana/provisioning/` para preconfigurar orígenes de datos (Loki, Prometheus, Tempo) y tableros sin clics manuales.
- **`docker_sd_configs`:** Configuración de descubrimiento de servicios en Promtail que detecta automáticamente contenedores Docker en ejecución a través del socket `/var/run/docker.sock`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m1` · Archivo/entorno `promtail-config.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/observabilidad/m1` · Ejecución: `cd ~/obs-lab-m1/loki-stack`.

Completa la pila en `~/obs-lab-m1/loki-stack` añadiendo `promtail-config.yaml`, `grafana-datasources.yaml` y `compose.yaml`, levanta los servicios, verifica `/ready` en Loki y consulta por API que los logs JSON de la app ya llegaron a Loki:

```bash
cd ~/obs-lab-m1/loki-stack
cat <<'EOF' > promtail-config.yaml
server:
  http_listen_port: 9080

positions:
  filename: /tmp/positions.yaml

clients:
  - url: http://loki:3100/loki/api/v1/push

scrape_configs:
  - job_name: docker-containers
    docker_sd_configs:
      - host: unix:///var/run/docker.sock
        refresh_interval: 5s
    relabel_configs:
      - source_labels: ['__meta_docker_container_name']
        regex: '/(.*)'
        target_label: 'container'
      - source_labels: ['__meta_docker_container_label_com_docker_compose_service']
        target_label: 'service'
    pipeline_stages:
      - docker: {}
EOF

cat <<'EOF' > grafana-datasources.yaml
apiVersion: 1
datasources:
  - name: Loki
    type: loki
    access: proxy
    url: http://loki:3100
    isDefault: true
EOF

cat <<'EOF' > compose.yaml
services:
  loki:
    image: grafana/loki:3.2.0
    command: -config.file=/etc/loki/local-config.yaml
    volumes:
      - ./loki-config.yaml:/etc/loki/local-config.yaml:ro
    ports:
      - "127.0.0.1:3100:3100"

  promtail:
    image: grafana/promtail:3.2.0
    command: -config.file=/etc/promtail/config.yml
    volumes:
      - ./promtail-config.yaml:/etc/promtail/config.yml:ro
      - /var/run/docker.sock:/var/run/docker.sock:ro
    depends_on:
      - loki

  grafana:
    image: grafana/grafana:11.2.0
    environment:
      - GF_AUTH_ANONYMOUS_ENABLED=true
      - GF_AUTH_ANONYMOUS_ORG_ROLE=Admin
    volumes:
      - ./grafana-datasources.yaml:/etc/grafana/provisioning/datasources/loki.yaml:ro
    ports:
      - "127.0.0.1:3000:3000"
    depends_on:
      - loki

  app-emisora:
    image: alpine:3.20
    command:
      - sh
      - -c
      - |
        i=1
        while true; do
          lvl="info"; st=200
          [ $((i % 4)) -eq 0 ] && lvl="error" && st=502
          printf '{"ts":"%s","level":"%s","service":"pagos","request_id":"req-%d","status":%d,"duration_ms":%d}\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$lvl" "$i" "$st" "$((i*15))"
          i=$((i+1))
          sleep 2
        done
EOF

docker compose up -d
sleep 12
curl -sf http://127.0.0.1:3100/ready && echo ""
curl -sG 'http://127.0.0.1:3100/loki/api/v1/query' --data-urlencode 'query={service="app-emisora"}' | head -c 400 && echo ""
```

> **Salida esperada:** `http://127.0.0.1:3100/ready` responde `ready`, y la consulta directa a `/loki/api/v1/query` devuelve las líneas JSON emitidas por `app-emisora` junto a sus etiquetas `service` y `container`, además de poder explorarlas visualmente en `http://127.0.0.1:3000`. Cuando termines tus pruebas del Tema 3, recuerda apagar con `docker compose down`.

> **Trampa común:** Olvidar el stage `- docker: {}` en `pipeline_stages` de Promtail al leer contenedores vía socket Docker: Promtail envía la envoltura JSON interna del driver `json-file` de Docker (`{"log":"...", "stream":"stdout", "time":"..."}`) en vez de desempaquetar la línea real emitida por tu aplicación.

> **Si algo falla:**
> - **Loki responde `404` o `Ingester not ready` justo tras `docker compose up -d`:** Loki tarda unos 10–15 segundos en inicializar su `inmemory` ring; espera unos segundos y vuelve a comprobar `/ready`.

> **Dudas frecuentes:**
> - *¿Puedo enviar logs desde mi aplicación directo hacia Loki sin Promtail?* Técnicamente sí por HTTP, pero **no es recomendable** porque acopla tu código a Loki y si Loki reinicia o se satura perderías logs o bloquearías hilos de tu app. Deja siempre que la app escriba a `stdout` y el agente externo gestione reintentos y buffer.

#### Ejercicio verificable 2
En la configuración de `promtail` para contenedores Docker, ¿qué paso dentro de `pipeline_stages:` extrae automáticamente el mensaje real de la app quitando la envoltura externa de Docker (`{"log":..., "stream":...}`)?

**Respuesta esperada:** - docker: {}
</details>

### Tema 3: Consultas LogQL para filtrar errores y calcular tasas desde logs · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- construir consultas **LogQL** combinando selectores de flujo (`{service="..."}`), filtros de línea (`|=`, `!=`) y analizadores estructurados (`| json`);
- filtrar campos numéricos y textuales ya extraídos (`| json | level="error" | status >= 500`);
- transformar flujos de logs en **métricas numéricas** en vivo mediante `rate(...)` y `count_over_time(...)`.

> **Antes de seguir:** **LogQL** es el lenguaje hermano de PromQL diseñado por Grafana para Loki: primero seleccionas un flujo por etiquetas (barato y rápido) y después procesas el contenido solo de esos logs.

> **Problema real:** Tienes 500.000 líneas de log mezcladas de varios servicios. Quieres saber no solo cuáles fueron los mensajes `error`, sino exactamente **cuántos errores `502` por segundo** ocurrieron en `pagos` durante los últimos 5 minutos y qué peticiones tardaron más de `100 ms`.

> **Modelo mental:** Una consulta **LogQL** tiene forma de **tubería Unix (`|`)**:
> 1. **Selector de flujo (`{service="app-emisora"}`)**: Abre el cajón exacto usando etiquetas de baja cardinalidad.
> 2. **Filtro rápido de texto (`|= "error"`)**: Descarta por texto crudo antes de gastar CPU parseando JSON.
> 3. **Parser estructurado (`| json`)**: Convierte cada línea superviviente en campos consultables (`status`, `duration_ms`, `request_id`).
> 4. **Filtro de campos y formato (`| status >= 500 | line_format "{{.request_id}} fallo en {{.duration_ms}}ms"`)** o **agregación métrica (`sum(rate({service="app-emisora"} | json | level="error" [1m]))`)**.

#### Cómo funciona

```mermaid
flowchart LR
  Sel["1. Selector {service='app-emisora'}"] --> Pre["2. Prefiltro texto |= 'error'"]
  Pre --> Parse["3. Parser | json"]
  Parse -->|"Log Query"| Filter["4a. | status >= 500 (devuelve líneas)"]
  Parse -->|"Metric Query"| Rate["4b. sum(rate(...[1m])) (devuelve gráfico)"]
```

1. **Prefiltrar antes de `| json`:** Poner `|= "error"` *antes* de `| json` evita parsear JSON en el 95 % de líneas `info`, acelerando la consulta hasta 10x.
2. **Operadores de comparación:** Una vez aplicado `| json`, puedes comparar textos (`level="error"`), expresiones regulares (`path=~"/api/v[12]/.*"`) y números (`duration_ms > 100`, `status >= 500`).
3. **Métricas desde logs (`count_over_time` / `rate`):** Envuelve tu filtro en `sum by (service) (rate({service="app-emisora"} | json | level="error" [1m]))` para dibujar gráficas de errores/segundo directamente en Grafana.

#### Glosario del tema
- **LogQL:** Lenguaje de consultas de Grafana Loki para filtrar flujos de registros, extraer campos JSON/logfmt al vuelo y calcular métricas temporales (`rate`, `count_over_time`).
- **Pipeline Stage (`| json`):** Etapa dentro de una consulta LogQL que parsea cada línea de log JSON en tiempo de consulta convirtiendo sus claves en etiquetas temporales filtrables.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Operar Tienda Aurora con SLO** · Carpeta `~/labs/observabilidad/m1` · Archivo/entorno `compose.yaml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/observabilidad/m1` · Ejecución: `cd ~/obs-lab-m1/loki-stack`.

Ejecuta consultas LogQL reales contra tu instancia Loki encendida (filtrando líneas por JSON y calculando tasa `rate` de errores en 1 minuto) y apaga el stack Compose al finalizar:

```bash
cd ~/obs-lab-m1/loki-stack

# 1. Consulta de logs filtrando JSON por status >= 500
curl -sG 'http://127.0.0.1:3100/loki/api/v1/query_range' \
  --data-urlencode 'query={service="app-emisora"} |= "error" | json | status >= 500' \
  --data-urlencode 'limit=5' | jq '.data.result[0].values'

# 2. Consulta métrica: errores por segundo en ventana de 1 minuto
curl -sG 'http://127.0.0.1:3100/loki/api/v1/query' \
  --data-urlencode 'query=sum(rate({service="app-emisora"} |= "error" | json | level="error" [1m]))' | jq '.data.result'

# Limpieza del stack local
docker compose down -v
```

> **Salida esperada:** La primera consulta devuelve hasta 5 eventos JSON cuya clave `status` es `502` (`>= 500`); la segunda consulta devuelve un valor numérico de `errors/segundo` (aprox. `0.125` dado que 1 de cada 4 ciclos cada 2 segundos es error).

> **Trampa común:** Poner `| json` primero sobre un flujo enorme con millones de líneas por minuto y filtrar al final: si sabes que buscas `"error"` o `"ord-991"`, pon siempre primero el filtro de texto rápido (`|= "error" | json | level="error"`) para que Loki descarte el ruido antes de decodificar JSON.

> **Si algo falla:**
> - **La consulta `status >= 500` no devuelve nada aunque el texto dice `502`:** Revisa que `status` en el JSON emitido sea un **número** (`"status": 502`) y no un string entre comillas (`"status": "502"`), o que no haya fallado el parseo JSON (`| __error__=""` ayuda a detectar líneas mal formadas).

> **Dudas frecuentes:**
> - *¿Puedo usar LogQL para extraer campos de logs que no son JSON sino `clave=valor` (como Go/Caddy)?* Sí: sustituye `| json` por `| logfmt` o usa `| pattern "<ip> - <method> <path> <status>"` para logs HTTP clásicos sin regex complicadas.

#### Ejercicio verificable 3
En una consulta LogQL sobre logs JSON muy voluminosos, ¿por qué conviene escribir `{service="pagos"} |= "error" | json | level="error"` en lugar de `{service="pagos"} | json | level="error"`?

**Respuesta esperada:** Porque el filtro de subcadena |= "error" descarta rápido las líneas sin coincidencia antes de gastar CPU parseando cada JSON
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu laboratorio de logging centralizado validando:
1. Diferencias claras de coste y cardinalidad entre indexar labels acotados en Loki (`service`, `env`) frente a prohibir `request_id`/`user_id` como labels.
2. Arranque limpio de `compose.yaml` (Loki TSDB v13 + Promtail con stage `- docker: {}` + Grafana provisionada).
3. Consultas LogQL ejecutadas vía API comprobando `| json | status >= 500` y `rate(...[1m])` y limpieza final con `docker compose down -v`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Pila Loki + Grafana operativa con consultas LogQL filtrando campos JSON y métricas rate()* en `~/labs/observabilidad/m1`. En el [Módulo 2: Métricas Prometheus](/curso/observabilidad/2) tomarás exactamente esta base para construir **Métricas desde cero con Prometheus: modelo pull y tipos**.
