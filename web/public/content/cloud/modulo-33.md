# Módulo 33: Cloud Master: plataforma, seguridad, datos y FinOps

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Cloud Master: plataforma, seguridad, datos y FinOps**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Terraform avanzado y CI/CD cloud**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Cloud Master: plataforma, seguridad, datos y FinOps**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Cloud Master: plataforma, seguridad, datos y FinOps**.

**Ficha conceptual (las 5 preguntas clave para Cloud Master: plataforma, seguridad, datos y FinOps):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Cloud Master: plataforma, seguridad, datos y FinOps** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Cloud Master: plataforma, seguridad, datos y FinOps** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Cloud Master: plataforma, seguridad, datos y FinOps** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Cloud Master: plataforma, seguridad, datos y FinOps**. |


### Tema 1: Terraform avanzado y CI/CD cloud · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: versionar como infraestructura como código los recursos `ShipmentEvents` (Módulo 4) y `confirmar-entrega` (Módulo 5) usando estado remoto en S3 con bloqueo en DynamoDB, integrando el flujo `plan` en Pull Request y `apply` tras merge en el pipeline del Módulo 24. Prerrequisitos: Módulos 4, 5 y 24 completos.

**Problema real:** Guardar `terraform.tfstate` localmente en la laptop de un ingeniero o correr `terraform apply` concurrentemente desde dos pipelines de CI sin bloqueo provoca estado desincronizado, corrupción del archivo de estado y destrucción accidental de tablas o colas en producción.

**Modelo mental:** El backend remoto separa el código declarativo (Git) del inventario real de recursos (`tfstate` en S3), mientras que la tabla DynamoDB actúa como un semáforo distribuido (`LockID`) que garantiza un único escritor a la vez durante cada `plan` o `apply`.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  PR["Pull Request"] --> Plan["terraform plan (CI, solo lectura)"]
  Plan --> Review["Revisión humana del diff"]
  Review --> Merge["Merge a main"]
  Merge --> Apply["terraform apply (CI, con lock de estado)"]
```

1. **Planificación segura en el Pull Request:** Al abrir un PR, el CI ejecuta `terraform plan` en modo de solo lectura y publica el diff exacto de qué recursos se crearán, modificarán o destruirán.
2. **Revisión humana antes del cambio:** El equipo inspecciona ese diff (detectando destrucciones accidentales de bases de datos o aperturas de red) antes de aprobar el merge a `main`.
3. **Aplicación controlada con bloqueo de estado:** Tras el merge, el CI ejecuta `terraform apply` adquiriendo un *lock* sobre el estado remoto para impedir que dos pipelines modifiquen la misma infraestructura en paralelo y corrompan el `tfstate`.

#### Conceptos clave
- **Backend remoto:** Almacenamiento centralizado (como un bucket S3) donde Terraform guarda el archivo `terraform.tfstate` fuera de las máquinas locales de los desarrolladores.
- **State Locking:** Mecanismo de exclusión mutua mediante una tabla DynamoDB con clave `LockID` que impide ejecuciones simultáneas de Terraform sobre el mismo estado.
- **Drift (deriva de infraestructura):** Divergencia entre el estado real de los recursos en la nube y lo declarado en los archivos `.tf` debido a cambios manuales fuera del pipeline.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Ejecutar `terraform init` antes de crear el bucket S3 o la tabla `demo-terraform-locks` con la clave de partición exacta `LockID` (tipo `S`), o almacenar el `tfstate` en Git exponiendo secretos y valores sensibles en el historial.

```hcl
terraform {
  backend "s3" {
    bucket         = "demo-terraform-state"
    key            = "rutaflow/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "demo-terraform-locks"
  }
}
resource "aws_dynamodb_table" "shipment_events" {
  name         = "ShipmentEvents"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "shipmentId"
  range_key    = "sequence"
  attribute { name = "shipmentId"; type = "S" }
  attribute { name = "sequence"; type = "N" }
}
```

```bash
aws s3 mb s3://demo-terraform-state
aws dynamodb create-table --table-name demo-terraform-locks \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH --billing-mode PAY_PER_REQUEST
terraform init && terraform plan
```

#### Ejercicio verificable 1
Ejecuta `terraform apply -auto-approve` tras inicializar el backend remoto y verifica en Floci que el archivo de estado existe en S3 y que la tabla `ShipmentEvents` quedó creada con las claves esperadas.

**Respuesta esperada:** `aws s3 ls s3://demo-terraform-state/rutaflow/` muestra el objeto `terraform.tfstate` y `aws dynamodb describe-table --table-name ShipmentEvents --query 'Table.KeySchema'` devuelve `shipmentId` como `HASH` y `sequence` como `RANGE`.

</details>

### Tema 2: Kubernetes administrado, ECS y Service Mesh · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: evaluar con criterios técnicos objetivos cuándo una carga de trabajo como el planificador de rutas (Módulo 14 en ECS) justifica migrar a Kubernetes administrado (EKS) o incorporar un Service Mesh, evitando sobreingeniería prematura. Prerrequisitos: Módulo 14 completo.

**Problema real:** Adoptar EKS y un Service Mesh como Istio desde el día uno para uno o dos servicios introduce planos de control complejos, consumo adicional de CPU/RAM por cada proxy sidecar y sobrecarga operativa de certificados y actualizaciones sin aportar beneficios tangibles.

**Modelo mental:** La orquestación y el Service Mesh responden a complejidad de malla: ECS basta cuando hay pocos servicios con comunicación simple vía balanceador o colas; EKS aporta portabilidad y ecosistema Kubernetes a escala de múltiples equipos; un Service Mesh cobra sentido cuando decenas de microservicios requieren mTLS automático, enrutamiento canary fino y telemetría uniforme sin tocar código.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  subgraph Hoy["RutaFlow hoy"]
    L["confirmar-entrega (Lambda)"] -.->|sin llamada directa| P["planificador (ECS, sin mesh)"]
  end
  subgraph Futuro["Si hubiera 3+ servicios internos"]
    S1["Servicio A"] <-->|sidecar mTLS| S2["Servicio B"]
    S2 <-->|sidecar mTLS| S3["Servicio C"]
  end
```

1. **Arquitectura simple hoy (sin Service Mesh):** Mientras RutaFlow solo tiene `confirmar-entrega (Lambda)` y `planificador (ECS)` desacoplados sin llamadas directas entre sí, añadir un *service mesh* introduciría complejidad, latencia y consumo de RAM sin beneficio real.
2. **Cuándo sí justifica un Service Mesh:** Si el sistema crece a tres o más microservicios internos comunicándose directamente (`A ↔ B ↔ C`), un *sidecar* junto a cada contenedor automatiza cifrado `mTLS`, reintentos, telemetría y políticas de tráfico sin duplicar librerías en cada lenguaje.
3. **Principio de proporcionalidad:** Adoptar herramientas de orquestación avanzada solo cuando el problema de comunicación servicio-a-servicio realmente existe evita sobreingeniería.

#### Conceptos clave
- **Service Mesh:** Capa de infraestructura dedicada (usualmente mediante proxies sidecar como Envoy) que gestiona comunicación servicio-a-servicio, cifrado mTLS, reintentos y trazabilidad.
- **Sidecar Proxy:** Contenedor auxiliar desplegado junto a cada contenedor de aplicación dentro de una misma tarea o pod para interceptar y controlar todo su tráfico de red.
- **mTLS (Mutual TLS):** Autenticación TLS bidireccional donde tanto el cliente como el servidor presentan certificados válidos para verificar identidad y cifrar el canal interno.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Instalar un Service Mesh completo solo para conseguir logs o reintentos básicos en un único servicio ECS, duplicando los puntos de falla de red y complicando la depuración de timeouts entre la aplicación y su proxy sidecar.

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
aws ecs describe-services --cluster rutaflow-cluster --services demo-planificador-service \
  --query 'services[0].{Lanzamiento:launchType,Deployment:deploymentController}'
```

#### Ejercicio verificable 2
Inspecciona el servicio `demo-planificador-service` en el clúster `rutaflow-cluster` verificando además su `desiredCount` y número de contenedores en la definición de tarea con `aws ecs describe-task-definition` para documentar por qué no utiliza proxies sidecar.

**Respuesta esperada:** La consulta `describe-services` retorna `Lanzamiento` y `Deployment` (`ECS`), y la definición de tarea contiene únicamente el contenedor de la aplicación sin contenedores sidecar de mesh adjuntos.

</details>

### Tema 3: EC2, VPC, RDS, S3 y DynamoDB avanzados · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: configurar patrones avanzados sobre los servicios troncales de datos y red (Auto Scaling en EC2, VPC Endpoint Gateway para DynamoDB, ciclo de vida S3 a Glacier, tablas globales DynamoDB y réplicas de lectura RDS) separando tráfico transaccional de cargas analíticas y reduciendo costos de transferencia. Prerrequisitos: Módulos 4 y 13 completos.

**Problema real:** Ejecutar reportes analíticos pesados directamente contra la instancia primaria de RDS bloquea transacciones de facturación, mientras que acceder a DynamoDB desde subredes privadas a través de un NAT Gateway genera cargos elevados por gigabyte procesado.

**Modelo mental:** Escalar datos y redes avanzadamente consiste en aislar planos de carga: las réplicas de lectura absorben consultas analíticas sin competir con escrituras primarias, los VPC Endpoints Gateway enrutan tráfico AWS internamente sin cruzar NAT Gateway, y las políticas de ciclo de vida mueven objetos fríos a almacenamiento de bajo costo automáticamente.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  W["Escrituras reales"] --> Primaria["rutaflow-facturacion (primaria)"]
  Primaria -.->|replicación asíncrona| Lectura["rutaflow-facturacion-lectura"]
  Reportes["Reportes pesados"] --> Lectura
  SE["ShipmentEvents (us-east-1)"] <-->|tabla global| SE2["ShipmentEvents (us-west-2)"]
```

1. **Descarga de lecturas pesadas en RDS:** Las escrituras transaccionales van siempre a la instancia primaria `rutaflow-facturacion`, que replica de forma asíncrona hacia `rutaflow-facturacion-lectura`; dirigir los reportes pesados a la réplica evita degradar la latencia del flujo de negocio.
2. **Replicación multi-región con DynamoDB Global Tables:** En paralelo, `ShipmentEvents` se sincroniza bidireccionalmente entre `us-east-1` y `us-west-2`, permitiendo lecturas y escrituras locales de baja latencia y continuidad si una región entera falla.
3. **Compromiso de consistencia:** Tanto la réplica de lectura de RDS como las tablas globales replican asíncronamente, por lo que las consultas inmediatas deben tolerar un breve retardo de replicación.

#### Conceptos clave
- **VPC Endpoint Gateway:** Ruta privada gestionada dentro de la tabla de ruteo de la VPC para acceder a S3 o DynamoDB sin atravesar Internet ni pagar tráfico por NAT Gateway.
- **Global Table (DynamoDB):** Tabla multi-región activo-activo que replica automáticamente escrituras entre regiones AWS elegidas para baja latencia local y resiliencia regional.
- **Read Replica (RDS):** Instancia secundaria sincronizada de forma asíncrona desde la base primaria para descargar consultas de lectura y reportería sin afectar escrituras.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Asumir consistencia fuerte inmediata al leer desde una réplica de lectura RDS o una réplica multi-región de DynamoDB: como la replicación es asíncrona, existe un desfase (`ReplicaLag`) de milisegundos o segundos donde una lectura tras escritura aún no refleja el cambio.

```bash
aws autoscaling put-scaling-policy --auto-scaling-group-name rutaflow-workers \
  --policy-name escalar-por-cpu --policy-type TargetTrackingScaling \
  --target-tracking-configuration '{"PredefinedMetricSpecification":{"PredefinedMetricType":"ASGAverageCPUUtilization"},"TargetValue":60.0}'
```

```bash
aws ec2 create-vpc-endpoint --vpc-id vpc-0123456789 --service-name com.amazonaws.us-east-1.dynamodb \
  --route-table-ids rtb-0123456789 --vpc-endpoint-type Gateway
```

```bash
aws s3api put-bucket-lifecycle-configuration --bucket rutaflow-pruebas-entrega --lifecycle-configuration '{
  "Rules": [{"ID": "archivar-evidencia-antigua", "Status": "Enabled",
    "Filter": {"Prefix": "evidencia/"},
    "Transitions": [{"Days": 90, "StorageClass": "GLACIER_IR"}]}]}'
```

```bash
aws dynamodb update-table --table-name ShipmentEvents \
  --replica-updates '[{"Create":{"RegionName":"us-west-2"}}]'
aws rds create-db-instance-read-replica --db-instance-identifier rutaflow-facturacion-lectura \
  --source-db-instance-identifier rutaflow-facturacion
```

#### Ejercicio verificable 3
Verifica que la réplica multi-región de `ShipmentEvents`, la política de ciclo de vida de `rutaflow-pruebas-entrega` y la réplica `rutaflow-facturacion-lectura` quedaron registradas consultando sus respectivos comandos `describe-*` o `get-bucket-lifecycle-configuration`.

**Respuesta esperada:** `aws dynamodb describe-table --table-name ShipmentEvents --query 'Table.Replicas[].RegionName'` incluye `"us-west-2"`, `get-bucket-lifecycle-configuration` muestra la regla `archivar-evidencia-antigua` con `StorageClass: "GLACIER_IR"`, y `describe-db-instances` lista `rutaflow-facturacion-lectura`.

</details>

### Tema 4: Lambda, API Gateway y observabilidad avanzada · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: eliminar la latencia de arranque en frío (*cold start*) de `confirmar-entrega` mediante concurrencia aprovisionada sobre un alias productivo y diagnosticar cuellos de botella entre API Gateway, Lambda y DynamoDB mediante CloudWatch Logs Insights y trazas distribuidas X-Ray. Prerrequisitos: Módulos 5, 6 y 12 completos.

**Problema real:** Cuando una Lambda crítica atiende tráfico intermitente con picos bruscos o corre dentro de una VPC, el primer paquete de invocaciones sufre segundos extra de inicialización (*cold start*) provocando timeouts en API Gateway mientras el equipo no sabe en qué salto se perdió el tiempo.

**Modelo mental:** La concurrencia aprovisionada mantiene entornos de ejecución pre-inicializados listos para responder al instante tras un alias específico (`produccion`), mientras que X-Ray correlaciona cada petición mediante un `Trace-Id` único que descompone la latencia total en segmentos individuales (API Gateway -> Lambda -> DynamoDB).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  C["Cliente"] --> AG["API Gateway"]
  AG --> L["confirmar-entrega (2 entornos aprovisionados)"]
  L --> DB["ShipmentEvents"]
  AG -.->|traza X-Ray| XR["Segmento: API Gateway"]
  L -.->|traza X-Ray| XR2["Segmento: Lambda"]
  DB -.->|traza X-Ray| XR3["Segmento: DynamoDB"]
```

1. **Eliminación de *cold starts* en ruta crítica:** El cliente llama a `API Gateway`, que invoca `confirmar-entrega` con 2 entornos preaprovisionados (*Provisioned Concurrency*) listos en memoria antes de escribir en `ShipmentEvents`, manteniendo la latencia p99 estable incluso tras periodos inactivos.
2. **Propagación de traza distribuida con X-Ray:** Cada salto emite su propio segmento correlacionado (`Segmento: API Gateway`, `Segmento: Lambda`, `Segmento: DynamoDB`) bajo un mismo `Trace ID`.
3. **Visibilidad completa de rendimiento:** Al inspeccionar la traza puedes distinguir al instante si una lentitud vino del tiempo de red en el gateway, del código de la función o de un cuello de botella en DynamoDB.

#### Conceptos clave
- **Concurrencia aprovisionada:** Reserva de instancias de ejecución de AWS Lambda ya inicializadas (con runtime y dependencias cargadas) para atender invocaciones con latencia predecible sin cold start.
- **Alias de Lambda:** Puntero nombrado (como `produccion`) que apunta a una versión inmutable publicada de una función, requisito necesario para asignar concurrencia aprovisionada.
- **Traza distribuida (X-Ray):** Registro jerárquico compuesto por segmentos y subsegmentos propagados entre servicios para medir exactamente dónde ocurre cada milisegundo de latencia o error.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Configurar `put-provisioned-concurrency-config` contra `$LATEST` (lo cual falla porque solo acepta versiones numéricas o alias) o invocar la función sin especificar el calificador `:produccion`, desperdiciando la capacidad reservada que se factura por hora.

```bash
aws logs start-query --log-group-name /aws/lambda/confirmar-entrega \
  --start-time $(date -d '-1 hour' +%s) --end-time $(date +%s) \
  --query-string 'fields @timestamp, @duration | filter @duration > 1000 | sort @duration desc | limit 5'
```

```bash
aws lambda put-provisioned-concurrency-config --function-name confirmar-entrega \
  --qualifier produccion --provisioned-concurrent-executions 2
time aws lambda invoke --function-name confirmar-entrega:produccion \
  --payload '{"shipmentId":"env-9001","recipientPin":"837201"}' salida.json
```

#### Ejercicio verificable 4
Consulta la configuración de concurrencia aprovisionada de `confirmar-entrega` con `aws lambda get-provisioned-concurrency-config --function-name confirmar-entrega --qualifier produccion` e inspecciona el contenido de `salida.json` tras la invocación.

**Respuesta esperada:** El comando `get-provisioned-concurrency-config` reporta `RequestedProvisionedConcurrentExecutions: 2` y `Status: "READY"`, y `salida.json` contiene la respuesta JSON válida de confirmación de entrega sin error de invocación.

</details>

### Tema 5: Seguridad, auditoría y FinOps · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: vincular controles de seguridad IAM con prácticas FinOps creando un presupuesto mensual con notificación de umbral sobre los recursos de RutaFlow y auditando qué identidades podrían modificar o eliminar dichas alarmas en CloudTrail. Prerrequisitos: Módulos 7 y 29 completos.

**Problema real:** Un bucle infinito en una función Lambda o una fuga de aprovisionamiento en pruebas de carga puede generar facturas de miles de dólares durante un fin de semana si no existen alertas tempranas ni separación de privilegios que impida silenciar los presupuestos.

**Modelo mental:** FinOps seguro combina visibilidad proactiva por umbrales (`AWS Budgets`) con segregación de funciones IAM: los roles que operan cargas de trabajo nunca deben poseer permisos como `budgets:ModifyBudget` sobre los controles que los vigilan.

#### LA ANALOGÍA
Una alarma de presupuesto es un sensor de humo conectado al costo, no al fuego: avisa por un umbral cruzado, antes de que el incendio (la factura) ya esté completo.

**Conceptos clave:** alarma de presupuesto, umbral de notificación, mínimo privilegio aplicado a FinOps, responsable de alarma.

Seguridad y FinOps convergen en un mismo principio: ambos dependen de saber qué está pasando antes de que el daño (una brecha, una factura inesperada) ya esté hecho. Una alarma de presupuesto sin nadie asignado a revisarla es equivalente a un rol con permisos excesivos que nadie audita — ambos "existen" pero no protegen nada en la práctica.

Aplicar mínimo privilegio también al gobierno financiero (quién puede crear, modificar o silenciar una alarma de presupuesto) cierra un hueco real: si cualquier rol operativo pudiera apagar sus propias alarmas de costo, la alarma deja de ser una garantía y se vuelve una sugerencia que un bug (o un atacante) podría desactivar.

**Analogía:** una alarma de presupuesto es un sensor de humo; sirve para avisar antes del incendio completo, no para apagarlo. Que cualquiera pueda desconectar el sensor porque "molesta" es tan peligroso como no instalarlo.

**¿Por qué es importante?** La seguridad y el costo de una cuenta cloud se degradan de la misma forma: lentamente, sin que nadie lo note, hasta que una auditoría o una factura grande fuerza a mirar. Las alarmas y el mínimo privilegio son las dos defensas que evitan depender de esa revisión tardía.

**Casos de uso reales:** presupuesto cruzado por un bug real, alarma sin responsable asignado, rol operativo con permiso de apagar su propia alarma, y una auditoría que detecta el permiso excesivo antes de que se use.

**Diagrama:**

```mermaid
flowchart LR
  Gasto["Gasto real de RutaFlow"] --> Presupuesto["Alarma de presupuesto (80% de $50)"]
  Presupuesto -->|notifica| Equipo["equipo-rutaflow@example.com"]
  Rol["RutaFlowConfirmarEntregaRole"] -.->|NO debería poder| Presupuesto
```

En el proyecto integrador RutaFlow, este presupuesto vigilaría exactamente los recursos que
declares en tu propia `template.yaml` — `DeliveryCommands`, `ShipmentEvents`, `PruebasEntrega` y
`ConfirmarEntregaFn` — para que un bug de cualquiera de ellos se detecte por costo antes de
descubrirse en la factura final.

#### CÓMO FUNCIONA

1. **Detección temprana de anomalías de costo:** AWS Budgets compara continuamente el gasto real de RutaFlow contra el límite de `$50` y, al cruzar el umbral del `80%`, dispara una notificación inmediata a `equipo-rutaflow@example.com` antes de que un bucle infinito consuma todo el presupuesto mensual.
2. **Segregación de funciones sobre controles financieros:** El rol operativo `RutaFlowConfirmarEntregaRole` está explícitamente bloqueado para modificar o desactivar la alarma de presupuesto.
3. **Defensa conjunta seguridad + FinOps:** Impedir que una carga de trabajo altere sus propias alertas garantiza que ni un bug ni un atacante puedan ocultar un pico de consumo o abuso de recursos.

#### Conceptos clave
- **FinOps:** Práctica operativa y cultural que une ingeniería, finanzas y negocio para dar visibilidad en tiempo real y responsabilizar a cada equipo del costo de sus recursos cloud.
- **AWS Budgets:** Servicio que compara el gasto real o proyectado contra un límite definido y dispara notificaciones o acciones automáticas al cruzar un porcentaje umbral.
- **Segregación de funciones:** Principio de seguridad por el cual quien despliega u opera una carga no tiene privilegios para alterar los registros de auditoría o controles de gasto asociados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Configurar únicamente notificaciones de tipo `ACTUAL` al 100% del presupuesto en lugar de alertas escalonadas (por ejemplo 80% `FORECASTED` y 80% `ACTUAL`), enterándose del sobrecosto días después de haberse consumido el límite.

```bash
aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=ModifyBudget \
  --start-time $(date -d '-7 days' +%Y-%m-%dT%H:%M:%SZ)
```

```bash
aws budgets create-budget --account-id 000000000000 --budget \
  '{"BudgetName":"rutaflow-mensual","BudgetLimit":{"Amount":"50","Unit":"USD"},"TimeUnit":"MONTHLY","BudgetType":"COST"}' \
  --notifications-with-subscribers '[{"Notification":{"NotificationType":"ACTUAL","ComparisonOperator":"GREATER_THAN","Threshold":80},"Subscribers":[{"SubscriptionType":"EMAIL","Address":"equipo-rutaflow@example.com"}]}]'
```

#### Ejercicio verificable 5
Lista el presupuesto creado mediante `aws budgets describe-budgets --account-id 000000000000` y consulta las notificaciones asociadas con `aws budgets describe-notifications-for-budget --account-id 000000000000 --budget-name rutaflow-mensual`.

**Respuesta esperada:** La salida muestra el presupuesto `rutaflow-mensual` con límite `"Amount": "50"` USD (`MONTHLY`) y una notificación activa `ACTUAL` con `ComparisonOperator: "GREATER_THAN"` y `Threshold: 80`.

</details>

### Tema 6: Microservicios, Big Data, AI/ML y multi-cloud · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: integrar en una sola vista operativa la arquitectura de microservicios orientados a eventos (EventBridge/SNS), la analítica serverless sobre datos históricos (Athena/Glue), la generación asistida por IA (Bedrock) y la portabilidad controlada multi-cloud (AWS, Azure y GCP). Prerrequisitos: Módulos 11, 19, 20 y 31 completos.

**Problema real:** Las plataformas empresariales rara vez usan un único paradigma aislado: sin contratos claros entre eventos en tiempo real, lagos de datos históricos e invocaciones a modelos fundacionales, la latencia de la IA o las consultas analíticas terminan bloqueando el camino crítico transaccional.

**Modelo mental:** Cada capa responde a un problema distinto sin acoplarse sincrónicamente: los buses de eventos (`EventBridge`) desacoplan hechos de dominio, los motores serverless (`Athena`) consultan archivos inmutables en almacenamiento de objetos sin moverlos, y los modelos administrados (`Bedrock`) se consumen como una capacidad acotada con timeouts y límites de tokens explícitos.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
  P1["Problema: desacoplar notificación de confirmación"] --> M1["SNS/EventBridge (Módulo 11)"]
  P2["Problema: consultar históricos sin mover datos"] --> M2["Athena/Glue (Módulo 19)"]
  P3["Problema: redactar texto variable por SMS"] --> M3["Bedrock (Módulo 20)"]
  P4["Problema: mismo caso en 3 proveedores"] --> M4["AWS + Azure + GCP (Módulo 8)"]
  M1 --> R["RutaFlow: el resultado se parece a 'microservicios + Big Data + IA + multi-cloud'"]
  M2 --> R
  M3 --> R
  M4 --> R
```

1. **Cada tecnología nace de un problema concreto:** RutaFlow no adopta modas por catálogo: usa `SNS/EventBridge` para desacoplar notificaciones, `Athena/Glue` para consultar históricos en S3 sin mover datos, `Bedrock` para redactar textos variables de SMS y `AWS + Azure + GCP` cuando el negocio exige portabilidad.
2. **Composición progresiva:** Al resolver cada necesidad con el servicio gestionado adecuado, la arquitectura final converge naturalmente en un sistema distribuido con eventos, analítica, IA y capacidades multi-cloud.
3. **Regla de oro:** Si no puedes explicar qué problema concreto justifica un componente en la parte izquierda del diagrama, ese componente no debería existir en la arquitectura.

#### Conceptos clave
- **Arquitectura orientada a eventos:** Patrón donde los servicios emiten hechos inmutables a un bus (como EventBridge) sin conocer qué consumidores reaccionarán ni bloquear su flujo principal.
- **Consulta in-situ (Serverless SQL):** Capacidad de herramientas como Amazon Athena para ejecutar consultas SQL directamente sobre archivos Parquet o JSON en S3 sin cargar un clúster permanente.
- **Inferencia administrada:** Consumo de modelos de lenguaje o IA mediante APIs gestionadas (como Amazon Bedrock) con control de cuotas, identidad IAM y sin administrar GPUs.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Invocar modelos de Bedrock con payloads grandes o sin `max_tokens` acotado dentro de rutas síncronas críticas de confirmación de entrega, exponiendo la experiencia del usuario final a latencias variables o throttling del modelo.

```bash
aws events list-rules --event-bus-name rutaflow-eventos --query 'Rules[].Name'
aws athena list-query-executions --query 'QueryExecutionIds[0:3]'
aws bedrock-runtime invoke-model --model-id anthropic.claude-sonnet-5 \
  --body '{"prompt":"test","max_tokens":5}' --cli-binary-format raw-in-base64-out /tmp/out.json
```

#### Ejercicio verificable 6
Ejecuta una verificación combinada de los tres planos guardando en un archivo `estado-plataforma.txt` el conteo de reglas en `rutaflow-eventos`, el último `QueryExecutionId` de Athena y la respuesta de `/tmp/out.json`.

**Respuesta esperada:** El archivo `estado-plataforma.txt` contiene las reglas listadas del bus `rutaflow-eventos`, un arreglo válido de IDs de ejecución de Athena (vacío o con ejecuciones recientes) y la salida JSON generada por `invoke-model` en `/tmp/out.json`.

</details>

### Tema 7: Detección de amenazas: leer registros de auditoría y alertar sobre comportamiento sospechoso · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: analizar registros JSON con la estructura oficial de AWS CloudTrail mediante `jq` para detectar tres patrones críticos de intrusión (uso de usuario `root` sin MFA, intento de desactivar auditoría y ráfagas de `AccessDenied`). Prerrequisitos: `jq` 1.6 o superior y carpeta `academia-labs/cloud/amenazas`.

**Problema real:** Acumular gigabytes de logs de CloudTrail en un bucket S3 sin reglas automáticas de correlación ni alertas accionables hace que un compromiso de credenciales IAM pase inadvertido durante semanas mientras el atacante enumera recursos (`AccessDenied`) y apaga la bitácora (`StopLogging`).

**Modelo mental:** La detección de amenazas transforma eventos crudos de auditoría en señales priorizadas por severidad: un evento individual crítico (`Root` o `StopLogging`) dispara alerta `ALTA` inmediata, mientras que eventos ruidosos (`AccessDenied`) se agrupan por identidad y umbral para revelar reconocimiento automatizado.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    CT["CloudTrail: eventos"] --> D["detectar.sh / GuardDuty"]
    D --> A1["ALTA: uso de root"]
    D --> A2["ALTA: StopLogging"]
    D --> A3["MEDIA: 3+ AccessDenied"]
    A1 & A2 & A3 --> R["runbook: revocar, investigar"]
```

1. **Ingesta de auditoría desde CloudTrail:** Cada llamada a la API de la cuenta queda registrada como evento en CloudTrail y es evaluada por reglas de detección (`detectar.sh` en local o `GuardDuty` en AWS).
2. **Priorización por severidad de amenaza:** El detector clasifica automáticamente señales críticas como `ALTA` (uso de la cuenta `root` o intento de `StopLogging` para borrar huellas) y señales de reconocimiento como `MEDIA` (3 o más errores `AccessDenied` consecutivos).
3. **Respuesta guiada por runbook:** Cada alerta activa el procedimiento operativo (`runbook`) para revocar credenciales comprometidas e investigar el alcance antes de que el atacante escale privilegios.

#### Conceptos clave
- **AWS CloudTrail:** Servicio de auditoría que registra cada llamada a API realizada en la cuenta (quién, desde qué IP, qué acción, sobre qué recurso y si fue permitida o denegada).
- **Enumeración de permisos:** Técnica de reconocimiento donde un atacante con credenciales comprometidas prueba múltiples llamadas (`ListBuckets`, `ListUsers`, `GetSecretValue`) observando qué responde `AccessDenied` y qué tiene acceso.
- **Correlación por ventana o conteo:** Regla de detección que agrupa eventos repetidos por identidad (`group_by(.userIdentity.arn)`) para distinguir un error humano puntual de un barrido sistemático.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Monitorear únicamente `StopLogging` e ignorar `DeleteTrail` o `UpdateTrail` (que puede vaciar los selectores de eventos), o no agrupar los `AccessDenied` por identidad provocando fatiga de alertas o falsos negativos cuando faltan campos opcionales como `userIdentity.arn` en eventos `Root`.

```json
[
  {"eventName": "ConsoleLogin", "userIdentity": {"type": "Root"}, "sourceIPAddress": "203.0.113.7", "additionalEventData": {"MFAUsed": "No"}},
  {"eventName": "GetObject", "userIdentity": {"type": "AssumedRole", "arn": "arn:aws:sts::111:assumed-role/api/ses"}, "sourceIPAddress": "10.0.1.5"},
  {"eventName": "ListBuckets", "userIdentity": {"type": "IAMUser", "arn": "arn:aws:iam::111:user/ci"}, "sourceIPAddress": "198.51.100.9", "errorCode": "AccessDenied"},
  {"eventName": "ListUsers", "userIdentity": {"type": "IAMUser", "arn": "arn:aws:iam::111:user/ci"}, "sourceIPAddress": "198.51.100.9", "errorCode": "AccessDenied"},
  {"eventName": "GetSecretValue", "userIdentity": {"type": "IAMUser", "arn": "arn:aws:iam::111:user/ci"}, "sourceIPAddress": "198.51.100.9", "errorCode": "AccessDenied"},
  {"eventName": "StopLogging", "userIdentity": {"type": "IAMUser", "arn": "arn:aws:iam::111:user/ci"}, "sourceIPAddress": "198.51.100.9"}
]
```

Guarda los eventos en `eventos.json` y crea `detectar.sh`. Cada regla es un filtro de `jq`:

```bash
#!/usr/bin/env bash
# detectar.sh — tres reglas de detección sobre eventos de CloudTrail
jq -r '
  . as $eventos
  | [ ( .[]
        | (.userIdentity.arn // .userIdentity.type) as $quien
        # 1) Uso de la cuenta root: casi nunca debería ocurrir.
        | ( select(.userIdentity.type == "Root")
            | "[ALTA] uso de root (\(.eventName)) desde \(.sourceIPAddress), MFA=\(.additionalEventData.MFAUsed // "?")" ),
        # 2) Alguien intenta apagar la auditoría.
          ( select(.eventName == "StopLogging" or .eventName == "DeleteTrail")
            | "[ALTA] \($quien) intentó \(.eventName)" ) ),
      # 3) Muchos AccessDenied de la misma identidad: posible reconocimiento con credenciales robadas.
      ( map(select(.errorCode == "AccessDenied")) | group_by(.userIdentity.arn)[]
        | select(length >= 3) | "[MEDIA] \(.[0].userIdentity.arn): \(length) accesos denegados seguidos" )
    ] as $alertas
  | $alertas[], "\($alertas | length) alerta(s) de \($eventos | length) eventos"
' eventos.json
```

```bash
cd academia-labs/cloud/amenazas
chmod +x detectar.sh
./detectar.sh
```

```text
[ALTA] uso de root (ConsoleLogin) desde 203.0.113.7, MFA=No
[ALTA] arn:aws:iam::111:user/ci intentó StopLogging
[MEDIA] arn:aws:iam::111:user/ci: 3 accesos denegados seguidos
3 alerta(s) de 6 eventos
```

#### Ejercicio verificable 7
Agrega a `eventos.json` un nuevo evento `"eventName": "DeleteTrail"` ejecutado por `arn:aws:iam::111:user/dev-temporal` y un evento `"errorCode": "AccessDenied"` adicional para `arn:aws:iam::111:user/ci`, y vuelve a ejecutar `./detectar.sh`.

**Respuesta esperada:** El script reporta `[ALTA] arn:aws:iam::111:user/dev-temporal intentó DeleteTrail`, actualiza la alerta media a `[MEDIA] arn:aws:iam::111:user/ci: 4 accesos denegados seguidos` y finaliza imprimiendo `4 alerta(s) de 8 eventos`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Terraform avanzado y CI/CD cloud**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Cloud Master: plataforma, seguridad, datos y FinOps** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucket de almacenamiento o base de datos se crea con acceso público (`0.0.0.0/0`) durante pruebas y nunca se restringe a la subred privada.

#### Procedimiento recomendado antes de programar (Cloud Master: plataforma, seguridad, datos y FinOps)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Cloud Master: plataforma, seguridad, datos y FinOps** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Cloud Master: plataforma, seguridad, datos y FinOps** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Cloud Master: plataforma, seguridad, datos y FinOps** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Cloud Master: plataforma, seguridad, datos y FinOps** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Cloud Master: plataforma, seguridad, datos y FinOps** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Cloud Master: plataforma, seguridad, datos y FinOps** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 32](/curso/cloud/32) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 34](/curso/cloud/34).
