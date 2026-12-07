# Módulo 30: FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Cost Explorer — costos sintetizados a partir de tu estado real**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS**.

**Ficha conceptual (las 5 preguntas clave para FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS**. |


### Tema 1: Cost Explorer — costos sintetizados a partir de tu estado real · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: comprobar que el costo sintetizado en Floci con Cost Explorer varía al crear y eliminar un bucket real, en lugar de devolver cifras estáticas inventadas. Prerrequisitos: Módulo 2 completo.

**Problema real:** Detectar sobrecostos inesperados o recursos huérfanos en la nube sin dominar la agrupación por dimensiones (`SERVICE`, `TAG`, granularidad diaria o mensual) hace que los equipos descubran desviaciones presupuestarias cuando la factura mensual ya cerró.

**Modelo mental:** Cost Explorer lee el inventario vivo de tus recursos mediante enumeradores por servicio (`ResourceUsageEnumerator`), cruza ese uso con el catálogo de tarifas de referencia y agrupa `UnblendedCost` por rango temporal (`Start` inclusivo, `End` exclusivo), granularidad y dimensión.

#### LA ANALOGÍA
Cost Explorer es un libro contable que agrupa el consumo real por dimensiones (servicio, tag, fecha) — un contador que revisa qué tenés encendido ahora mismo, no una factura ficticia desconectada de tu estado real.

**Conceptos clave:** `GetCostAndUsage`, enumerador de uso de recursos, agrupación por dimensión.

Cost Explorer en Floci no factura dinero real —obviamente, no hay tarjeta de crédito involucrada—, pero tampoco devuelve números inventados al azar: sintetiza sus respuestas a partir del estado real de tus recursos en Floci, multiplicado por la instantánea de precios incluida del servicio Pricing. Esto significa que si creas una tabla DynamoDB o lanzas una instancia EC2 y luego consultas `GetCostAndUsage`, verás ese recurso reflejado en el desglose de costo — y si lo eliminas, tu próxima consulta lo refleja también. Cada servicio de Floci que quiere participar en este reporte de costos implementa un pequeño componente (`ResourceUsageEnumerator`) que describe qué tiene actualmente en uso; los servicios sin un modelo de precio específico simplemente aparecen en el catálogo con cantidad cero, visibles pero sin costo asociado.

Puedes agrupar y filtrar exactamente como en AWS real: por servicio, por tipo de recurso, por rango de fechas y granularidad (diaria, mensual). Lo que todavía no está implementado son las funcionalidades más avanzadas — previsión de costos futuros, recomendaciones de dimensionamiento, o el cálculo completo de utilización de instancias reservadas y planes de ahorro, que devuelven estructuras vacías o en cero.

**Analogía:** Cost Explorer en Floci es como un contador que revisa exactamente qué máquinas tienes encendidas en tu taller ahora mismo y te dice cuánto costarían según la tarifa de mercado, en vez de mostrarte una factura ficticia desconectada de lo que realmente tienes funcionando.

**¿Por qué es importante?** Practicar la lectura de reportes de costo agrupados por servicio y dimensión —la habilidad central de FinOps— sin el riesgo de generar una factura real mientras aprendes es exactamente el tipo de práctica segura que un emulador local debe ofrecer.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-29/tema-1-cost-explorer.sh — ejecutar con: bash tema-1-cost-explorer.sh
aws s3 mb s3://demo-costo-antes 2>/dev/null
aws ce get-cost-and-usage --time-period Start=2026-01-01,End=2026-02-01 \
  --granularity MONTHLY --metrics UnblendedCost --group-by Type=DIMENSION,Key=SERVICE
```

En el comando, `--time-period` es la bandera que acota el rango de fechas a analizar; `--granularity` es la bandera que define si el desglose es diario o mensual; `--metrics` es la bandera que elige qué métrica de costo devolver (aquí, costo no combinado); `--group-by` es la bandera que indica por qué dimensión agrupar la respuesta (aquí, por servicio).

**Resultado esperado:** el desglose incluye `S3` con un costo distinto de cero, reflejando el bucket que acabas de crear — la prueba de que Cost Explorer sintetiza sobre tu estado real, no sobre datos inventados.

**Modifica esto:** elimina el bucket con `aws s3 rb s3://demo-costo-antes` y vuelve a consultar `get-cost-and-usage`: confirma que el costo de S3 cambia en la siguiente consulta.

**Cuándo no usarlo:** no uses estos números para decisiones de presupuesto reales; son sintéticos a partir de una instantánea de precios mínima, no una factura real de AWS.

**Cómo crece tu proyecto:** este reporte te permite estimar, mientras desarrollas, cuánto costaría en AWS real la infraestructura que el proyecto va acumulando módulo a módulo.

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Genera el reporte local de costes del entorno de entregas y relaciona sus filas con recursos creados. Etiquétalo como estimación sintetizada: no es una factura ni predice el gasto real.

#### Conceptos clave
- **`GetCostAndUsage`:** Operación principal de Cost Explorer para consultar costos y uso agregados por periodo, granularidad y dimensiones.
- **`UnblendedCost`:** Métrica de costo asignada en el momento en que se consume el recurso, sin prorrateos de descuentos por volumen o reservas.
- **`ResourceUsageEnumerator`:** Componente interno de Floci mediante el cual cada servicio reporta sus recursos activos para sintetizar el cálculo de costo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Tratar la fecha `End` de `--time-period` como inclusiva cuando en AWS Cost Explorer es exclusiva (`Start=2026-01-01,End=2026-02-01` consulta únicamente enero), o usar las cifras sintetizadas locales como si representaran una factura real de AWS con impuestos y transferencia de datos.
```bash
# archivo: src/labs/modulo-29/tema-1-cost-explorer.sh — ejecutar con: bash tema-1-cost-explorer.sh
aws s3 mb s3://demo-costo-antes 2>/dev/null
aws ce get-cost-and-usage --time-period Start=2026-01-01,End=2026-02-01 \
  --granularity MONTHLY --metrics UnblendedCost --group-by Type=DIMENSION,Key=SERVICE
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
aws s3 mb s3://demo-costo-antes
aws ce get-cost-and-usage --time-period Start=2026-01-01,End=2026-02-01 \
  --granularity MONTHLY --metrics UnblendedCost --group-by Type=DIMENSION,Key=SERVICE
```

#### Ejercicio verificable 1
Elimina el bucket `s3://demo-costo-antes` y vuelve a consultar `get-cost-and-usage` agrupando por `SERVICE` para verificar el cambio respecto al reporte anterior con el bucket activo.

```bash
aws s3 rb s3://demo-costo-antes
aws ce get-cost-and-usage --time-period Start=2026-01-01,End=2026-02-01 \
  --granularity MONTHLY --metrics UnblendedCost --group-by Type=DIMENSION,Key=SERVICE \
  --query 'ResultsByTime[0].Groups[].{Servicio:Keys[0],Monto:Metrics.UnblendedCost.Amount}' --output table
```

**Respuesta esperada:** Tras eliminar el bucket, la tabla devuelta refleja la actualización de estado (el servicio S3 desaparece o reduce su `Monto` frente a la consulta previa con el bucket creado), confirmando el vínculo directo con el inventario vivo.

</details>

### Tema 2: Pricing — catálogo de tarifas de referencia · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: consultar el catálogo de tarifas de referencia en AWS Pricing que el Tema 1 utiliza internamente para sintetizar el costo de la infraestructura de RutaFlow. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Calcular presupuestos de arquitectura buscando precios manualmente en páginas web por cada región introduce errores humanos e impide automatizar estimaciones de costo dentro de pipelines de Infraestructura como Código (FinOps *shift-left*).

**Modelo mental:** El servicio AWS Pricing expone una base consultable de SKUs y atributos técnicos (`describe-services`, `get-products`) donde filtras por código de servicio y condiciones `TERM_MATCH` (por ejemplo, `instanceType` y `regionCode`) para recuperar el documento JSON con la tarifa unitaria.

#### Conceptos clave
- **`ServiceCode`:** Identificador canónico de servicio en el catálogo de precios de AWS (por ejemplo, `AmazonEC2`, `AmazonS3`, `AmazonRDS`).
- **`TERM_MATCH`:** Tipo de filtro de `get-products` que exige coincidencia exacta entre un atributo del producto y el valor especificado.
- **`PriceList`:** Lista de documentos JSON devueltos por Pricing que combinan atributos técnicos del SKU con sus términos de precio (*OnDemand* / *Reserved*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Invocar la API de AWS Pricing en regiones como `eu-west-1` o `sa-east-1` en AWS real (el endpoint del catálogo solo vive en `us-east-1` y `ap-south-1`, aunque consultes tarifas de cualquier `regionCode`), o pasar filtros con nombres de campo incorrectos como `region` en lugar de `regionCode`.
```bash
# archivo: src/labs/modulo-29/tema-2-pricing.sh — ejecutar con: bash tema-2-pricing.sh
aws pricing describe-services --service-code AmazonEC2
aws pricing get-products --service-code AmazonEC2 \
  --filters 'Type=TERM_MATCH,Field=instanceType,Value=t3.micro' 'Type=TERM_MATCH,Field=regionCode,Value=us-east-1' \
  --query 'PriceList[0]' --output text
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
aws pricing describe-services --service-code AmazonEC2
aws pricing get-products --service-code AmazonEC2 \
  --filters 'Type=TERM_MATCH,Field=instanceType,Value=t3.micro' 'Type=TERM_MATCH,Field=regionCode,Value=us-east-1' \
  --query 'PriceList[0]' --output text
```

#### Ejercicio verificable 2
Consulta el SKU de `t3.micro` en `us-east-1` y extrae del JSON devuelto el `sku`, `vcpu`, `memory` y `regionCode` para verificar los metadatos del catálogo de tarifas.

```bash
aws pricing get-products --service-code AmazonEC2 \
  --filters 'Type=TERM_MATCH,Field=instanceType,Value=t3.micro' 'Type=TERM_MATCH,Field=regionCode,Value=us-east-1' \
  --query 'PriceList[0]' --output text | python3 -c "import sys,json; p=json.load(sys.stdin)['product']; print(p['sku'], p['attributes'].get('vcpu'), p['attributes'].get('memory'), p['attributes'].get('regionCode'))"
```

**Respuesta esperada:** La salida imprime el identificador `sku` seguido de los atributos técnicos de la instancia (por ejemplo `2 1 GiB us-east-1`), comprobando la estructura consultable de `PriceList`.

</details>

### Tema 3: BCM Data Exports — reportes de costo en formato estándar · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: generar el reporte de costo de RutaFlow en formato Parquet bajo el esquema abierto FOCUS 1.2 mediante BCM Data Exports para integrarlo con herramientas externas de FinOps. Prerrequisitos: Temas 1-2 de este módulo.

**Problema real:** Cada proveedor cloud (AWS CUR, Azure Exports, GCP Billing Export) entrega sus datos de facturación con columnas, nombres y granularidades incompatibles, obligando a los equipos FinOps a mantener tuberías ETL frágiles para consolidar el gasto multi-nube.

**Modelo mental:** BCM Data Exports actúa como un canal de publicación programada hacia S3 que normaliza el consumo en archivos columnares **Parquet** conformes a **FOCUS 1.2** (generados en Floci por el sidecar DuckDB `floci-duck`), transitando por `INITIATION_IN_PROCESS` hasta `DELIVERY_SUCCESS`.

#### LA ANALOGÍA
Exportar es pedirle al contador que entregue el reporte siempre en el mismo formato estándar de la industria, no un PDF de formato libre que cada quien interpreta distinto.

**Conceptos clave:** `CreateExport`, formato Parquet, esquema FOCUS, ciclo de vida de ejecución.

BCM Data Exports resuelve la necesidad de sacar tus datos de costo hacia un formato estándar que herramientas de analítica externas puedan consumir directamente: creas una exportación (`CreateExport`) especificando un destino S3 y un formato de salida —Parquet es el único formato de emisión implementado actualmente en Floci—, y el servicio genera archivos siguiendo el esquema FOCUS 1.2 (FinOps Open Cost and Usage Specification), un estándar de la industria para reportes de costo que no es exclusivo de AWS. Cada ejecución exitosa transiciona de `INITIATION_IN_PROCESS` a `DELIVERY_SUCCESS` (o `DELIVERY_FAILURE`), y produce un archivo Parquet real en tu bucket S3 mediante el mismo motor DuckDB sidecar (`floci-duck`) que ya conociste con Athena en el Módulo 19.

Un detalle importante: aunque le pasas una consulta SQL en `DataQuery.QueryStatement`, Floci no evalúa ese SQL —lo almacena fielmente para que tu código de infraestructura funcione sin cambios, pero la forma de salida real está determinada por el esquema FOCUS incluido, no por tu consulta personalizada.

**Analogía:** BCM Data Exports es como pedirle a tu contador que te entregue el reporte financiero siempre en el mismo formato estándar de la industria, en vez de un PDF con formato libre que cada quien interpreta distinto: la estandarización es lo que permite que herramientas externas lo procesen automáticamente sin adaptación caso por caso.

**¿Por qué es importante?** El esquema FOCUS es un estándar cada vez más adoptado en la industria de FinOps precisamente porque permite comparar costos entre proveedores de nube distintos con el mismo formato — practicar su generación aquí te familiariza con un formato que vas a encontrar en herramientas de análisis de costo reales.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-29/tema-3-bcm-export.sh — ejecutar con: bash tema-3-bcm-export.sh
aws s3 mb s3://demo-facturacion
aws bcm-data-exports create-export --export \
  '{"Name":"demo-reporte","DataQuery":{"QueryStatement":"SELECT * FROM COST_AND_USAGE_REPORT"},"DestinationConfigurations":{"S3Destination":{"S3Bucket":"demo-facturacion","S3Prefix":"focus","S3Region":"us-east-1","S3OutputConfigurations":{"Format":"PARQUET","Compression":"PARQUET","OutputType":"CUSTOM","Overwrite":"OVERWRITE_REPORT"}}},"RefreshCadence":{"Frequency":"SYNCHRONOUS"}}'
aws s3 ls s3://demo-facturacion/focus/ --recursive
```

`--export` es la bandera que recibe el objeto JSON completo que describe la exportación: nombre, consulta, destino S3 y formato de salida — es el único argumento del comando, pero concentra toda la configuración.

**Resultado esperado:** `create-export` devuelve un `ExportArn`; `s3 ls` muestra un archivo `.parquet` real generado por el motor DuckDB sidecar, siguiendo el esquema FOCUS 1.2.

**Modifica esto:** cambia `"Format"` a `"CSV"` y confirma que `create-export` falla con `ValidationException` — solo Parquet está implementado en Floci hoy.

**Cuándo no usarlo:** no esperes que el `QueryStatement` que pasaste filtre el contenido del reporte; Floci lo almacena pero no lo evalúa, la salida siempre sigue el esquema FOCUS completo.

**Cómo crece tu proyecto:** este export es el que El proyecto enviaría a una herramienta externa de FinOps para comparar su costo en AWS, Azure y GCP con el mismo formato estándar.

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Exporta el coste de laboratorio y valida columnas, moneda y periodo antes de agregarlo. Una fila con unidad distinta debe detectarse en vez de sumarse silenciosamente al total.

#### Conceptos clave
- **Formato Parquet:** Formato columnar comprimido optimizado para lecturas analíticas rápidas desde Athena, DuckDB o Spark sin escanear columnas innecesarias.
- **Estado de ejecución (`DELIVERY_SUCCESS`):** Marcador del ciclo de vida en BCM Data Exports que confirma que el archivo de exportación se escribió correctamente en el destino S3.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Especificar `"Format":"CSV"` cuando Floci únicamente soporta emisión `"PARQUET"` (provocando `ValidationException`), asumir que `DataQuery.QueryStatement` aplica filtros personalizados en Floci cuando solo se persiste para compatibilidad, o apuntar `S3Bucket` a un bucket que aún no existe.

```bash
# archivo: src/labs/modulo-29/tema-3-bcm-export.sh — ejecutar con: bash tema-3-bcm-export.sh
aws s3 mb s3://demo-facturacion
aws bcm-data-exports create-export --export \
  '{"Name":"demo-reporte","DataQuery":{"QueryStatement":"SELECT * FROM COST_AND_USAGE_REPORT"},"DestinationConfigurations":{"S3Destination":{"S3Bucket":"demo-facturacion","S3Prefix":"focus","S3Region":"us-east-1","S3OutputConfigurations":{"Format":"PARQUET","Compression":"PARQUET","OutputType":"CUSTOM","Overwrite":"OVERWRITE_REPORT"}}},"RefreshCadence":{"Frequency":"SYNCHRONOUS"}}'
aws s3 ls s3://demo-facturacion/focus/ --recursive
```

```bash
aws s3 mb s3://demo-facturacion
aws bcm-data-exports create-export --export \
  '{"Name":"demo-reporte","DataQuery":{"QueryStatement":"SELECT * FROM COST_AND_USAGE_REPORT"},"DestinationConfigurations":{"S3Destination":{"S3Bucket":"demo-facturacion","S3Prefix":"focus","S3Region":"us-east-1","S3OutputConfigurations":{"Format":"PARQUET","Compression":"PARQUET","OutputType":"CUSTOM","Overwrite":"OVERWRITE_REPORT"}}},"RefreshCadence":{"Frequency":"SYNCHRONOUS"}}'
aws s3 ls s3://demo-facturacion/focus/ --recursive
```

#### Ejercicio verificable 3
Lista las exportaciones registradas en BCM Data Exports, consulta el historial de ejecuciones del primer export y verifica la existencia del archivo `.parquet` generado en S3.

```bash
EXPORT_ARN=$(aws bcm-data-exports list-exports --query 'Exports[0].ExportArn' --output text)
aws bcm-data-exports list-executions --export-arn "$EXPORT_ARN" \
  --query 'Executions[].{Id:ExecutionId,Estado:ExecutionStatus.StatusCode}'
aws s3 ls s3://demo-facturacion/focus/ --recursive | grep '\.parquet$'
```

**Respuesta esperada:** `list-executions` muestra `Estado: "DELIVERY_SUCCESS"` para la ejecución generada y `aws s3 ls` lista al menos un archivo terminado en `.parquet` bajo el prefijo `focus/`.

</details>

### Tema 4: Resource Groups Tagging API — descubrimiento centralizado por etiqueta · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: etiquetar recursos de dos servicios distintos con `Proyecto=rutaflow` (y `Proyecto=demo`) y descubrirlos en una sola consulta transversal mediante Resource Groups Tagging API. Prerrequisitos: Módulos 2 y 4.

**Problema real:** Cuando una plataforma acumula recursos repartidos entre S3, DynamoDB, SQS, Lambda y EC2, auditar qué pertenece a cada proyecto o detectar recursos huérfanos consultando la API de cada servicio por separado resulta lento y propenso a omisiones.

**Modelo mental:** Resource Groups Tagging API actúa como un índice transversal por etiqueta sobre toda la cuenta: `tag-resources` asocia pares clave-valor a listas de ARNs de cualquier servicio, y `get-resources` / `get-tag-keys` / `get-tag-values` permiten consultar e inventariar recursos heterogéneos con una sola llamada.

#### LA ANALOGÍA
Un tag es una etiqueta contable que conecta un recurso con su responsable o proyecto; Resource Groups Tagging API es la búsqueda universal que cruza todos los servicios a la vez.

**Conceptos clave:** `TagResources`, `GetResources`, filtro de tipo de recurso, ARN arbitrario.

Ya has etiquetado recursos individualmente en varios módulos de este curso — un bucket S3 aquí, una tabla DynamoDB allá. Resource Groups Tagging API resuelve el problema de descubrir todos tus recursos etiquetados de una forma específica, sin importar a qué servicio pertenecen, con una sola consulta: `GetResources` con un filtro como `Key=Environment,Values=dev` te devuelve una lista de ARNs de cualquier servicio —Lambda, EC2, S3, lo que sea— que tenga esa etiqueta, algo que de otra forma requeriría consultar cada servicio por separado y cruzar los resultados tú mismo.

El servicio acepta ARNs de recursos completamente arbitrarios —no valida que el recurso exista realmente en otro servicio emulado antes de aceptar sus etiquetas—, lo que lo hace útil incluso para etiquetar conceptualmente recursos que gestionas fuera de Floci. `GetTagKeys` y `GetTagValues` te permiten además descubrir qué claves y valores de etiqueta existen actualmente en tu cuenta, útil para auditar consistencia de tu esquema de etiquetado (¿todo el mundo usa `Environment` o algunos usan `env`?).

**Analogía:** Resource Groups Tagging API es como un sistema de búsqueda universal en un edificio de oficinas que te permite preguntar "muéstrame todo lo etiquetado como 'urgente'", sin importar si está en el departamento de finanzas, recursos humanos o logística — una sola pregunta que cruza todos los departamentos a la vez.

**¿Por qué es importante?** A medida que una cuenta crece a decenas o cientos de recursos repartidos entre múltiples servicios, tener una forma centralizada de descubrimiento por etiqueta —en vez de recordar consultar cada servicio individualmente— es lo que hace posible auditorías de costo, seguridad o cumplimiento a escala.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-29/tema-4-tagging.sh — ejecutar con: bash tema-4-tagging.sh
aws resourcegroupstaggingapi tag-resources \
  --resource-arn-list arn:aws:s3:::demo-facturacion --tags Proyecto=demo
aws resourcegroupstaggingapi tag-resources \
  --resource-arn-list arn:aws:dynamodb:us-east-1:000000000000:table/demo-entregas --tags Proyecto=demo
aws resourcegroupstaggingapi get-resources --tag-filters Key=Proyecto,Values=demo
```

`--resource-arn-list` es la bandera que indica a qué recurso (o recursos, separados por espacio) aplicar las etiquetas; `--tags` es la bandera con los pares clave-valor a asignar; en la consulta, `--tag-filters` es la bandera que acota la búsqueda a los recursos que tengan la etiqueta indicada.

**Resultado esperado:** `get-resources` devuelve ambos ARNs —el del bucket S3 y el de la tabla DynamoDB— en una sola respuesta, aunque pertenecen a servicios completamente distintos.

**Modifica esto:** usa `get-tag-keys` y `get-tag-values` para auditar qué claves y valores de etiqueta existen en tu cuenta, y confirma que `Proyecto`/`demo` aparece en ambos listados.

**Cuándo no usarlo:** no confíes en `tag-resources` para validar que el recurso existe realmente; acepta ARNs arbitrarios sin verificar el servicio referenciado.

**Cómo crece tu proyecto:** esta etiqueta común permite auditar de un vistazo todos los recursos que pertenecen al proyecto integrador, sin importar el servicio.

#### Conceptos clave
- **Tagging Taxonómico:** Convención uniforme de claves y valores (por ejemplo, `Proyecto`, `Environment`, `Owner`) que habilita atribución de costos y gobierno automático.
- **`GetResources`:** Operación centralizada que devuelve todos los ARNs coincidentes con un filtro `--tag-filters` sin consultar servicio por servicio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Dar por hecho que `tag-resources` valida la existencia real del recurso en el servicio destino (acepta ARNs arbitrarios o mal escritos sin error), o usar variantes inconsistentes como `Proyecto` frente a `proyecto` o `env` frente a `Environment`, rompiendo los filtros y la atribución de costos.

```bash
# archivo: src/labs/modulo-29/tema-4-tagging.sh — ejecutar con: bash tema-4-tagging.sh
aws resourcegroupstaggingapi tag-resources \
  --resource-arn-list arn:aws:s3:::demo-facturacion --tags Proyecto=demo
aws resourcegroupstaggingapi tag-resources \
  --resource-arn-list arn:aws:dynamodb:us-east-1:000000000000:table/demo-entregas --tags Proyecto=demo
aws resourcegroupstaggingapi get-resources --tag-filters Key=Proyecto,Values=demo
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
aws resourcegroupstaggingapi tag-resources \
  --resource-arn-list arn:aws:s3:::demo-facturacion --tags Proyecto=rutaflow
aws resourcegroupstaggingapi tag-resources \
  --resource-arn-list arn:aws:dynamodb:us-east-1:000000000000:table/ShipmentEvents --tags Proyecto=rutaflow
aws resourcegroupstaggingapi get-resources --tag-filters Key=Proyecto,Values=rutaflow
```

#### Ejercicio verificable 4
Audita el catálogo de claves y valores de etiquetas de la cuenta usando `get-tag-keys` y `get-tag-values` y lista únicamente las etiquetas cuyo valor para `Proyecto` sea `rutaflow`.

```bash
aws resourcegroupstaggingapi get-tag-keys --query 'TagKeys'
aws resourcegroupstaggingapi get-tag-values --key Proyecto --query 'TagValues'
aws resourcegroupstaggingapi get-resources --tag-filters Key=Proyecto,Values=rutaflow \
  --query 'ResourceTagMappingList[].ResourceARN'
```

**Respuesta esperada:** `get-tag-keys` incluye `"Proyecto"`, `get-tag-values` devuelve los valores distintos (`"demo"`, `"rutaflow"`), y `get-resources` lista en una sola respuesta los ARNs de S3 y DynamoDB etiquetados con `Proyecto=rutaflow`.

</details>

### Tema 5: STS en profundidad — identidad temporal y aislamiento multi-cuenta · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: confirmar con STS en qué cuenta simulada opera tu sesión antes de desplegar infraestructura y comprobar el aislamiento real entre dos cuentas distintas. Prerrequisitos: Módulo 7 completo.

**Problema real:** Mantener credenciales permanentes de amplio alcance en estaciones de trabajo o ejecutar despliegues en la cuenta equivocada (producción en vez de staging) causa incidentes graves de seguridad, contaminación de datos y costos no autorizados.

**Modelo mental:** AWS STS (*Security Token Service*) emite credenciales temporales acotadas por rol y expiración (`AssumeRole`), expone `GetCallerIdentity` como verificación de identidad sin efectos secundarios, y en Floci resuelve el aislamiento por cuenta directamente desde cada `AWS_ACCESS_KEY_ID` de 12 dígitos.

#### LA ANALOGÍA
`GetCallerIdentity` es mostrar tu credencial actual; `AssumeRole` es cambiar de pase temporalmente, con un alcance distinto al tuyo.

**Conceptos clave:** `GetCallerIdentity`, `AssumeRole`, resolución de cuenta por AKID de 12 dígitos.

Ya usaste STS de forma implícita en el Módulo 7 al hablar de roles IAM, pero vale la pena profundizar en su rol central: `GetCallerIdentity` es la forma más simple y confiable de verificar que tus credenciales funcionan contra un endpoint —AWS real o Floci— antes de ejecutar lógica más compleja, y por eso es una verificación de humo (smoke test) tan común al inicio de pipelines de CI. `AssumeRole` es el mecanismo central para obtener credenciales temporales con permisos distintos a los tuyos —el patrón que ya usaste para dar permisos a instancias EC2 vía IMDS en el Módulo 21—, y Floci también soporta `AssumeRoleWithWebIdentity` (para flujos OIDC) y `AssumeRoleWithSAML` (para federación empresarial).

Recordarás del Módulo 0 que Floci resuelve el ID de cuenta a partir del `AWS_ACCESS_KEY_ID`: si tiene exactamente 12 dígitos, Floci lo usa directamente como cuenta; de lo contrario, cae al `FLOCI_DEFAULT_ACCOUNT_ID` (`000000000000` por defecto). Lo que quizás no viste en detalle es que las credenciales temporales generadas por `AssumeRole` se resuelven correctamente en esta misma cadena: si asumes un rol en la "cuenta" `222222222222`, los recursos que crees con esas credenciales temporales quedan aislados de los de la cuenta `111111111111`, replicando fielmente el aislamiento multi-cuenta de AWS real — el mismo patrón "assume-role-then-provision" que usarías en una organización AWS real con múltiples cuentas.

**Analogía:** `AssumeRole` es como un guardia de seguridad que te entrega una credencial temporal con un nivel de acceso distinto al tuyo habitual —válida solo por un tiempo limitado— después de verificar que tienes permiso para solicitarla, en vez de darte una llave maestra permanente que tendrías que recordar devolver.

**¿Por qué es importante?** El patrón de credenciales temporales con alcance limitado en vez de credenciales permanentes de amplio alcance es el principio de seguridad más importante de todo este curso, y STS es el servicio que lo hace posible en cada rincón de AWS: desde instancias EC2 hasta pipelines de CI/CD multi-cuenta.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-29/tema-5-sts.sh — ejecutar con: bash tema-5-sts.sh
aws sts get-caller-identity
AWS_ACCESS_KEY_ID=222222222222 AWS_SECRET_ACCESS_KEY=test \
  aws sts get-caller-identity --query 'Account' --output text
```

**Resultado esperado:** la primera llamada confirma tu cuenta actual (por defecto `000000000000`); la segunda, con un `AWS_ACCESS_KEY_ID` de 12 dígitos distinto, devuelve `222222222222` — la prueba de que Floci resuelve la cuenta directamente desde ese identificador.

**Modifica esto:** crea un bucket S3 con las credenciales de la cuenta `222222222222` y confirma que no aparece al listar buckets con las credenciales de la cuenta por defecto — el aislamiento multi-cuenta es real, no cosmético.

**Cuándo no usarlo:** no uses `GetCallerIdentity` como sustituto de una prueba de permisos real; confirma que las credenciales son válidas, no que tienen permiso para la acción específica que vas a ejecutar después.

**Cómo crece tu proyecto:** este patrón de aislamiento por cuenta es el que El proyecto usaría para separar completamente el entorno de staging del de producción dentro del mismo Floci.

---

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Asume el rol de prueba del consumidor y registra identidad y expiración sin imprimir el secreto. Comprueba aislamiento entre cuentas del laboratorio y documenta la validación adicional requerida en producción.

#### Conceptos clave
- **`GetCallerIdentity`:** Llamada STS sin permisos requeridos que devuelve `UserId`, `Account` y `Arn` de las credenciales activas en la sesión.
- **`AssumeRole`:** Operación STS que intercambia identidad origen por credenciales temporales (`AccessKeyId`, `SecretAccessKey`, `SessionToken`) asociadas a un rol IAM.
- **Aislamiento multi-cuenta:** Separación lógica de recursos y permisos por ID de cuenta de 12 dígitos (por defecto `000000000000` en Floci).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Creer que `sts get-caller-identity` valida permisos IAM de lectura/escritura sobre S3 o DynamoDB (solo valida que las credenciales son reconocidas), o exportar `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY` tras un `assume-role` olvidando `AWS_SESSION_TOKEN`, lo que invalida la firma temporal.

```bash
# archivo: src/labs/modulo-29/tema-5-sts.sh — ejecutar con: bash tema-5-sts.sh
aws sts get-caller-identity
AWS_ACCESS_KEY_ID=222222222222 AWS_SECRET_ACCESS_KEY=test \
  aws sts get-caller-identity --query 'Account' --output text
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
aws sts get-caller-identity
AWS_ACCESS_KEY_ID=222222222222 AWS_SECRET_ACCESS_KEY=test \
  aws sts get-caller-identity --query 'Account' --output text
```

#### Ejercicio verificable 5
Crea un bucket `s3://aislado-cuenta-222` bajo la cuenta `222222222222` y confirma que es visible en esa cuenta pero invisible al ejecutar `aws s3 ls` desde la cuenta por defecto.

```bash
AWS_ACCESS_KEY_ID=222222222222 AWS_SECRET_ACCESS_KEY=test aws s3 mb s3://aislado-cuenta-222
AWS_ACCESS_KEY_ID=222222222222 AWS_SECRET_ACCESS_KEY=test aws s3 ls | grep aislado-cuenta-222
aws s3 ls | grep aislado-cuenta-222 || echo "no visible en cuenta por defecto"
```

**Respuesta esperada:** El primer `aws s3 ls` con `222222222222` muestra `aislado-cuenta-222`, mientras que el segundo listado bajo la cuenta por defecto imprime `no visible en cuenta por defecto`, demostrando aislamiento multi-cuenta real.

</details>

#### Laboratorio 29.1 y 29.2 — Costo FOCUS y descubrimiento por etiquetas (`Resource Groups`)

Consulta recursos etiquetados con `Proyecto=RutaFlow` para inventariar costos compartidos y verificar que ningún recurso huérfano queda sin dueño:

```bash
aws resourcegroupstaggingapi get-resources \
  --tag-filters Key=Proyecto,Values=RutaFlow \
  --query 'ResourceTagMappingList[].{ARN:ResourceARN,Tags:Tags}'

aws ce get-cost-and-usage --time-period Start=2026-11-01,End=2026-12-01 \
  --granularity MONTHLY --metrics UnblendedCost \
  --group-by Type=TAG,Key=Proyecto
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Cost Explorer — costos sintetizados a partir de tu estado real**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucket de almacenamiento o base de datos se crea con acceso público (`0.0.0.0/0`) durante pruebas y nunca se restringe a la subred privada.

#### Procedimiento recomendado antes de programar (FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **FinOps y gobierno de cuenta — Cost Explorer, Pricing, BCM Data Exports, Resource Groups Tagging y STS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 29](/curso/cloud/29) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 31](/curso/cloud/31).
