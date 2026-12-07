# Módulo 17: Infraestructura como código con CloudFormation

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Infraestructura como código con CloudFormation**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Stack, Template y por qué no crear recursos manualmente con la CLI**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Infraestructura como código con CloudFormation**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Infraestructura como código con CloudFormation**.

**Ficha conceptual (las 5 preguntas clave para Infraestructura como código con CloudFormation):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Infraestructura como código con CloudFormation** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Infraestructura como código con CloudFormation** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Infraestructura como código con CloudFormation** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Infraestructura como código con CloudFormation**. |


### Tema 1: Stack, Template y por qué no crear recursos manualmente con la CLI · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: declarar infraestructura AWS desde cero mediante una plantilla YAML de CloudFormation parametrizada y desplegarla de forma repetible como un stack unificado. Prerrequisitos: Floci corriendo y `eval "$(floci env)"` cargado (Laboratorio 1.2); verifica `aws --version`.

**Problema real:** Crear un bucket S3, una cola SQS y permisos IAM con comandos sueltos de la CLI funciona el primer día en `dev`, pero cuando hay que replicar el entorno en `staging` y `prod` aparecen diferencias invisibles: nombres distintos, políticas olvidadas y recursos huérfanos que nadie se atreve a borrar porque no queda rastro de qué aplicación los creó. Sin Infraestructura como Código (IaC), cada entorno se vuelve un copo de nieve irreproducible y un `rollback` manual puede destruir datos en producción.

**Modelo mental:** Un Template es el plano declarativo (qué estado final quieres, no qué pasos imperativos seguir), y un Stack es la instancia viva de ese plano en la nube. CloudFormation resuelve el grafo de dependencias entre recursos (`!Ref`, `!Sub`), los crea o actualiza en orden y, si un paso falla en medio del despliegue, puede revertir automáticamente todo el stack al último estado sano (rollback atómico).

#### Conceptos clave
- **Template (Plantilla):** Archivo YAML o JSON declarativo que describe recursos, parámetros de entrada y salidas (`Outputs`) sin especificar llamadas imperativas paso a paso.
- **Stack:** Unidad lógica de gestión en CloudFormation que agrupa todos los recursos creados a partir de una plantilla para crearlos, actualizarlos o eliminarlos en bloque.
- **Rollback automático:** Mecanismo de seguridad por el cual CloudFormation revierte todos los cambios parciales cuando un recurso del stack falla al crearse o actualizarse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Fijar nombres físicos estáticos sin parametrizar (`BucketName: rutaflow-evidencias`) en recursos globales como S3: al desplegar el mismo template en otra región, cuenta o entorno (`prod`), el despliegue falla con `BucketAlreadyExists` o impide que CloudFormation realice reemplazos sin colisión de nombres. Asimismo, usar `aws cloudformation delete-stack` sobre un stack con un bucket no vacío fallará hasta vaciar los objetos o configurar `DeletionPolicy: Retain`.

```yaml
Resources:
  MiBucket:
    Type: AWS::S3::Bucket
  MiCola:
    Type: AWS::SQS::Queue
Outputs:
  NombreBucket:
    Value: !Ref MiBucket
```

```bash
aws cloudformation deploy --template-file stack-basico.yaml --stack-name mi-stack
```

```yaml
Resources:
  MiBucket: { Type: AWS::S3::Bucket }
  MiCola: { Type: AWS::SQS::Queue }
Outputs:
  NombreBucket: { Value: !Ref MiBucket }
```

```yaml
AWSTemplateFormatVersion: "2010-09-09"
Description: Bucket de evidencias de RutaFlow
Parameters:
  Entorno:
    Type: String
    AllowedValues: [dev, prod]
    Default: dev
Resources:
  EvidenciasBucket:
    Type: AWS::S3::Bucket
    Properties:
      BucketName: !Sub "rutaflow-evidencias-${Entorno}"
Outputs:
  NombreBucket:
    Value: !Ref EvidenciasBucket
```

```bash
cd ejemplo-cloudformation
aws cloudformation deploy --template-file plantilla.yaml --stack-name rutaflow-evidencias
aws cloudformation describe-stacks --stack-name rutaflow-evidencias \
  --query 'Stacks[0].[StackStatus,Outputs[0].OutputValue]' --output text
aws s3 ls
```

#### Ejercicio verificable 1
Despliega `plantilla.yaml` como un nuevo stack llamado `rutaflow-evidencias-prod` pasando `--parameter-overrides Entorno=prod`, consulta sus salidas con `describe-stacks` y verifica con `aws s3 ls` que el bucket creado lleva el sufijo `-prod`.

**Respuesta esperada:** `aws cloudformation describe-stacks --stack-name rutaflow-evidencias-prod --query 'Stacks[0].[StackStatus,Outputs[0].OutputValue]' --output text` devuelve `CREATE_COMPLETE` (o `UPDATE_COMPLETE`) junto a `rutaflow-evidencias-prod`, y `aws s3 ls` lista el nuevo bucket junto al de `dev`.

</details>

### Tema 2: Change sets · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: revisar un plan de cambios de infraestructura antes de aplicarlo mediante Change Sets de CloudFormation para anticipar si una actualización modifica o reemplaza recursos con pérdida de datos. Prerrequisitos: el stack `rutaflow-evidencias` del Tema 1; verifica `aws --version`.

**Problema real:** Un ingeniero modifica una propiedad crítica en una plantilla —como el nombre de una tabla DynamoDB, el motor de una base de datos RDS o el `BucketName` de S3— y ejecuta `aws cloudformation deploy` directo sobre producción. CloudFormation interpreta que esa propiedad no admite actualización in-place y ejecuta un `Replacement: True`, borrando el recurso original (junto con sus datos) y creando uno nuevo vacío sin que nadie hubiera revisado el impacto previamente.

**Modelo mental:** Un Change Set es un ensayo en seco transaccional ("dry-run" con vista previa exacta) equivalente al `terraform plan`. Separa la fase de cálculo (`create-change-set` + `describe-change-set`, que compara la plantilla propuesta contra el estado actual del stack) de la fase de aplicación (`execute-change-set`), permitiendo inspeccionar cada `Action` (`Add`, `Modify`, `Remove`) y el campo clave `Replacement` (`True` o `False`) antes de tocar un solo recurso real.

#### Conceptos clave
- **Change Set:** Vista previa generada por CloudFormation que detalla exactamente qué recursos serán añadidos, modificados o eliminados antes de ejecutar la actualización del stack.
- **Actualización in-place vs Replacement:** Una modificación in-place (`Replacement: False`) altera el recurso existente sin destruirlo (ej. activar versionado en S3); un reemplazo (`Replacement: True`) crea uno nuevo y destruye el anterior.
- **Estado `CREATE_COMPLETE` del Change Set:** Señal de que el cálculo del plan finalizó y está listo para ser inspeccionado y ejecutado (no significa aún que los recursos hayan cambiado).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Ejecutar `aws cloudformation deploy` directamente en entornos críticos sin pasar por `--no-execute-changeset` o `create-change-set`: aunque el comando muestra un resumen si se pide, automatizar sin revisar el campo `Replacement` puede causar recreaciones destructivas en bases de datos o buckets. Además, olvidar esperar a que el Change Set alcance `CREATE_COMPLETE` antes de invocar `execute-change-set` falla porque el plan aún está en estado `CREATE_IN_PROGRESS`.

```bash
aws cloudformation create-change-set --stack-name mi-stack --template-body file://stack-basico.yaml --change-set-name cambio-001
aws cloudformation describe-change-set --stack-name mi-stack --change-set-name cambio-001
aws cloudformation execute-change-set --stack-name mi-stack --change-set-name cambio-001
```

```bash
create-change-set   → calcula el impacto SIN aplicar el cambio
describe-change-set → revisa exactamente qué se crearía/modificaría/eliminaría
execute-change-set  → aplica el cambio YA revisado y aprobado
```

```yaml
      VersioningConfiguration:
        Status: Enabled
```

```bash
aws cloudformation create-change-set --stack-name rutaflow-evidencias \
  --change-set-name activar-versionado --template-body file://plantilla.yaml
aws cloudformation wait change-set-create-complete --stack-name rutaflow-evidencias \
  --change-set-name activar-versionado
aws cloudformation describe-change-set --stack-name rutaflow-evidencias --change-set-name activar-versionado \
  --query 'Changes[].ResourceChange.[Action,LogicalResourceId,Replacement]' --output text
aws cloudformation execute-change-set --stack-name rutaflow-evidencias --change-set-name activar-versionado
```

#### Ejercicio verificable 2
Agrega una etiqueta (`Tags`) o cambia el parámetro `Entorno` en un Change Set de prueba sobre `rutaflow-evidencias` sin ejecutarlo todavía; inspecciona el resultado con `describe-change-set` para comprobar si `Replacement` es `False` o `True`, y decide si ejecutarlo o descartarlo con `delete-change-set`.

**Respuesta esperada:** `aws cloudformation describe-change-set` muestra en `Changes[].ResourceChange` la acción (`Modify`), el `LogicalResourceId` (`EvidenciasBucket`) y el valor booleano exacto de `Replacement` (`False` si solo cambia propiedades compatibles como versionado/tags, o `True` si cambia el `BucketName`), permitiendo aprobar con `execute-change-set` o cancelar de forma segura antes de afectar recursos.

</details>

### Tema 3: Drift detection, Terraform/CDK, y compatibilidad multi-herramienta · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: detectar desviaciones manuales respecto a la plantilla declarada (drift detection) y comparar cuándo elegir CloudFormation frente a herramientas multi-nube como Terraform/OpenTofu o frameworks imperativos como AWS CDK. Prerrequisitos: el stack `rutaflow-evidencias` del Tema 2; verifica `aws --version`.

**Problema real:** Durante una incidencia urgente, alguien entra a la consola de AWS (o ejecuta un comando CLI ad-hoc) y suspende el versionado de un bucket S3 o abre el puerto 22 en un Security Group sin actualizar la plantilla IaC. Meses después, otro despliegue de CloudFormation o Terraform sobreescribe ese cambio o falla con errores inesperados porque el estado real de la nube divergió del código fuente ("configuration drift").

**Modelo mental:** La detección de drift contrasta dos fuentes de verdad: lo que dice tu plantilla guardada en Git frente a las propiedades reales devueltas por las APIs de AWS en ese instante (`IN_SYNC` vs `MODIFIED` vs `DELETED`). Al mismo tiempo, las herramientas de IaC se distinguen por su alcance y nivel de abstracción: CloudFormation es nativo de AWS (sin archivo de estado externo que custodiar), Terraform/OpenTofu es multi-nube con archivo `tfstate` y CDK permite escribir lógica real (bucles, abstracciones en TypeScript/Python) que sintetiza plantillas CloudFormation por debajo.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    T["Template declarado"] -->|≠| R["Estado real de los recursos"] --> D["drift detectado"]
    CF["CloudFormation (específico AWS)"] -->|vs| TF["Terraform/OpenTofu (multi-nube)"] -->|vs| CDK["CDK (lenguaje de programación real)"]
```

1. **Detección de *drift*:** Cuando alguien modifica un recurso a mano en la consola, el estado real diverge del template declarado en código; *drift detection* compara ambos y alerta esa deriva antes de que el próximo despliegue la sobrescriba o falle.
2. **Ecosistema multi-herramienta de IaC:** CloudFormation ofrece integración nativa profunda pero limitada a AWS; Terraform/OpenTofu usa lenguaje declarativo HCL portable entre múltiples nubes; y CDK permite generar infraestructura usando lenguajes reales (TypeScript, Python, Go) con abstracciones reutilizables.
3. **Principio común:** Sin importar la herramienta elegida, el código versionado en Git debe mantenerse como única fuente de verdad del entorno.

#### Conceptos clave
- **Configuration Drift:** Divergencia entre la configuración real de un recurso en la nube (alterada por consola, CLI o scripts externos) y su definición declarada en la plantilla IaC.
- **State file (`tfstate`):** Archivo de estado utilizado por Terraform/OpenTofu para mapear el código HCL con los IDs reales en la nube; CloudFormation gestiona ese estado internamente en el servicio.
- **AWS CDK (Cloud Development Kit):** Framework que permite definir infraestructura usando lenguajes de programación generales (TypeScript, Python, Java) y compila hacia plantillas CloudFormation.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Creer que `detect-stack-drift` corrige automáticamente la desviación detectada: este comando únicamente reporta el estado (`MODIFIED`, `DELETED`, `IN_SYNC`). Para reconciliar el drift, debes actualizar la plantilla para aceptar el cambio o revertir el recurso mediante un Change Set/reemplazo (y tener presente que si un parámetro no cambia en la plantilla respecto a la última versión desplegada, CloudFormation puede reportar "No updates are to be performed" si intentas re-aplicarla tal cual).

```bash
aws s3api put-bucket-versioning --bucket rutaflow-evidencias-dev --versioning-configuration Status=Suspended
aws cloudformation detect-stack-drift --stack-name rutaflow-evidencias
aws cloudformation describe-stack-resource-drifts --stack-name rutaflow-evidencias \
  --query 'StackResourceDrifts[].[LogicalResourceId,StackResourceDriftStatus]' --output text
```

#### Ejercicio verificable 3
Después de suspender el versionado con `put-bucket-versioning` y detectar el drift sobre `rutaflow-evidencias`, vuelve a habilitar el versionado en `rutaflow-evidencias-dev` (`Status=Enabled`), lanza una nueva detección con `aws cloudformation detect-stack-drift` y verifica que el recurso regrese al estado sincronizado.

**Respuesta esperada:** `aws cloudformation describe-stack-resource-drifts --stack-name rutaflow-evidencias --query 'StackResourceDrifts[].[LogicalResourceId,StackResourceDriftStatus]' --output text` reporta `EvidenciasBucket	MODIFIED` tras el cambio manual fuera de banda, y cambia nuevamente a `EvidenciasBucket	IN_SYNC` una vez restaurada la configuración coincidente con la plantilla.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Stack, Template y por qué no crear recursos manualmente con la CLI**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Infraestructura como código con CloudFormation** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
No se configuran presupuestos ni alertas de facturación, y un bucle o recurso olvidado multiplica la factura mensual.

#### Procedimiento recomendado antes de programar (Infraestructura como código con CloudFormation)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Infraestructura como código con CloudFormation** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Infraestructura como código con CloudFormation** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Infraestructura como código con CloudFormation** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Infraestructura como código con CloudFormation** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Infraestructura como código con CloudFormation** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Infraestructura como código con CloudFormation** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 16](/curso/cloud/16) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 18](/curso/cloud/18).
