# Módulo 5: Almacenamiento en la nube con S3

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Almacenamiento en la nube con S3**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Objetos, buckets y su nomenclatura**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Almacenamiento en la nube con S3**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Almacenamiento en la nube con S3**.

**Ficha conceptual (las 5 preguntas clave para Almacenamiento en la nube con S3):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Almacenamiento en la nube con S3** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Almacenamiento en la nube con S3** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Almacenamiento en la nube con S3** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Almacenamiento en la nube con S3**. |


### Tema 1: Objetos, buckets y su nomenclatura · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: crear un bucket S3 con nomenclatura válida, almacenar un objeto desde cero y verificar su integridad local. Prerrequisitos: Docker y AWS CLI; verifica `aws --version`.

**Problema real:** En AWS real, los nombres de buckets S3 son globales entre todas las cuentas del mundo; usar nombres genéricos como `imagenes` o `backups` falla con `BucketAlreadyExists`, y subir objetos a un bucket inexistente o mal nombrado rompe pipelines de despliegue con `NoSuchBucket`.

**Modelo mental:** S3 no es un sistema de archivos jerárquico con carpetas reales, sino un almacén plano clave-valor distribuido: el bucket es el contenedor raíz global y la clave (`fotos/2024/viaje.jpg`) es el identificador único del objeto donde las `/` son solo un prefijo visual.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    B["Bucket: mi-bucket"]
    B --> K1["hola.txt"] --> O1["objeto A"]
    B --> K2["fotos/2024/viaje.jpg"] --> O2["objeto B"]
    B --> K3["fotos/2024/playa.jpg"] --> O3["objeto C"]
    B --> K4["backups/db.sql"] --> O4["objeto D"]
```

1. **Contenedor plano de objetos:** El bucket `mi-bucket` actúa como un espacio de nombres plano donde cada clave (`hola.txt`, `fotos/2024/viaje.jpg`, `backups/db.sql`) apunta directamente a su objeto binario.
2. **Prefijos en lugar de carpetas reales:** Aunque `fotos/2024/viaje.jpg` y `fotos/2024/playa.jpg` se vean agrupados visualmente, S3 no crea directorios físicos; las barras `/` son solo caracteres dentro de la clave que permiten filtrar por prefijo.
3. **Causa y efecto en diseño:** Porque el acceso se resuelve por clave completa (y no recorriendo un árbol de inodos), S3 escala a millones de objetos en un mismo bucket sin degradar el rendimiento de búsqueda.

#### Conceptos clave
- **Bucket:** Contenedor lógico raíz de S3 cuyo nombre debe ser globalmente único, en minúsculas, sin espacios ni guiones bajos (`_`).
- **Objeto:** Unidad básica almacenada en S3 compuesta por los bytes del archivo, su clave única y sus metadatos asociados.
- **Prefijo:** Porción inicial de una clave separada por `/` (como `envio-4471/`) que simula carpetas para filtrar y organizar listados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Nombrar un bucket con mayúsculas o guiones bajos (`Pruebas_Entrega`) o intentar `aws s3 cp` sin crear primero el bucket provoca `InvalidBucketName` o `NoSuchBucket`; además, olvidar `--endpoint-url` o `eval $(floci env)` envía la petición a AWS real.

```error-output
An error occurred (NoSuchBucket) when calling the PutObject operation: The specified bucket does not exist
```

```bash
# ❌ INCORRECTO: bucket no existe
aws s3 cp entrega-001.jpg s3://pruebas-entrega-inexistente/envio-4471/entrega-001.jpg
# NoSuchBucket error

# ✅ CORRECTO: crear bucket primero
aws s3 mb s3://pruebas-entrega  # make bucket
aws s3 cp entrega-001.jpg s3://pruebas-entrega/envio-4471/entrega-001.jpg
```

```bash
# 1. Revisar si bucket existe
aws s3 ls | grep pruebas-entrega

# 2. Si no existe, crearlo
aws s3 mb s3://pruebas-entrega

# 3. Luego sí, subir
aws s3 cp entrega-001.jpg s3://pruebas-entrega/envio-4471/entrega-001.jpg
```

```bash
mkdir ejemplo-s3 && cd ejemplo-s3
printf 'entrega 001 firmada
' > entrega-001.txt
aws s3 mb s3://pruebas-entrega
aws s3 cp entrega-001.txt s3://pruebas-entrega/envio-4471/entrega-001.txt
aws s3 ls s3://pruebas-entrega/envio-4471/
aws s3 cp s3://pruebas-entrega/envio-4471/entrega-001.txt descargada.txt
diff entrega-001.txt descargada.txt && echo "contenido idéntico"
```

#### Ejercicio verificable 1
Crea un bucket nuevo con nombre válido `evidencias-rutaflow-01`, sube el archivo `entrega-001.txt` bajo la clave `ruta-norte/entrega-001.txt`, descárgalo con otro nombre y comprueba que los bytes coinciden exactamente.

**Respuesta esperada:** `aws s3 ls s3://evidencias-rutaflow-01/ruta-norte/` lista `entrega-001.txt` y `diff entrega-001.txt ...` termina con código de salida `0` imprimiendo `contenido idéntico`.

</details>

### Tema 2: Claves y metadatos · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: subir un objeto con metadatos del sistema y personalizados, inspeccionarlos sin descargar el cuerpo y comprender por qué el `Content-Type` determina cómo lo interpretan navegadores y clientes. Prerrequisitos: Módulo 1 (`floci start`, `eval $(floci env)`).

**Problema real:** Subir imágenes, PDFs o paquetes CSS/JS a S3 sin fijar `--content-type` hace que queden registrados como `binary/octet-stream` o un tipo genérico; al abrirlos en el navegador del cliente, en lugar de mostrarse en pantalla se descargan como archivo desconocido.

**Modelo mental:** Cada objeto S3 viaja acompañado de un diccionario de cabeceras HTTP inmutables tras la subida: metadatos gestionados por el sistema (`Content-Type`, `ETag`, `Content-Length`) y metadatos de usuario con prefijo `x-amz-meta-*` consultables con una petición `HEAD`.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    O["Objeto con clave &quot;facturas/2024/factura-001.pdf&quot;"]
    O --> SYS["Metadatos del sistema
(S3 los gestiona)"]
    SYS --> S1["Content-Type: application/pdf"]
    SYS --> S2["Content-Length: 245678"]
    SYS --> S3E["ETag: &quot;9bd8a...&quot;"]
    SYS --> S4["Last-Modified: 2026-03-10T14:22:00Z"]
    O --> CUS["Metadatos personalizados
(tú los defines)"]
    CUS --> C1["x-amz-meta-usuario-id: u-4471"]
    CUS --> C2["x-amz-meta-categoria: factura"]
```

1. **Metadatos del sistema gestionados por S3:** Al subir `facturas/2024/factura-001.pdf`, S3 registra automáticamente `Content-Type`, `Content-Length`, `ETag` (huella de integridad) y `Last-Modified` para que navegadores, cachés y clientes sepan cómo interpretar y validar el objeto.
2. **Metadatos personalizados definidos por ti:** En la misma subida puedes adjuntar pares clave-valor con el prefijo `x-amz-meta-` (como `usuario-id` o `categoria`), que S3 almacena junto al objeto y devuelve en una consulta ligera `head-object`.
3. **Impacto práctico:** Puedes inspeccionar a quién pertenece la factura o verificar si cambió (`ETag`) sin descargar los 245 KB del PDF, y si necesitas cambiar un metadato personalizado deberás sobrescribir o copiar el objeto sobre sí mismo.

#### Conceptos clave
- **`Content-Type`:** Cabecera MIME (`image/jpeg`, `application/pdf`, `application/json`) que indica al cliente HTTP cómo interpretar los bytes del objeto.
- **`head-object`:** Operación de bajo costo que devuelve exclusivamente los metadatos del objeto sin transferir su contenido binario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Intentar modificar los metadatos de un objeto existente sin volver a copiarlo/subirlo (`put-object` o `copy-object --metadata-directive REPLACE`), o buscar claves personalizadas esperando mayúsculas cuando S3 normaliza los nombres de metadatos a minúsculas (`envioid`).

```bash
aws s3 mb s3://pruebas-entrega
echo "contenido-simulado-de-foto" > entrega-001.jpg
aws s3 cp entrega-001.jpg s3://pruebas-entrega/envio-4471/entrega-001.jpg \
  --content-type image/jpeg --metadata conductor=c-891,envioId=4471
aws s3api head-object --bucket pruebas-entrega --key envio-4471/entrega-001.jpg
```

```bash
aws s3 cp entrega-001.jpg s3://pruebas-entrega/envio-4471/entrega-001-sin-tipo.jpg
aws s3api head-object --bucket pruebas-entrega --key envio-4471/entrega-001-sin-tipo.jpg
```

#### Ejercicio verificable 2
Sube un archivo JSON llamado `manifiesto.json` a `s3://pruebas-entrega/envio-4471/manifiesto.json` especificando `--content-type application/json` y el metadato `--metadata origen=bodega-norte`, y consulta sus cabeceras con `head-object`.

**Respuesta esperada:** La salida JSON de `aws s3api head-object` muestra `"ContentType": "application/json"` y dentro de `"Metadata"` aparece `"origen": "bodega-norte"`.

</details>

### Tema 3: Versionado y ciclo de vida · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: activar el versionado en un bucket S3, listar el historial de versiones de una clave y recuperar una versión anterior reemplazada o marcada como eliminada por error. Prerrequisitos: Tema 2 completo (el bucket `pruebas-entrega` ya existe).

**Problema real:** Un script de despliegue o un operador sobrescribe por error un archivo de configuración o borra evidencias legales de entrega; sin versionado activo, la versión previa desaparece instantáneamente y no hay punto de restauración.

**Modelo mental:** Con versionado activo, cada clave se convierte en una pila cronológica de versiones inmutables con su `VersionId`: subir no destruye lo anterior sino que apila una versión nueva al frente, y borrar simplemente apila un marcador de borrado (`DeleteMarker`) que oculta las versiones previas hasta que lo retiras.

#### LA ANALOGÍA
Versionar es conservar cada edición con su propio identificador, no sobrescribir la historia.

**Conceptos clave:** versionado, ID de versión, marcador de borrado (delete marker), reglas de ciclo de vida (lifecycle rules).

**Definición.** Por defecto, al subir un objeto bajo una clave ya existente, S3 sobrescribe el contenido anterior sin conservar rastro: la versión previa se pierde de forma irrecuperable. El versionado modifica este comportamiento: una vez activado sobre un bucket, cada subida a una clave existente conserva ambas versiones —la anterior y la nueva—, identificadas cada una por un ID de versión único, en lugar de sobrescribir. El mecanismo permite listar el historial completo de versiones de una clave, recuperar cualquier versión anterior, o restaurar una versión antigua como versión "actual" mediante una nueva subida.

Con el versionado activo, eliminar un objeto tampoco lo elimina físicamente de forma inmediata: S3 inserta un marcador de borrado (*delete marker*) como versión más reciente de esa clave. El objeto deja de aparecer en un listado estándar —el marcador oculta las versiones anteriores en las operaciones habituales—, pero el contenido real permanece almacenado y es recuperable eliminando ese marcador. Este mecanismo añade una capa de protección frente a borrados accidentales, con dos implicaciones directas: el versionado, una vez activado sobre un bucket, no admite desactivación completa —únicamente suspensión—, y un bucket versionado incrementa su consumo de almacenamiento al conservar cada versión histórica.

El ciclo de vida (*lifecycle*) de un objeto se gestiona mediante reglas que S3 aplica automáticamente con el transcurso del tiempo, sin intervención manual. Una regla de ciclo de vida puede, por ejemplo, trasladar objetos con más de 30 días de antigüedad a una capa de almacenamiento de coste reducido para acceso infrecuente, eliminar versiones con más de 90 días de antigüedad, o retirar marcadores de borrado huérfanos. Estas reglas se definen sobre un bucket completo o sobre un prefijo de claves específico —por ejemplo, únicamente `logs/`— y se evalúan de forma asíncrona en segundo plano por el propio servicio.

La combinación de versionado con reglas de ciclo de vida constituye un patrón habitual en producción: el versionado protege frente a sobrescrituras y borrados accidentales, mientras que una regla de ciclo de vida asociada elimina automáticamente versiones que superan cierta antigüedad, acotando el crecimiento del coste de almacenamiento que implicaría conservar indefinidamente cada versión histórica.

**¿Por qué es importante?** El versionado constituye la defensa más simple y efectiva frente al error operativo más frecuente al trabajar con almacenamiento: la sobrescritura o eliminación accidental del archivo equivocado. Todo bucket que almacene datos cuya pérdida resulte inaceptable —copias de seguridad, documentos de usuario, artefactos de código empaquetado— debería, como práctica estándar de la industria, tener el versionado activo desde su creación.

**Diagrama:**

```mermaid
flowchart LR
    subgraph K["Clave: informe.pdf — versionado ACTIVO"]
        S1["Subida 1"] --> V1["versión v1
(contenido A)"]
        V1 --> S2["Subida 2"] --> V2["versión v2
(contenido B)
← versión actual"]
        V2 --> BR["Borrado"] --> DM["marcador de borrado
← versión actual
(oculta v1 y v2 del listado normal)"]
    end
```

v1 y v2 siguen existiendo y son recuperables eliminando el marcador de borrado.

En el proyecto integrador RutaFlow puedes declarar este mismo comportamiento en código, no solo
ejecutarlo por CLI: escribe en tu propio `template.yaml` el bucket `PruebasEntrega` con
`VersioningConfiguration: { Status: Enabled }`. Así, cualquier entorno desplegado desde esa
plantilla nace con el versionado activo que acabás de probar a mano.

#### CÓMO FUNCIONA

1. **Historial inmutable por subida:** Con el versionado activo sobre la clave `informe.pdf`, la primera subida crea `v1` (contenido A) y la segunda no la destruye, sino que añade `v2` (contenido B) como versión actual.
2. **Borrado reversible mediante marcador:** Al ejecutar un borrado sin `VersionId`, S3 inserta un *delete marker* encima de `v2`; un listado o `get-object` normal devuelve `404`, pero `v1` y `v2` siguen intactas y vuelven a ser visibles si eliminas ese marcador.
3. **Control de costos con ciclo de vida:** Como cada versión histórica ocupa almacenamiento facturable, combinar el versionado con reglas de *lifecycle* garantiza recuperación ante errores humanos sin acumular versiones obsoletas indefinidamente.

#### Conceptos clave
- **`VersionId`:** Identificador único asignado por S3 a cada revisión guardada de una misma clave cuando el versionado está habilitado.
- **Marcador de borrado (`DeleteMarker`):** Registro especial sin cuerpo que ocupa la posición más reciente tras un `delete-object`, haciendo que `get-object` sin `VersionId` responda `404`.
- **Suspensión de versionado:** Estado que detiene la creación de nuevas versiones con ID (usa `null` para nuevas subidas), pero conserva intactas las versiones históricas ya existentes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Asumir que ejecutar `aws s3 rm` sobre un bucket versionado libera espacio de almacenamiento y reduce la factura; en realidad crea un `DeleteMarker` y sigues pagando por todas las versiones anteriores hasta que una regla de ciclo de vida las expire definitivamente.

```bash
aws s3api put-bucket-versioning --bucket pruebas-entrega --versioning-configuration Status=Enabled
echo "foto-correcta-envio-4471" > correcta.jpg
aws s3 cp correcta.jpg s3://pruebas-entrega/envio-4471/entrega-001.jpg
echo "foto-equivocada-de-otro-envio" > equivocada.jpg
aws s3 cp equivocada.jpg s3://pruebas-entrega/envio-4471/entrega-001.jpg
aws s3api list-object-versions --bucket pruebas-entrega --prefix envio-4471/entrega-001.jpg
```

```bash
aws s3api get-object --bucket pruebas-entrega --key envio-4471/entrega-001.jpg \
  --version-id <VersionId-de-la-correcta> recuperada.jpg
cat recuperada.jpg
```

#### Ejercicio verificable 3
Elimina la clave `envio-4471/entrega-001.jpg` con `aws s3 rm s3://pruebas-entrega/envio-4471/entrega-001.jpg`, verifica con `list-object-versions` que apareció un `DeleteMarker` y vuelve a descargar la versión `correcta.jpg` usando su `VersionId`.

**Respuesta esperada:** `list-object-versions` incluye la sección `"DeleteMarkers"` con `IsLatest: true`, y `get-object --version-id ...` recupera el archivo con el contenido exacto `foto-correcta-envio-4471`.

</details>

### Tema 4: Transición entre capas de almacenamiento · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: configurar y verificar una regla de ciclo de vida en S3 para automatizar la transición de objetos hacia capas de almacenamiento más económicas según su antigüedad y prefijo. Prerrequisitos: Tema 3 completo.

**Problema real:** Conservar millones de fotografías de entregas o logs históricos indefinidamente en clase `Standard` dispara la factura mensual de almacenamiento cuando el 95 % de esos archivos deja de consultarse después del primer mes.

**Modelo mental:** Las reglas de ciclo de vida son políticas declarativas que S3 evalúa periódicamente por prefijo o etiqueta: a medida que un objeto envejece, el servicio cambia automáticamente su clase física (de acceso frecuente a infrecuente o archivo profundo) o lo expira sin tocar el código de tu aplicación.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    D0["Día 0\nStandard
(rápido, caro)"] --> D30["Día 30\nAcceso infrecuente
(más barato, algo más de coste por acceso)"]
    D30 --> D90["Día 90\nArchivo profundo
(muy barato, recuperación en horas, no ms)"]
```

1. **Día 0 en Standard:** Los archivos recién creados suelen consultarse con frecuencia, por eso nacen en almacenamiento Standard con acceso en milisegundos y sin penalización por recuperación.
2. **Día 30 a Acceso Infrecuente:** Cuando baja la probabilidad de lectura, una regla automática mueve el objeto a una clase más barata por gigabyte almacenado, a cambio de un pequeño recargo cada vez que sí se lee.
3. **Día 90 a Archivo Profundo:** Los datos históricos o regulatorios pasan a almacenamiento frío de costo mínimo donde recuperar un objeto toma horas en vez de milisegundos, ajustando el gasto al valor operativo real de cada etapa.

#### Conceptos clave
- **Clase de almacenamiento (`StorageClass`):** Nivel tarifario y de disponibilidad de S3 (`STANDARD`, `STANDARD_IA`, `GLACIER_IR`, `DEEP_ARCHIVE`) optimizado según frecuencia de lectura.
- **Transición (`Transitions`):** Regla que mueve automáticamente un objeto a una clase más económica al cumplirse `Days` días desde su creación.
- **Expiración (`Expiration`):** Acción de ciclo de vida que elimina definitivamente objetos o versiones antiguas (`NoncurrentVersionExpiration`) tras un umbral de días.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Mover objetos muy pequeños (< 128 KB) a `STANDARD_IA` o leer frecuentemente objetos en archivo profundo; en AWS real, `STANDARD_IA` cobra un mínimo de 128 KB por objeto y 30 días de retención, además de cargos por recuperación de datos.

Crea el archivo `lifecycle.json`:

```json
{
  "Rules": [{
    "ID": "mover-pruebas-entrega-a-infrecuente",
    "Status": "Enabled",
    "Filter": { "Prefix": "envio-" },
    "Transitions": [{ "Days": 30, "StorageClass": "STANDARD_IA" }]
  }]
}
```

```bash
aws s3api put-bucket-lifecycle-configuration --bucket pruebas-entrega --lifecycle-configuration file://lifecycle.json
aws s3api get-bucket-lifecycle-configuration --bucket pruebas-entrega
```

#### Ejercicio verificable 4
Modifica `lifecycle.json` añadiendo dentro de la regla una expiración de versiones no actuales (`"NoncurrentVersionExpiration": { "NoncurrentDays": 90 }`), aplícala con `put-bucket-lifecycle-configuration` y léela de vuelta con `get-bucket-lifecycle-configuration`.

**Respuesta esperada:** El JSON devuelto por `get-bucket-lifecycle-configuration` muestra `"Status": "Enabled"`, la transición a `"STANDARD_IA"` a los `30` días y `"NoncurrentDays": 90`.

</details>

### Tema 5: Políticas de bucket, ACL y URLs pre-firmadas · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: diferenciar políticas de bucket, ACLs y URLs pre-firmadas, y generar un enlace temporal firmado para compartir un objeto privado sin abrir el bucket al público. Prerrequisitos: Tema 2 completo (objeto `envio-4471/entrega-001.jpg` existente).

**Problema real:** Abrir un bucket completo como público (`public-read`) para que un usuario vea su foto de entrega expone los documentos de todos los clientes a cualquiera que adivine o enumere las claves, provocando brechas graves de privacidad.

**Modelo mental:** Una URL pre-firmada es un pase temporal criptográfico: tu backend o CLI usa sus credenciales IAM para firmar una petición específica (`GET` o `PUT` a una clave exacta) con fecha de expiración; quien recibe la URL puede usarla directamente contra S3 hasta que caduca, sin poseer credenciales AWS ni exponer el bucket.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["Política de bucket
(reglas JSON sobre el bucket completo,\nauditable, flexible)"]
    B["ACL
(permisos directos a un objeto/bucket,\nmenos recomendado)"]
    C["URL pre-firmada
(acceso temporal, sin credenciales,\nexpira en el tiempo)"]
```

1. **Política de bucket (control centralizado):** Es un documento JSON adjunto al bucket que define quién puede ejecutar qué acciones y sobre qué prefijos, ideal para auditoría y reglas a escala de toda la aplicación.
2. **ACL (mecanismo heredado):** Asigna permisos básicos directamente a un objeto o bucket puntual; suele desactivarse hoy en día porque fragmenta la seguridad y dificulta saber quién tiene acceso.
3. **URL pre-firmada (acceso temporal acotado):** El backend firma con sus credenciales un enlace HTTP con fecha de expiración exacta, permitiendo que un cliente descargue o suba un único objeto directo a S3 sin recibir credenciales IAM ni hacer público el bucket.

#### Conceptos clave
- **Política de bucket (Bucket Policy):** Documento JSON basado en recursos que define qué identidades pueden ejecutar qué acciones sobre el bucket y sus prefijos.
- **URL pre-firmada (`presign`):** Enlace HTTPS con firma SigV4 y parámetro `X-Amz-Expires` que delega temporalmente una operación puntual sobre un único objeto.
- **Block Public Access:** Salvaguarda de S3 que bloquea políticas y ACLs públicas por defecto para evitar exposiciones accidentales de datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Configurar un tiempo de expiración (`--expires-in`) demasiado largo en URLs compartidas por correo o chat, o generar la URL con un rol temporal cuya propia sesión expira antes que la firma de la URL (haciendo que el enlace deje de funcionar prematuramente).

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
aws s3 presign s3://pruebas-entrega/envio-4471/entrega-001.jpg --expires-in 120
```

#### Ejercicio verificable 5
Genera una URL pre-firmada con expiración de `60` segundos para `s3://pruebas-entrega/envio-4471/entrega-001.jpg`, guárdala en una variable `URL` y descárgala directamente usando `curl -i "$URL"` sin pasar credenciales AWS adicionales.

**Respuesta esperada:** La URL generada contiene parámetros de firma (`X-Amz-Algorithm`, `X-Amz-Expires=60`, `X-Amz-Signature`) y `curl -i "$URL"` responde `HTTP/1.1 200 OK` devolviendo el contenido del objeto.

</details>

#### Antes de escribir código: crea tu propio proyecto

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    actor Estudiante
    participant SDK as "SDK AWS"
    participant Floci as "Floci :4566"
    participant S3 as "Servicio S3 local"
    Estudiante->>SDK: Ejecuta el cliente que escribió
    SDK->>Floci: ListBuckets + credenciales test
    Floci->>S3: Enruta la operación
    S3-->>Floci: Buckets[]
    Floci-->>SDK: Respuesta compatible con AWS
    SDK-->>Estudiante: Nombre y fecha de cada bucket
```

1. **Llamada firmada desde tu SDK:** Tu script invoca `ListBuckets` a través del SDK oficial de AWS usando credenciales de prueba (`test`) y apuntando el endpoint hacia `Floci :4566` en lugar de los servidores públicos de AWS.
2. **Enrutamiento en Floci hacia S3 local:** Floci recibe la petición HTTP compatible con el protocolo de AWS y la despacha internamente al motor local de S3.
3. **Respuesta idéntica a la nube real:** S3 devuelve la lista `Buckets[]` en el mismo formato XML/JSON que AWS, por lo que el SDK la deserializa y muestra el nombre y fecha de cada bucket sin que tu código necesite ramas especiales para desarrollo local.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación
```bash
mkdir s3-sdk-lab
cd s3-sdk-lab
```

```text
s3-sdk-lab/                 # elige UNA de estas dos estructuras
├── package.json            # opción JavaScript
├── s3-list-buckets.js
├── build.gradle.kts        # opción Java
└── src/main/java/S3ListBuckets.java
```

</details>

#### Opción A — JavaScript con AWS SDK v3

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación
```bash
npm init -y
npm pkg set type=module
npm install @aws-sdk/client-s3
```

```js
import { S3Client, ListBucketsCommand } from '@aws-sdk/client-s3';

const client = new S3Client({
  region: 'us-east-1',
  endpoint: 'http://localhost:4566',
  forcePathStyle: true,
  credentials: { accessKeyId: 'test', secretAccessKey: 'test' }
});

try {
  const result = await client.send(new ListBucketsCommand({}));
  const buckets = result.Buckets ?? [];
  if (buckets.length === 0) {
    console.log('No hay buckets todavía. Crea uno con: aws s3 mb s3://mi-bucket');
  } else {
    console.log('Buckets:');
    for (const bucket of buckets) {
      console.log(`  - ${bucket.Name} (creado ${bucket.CreationDate?.toISOString()})`);
    }
  }
} catch (error) {
  console.error('No se pudo consultar S3 local:', error.message);
  process.exitCode = 1;
}
```

```bash
node s3-list-buckets.js
```

```text
No hay buckets todavía. Crea uno con: aws s3 mb s3://mi-bucket
```

```text
Buckets:
  - mi-bucket (creado 2026-07-19T14:20:00.000Z)
```

</details>

#### Opción B — Java con AWS SDK v2

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

El SDK v2 de Java se divide en un módulo por servicio; el BOM fija la misma versión para todos. `endpointOverride`
manda las llamadas a Floci en lugar de a AWS, y `forcePathStyle` pone el bucket en la ruta
(`localhost:4566/mi-bucket`) porque un emulador local no tiene un subdominio por bucket.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación
Crea `build.gradle.kts`:

```kotlin
plugins { application }

java { toolchain { languageVersion = JavaLanguageVersion.of(21) } }

repositories { mavenCentral() }

dependencies {
    implementation(platform("software.amazon.awssdk:bom:2.55.6"))
    implementation("software.amazon.awssdk:s3")
    runtimeOnly("org.slf4j:slf4j-nop:2.0.17")   // silencia el aviso de logging del SDK
}

application { mainClass = "S3ListBuckets" }
```

Crea `src/main/java/S3ListBuckets.java`:

```java
import java.net.URI;
import java.util.List;

import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.Bucket;

public class S3ListBuckets {
    public static void main(String[] args) {
        try (S3Client client = S3Client.builder()
                .region(Region.US_EAST_1)
                .endpointOverride(URI.create("http://localhost:4566"))
                .forcePathStyle(true)
                .credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create("test", "test")))
                .build()) {
            List<Bucket> buckets = client.listBuckets().buckets();
            if (buckets.isEmpty()) {
                System.out.println("No hay buckets todavía. Crea uno con: aws s3 mb s3://mi-bucket");
            } else {
                System.out.println("Buckets:");
                for (Bucket bucket : buckets) {
                    System.out.println("  - " + bucket.name() + " (creado " + bucket.creationDate() + ")");
                }
            }
        } catch (SdkException error) {
            System.err.println("No se pudo consultar S3 local: " + error.getMessage());
            System.exit(1);
        }
    }
}
```

```bash
touch settings.gradle.kts          # proyecto de un solo módulo
gradle wrapper
./gradlew -q run
```

La salida es la misma que la de la opción A. `creationDate()` es un `Instant`, que se imprime en ISO-8601:
`  - mi-bucket (creado 2026-07-19T14:20:00Z)`.

</details>

#### Provoca un fallo útil y practica CRUD + Versionado S3

Comprueba en Floci (`$AWS_ENDPOINT_URL`) el comportamiento real de S3 ante una llave inexistente, operaciones CRUD y múltiples versiones de un mismo objeto:

```bash
# 1. Fallo controlado: leer una clave inexistente devuelve NoSuchKey (exit != 0)
aws s3 cp s3://rutaflow-evidencias/no-existe.txt - || echo "Error esperado: clave ausente"

# 2. Parte 1 — CRUD básico
echo '{"estado":"recibido"}' > guia.json
aws s3 mb s3://rutaflow-evidencias
aws s3 cp guia.json s3://rutaflow-evidencias/guias/g-101.json
aws s3 ls s3://rutaflow-evidencias/guias/

# 3. Parte 2 — Habilitar versionado y comparar versiones v1 vs v2
aws s3api put-bucket-versioning --bucket rutaflow-evidencias --versioning-configuration Status=Enabled
echo '{"estado":"en-ruta"}' > guia.json
aws s3 cp guia.json s3://rutaflow-evidencias/guias/g-101.json
aws s3api list-object-versions --bucket rutaflow-evidencias --prefix guias/g-101.json
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Objetos, buckets y su nomenclatura**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Almacenamiento en la nube con S3** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
No se configuran presupuestos ni alertas de facturación, y un bucle o recurso olvidado multiplica la factura mensual.

#### Procedimiento recomendado antes de programar (Almacenamiento en la nube con S3)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Almacenamiento en la nube con S3** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Almacenamiento en la nube con S3** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Almacenamiento en la nube con S3** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Almacenamiento en la nube con S3** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Almacenamiento en la nube con S3** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Almacenamiento en la nube con S3** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/cloud/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/cloud/6).
