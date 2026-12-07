# Módulo 23: Analítica de datos con Athena y Glue

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Analítica de datos con Athena y Glue**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Data lake y Glue Catalog**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Analítica de datos con Athena y Glue**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Analítica de datos con Athena y Glue**.

**Ficha conceptual (las 5 preguntas clave para Analítica de datos con Athena y Glue):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Analítica de datos con Athena y Glue** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Analítica de datos con Athena y Glue** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Analítica de datos con Athena y Glue** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Analítica de datos con Athena y Glue**. |


### Tema 1: Data lake y Glue Catalog · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: catalogar en AWS Glue Data Catalog, sin copiar ni mover los objetos de S3, los archivos de ubicación histórica que Firehose (Módulo 16) deposita en `rutaflow-ubicaciones-historico`, y consultarlos directamente con SQL desde Amazon Athena. Prerrequisitos: Módulo 16 completo.

**Problema real:** Un equipo acumula meses de eventos GPS JSON en S3 (`rutaflow-ubicaciones-historico`) y, cada vez que negocio pide un reporte de kilómetros o zonas con demoras, intenta levantar un proceso ETL para cargar terabytes en PostgreSQL o descargar archivos localmente con scripts Python. Eso duplica almacenamiento, exige mantener bases de datos costosas encendidas 24/7 y retrasa cualquier consulta ad-hoc. Con un Data Lake en S3 + Glue Catalog + Athena (análogo a BigQuery sobre GCS o Azure Synapse Serverless), consultas directamente sobre los archivos en S3 pagando únicamente por consulta ejecutada.

**Modelo mental:** La arquitectura separa **almacenamiento**, **metadatos** y **cómputo**: (1) **S3** guarda los archivos crudos baratos e inmutables; (2) **Glue Catalog** funciona como un diccionario externo ("schema-on-read") que registra nombre de base de datos, tabla, columnas, formato (`SerDe` / `InputFormat`) y la ruta `s3://...` donde viven los ficheros; y (3) **Athena** es un motor SQL serverless (basado en Presto/Trino) que lee esa definición del Glue Catalog al momento de consultar y devuelve resultados en S3 sin haber movido los datos de origen.

#### CÓMO FUNCIONA
```mermaid
flowchart BT
    A["Data lake (S3, datos crudos, cualquier formato)"] --> B["Glue Catalog (metadatos: esquema, formato, ubicación)"]
    B --> C["Athena (consulta SQL usando esos metadatos, sin mover los datos)"]
```

1. **Almacenamiento desacoplado en S3:** El *data lake* guarda archivos crudos (CSV, JSON, Parquet) directamente en S3 a bajo costo sin obligarte a transformarlos ni cargarlos antes en una base de datos tradicional.
2. **Capa de metadatos en Glue Catalog:** Glue no duplica los datos; únicamente registra la definición lógica de cada tabla (columnas, tipos, formato de serialización y prefijo S3 donde viven los archivos).
3. **Consultas serverless con Athena:** Cuando ejecutas SQL en Athena, este consulta primero el Glue Catalog para saber dónde leer y cómo interpretar los bytes, y escanea directamente los archivos en S3 sin moverlos.

#### Conceptos clave
- **Data Lake (S3):** Repositorio centralizado de almacenamiento de objetos capaz de guardar datos crudos estructurados, semiestructurados (JSON, CSV) o columnares (Parquet) a bajo costo sin esquema rígido previo a la escritura.
- **AWS Glue Data Catalog:** Metastore compatible con Apache Hive que almacena definiciones de bases de datos, tablas, esquemas de columnas y ubicaciones S3 para que Athena, EMR o Redshift Spectrum los compartan.
- **Schema-on-read:** Enfoque por el cual el esquema de columnas se aplica al leer los datos mediante los metadatos del catálogo, en lugar de validar y transformar todo antes de guardarlo (*schema-on-write*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Apuntar el campo `Location` de una tabla Glue a un archivo individual (`s3://bucket/datos/archivo.json`) en vez de a un **prefijo/carpeta** (`s3://rutaflow-ubicaciones-historico/`): Athena/Hive espera un directorio S3 y falla o lee cero filas si apuntas a un objeto único. También es un error habitual olvidar configurar el `SerDe` correcto (por ejemplo `org.openx.data.jsonserde.JsonSerDe` para líneas JSON) o poner la carpeta `resultados/` de salida de Athena dentro del mismo prefijo escaneado por la tabla, provocando que Athena lea sus propios CSV de resultados como si fueran datos nuevos.

```bash
aws glue create-database --database-input '{"Name":"tienda"}'
aws glue create-table --database-name tienda --table-input '{"Name":"pedidos","StorageDescriptor":{...}}'
```

```bash
aws glue create-database --database-input '{"Name":"rutaflow_analytics"}'
aws glue create-table --database-name rutaflow_analytics --table-input '{
  "Name":"ubicaciones",
  "StorageDescriptor":{
    "Columns":[{"Name":"conductorId","Type":"string"},{"Name":"lat","Type":"double"},{"Name":"lon","Type":"double"}],
    "Location":"s3://rutaflow-ubicaciones-historico/",
    "InputFormat":"org.apache.hadoop.mapred.TextInputFormat"
  }
}'
aws athena start-query-execution --query-string "SELECT conductorId, lat, lon FROM rutaflow_analytics.ubicaciones LIMIT 5" \
  --result-configuration OutputLocation=s3://rutaflow-ubicaciones-historico/resultados/
```

#### Ejercicio verificable 1
Crea la base de datos `rutaflow_analytics` y la tabla `ubicaciones` en Glue Catalog (asegurando que la ruta de `OutputLocation` de Athena apunte a un prefijo separado, p. ej. `s3://rutaflow-athena-resultados/` o fuera del prefijo de datos), ejecuta `SELECT conductorId, lat, lon FROM rutaflow_analytics.ubicaciones LIMIT 5` y consulta el estado de la ejecución con `aws athena get-query-execution`.

**Respuesta esperada:** `aws glue get-table --database-name rutaflow_analytics --name ubicaciones` devuelve las columnas `conductorId`, `lat` y `lon` apuntando a `s3://rutaflow-ubicaciones-historico/`, y `aws athena start-query-execution` retorna un `QueryExecutionId` cuyo estado en `get-query-execution` alcanza `SUCCEEDED` sin mover los archivos originales en S3.

</details>

### Tema 2: Glue Crawler y Athena · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: automatizar el descubrimiento del esquema real de `rutaflow-ubicaciones-historico` mediante un **AWS Glue Crawler** (incluyendo espera asíncrona de su ejecución) y consultar la tabla autogenerada desde Athena sin declarar manualmente columnas ni `SerDe`. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Un Data Lake recibe decenas de datasets nuevos cada semana con decenas de columnas anidadas y formatos mixtos (JSON, CSV, Parquet) que evolucionan con el tiempo. Declarar y mantener a mano cada `create-table` en JSON es lento, propenso a errores de tipos (`int` vs `bigint`, nombres de columna mal escritos) y se rompe en cuanto los productores añaden un campo nuevo al evento GPS.

**Modelo mental:** Un **Glue Crawler** es un inspector asíncrono que apunta a uno o varios prefijos de S3 (`S3Targets`), muestrea los archivos reales usando clasificadores integrados, infiere nombres de columnas, tipos de datos y carpetas de partición, y crea o actualiza automáticamente la tabla en el **Glue Data Catalog**. Como el crawler tarda segundos o minutos en recorrer S3, `start-crawler` regresa de inmediato y debes consultar `get-crawler` hasta que `Crawler.State` vuelva a `READY` antes de lanzar consultas en Athena.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    S3["rutaflow-ubicaciones-historico (S3)"] --> CR["Glue Crawler
(infiere esquema real)"]
    CR --> GC["Glue Catalog
(tabla ubicaciones_historico)"]
    GC --> AT["Athena
(consulta SQL)"]
```

1. **Descubrimiento automático con Glue Crawler:** El crawler inspecciona los archivos depositados en el bucket `rutaflow-ubicaciones-historico`, detecta el formato e infiere automáticamente los nombres y tipos de columnas sin redactar DDL a mano.
2. **Registro en el catálogo:** Con el esquema inferido, el crawler crea o actualiza la tabla `ubicaciones_historico` dentro de Glue Catalog apuntando a las rutas exactas en S3.
3. **Explotación inmediata en Athena:** En cuanto la tabla queda registrada, cualquier analista o servicio puede consultar `SELECT ... FROM ubicaciones_historico` en Athena sobre los datos recién llegados.

#### Conceptos clave
- **Glue Crawler:** Proceso gestionado que recorre rutas de S3, DynamoDB o JDBC, detecta formato y esquema mediante clasificadores y sincroniza tablas y particiones en Glue Data Catalog.
- **Clasificador (Classifier):** Componente del crawler que reconoce el formato del archivo (JSON, CSV, Parquet, Avro) para extraer su estructura de columnas y delimitadores.
- **Ciclo de estado `RUNNING` -> `READY`:** Máquina de estados de ejecución de un crawler; solo al volver a `READY` (con `LastCrawl.Status: SUCCEEDED`) quedan consolidados los cambios en el catálogo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Ejecutar `aws glue get-table` o una consulta `SELECT` en Athena inmediatamente después de `aws glue start-crawler` sin esperar a que el estado regrese a `READY`: fallará con `EntityNotFoundException` o leerá el esquema antiguo. Además, en AWS real los Glue Crawlers se facturan por DPU-hora (mínimo de 10 minutos por ejecución si no vigilas su frecuencia): ejecutar un crawler cada minuto sobre millones de archivos pequeños dispara la factura innecesariamente frente a particionar o añadir particiones con `ALTER TABLE ADD PARTITION`.

```bash
aws glue create-crawler --name crawler-pedidos --targets '{"S3Targets":[{"Path":"s3://analytics-bucket/pedidos"}]}' --database-name tienda
aws glue start-crawler --name crawler-pedidos
```

```bash
aws athena start-query-execution --query-string "SELECT cliente, SUM(monto) as total FROM tienda.pedidos GROUP BY cliente ORDER BY total DESC" --result-configuration OutputLocation=s3://analytics-bucket/resultados/
```

```bash
aws glue start-crawler --name crawler-pedidos
# → descubre esquema automáticamente y lo registra en Glue Catalog

aws athena start-query-execution --query-string "SELECT ... FROM tienda.pedidos ..."
# → consulta SQL directa sobre los archivos en S3, usando ese esquema
```

```bash
aws glue create-crawler --name crawler-ubicaciones --role arn:aws:iam::000000000000:role/glue-crawler-role \
  --targets '{"S3Targets":[{"Path":"s3://rutaflow-ubicaciones-historico/"}]}' --database-name rutaflow_analytics
aws glue start-crawler --name crawler-ubicaciones
# El crawler es asíncrono: espera a que vuelva a READY antes de leer la tabla.
sleep 5
until [ "$(aws glue get-crawler --name crawler-ubicaciones --query 'Crawler.State' --output text)" = "READY" ]; do
  echo "crawler en curso…"; sleep 5
done
aws glue get-table --database-name rutaflow_analytics --name ubicaciones_historico --query 'Table.StorageDescriptor.Columns'
```

#### Ejercicio verificable 2
Crea y ejecuta `crawler-ubicaciones` apuntando a `s3://rutaflow-ubicaciones-historico/` (asegurándote de que no haya subcarpetas de resultados mezcladas dentro del mismo path o usando exclusiones), espera con el bucle `until` hasta que su estado sea `READY`, inspecciona las columnas inferidas y ejecuta una consulta `SELECT COUNT(*)` en Athena sobre la tabla generada.

**Respuesta esperada:** `aws glue get-crawler --name crawler-ubicaciones --query 'Crawler.State'` transiciona de `RUNNING`/`STOPPING` a `READY`, `aws glue get-table` lista automáticamente las columnas detectadas (`conductorId`, `lat`, `lon` o equivalentes del archivo en S3) y la consulta `SELECT COUNT(*)` en Athena finaliza en `SUCCEEDED`.

</details>

### Tema 3: Parquet vs CSV, y partition pruning · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: medir, con bytes escaneados reales (`DataScannedInBytes`), cuánto cuesta y tarda de más consultar `rutaflow-ubicaciones-historico` en formato texto sin particionar frente a usar almacenamiento columnar (**Apache Parquet**) y particionamiento por fecha (**partition pruning**). Prerrequisitos: Tema 2 de este módulo.

**Problema real:** Un dashboard ejecuta cada 5 minutos `SELECT conductorId FROM rutaflow_analytics.ubicaciones WHERE anio=2026 AND mes=10 AND dia=5` sobre 10 TB de históricos acumulados en JSON/CSV dentro de un único prefijo plano en S3. Como Athena cobra \$5 por TB escaneado y no hay particiones ni formato columnar, cada consulta lee los 10 TB completos (todas las fechas y todas las columnas, incluida telemetría pesada que ni siquiera está en el `SELECT`), generando miles de dólares mensuales por una consulta que en realidad necesitaba solo unos pocos megabytes de un solo día.

**Modelo mental:** Optimizar costos y latencia en Athena ataca dos dimensiones distintas del volumen leído en S3: (1) **Partition Pruning** (poda de particiones) organiza los archivos en carpetas estilo Hive (`anio=2026/mes=10/dia=05/`), permitiendo que Athena descarte directorios enteros antes de abrir ningún archivo cuando el `WHERE` filtra por esa clave; y (2) **Apache Parquet** almacena datos por *columnas* en lugar de por filas y aplica compresión/estadísticas min-max por bloque: si solo haces `SELECT conductorId`, Athena lee únicamente los bytes de esa columna e ignora `lat`, `lon` y demás campos, reduciendo el escaneo entre un 80 % y un 98 %.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["Sin particiones"] --> A1["Athena escanea TODOS los archivos de la tabla, filtra después"]
    B["Con particiones + partition pruning"] --> B1["Athena IGNORA por completo las carpetas fuera del filtro, sin leerlas"]
```

1. **Tabla sin particiones (escaneo completo):** Si todos los archivos viven mezclados en un solo prefijo, Athena debe descargar y leer cada byte de la tabla antes de aplicar el `WHERE`, disparando tanto el tiempo de consulta como el costo por terabyte escaneado.
2. **Particionamiento + *partition pruning*:** Al organizar los archivos en carpetas por criterio de filtro (por ejemplo `anio=2026/mes=03/`) y usar formato columnar como Parquet, Athena descarta en fase de planificación todas las carpetas fuera del filtro.
3. **Impacto directo en costo y latencia:** Como los prefijos descartados ni siquiera se leen de S3, una consulta mensual sobre años de histórico puede costar y tardar una fracción mínima.

#### REGLA PRÁCTICA
Si tus consultas casi siempre filtran por una misma columna (como la fecha), particiona la tabla por esa columna: partition pruning hace que Athena ni siquiera lea los archivos fuera del filtro, en vez de escanearlos todos y descartar después.

#### Conceptos clave
- **Partition Pruning (Poda de particiones):** Optimización del motor SQL que omite por completo la lectura de prefijos/carpetas en S3 que no coinciden con el predicado `WHERE` sobre columnas de partición.
- **Apache Parquet:** Formato de archivo columnar comprimido y autodescriptivo que permite leer solo las columnas solicitadas en el `SELECT` (*column projection*) y saltar bloques internos según estadísticas min/max.
- **`DataScannedInBytes`:** Métrica reportada en `QueryExecution.Statistics` de Athena que indica exactamente cuántos bytes leyó el motor desde S3 y determina directamente el costo facturable de la consulta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Guardar los archivos en S3 bajo carpetas particionadas (`anio=2026/mes=10/dia=05/`), pero olvidar registrar las nuevas particiones en el Glue Catalog (mediante `MSCK REPAIR TABLE`, `ALTER TABLE ADD PARTITION` o Partition Projection): Athena devolverá **cero filas** aunque los archivos estén físicamente en S3. También es un error frecuente particionar con demasiada granularidad (por `conductorId` o por segundo), creando millones de archivos minúsculos de pocos KB donde la latencia de listar y abrir archivos en S3 destruye la ganancia del *pruning*.

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
aws athena start-query-execution --query-string "SELECT conductorId FROM rutaflow_analytics.ubicaciones WHERE anio=2026 AND mes=10 AND dia=5" \
  --result-configuration OutputLocation=s3://rutaflow-ubicaciones-historico/resultados/
aws athena get-query-execution --query-execution-id <id-de-la-ejecucion-anterior> --query 'QueryExecution.Statistics.DataScannedInBytes'
```

#### Ejercicio verificable 3
Ejecuta dos consultas sobre tus datos históricos y compara `DataScannedInBytes` con `get-query-execution`: (1) `SELECT *` sin cláusula `WHERE` sobre la tabla completa; y (2) `SELECT conductorId` filtrando por la partición `WHERE anio=2026 AND mes=10 AND dia=5` (o sobre la variante Parquet particionada). Calcula el porcentaje de reducción de bytes escaneados entre ambas ejecuciones.

**Respuesta esperada:** `QueryExecution.Statistics.DataScannedInBytes` reporta un volumen estrictamente menor en la consulta con filtro de partición (y aún menor al seleccionar solo `conductorId` en formato Parquet) frente al `SELECT *` completo, demostrando cómo *partition pruning* y el almacenamiento columnar reducen directamente el costo por TB escaneado en Athena.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Data lake y Glue Catalog**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Analítica de datos con Athena y Glue** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
No se configuran presupuestos ni alertas de facturación, y un bucle o recurso olvidado multiplica la factura mensual.

#### Procedimiento recomendado antes de programar (Analítica de datos con Athena y Glue)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Analítica de datos con Athena y Glue** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Analítica de datos con Athena y Glue** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Analítica de datos con Athena y Glue** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Analítica de datos con Athena y Glue** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Analítica de datos con Athena y Glue** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Analítica de datos con Athena y Glue** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 22](/curso/cloud/22) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 24](/curso/cloud/24).
