# Módulo 24: Bases de datos de grafos y búsqueda — Neptune y OpenSearch

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Bases de datos de grafos y búsqueda — Neptune y OpenSearch**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Bases de datos de grafos — cuando las relaciones son el dato**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Bases de datos de grafos y búsqueda — Neptune y OpenSearch**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Bases de datos de grafos y búsqueda — Neptune y OpenSearch**.

**Ficha conceptual (las 5 preguntas clave para Bases de datos de grafos y búsqueda — Neptune y OpenSearch):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Bases de datos de grafos y búsqueda — Neptune y OpenSearch** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Bases de datos de grafos y búsqueda — Neptune y OpenSearch** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Bases de datos de grafos y búsqueda — Neptune y OpenSearch** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Bases de datos de grafos y búsqueda — Neptune y OpenSearch**. |


### Tema 1: Bases de datos de grafos — cuando las relaciones son el dato · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: reconocer, mediante el caso real de sugerir repartidores de respaldo, cuándo las consultas multi-salto sobre relaciones superan al modelo clave-valor de DynamoDB. Prerrequisitos: Módulo 4 completo.

**Problema real:** Responder preguntas conectadas como "qué repartidores cubrieron antes la misma zona que Ana y además no tienen entregas activas hoy" en DynamoDB o en tablas relacionales muy normalizadas obliga a ejecutar múltiples rondas de lectura en la aplicación o `JOIN` costosos cuyo tiempo crece con la profundidad de las relaciones.

**Modelo mental:** En una base de datos de grafos (*Property Graph*), las entidades son **vértices (`V`)** y sus conexiones con atributos son **aristas (`E`)** almacenadas con adyacencia directa; recorrer 2, 3 o 5 saltos con Gremlin cuesta según el subgrafo cercano al nodo inicial y no según el volumen total de registros.

#### Conceptos clave
- **Vértice (`V`):** Nodo del grafo que representa una entidad de negocio (por ejemplo, un repartidor o una zona geográfica) con sus propiedades.
- **Arista (`E`):** Relación dirigida y etiquetada entre dos vértices (por ejemplo, `cubrio_zona`) que también puede almacenar propiedades como fecha o frecuencia.
- **Traversal multi-salto:** Navegación encadenada por aristas (`out()`, `in()`, `dedup()`) expresada en lenguajes de grafo como Gremlin o openCypher.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Intentar modelar recorridos de 3 o más saltos en DynamoDB mediante `Scan` encadenados o múltiples GSIs buscando latencia constante, o caer en el error inverso de usar un grafo costoso para simples búsquedas puntuales por ID de guía.
```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
pregunta_por_clave="SELECT * FROM entregas WHERE guia = 'RF-001'"
pregunta_multi_salto="g.V().has('nombre','Ana').out('cubrio_zona').in('cubrio_zona').dedup()"
echo "clave: $pregunta_por_clave"
echo "grafo: $pregunta_multi_salto"
```

#### Ejercicio verificable 1
Amplía la comparación anterior imprimiendo una tercera consulta Gremlin que excluya al repartidor origen (`Ana`) del resultado de respaldo usando `.where(neq('ana'))` o `.has('nombre', neq('Ana'))`, y documenta en salida estándar qué hace cada paso del traversal.

```bash
pregunta_respaldo="g.V().has('nombre','Ana').as('origen').out('cubrio_zona').in('cubrio_zona').where(neq('origen')).dedup().values('nombre')"
echo "respaldo: $pregunta_respaldo"
```

**Respuesta esperada:** La consola imprime la cadena del traversal completo donde `.as('origen')` marca el vértice inicial, `.out('cubrio_zona').in('cubrio_zona')` salta por las zonas compartidas, `.where(neq('origen'))` evita recomendar a Ana misma y `.dedup().values('nombre')` devuelve nombres únicos de respaldo.

</details>

### Tema 2: Neptune en Floci — un servidor Gremlin real, no una simulación · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: crear el clúster real de Amazon Neptune en Floci —respaldado por un servidor Gremlin en Docker— donde RutaFlow modela qué repartidores cubrieron qué zonas. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Desarrollar consultas de grafo contra simulaciones estáticas que no ejecutan TinkerPop oculta errores reales de sintaxis Gremlin, diferencias de serialización de tipos y fallos de conexión WebSocket que solo explotan al desplegar contra Amazon Neptune en AWS.

**Modelo mental:** En Floci, `aws neptune create-db-cluster` levanta tanto el plano de control compatible con las APIs de administración de Neptune como un contenedor real de Apache TinkerPop Gremlin Server en Docker, exponiendo el endpoint y puerto reales para clientes de grafo estándar.

#### Conceptos clave
- **DB Cluster (Neptune):** Recurso de plano de control que agrupa el almacenamiento del grafo y expone el endpoint de lectura/escritura y puerto del motor.
- **Gremlin Server (Apache TinkerPop):** Motor de ejecución de grafos basado en WebSocket/HTTP que interpreta traversals Gremlin sobre vértices y aristas reales.
- **Plano de control vs plano de datos:** Separación entre la gestión del clúster (`create-db-cluster`, `describe-db-clusters`) y la ejecución de consultas sobre el puerto del servidor Gremlin.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Intentar abrir una sesión Gremlin contra el puerto devuelto inmediatamente después de `create-db-cluster` sin esperar a que el clúster alcance estado `available` y el contenedor Docker termine de iniciar, o intentar enviar consultas Gremlin directamente al endpoint de control de AWS CLI (`4566`) en lugar del puerto específico de Neptune.
```bash
# archivo: src/labs/modulo-28/tema-2-neptune-real.sh — ejecutar con: bash tema-2-neptune-real.sh
aws neptune create-db-cluster --db-cluster-identifier demo-grafo --engine neptune
PUERTO=$(aws neptune describe-db-clusters --db-cluster-identifier demo-grafo \
  --query 'DBClusters[0].Port' --output text)
docker ps | grep gremlin
```

```bash
aws neptune create-db-cluster --db-cluster-identifier demo-grafo --engine neptune
PUERTO=$(aws neptune describe-db-clusters --db-cluster-identifier demo-grafo \
  --query 'DBClusters[0].Port' --output text)
docker ps | grep gremlin
```

#### Ejercicio verificable 2
Consulta en una sola salida de tabla los campos `DBClusterIdentifier`, `Status`, `Engine` y `Port` de `demo-grafo` para confirmar que el servidor Gremlin quedó provisionado y conocer el puerto al que debe apuntar tu driver TinkerPop.

```bash
aws neptune describe-db-clusters --db-cluster-identifier demo-grafo \
  --query 'DBClusters[0].{Id:DBClusterIdentifier,Estado:Status,Motor:Engine,Puerto:Port}' --output table
```

**Respuesta esperada:** La tabla muestra `Id: demo-grafo`, `Motor: neptune`, `Estado: available` (o estado activo tras el arranque) y el número de `Puerto` asignado (típicamente `8182` o el puerto dinámico mapeado por Floci), coincidiendo con el contenedor visible en `docker ps | grep gremlin`.

</details>

### Tema 3: OpenSearch — modo simulado y modo real · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: crear un dominio OpenSearch, indexar la descripción de un paquete real de RutaFlow y distinguir cuándo operas frente al modo simulado frente a un motor OpenSearch real. Prerrequisitos: Módulo 9 (los paquetes/tareas del proyecto final).

**Problema real:** Buscar envíos por palabras parciales o descripciones libres (`"caja fragil"`, `"retraso aduana"`) mediante `Scan` con filtros en DynamoDB o consultas `LIKE '%texto%'` en SQL escala linealmente con el tamaño de la tabla y carece de tokenización, tolerancia lingüística y ordenamiento por relevancia.

**Modelo mental:** OpenSearch tokeniza los campos textuales de cada documento JSON y los almacena en un **índice invertido** (`palabra → lista de documentos + puntuación BM25`), de modo que las consultas `_search` localizan coincidencias en milisegundos sin recorrer todos los registros uno a uno.

#### Conceptos clave
- **Índice invertido:** Estructura de datos que mapea cada término normalizado hacia los documentos donde aparece, acelerando búsquedas de texto completo.
- **Dominio OpenSearch:** Clúster gestionado que expone una API REST JSON (`/indice/_doc`, `/indice/_search`) bajo un `Endpoint` HTTP dedicado.
- **Modo simulado vs modo real:** En Floci, el modo simulado responde rápido en memoria para flujos básicos, mientras que el modo real ejecuta un nodo OpenSearch completo con analizadores, relevancia y agregaciones nativas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Esperar en AWS real que `create-domain` esté listo en segundos (un dominio real tarda 10–15 minutos en pasar de `Processing=true` a disponible), o asumir que el modo simulado soporta todas las consultas DSL avanzadas (fuzziness, pipelines de ingesta o agregaciones complejas) igual que un nodo OpenSearch real.

```bash
# archivo: src/labs/modulo-28/tema-3-opensearch.sh — ejecutar con: bash tema-3-opensearch.sh
aws opensearch create-domain --domain-name demo-busqueda --engine-version "OpenSearch_2.11" \
  --cluster-config InstanceType=m5.large.search,InstanceCount=1 \
  --ebs-options EBSEnabled=true,VolumeType=gp2,VolumeSize=10
ENDPOINT=$(aws opensearch describe-domain --domain-name demo-busqueda --query 'DomainStatus.Endpoint' --output text)
curl -X POST "http://$ENDPOINT/paquetes/_doc/1" -H "Content-Type: application/json" \
  -d '{"guia": "RF-001", "descripcion": "caja fragil electronica"}'
curl "http://$ENDPOINT/paquetes/_search?q=fragil"
```

```bash
aws opensearch create-domain --domain-name demo-busqueda --engine-version "OpenSearch_2.11" \
  --cluster-config InstanceType=m5.large.search,InstanceCount=1 \
  --ebs-options EBSEnabled=true,VolumeType=gp2,VolumeSize=10
ENDPOINT=$(aws opensearch describe-domain --domain-name demo-busqueda --query 'DomainStatus.Endpoint' --output text)
curl -X POST "http://$ENDPOINT/paquetes/_doc/1" -H "Content-Type: application/json" \
  -d '{"guia": "RF-001", "descripcion": "caja fragil electronica"}'
curl "http://$ENDPOINT/paquetes/_search?q=fragil"
```

#### Ejercicio verificable 3
Indexa un segundo paquete (`paquetes/_doc/2`) con `"guia": "RF-002"` y `"descripcion": "sobre urgente documentos legales"` en `demo-busqueda` y ejecuta una búsqueda por la palabra `urgente` verificando el total de coincidencias.

```bash
ENDPOINT=$(aws opensearch describe-domain --domain-name demo-busqueda --query 'DomainStatus.Endpoint' --output text)
curl -fsS -X POST "http://$ENDPOINT/paquetes/_doc/2" -H "Content-Type: application/json" \
  -d '{"guia": "RF-002", "descripcion": "sobre urgente documentos legales"}'
curl -fsS "http://$ENDPOINT/paquetes/_search?q=urgente"
```

**Respuesta esperada:** El `POST` responde con `"result":"created"` (o `"updated"`) y `"_id":"2"`, y el `_search?q=urgente` devuelve en `hits.hits` únicamente el documento de la guía `RF-002` sin mezclar el documento `RF-001`.

</details>

### Tema 4: Eligiendo entre Neptune, OpenSearch y DynamoDB · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: mapear las tres preguntas operativas reales de RutaFlow —buscar por clave exacta de guía, recorrer relaciones entre entidades y buscar por texto libre— a los tres almacenes correctos: DynamoDB, Neptune y OpenSearch. Prerrequisitos: Temas 1-3 de este módulo.

**Problema real:** Intentar resolver todas las consultas del negocio con una sola base de datos por evitar la complejidad inicial termina generando `Scan` costosos en DynamoDB, texto sin relevancia o recorridos multi-salto imposibles de mantener en producción.

**Modelo mental:** La **persistencia políglota** asigna cada patrón de lectura a su estructura óptima: **DynamoDB** responde en O(1) por clave conocida (`guia`); **Neptune** recorre relaciones conectadas (`repartidor ↔ zona ↔ pedido`); **OpenSearch** indexa texto libre y filtros combinados (`observaciones`, `descripcion`).

#### Conceptos clave
- **Persistencia políglota:** Estrategia arquitectónica que combina motores especializados (clave-valor, grafo y búsqueda) según el patrón de acceso de cada consulta.
- **Fuente de verdad (System of Record):** Base transaccional principal (como DynamoDB) desde la cual se proyectan copias especializadas hacia índices de búsqueda o grafos.
- **Proyección asíncrona:** Replicación eventual de cambios hacia OpenSearch o Neptune usando streams y eventos en lugar de escrituras síncronas acopladas desde el cliente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Escribir en DynamoDB, OpenSearch y Neptune de forma síncrona dentro del mismo endpoint HTTP sin compensación: si falla el tercer motor, los datos quedan desincronizados; en su lugar, escribe en la fuente de verdad y propaga cambios vía DynamoDB Streams o EventBridge.

```bash
# archivo: src/labs/modulo-28/tema-4-tres-vistas.sh — ejecutar con: bash tema-4-tres-vistas.sh
# El endpoint se recupera por nombre de dominio, no de la sesión del Tema 3.
ENDPOINT=$(aws opensearch describe-domain --domain-name demo-busqueda --query 'DomainStatus.Endpoint' --output text)

aws dynamodb get-item --table-name demo-entregas --key '{"guia":{"S":"RF-001"}}'
curl -s "http://$ENDPOINT/paquetes/_search?q=fragil" | head -c 200
echo
# equivalente conceptual en Gremlin: recorrer relaciones del mismo pedido
echo "g.V().has('guia','RF-001').out('procesado_por').values('nombre')"
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
aws dynamodb get-item --table-name ShipmentEvents --key '{"shipmentId":{"S":"env-4471"},"sequence":{"N":"1"}}'
curl "http://$ENDPOINT/paquetes/_search?q=fragil"
# (consulta Gremlin del Tema 1, con un cliente de Apache TinkerPop contra el puerto de Neptune)
```

#### Ejercicio verificable 4
Ejecuta una comprobación rápida de los tres motores de RutaFlow (listado de tablas DynamoDB, conteo/búsqueda en el índice `paquetes` de OpenSearch y estado del clúster `demo-grafo` en Neptune) para validar las tres vistas activas.

```bash
ENDPOINT=$(aws opensearch describe-domain --domain-name demo-busqueda --query 'DomainStatus.Endpoint' --output text)
aws dynamodb list-tables --query 'TableNames'
curl -fsS "http://$ENDPOINT/paquetes/_count"
aws neptune describe-db-clusters --db-cluster-identifier demo-grafo --query 'DBClusters[0].{Id:DBClusterIdentifier,Estado:Status,Puerto:Port}'
```

**Respuesta esperada:** `list-tables` devuelve las tablas clave-valor disponibles, `_count` en OpenSearch devuelve `"count"` ≥ 1 sobre el índice `paquetes`, y `describe-db-clusters` confirma `demo-grafo` disponible para consultas Gremlin.

</details>

### Tema 5: Datos de series temporales: escritura por tiempo, reducción de resolución y retención · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: modelar lecturas de sensores indexadas por entidad y tiempo, detectar picos anómalos y aplicar reducción de resolución (*downsampling*) con retención escalonada usando `sqlite3`. Prerrequisitos: cliente `sqlite3` instalado (incluido en macOS y la mayoría de distribuciones Linux; en Windows descárgalo desde sqlite.org) y carpeta `academia-labs/cloud/series`.

**Problema real:** Conservar métricas minuto a minuto de cientos de camiones o sensores IoT sin expiración ni agregación multiplica los costos de almacenamiento en servicios como Amazon Timestream o InfluxDB y vuelve lentas las consultas de tendencias trimestrales o anuales.

**Modelo mental:** Una serie temporal se comporta como un registro **append-only ordenado por `(entidad, instante)`** gobernado por políticas de ciclo de vida: alta resolución en almacenamiento caliente para alertas recientes, **downsampling** por ventanas (`min`, `avg`, `max`) para histórico medio y expiración automática por TTL.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    S["sensor cada minuto"] --> C["crudo: 7 días"]
    C -->|"por hora: min, prom, max"| H["horario: 12 meses"]
    H -->|"por día"| D["diario: 5 años"]
```

1. **Ingesta de alta resolución a corto plazo:** El sensor escribe una lectura cada minuto en la tabla de datos crudos, conservando máxima precisión solo durante 7 días cuando resulta útil para depurar incidentes recientes.
2. **Reducción progresiva de resolución (*downsampling*):** Al envejecer, una agregación horaria resume 60 lecturas en `min`, `prom` y `max` conservándolas por 12 meses, y una agregación diaria compacta aún más la serie para retener tendencias por 5 años.
3. **Equilibrio entre precisión y almacenamiento:** Así consultas tendencias históricas de años en milisegundos sin pagar por almacenar ni escanear millones de puntos crudos por minuto.

#### Conceptos clave
- **Downsampling (Reducción de resolución):** Agregación de puntos crudos de alta frecuencia en resúmenes periódicos (por hora o día) conservando métricas clave como mínimo, promedio y máximo.
- **Índice compuesto `(entidad, instante)`:** Ordenación física que agrupa las lecturas de un mismo camión en rango temporal continuo, evitando escaneos completos de tabla.
- **Retención escalonada (Tiering / TTL):** Política que mueve o resume datos antiguos hacia capas más baratas antes de eliminarlos al vencer su ventana de retención.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Reducir resolución guardando únicamente el promedio (`avg`) y descartando `min`/`max`, lo que oculta picos peligrosos de corta duración (como una puerta abierta a `9.5 °C` dentro de una hora con promedio `5.1 °C`), o indexar solo por `instante` sin incluir la entidad (`camion`) al inicio del índice.

Crea `series.sql`. Todo ocurre en SQL: una CTE recursiva genera las 180 lecturas y un `GROUP BY` por hora las reduce:

```sql
-- series.sql — lecturas por minuto, reducidas a una fila por hora (downsampling)
-- Tabla típica de series temporales: tiempo + etiqueta + valor, ordenada por tiempo.
CREATE TABLE temperatura (instante TEXT, camion TEXT, grados REAL);
CREATE INDEX idx_tiempo ON temperatura (camion, instante);

-- 3 horas, una lectura por minuto: sube durante cada hora y vuelve a bajar.
WITH RECURSIVE minutos(m) AS (SELECT 0 UNION ALL SELECT m + 1 FROM minutos WHERE m < 179)
INSERT INTO temperatura
SELECT strftime('%Y-%m-%dT%H:%M', '2026-11-18 08:00', '+' || m || ' minutes'), 'CAM-7',
       CASE WHEN m = 125 THEN 9.5                 -- puerta abierta: pico
            ELSE 4.0 + (m % 60) / 30.0 END
FROM minutos;

SELECT printf('%d lecturas crudas -> %d filas por hora',
              count(*), count(DISTINCT substr(instante, 1, 13)))
FROM temperatura;

-- Reducción de resolución: una fila por hora con mínimo, promedio y máximo.
SELECT printf('%s:00  min %.1f  prom %.1f  max %.1f  (%d lecturas)%s',
              substr(instante, 1, 13), min(grados), avg(grados), max(grados), count(*),
              CASE WHEN max(grados) > 8 THEN '  <- revisar cadena de frío' ELSE '' END)
FROM temperatura WHERE camion = 'CAM-7'
GROUP BY substr(instante, 1, 13) ORDER BY 1;
```

```bash
cd academia-labs/cloud/series
sqlite3 :memory: < series.sql
```

```text
180 lecturas crudas -> 3 filas por hora
2026-11-18T08:00  min 4.0  prom 5.0  max 6.0  (60 lecturas)
2026-11-18T09:00  min 4.0  prom 5.0  max 6.0  (60 lecturas)
2026-11-18T10:00  min 4.0  prom 5.1  max 9.5  (60 lecturas)  <- revisar cadena de frío
```

#### Ejercicio verificable 5
Ejecuta `series.sql` concatenando una consulta puntual sobre los datos crudos que filtre las lecturas de `CAM-7` con `grados > 8.0` para comprobar qué información exacta conserva el nivel crudo frente al agregado horario.

```bash
cd academia-labs/cloud/series
{ cat series.sql; echo "SELECT instante, camion, grados FROM temperatura WHERE camion = 'CAM-7' AND grados > 8.0;"; } | sqlite3 :memory:
```

**Respuesta esperada:** Además del resumen de las 3 horas (`08:00`, `09:00`, `10:00`), la consulta final imprime exactamente la lectura anómala puntual `2026-11-18T10:05|CAM-7|9.5`, demostrando por qué el nivel crudo se conserva 7 días antes de resumirse.

</details>

#### Laboratorio 28.1 y 28.2 — Grafos (Neptune) y búsqueda full-text (OpenSearch)

Elige el motor según el patrón de consulta: traversal multi-salto sobre relaciones en grafo frente a tokenización y relevancia por texto completo:

```bash
# Consulta de conteo en OpenSearch (búsqueda full-text sobre índice de envíos)
curl -fsS -X POST "http://localhost:9200/envios/_search" \
  -H "Content-Type: application/json" \
  -d '{"query":{"match":{"observaciones":"retraso aduana"}}}'

# Verificación de clúster Neptune / estado de endpoint de grafo
aws neptune describe-db-clusters --query 'DBClusters[].{Id:DBClusterIdentifier,Estado:Status,Endpoint:Endpoint}'
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Bases de datos de grafos — cuando las relaciones son el dato**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Bases de datos de grafos y búsqueda — Neptune y OpenSearch** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucket de almacenamiento o base de datos se crea con acceso público (`0.0.0.0/0`) durante pruebas y nunca se restringe a la subred privada.

#### Procedimiento recomendado antes de programar (Bases de datos de grafos y búsqueda — Neptune y OpenSearch)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Bases de datos de grafos y búsqueda — Neptune y OpenSearch** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Bases de datos de grafos y búsqueda — Neptune y OpenSearch** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Bases de datos de grafos y búsqueda — Neptune y OpenSearch** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Bases de datos de grafos y búsqueda — Neptune y OpenSearch** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Bases de datos de grafos y búsqueda — Neptune y OpenSearch** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Bases de datos de grafos y búsqueda — Neptune y OpenSearch** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 23](/curso/cloud/23) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 25](/curso/cloud/25).
