# Módulo 4: Identidad y acceso con IAM

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Identidad y acceso con IAM**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Principio de mínimo privilegio**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Identidad y acceso con IAM**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Identidad y acceso con IAM**.

**Ficha conceptual (las 5 preguntas clave para Identidad y acceso con IAM):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Identidad y acceso con IAM** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Identidad y acceso con IAM** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Identidad y acceso con IAM** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Identidad y acceso con IAM**. |


### Tema 1: Principio de mínimo privilegio · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: escribir la política real de mínimo privilegio que necesita el rol de `confirmar-entrega` (Módulo 5), concediendo ni más ni menos acciones y recursos de los que esa función ejecuta. Prerrequisitos: Módulo 5 completo.

**Problema real:** En incidentes reales de AWS, una función Lambda comprometida por una dependencia vulnerable o un log filtrado con un token STS permite al atacante leer o borrar tablas completas si el rol tenía `dynamodb:*` sobre `Resource: "*"`. Reducir el alcance a acciones y ARNs exactos convierte un incidente catastrófico en un evento contenido.

**Modelo mental:** IAM evalúa cada llamada a la API por denegación por defecto: nada está permitido a menos que un `Allow` explícito coincida con la terna `(Principal, Action, Resource)` y no exista un `Deny` explícito. Aplicar mínimo privilegio significa recortar esas ternas hasta que coincidan exactamente con las llamadas que tu código ejecuta en runtime.

#### Conceptos clave
- **Principio de mínimo privilegio:** Práctica de otorgar a una identidad únicamente las acciones específicas sobre los ARNs exactos necesarios para cumplir su tarea.
- **Evaluación por denegación implícita:** Regla base de IAM donde toda acción no autorizada explícitamente por una política queda bloqueada automáticamente (`implicitDeny`).
- **IAM Policy Simulator:** Herramienta (`simulate-custom-policy`) que evalúa políticas JSON antes de adjuntarlas a producción para verificar decisiones `allowed` o `implicitDeny`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Usar `"Action": "sqs:*"` o `"Resource": "*"` "para que funcione rápido" o olvidar incluir `sqs:DeleteMessage` junto a `sqs:ReceiveMessage` (lo que provoca que el mensaje vuelva a aparecer tras el `VisibilityTimeout` y se procese en bucle infinito).

```
Sin mínimo privilegio:                  Con mínimo privilegio:
┌─────────────────────┐               ┌─────────────────────┐
│ Usuario con acceso      │               │ Usuario con acceso      │
│ TOTAL a todos los         │               │ SOLO a lo que necesita   │
│ servicios y recursos       │               │ para su función especifica│
└─────────────────────┘               └─────────────────────┘
Si se compromete:                       Si se compromete:
  daño potencial = TODO                    daño potencial = LIMITADO
```

Crea el archivo `politica-minima.json`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "dynamodb:PutItem", "Resource": "arn:aws:dynamodb:us-east-1:000000000000:table/ShipmentEvents" },
    { "Effect": "Allow", "Action": ["sqs:ReceiveMessage","sqs:DeleteMessage"], "Resource": "arn:aws:sqs:us-east-1:000000000000:delivery-commands" }
  ]
}
```

```bash
POLICY_ARN=$(aws iam create-policy --policy-name RutaFlowMinimoPrivilegio --policy-document file://politica-minima.json --query Policy.Arn --output text)
aws iam simulate-custom-policy --policy-input-list file://politica-minima.json --action-names dynamodb:PutItem --resource-arns arn:aws:dynamodb:us-east-1:000000000000:table/ShipmentEvents
```

#### Ejercicio verificable 1
Simula con `aws iam simulate-custom-policy` la acción `dynamodb:DeleteItem` (y también `sqs:SendMessage`) contra `politica-minima.json` sobre los ARNs de `ShipmentEvents` y `delivery-commands` para comprobar que el rol de `confirmar-entrega` no puede borrar registros ni inyectar mensajes arbitrarios.

**Respuesta esperada:** En ambos casos, `EvaluationResults[].EvalDecision` debe devolver `implicitDeny` (ningún `allowed`), confirmando que `politica-minima.json` bloquea operaciones destructivas o fuera de alcance mientras mantiene `allowed` para `dynamodb:PutItem`.

</details>

### Tema 2: Modelo de responsabilidad compartida · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: comprobar, mediante un error real provocado a propósito, qué parte de la seguridad de `ShipmentEvents` depende de AWS/Floci y qué parte depende exclusivamente de la configuración de RutaFlow. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Muchos equipos asumen que "estar en AWS o en una base gestionada como DynamoDB" protege sus datos contra borrados accidentales o filtraciones. Sin embargo, si un desarrollador adjunta una política con `dynamodb:*` y un script o atacante ejecuta `DeleteTable`, el proveedor cumple la orden autorizada y no asume culpa por una política mal configurada.

**Modelo mental:** La seguridad cloud es una frontera dividida: el proveedor protege la seguridad *de* la nube (hardware, red física, hipervisor, parches del motor administrado), mientras el cliente protege la seguridad *en* la nube (políticas IAM, clasificación de datos, cifrado en tránsito/reposo y gestión de secretos).

#### Conceptos clave
- **Seguridad de la nube:** Capa bajo control del proveedor cloud (centros de datos, aislamiento físico, disponibilidad de los planos de control y datos).
- **Seguridad en la nube:** Capa bajo control del cliente (permisos IAM, reglas de red, políticas de buckets y protección contra borrado lógico).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Confiar en que un entorno administrado impedirá `DeleteTable` o la exposición pública de datos por defecto; si la política IAM del cliente autoriza `dynamodb:*` sobre `*`, la API aceptará la destrucción inmediata de la tabla sin confirmación adicional.

```
┌───────────────────────────────────────────────────┐
│  RESPONSABILIDAD DEL CLIENTE                          │
│  Configuración de IAM, políticas de bucket, datos,      │
│  gestión de credenciales, cifrado de aplicación           │
├───────────────────────────────────────────────────┤
│  RESPONSABILIDAD DEL PROVEEDOR                        │
│  Infraestructura física, virtualización, disponibilidad  │
│  del servicio, seguridad del software base                │
└───────────────────────────────────────────────────┘
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

Crea el archivo `politica-excesiva.json`:

```json
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":"dynamodb:*","Resource":"*"}]}
```

```bash
aws iam simulate-custom-policy --policy-input-list file://politica-excesiva.json \
  --action-names dynamodb:DeleteTable --resource-arns "arn:aws:dynamodb:us-east-1:000000000000:table/ShipmentEvents"
```

#### Ejercicio verificable 2
Ejecuta la simulación con `politica-excesiva.json` para `dynamodb:DeleteTable`, luego reemplaza el archivo por `politica-minima.json` del Tema 1 y repite exactamente el mismo comando `simulate-custom-policy` sobre `ShipmentEvents`.

**Respuesta esperada:** Con `politica-excesiva.json`, la salida muestra `EvalDecision: allowed` (evidenciando el riesgo bajo responsabilidad del cliente); al simular con `politica-minima.json`, la decisión cambia a `implicitDeny`, demostrando cómo la configuración IAM del cliente bloquea el borrado accidental.

</details>

### Tema 3: Usuarios, grupos y roles · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: crear el rol IAM real que `confirmar-entrega` debe asumir en lugar de depender de un usuario IAM con claves estáticas de larga duración. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Incrustar `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY` de un usuario IAM dentro de variables de entorno de una Lambda o en un repositorio Git provoca fugas persistentes que no caducan hasta que alguien las revoca manualmente. Un rol asumido vía STS entrega credenciales efímeras que rotan automáticamente cada pocas horas.

**Modelo mental:** Un Rol IAM tiene dos documentos distintos: la *trust policy* (quién tiene permiso de llamar a `sts:AssumeRole` para ponerse la insignia temporal) y la *permissions policy* (qué acciones puede hacer quien porte esa insignia). Sin credenciales fijas almacenadas en código, el servicio de cómputo solicita tokens temporales al arrancar.

#### Conceptos clave
- **Trust Policy (Política de confianza):** Documento JSON que define qué entidad (`Service`, cuenta o identidad federada) puede asumir un rol mediante `sts:AssumeRole`.
- **STS (Security Token Service):** Servicio encargado de emitir credenciales temporales (`AccessKeyId`, `SecretAccessKey` y `SessionToken`) con tiempo de expiración limitado.
- **IAM Group:** Contenedor lógico para asignar políticas uniformes a varios usuarios humanos (por ejemplo, `operadores` o `auditores`), evitando permisos individuales dispersos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Confundir la política de confianza (`--assume-role-policy-document`) con la política de permisos: si intentas poner acciones de DynamoDB dentro de `trust-lambda.json`, `create-role` falla o el servicio Lambda no podrá asumir el rol porque falta `"Principal": {"Service": "lambda.amazonaws.com"}` con `"Action": "sts:AssumeRole"`.

```
Usuario IAM                    Grupo IAM                    Rol IAM
┌───────────────┐             ┌───────────────┐           ┌───────────────┐
│ Credenciales de   │             │ Colección de       │           │ Sin credenciales   │
│ larga duración      │             │ usuarios que          │           │ propias; se "asume"  │
│ (persona, o app     │             │ comparten políticas    │           │ y da credenciales     │
│  con menos           │             │                       │           │ TEMPORALES             │
│  recomendación)      │             │                       │           │ (Lambda, servicios)    │
└───────────────┘             └───────────────┘           └───────────────┘
```

Crea el archivo `trust-lambda.json`:

```json
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}
```

```bash
ROLE_ARN=$(aws iam create-role --role-name RutaFlowConfirmarEntregaRole --assume-role-policy-document file://trust-lambda.json --query Role.Arn --output text)
aws iam attach-role-policy --role-name RutaFlowConfirmarEntregaRole --policy-arn "$POLICY_ARN"
aws lambda update-function-configuration --function-name confirmar-entrega --role "$ROLE_ARN"
```

#### Ejercicio verificable 3
Inspecciona el rol recién creado con `aws iam get-role --role-name RutaFlowConfirmarEntregaRole` y lista sus políticas adjuntas con `aws iam list-attached-role-policies --role-name RutaFlowConfirmarEntregaRole` para comprobar que el trust policy y la política mínima quedaron vinculados correctamente.

**Respuesta esperada:** `get-role` devuelve `AssumeRolePolicyDocument` con `"Service": "lambda.amazonaws.com"` y `"Action": "sts:AssumeRole"`, mientras `list-attached-role-policies` lista exactamente `RutaFlowMinimoPrivilegio` en `AttachedPolicies`.

</details>

### Tema 4: Estructura de una política — acciones, recursos y condiciones · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: leer, interpretar y evaluar desde cero la estructura de una política IAM (`Version`, `Statement`, `Effect`, `Action`, `Resource` y condiciones) distinguiendo cómo interactúan `Allow` y `Deny`. Prerrequisitos: AWS CLI y Node.js; verifica `node --version`.

**Problema real:** Al compartir un bucket S3 entre áreas (documentos públicos para clientes y nóminas o comprobantes internos en un prefijo privado), añadir un `Allow` amplio suele abrir accidentalmente carpetas confidenciales si no existe una regla de `Deny` explícita o una restricción por prefijo/condición.

**Modelo mental:** Cada evaluación de IAM sigue un orden estricto de tres pasos: 1) si hay algún `Deny` explícito aplicable, la petición se rechaza de inmediato y termina la evaluación; 2) si no hay `Deny`, busca al menos un `Allow` explícito; 3) si no encuentra ningún `Allow`, aplica `implicitDeny`. Por eso un `Deny` explícito siempre prevalece sobre cualquier `Allow`.

#### Conceptos clave
- **Statement:** Bloque individual dentro de una política IAM que agrupa `Effect` (`Allow` o `Deny`), `Action`, `Resource` y opcionalmente `Condition`.
- **Explicit Deny:** Regla con `"Effect": "Deny"` que anula cualquier `Allow` presente en la misma política o en otras políticas adjuntas al principal.
- **Condition:** Bloque opcional que restringe cuándo aplica un statement según contexto de la petición (por ejemplo, IP origen, prefijo S3 o uso de MFA).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Olvidar el sufijo `/*` al escribir el ARN de objetos S3 (`arn:aws:s3:::mi-bucket` en lugar de `arn:aws:s3:::mi-bucket/*`): el ARN sin barra apunta al bucket en sí (operaciones como `s3:ListBucket`), mientras que las operaciones sobre objetos como `s3:GetObject` requieren `/*` para coincidir con las claves internas.

```
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::mi-bucket/*"
    },
    {
      "Effect": "Deny",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::mi-bucket/privado/*"
    }
  ]
}
   → Permite leer cualquier objeto de "mi-bucket",
     EXCEPTO los que estén bajo el prefijo "privado/"
     (el Deny explícito gana sobre el Allow general)
```

```bash
mkdir -p ejemplo-policy/src && cd ejemplo-policy
```

Crea el archivo `src/policy.json`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {"Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::mi-bucket/*"},
    {"Effect": "Deny", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::mi-bucket/privado/*"}
  ]
}
```

```bash
for objeto in publico/guia.pdf privado/nomina.pdf; do
  aws iam simulate-custom-policy --policy-input-list file://src/policy.json \
    --action-names s3:GetObject --resource-arns "arn:aws:s3:::mi-bucket/$objeto" \
    --query 'EvaluationResults[0].ResourceSpecificResults[0].[EvalResourceName,EvalResourceDecision]' --output text
done
```

#### Ejercicio verificable 4
Agrega un tercer archivo de prueba `contratos/contrato-2026.pdf` al bucle `for` de simulación sobre `src/policy.json` y además simula la acción `s3:PutObject` sobre `arn:aws:s3:::mi-bucket/publico/guia.pdf`.

**Respuesta esperada:** `publico/guia.pdf` y `contratos/contrato-2026.pdf` devuelven `allowed` para `s3:GetObject`; `privado/nomina.pdf` devuelve `explicitDeny` para `s3:GetObject`; y `s3:PutObject` sobre `publico/guia.pdf` devuelve `implicitDeny` porque la política solo autoriza lectura.

</details>

### Tema 5: Buenas prácticas — roles sobre usuarios, políticas restrictivas, rotación de credenciales · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: rotar de forma controlada las credenciales de acceso de `usuario-de-prueba`, desactivar y eliminar la clave anterior y confirmar que la clave vieja deja de tener acceso sin causar interrupción. Prerrequisitos: Tema 3 de este módulo.

**Problema real:** Cuando una empresa sospecha que una Access Key antigua estuvo expuesta en logs de CI/CD o laptops de excolaboradores, borrarla de golpe sin transición rompe integraciones activas, pero dejarla `Active` indefinidamente mantiene abierta la puerta a accesos no autorizados. La rotación en dos pasos (crear nueva, validar, desactivar vieja, eliminar) evita caídas y cierra la brecha.

**Modelo mental:** Cada usuario IAM soporta un máximo de dos Access Keys simultáneas precisamente para habilitar rotación sin downtime: coexisten brevemente la clave saliente y la entrante mientras actualizas tus consumidores, luego marcas la saliente como `Inactive` para verificar que nada falle y finalmente la eliminas con `delete-access-key`.

#### Conceptos clave
- **Rotación de credenciales:** Proceso periódico de emitir una nueva clave de acceso, migrar los clientes a ella, desactivar la anterior y finalmente borrarla.
- **Estado `Inactive`:** Estado reversible de una Access Key IAM que bloquea todas las llamadas API firmadas con esa clave antes de proceder a su eliminación definitiva.
- **MFA (Multi-Factor Authentication):** Segundo factor de verificación exigido a usuarios humanos (especialmente consola y cuenta root) para que una contraseña filtrada no sea suficiente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Intentar crear una tercera Access Key sin haber eliminado una de las dos existentes: IAM impone un límite estricto de 2 Access Keys por usuario y rechazará la solicitud con `LimitExceeded`. Además, dejar claves en estado `Inactive` sin limpiarlas luego impide futuras rotaciones automáticas.

```
┌──────────────────────────────────────────────────────┐
│           Defensa en profundidad de IAM                   │
├──────────────────────────────────────────────────────┤
│  Mínimo privilegio     → limita el daño si algo falla       │
│  Roles sobre usuarios   → credenciales temporales, no       │
│                            permanentes, para servicios        │
│  Rotación de credenciales → reduce ventana de exposición      │
│  MFA                    → una contraseña filtrada no basta    │
│  Auditoría periódica    → detecta permisos de más con tiempo  │
└──────────────────────────────────────────────────────┘
```

```bash
OLD_KEY=$(aws iam create-access-key --user-name usuario-de-prueba --query 'AccessKey.AccessKeyId' --output text)
NEW_KEY=$(aws iam create-access-key --user-name usuario-de-prueba --query 'AccessKey.AccessKeyId' --output text)
aws iam update-access-key --user-name usuario-de-prueba --access-key-id "$OLD_KEY" --status Inactive
aws iam list-access-keys --user-name usuario-de-prueba
```

#### Ejercicio verificable 5
Tras comprobar que `$OLD_KEY` figura con `Status: Inactive` y `$NEW_KEY` con `Status: Active`, elimina definitivamente `$OLD_KEY` con `aws iam delete-access-key --user-name usuario-de-prueba --access-key-id "$OLD_KEY"` y vuelve a consultar `aws iam list-access-keys --user-name usuario-de-prueba`.

**Respuesta esperada:** `list-access-keys` muestra únicamente una entrada en `AccessKeyMetadata`, correspondiente a `$NEW_KEY` con `"Status": "Active"`, dejando libre el segundo cupo para la siguiente rotación programada.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Principio de mínimo privilegio**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Identidad y acceso con IAM** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se otorga permiso `AdministratorAccess` (`*:*`) a una función o instancia cuando solo necesitaba leer un bucket concreto (violando mínimo privilegio).

#### Procedimiento recomendado antes de programar (Identidad y acceso con IAM)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Identidad y acceso con IAM** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Identidad y acceso con IAM** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Identidad y acceso con IAM** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Identidad y acceso con IAM** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Identidad y acceso con IAM** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Identidad y acceso con IAM** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/cloud/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/cloud/5).
