# Módulo 25: IA y servicios especializados: Bedrock, Textract y Transcribe

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **IA y servicios especializados: Bedrock, Textract y Transcribe**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Bedrock Runtime y respuestas stub deterministas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **IA y servicios especializados: Bedrock, Textract y Transcribe**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **IA y servicios especializados: Bedrock, Textract y Transcribe**.

**Ficha conceptual (las 5 preguntas clave para IA y servicios especializados: Bedrock, Textract y Transcribe):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **IA y servicios especializados: Bedrock, Textract y Transcribe** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **IA y servicios especializados: Bedrock, Textract y Transcribe** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **IA y servicios especializados: Bedrock, Textract y Transcribe** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **IA y servicios especializados: Bedrock, Textract y Transcribe**. |


### Tema 1: Bedrock Runtime y respuestas stub deterministas · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Invocar `aws bedrock-runtime invoke-model` para generar el borrador de un SMS de confirmación de entrega en RutaFlow.
- Verificar empíricamente mediante `diff` que el emulador local devuelve respuestas stub deterministas ante la misma entrada.
- Distinguir qué aspectos del contrato de Bedrock Runtime se validan en local frente al comportamiento no determinista de un LLM en AWS real.

*Prerrequisitos: Módulos 10 y 11 completos.*

**Problema real:** Un equipo intenta escribir pruebas automatizadas de integración en CI llamando directamente a Bedrock en AWS real para validar el formato del SMS de entrega. Las pruebas fallan de forma intermitente porque el modelo varía la redacción en cada llamada, además de generar costes por token en cada push y bloquearse si no hay credenciales de red.

**Modelo mental:** En local, Bedrock Runtime funciona como un doble de acción con guion fijo: acepta el mismo formato de petición y devuelve la misma estructura de respuesta para que pruebes tu cableado sin variabilidad; en producción, el modelo real improvisa dentro de las instrucciones del prompt.

#### Conceptos clave
- **Amazon Bedrock Runtime:** Plano de datos de Bedrock que expone la API `invoke-model` para enviar prompts a modelos fundacionales gestionados sin administrar infraestructura de GPUs.
- **Respuesta stub determinista:** Salida predefinida y repetible devuelta por un entorno local para la misma entrada, ideal para validar contratos de serialización y manejo de errores.
- **No determinismo (en LLMs):** Propiedad de los modelos generativos reales por la cual el mismo prompt puede producir variaciones de redacción entre invocaciones sucesivas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
aws bedrock-runtime invoke-model --model-id anthropic.claude-sonnet-5 --body '{"prompt":"Hola","max_tokens":100}' --cli-binary-format raw-in-base64-out output.json
```

```bash
aws bedrock-runtime invoke-model --model-id ... --body '{"prompt":"Hola"}' ...
# cloud local: MISMA entrada → SIEMPRE la misma salida stub (determinista)
# AWS real: misma entrada → puede variar entre invocaciones (no determinista)
```

```bash
aws bedrock-runtime invoke-model --model-id anthropic.claude-sonnet-5 \
  --body '{"prompt":"Redacta un SMS breve confirmando la entrega del envío env-4471","max_tokens":50}' \
  --cli-binary-format raw-in-base64-out salida1.json
aws bedrock-runtime invoke-model --model-id anthropic.claude-sonnet-5 \
  --body '{"prompt":"Redacta un SMS breve confirmando la entrega del envío env-4471","max_tokens":50}' \
  --cli-binary-format raw-in-base64-out salida2.json
diff salida1.json salida2.json
```

> **Trampa común:** Omitir `--cli-binary-format raw-in-base64-out` en AWS CLI v2 al pasar `--body` como texto JSON sin codificar en Base64. Sin esa bandera, el CLI falla con un error de codificación antes siquiera de enviar la solicitud a Bedrock Runtime.

#### Ejercicio verificable 1

Al ejecutar `diff salida1.json salida2.json` tras las dos invocaciones idénticas en local, ¿qué salida esperas obtener y por qué ese mismo `diff` no sería una prueba confiable contra AWS Bedrock real?

**Respuesta esperada:** En local `diff salida1.json salida2.json` no produce ninguna salida (código de salida `0`), porque el stub local es determinista y devuelve exactamente el mismo archivo para la misma entrada. En AWS Bedrock real el `diff` puede fallar de forma intermitente porque el modelo generativo puede redactar frases distintas aunque el prompt sea idéntico.

</details>

### Tema 2: Textract y Transcribe · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Subir documentos escaneados a S3 e invocar `aws textract analyze-document` con `--feature-types FORMS` y `TABLES` para extraer pares clave-valor y tablas de facturas.
- Iniciar un trabajo asíncrono de transcripción de audio con `aws transcribe start-transcription-job` sobre reportes de voz almacenados en S3.
- Elegir entre Textract y Transcribe según el tipo de entrada no estructurada (imagen/PDF vs. audio hablado) en los flujos de RutaFlow.

*Prerrequisitos: Módulo 13 completo.*

**Problema real:** Los operadores de RutaFlow reciben cientos de facturas escaneadas de transportistas externos y notas de voz de conductores reportando incidencias en ruta. Capturar manualmente cliente, monto y motivo de retraso genera errores de transcripción, retrasos de días en la facturación y datos imposibles de buscar en bases relacionales.

**Modelo mental:** Textract y Transcribe son traductores especializados de entrada no estructurada a JSON procesable: Textract lee documentos visuales preservando su estructura (campos de formulario y celdas de tabla), mientras Transcribe convierte audio hablado en texto indexable mediante trabajos asíncronos respaldados por S3.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["Textract: imagen/PDF escaneado"] --> A1["texto + estructura (tablas, formularios)"]
    B["Transcribe: audio hablado"] --> B1["texto escrito, buscable y procesable"]
```

1. **Textract para documentos visuales:** Recibe imágenes o PDFs escaneados y, más allá de un OCR plano, devuelve el texto junto con la estructura lógica de pares clave-valor, formularios y celdas de tablas.
2. **Transcribe para voz y audio:** Convierte grabaciones de llamadas o notas de voz en texto escrito con marcas de tiempo e identificación de hablantes, volviéndolo buscable y procesable por reglas o analítica.
3. **Valor en flujos automatizados:** Ambos servicios gestionados transforman evidencias no estructuradas (facturas escaneadas o reportes de audio de campo) en JSON estructurado listo para validar o indexar sin entrenar modelos propios.

#### Conceptos clave
- **Amazon Textract:** Servicio gestionado de OCR inteligente que extrae no solo texto plano, sino relaciones estructurales como pares clave-valor (`FORMS`) y filas/columnas (`TABLES`) de imágenes y PDFs.
- **Amazon Transcribe:** Servicio de reconocimiento automático del habla (ASR) que convierte archivos de audio almacenados en S3 en transcripciones de texto estructurado con marcas de tiempo.
- **Feature types (en Textract):** Parámetros (`FORMS`, `TABLES`) que indican a `analyze-document` qué estructuras semánticas adicionales debe detectar además de las líneas de texto básicas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
aws textract analyze-document --document '{"S3Object":{"Bucket":"mi-bucket","Name":"documento.jpg"}}' --feature-types TABLES FORMS
```

```bash
aws transcribe start-transcription-job --transcription-job-name mi-transcripcion --media '{"MediaFileUri":"s3://mi-bucket/audio.mp3"}' --output-bucket-name mi-bucket
```

```bash
aws s3 cp factura-escaneada.jpg s3://adjuntos-tareas/facturas/factura-001.jpg
aws textract analyze-document --document '{"S3Object":{"Bucket":"adjuntos-tareas","Name":"facturas/factura-001.jpg"}}' --feature-types FORMS
aws transcribe start-transcription-job --transcription-job-name reporte-conductor-c891 \
  --media '{"MediaFileUri":"s3://adjuntos-tareas/audios/reporte-c891.mp3"}' --output-bucket-name adjuntos-tareas
```

> **Trampa común:** Reutilizar el mismo `--transcription-job-name` en dos ejecuciones sucesivas de `start-transcription-job` o apuntar a una clave S3 inexistente. En Transcribe los nombres de job deben ser únicos por cuenta y región, y el archivo multimedia debe existir previamente en el bucket especificado.

#### Ejercicio verificable 2

En el flujo de `factura-001.jpg` y `reporte-c891.mp3`, ¿por qué el comando de Textract incluye `--feature-types FORMS` en lugar de limitarse a OCR plano, y por qué Transcribe recibe `--output-bucket-name` mientras Textract devuelve el resultado directamente?

**Respuesta esperada:** `--feature-types FORMS` le indica a Textract que asocie etiquetas con sus valores (por ejemplo, `Cliente` y `Monto` como pares clave-valor) en lugar de devolver solo líneas sueltas. Textract `analyze-document` responde de forma síncrona para una sola página, mientras `start-transcription-job` es un trabajo asíncrono que deposita la transcripción resultante en el bucket S3 indicado en `--output-bucket-name`.

</details>

### Tema 3: Stub vs mock, y qué probar localmente · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Diferenciar con precisión un stub (respuesta fija y determinista) de un mock (verificación de expectativas sobre cómo fue invocado un colaborador).
- Definir una matriz clara de qué pruebas de Bedrock, Textract y Transcribe son confiables en Floci y cuáles requieren evaluación contra AWS real.
- Validar el contrato de entrada/salida de `invoke-model` en local sin caer en la falsa sensación de haber probado la calidad semántica del modelo.

*Prerrequisitos: Temas 1-2 de este módulo.*

**Problema real:** Un equipo aprueba una nueva plantilla de prompt para los SMS de RutaFlow porque todas sus pruebas unitarias contra el stub local pasaron en verde. Al desplegar en producción con Bedrock real, el modelo devuelve respuestas de 400 caracteres que se cortan en el proveedor de SMS y mencionan campos internos porque nadie evaluó la calidad real del prompt.

**Modelo mental:** Probar un servicio de IA contra un stub local es como probar la instalación eléctrica de un horno con un voltímetro: confirmas que el enchufe, el cableado y los fusibles funcionan sin fallo, pero para saber si el pan sale bien horneado necesitas encender el horno real.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["Stub Bedrock (cloud local)"] --> A1["verifica: estructura de request/response, manejo de errores de API"]
    B["Bedrock real (AWS)"] --> B1["verifica: calidad del contenido generado, comportamiento ante prompts reales"]
```

1. **Pruebas rápidas con Stub Bedrock en cloud local:** El stub en Floci no ejecuta un modelo de lenguaje real, pero valida el contrato de integración: formato del request, serialización del response, timeouts y manejo de errores HTTP sin gastar tokens ni depender de internet.
2. **Evaluación cualitativa en Bedrock real (AWS):** Una vez estable el cableado técnico, las pruebas contra AWS verifican lo que un stub no puede simular: calidad semántica del texto generado, tono, adherencia a instrucciones y comportamiento ante prompts ambiguos.
3. **Separación eficiente de pruebas:** Combinar ambos niveles mantiene el CI rápido y gratuito mientras reserva las llamadas pagas a la nube real para validar el comportamiento del modelo.

#### REGLA PRÁCTICA
Usa el stub local para todo lo que sea estructura de la llamada (request/response, manejo de errores) porque es rápido y repetible; reserva el servicio real de AWS para verificar la calidad del contenido generado, que el stub no puede reproducir.

#### Conceptos clave
- **Stub:** Sustituto de prueba que devuelve respuestas preprogramadas y deterministas para aislar el código bajo prueba de dependencias externas.
- **Mock:** Doble de prueba que además de responder registra y verifica expectativas de interacción (por ejemplo, que se llamó exactamente una vez con ciertos parámetros).
- **Prueba de contrato:** Verificación enfocada en la forma, tipos de campos, serialización y manejo de errores de una API, independiente de la calidad semántica de la respuesta generada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# Lo que SÍ confirma el stub de Floci (estructura del contrato):
aws bedrock-runtime invoke-model --model-id anthropic.claude-sonnet-5 \
  --body '{"prompt":"test","max_tokens":10}' --cli-binary-format raw-in-base64-out stub.json
cat stub.json
```

**Trampa común:** Escribir aserciones que validen el texto literal del stub local como si fuera calidad de negocio, o viceversa, intentar ejecutar evaluaciones de prompts contra AWS real en cada commit del pipeline CI. Lo primero da falsos positivos en producción; lo segundo vuelve el CI lento, costoso y no determinista.

#### Ejercicio verificable 3

Para los flujos de SMS generados con Bedrock (Tema 1) y extracción de facturas con Textract (Tema 2), indica dos verificaciones que SÍ debes automatizar con el stub de Floci y dos que requieren obligatoriamente el servicio real de AWS.

**Respuesta esperada:** En Floci debes automatizar: (1) la estructura válida del request/response JSON y la serialización Base64, y (2) el manejo de errores cuando faltan campos obligatorios o el archivo S3 no existe. En AWS real debes evaluar: (1) la claridad, brevedad y tono del SMS generado por el LLM ante prompts reales, y (2) la precisión real de OCR de Textract sobre facturas escaneadas con ruido, sellos o distintas tipografías.

</details>

### Tema 4: Gobierno de IA y ML: fichas de modelo, umbrales por grupo y una puerta antes de publicar · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Auditar una ficha de modelo (`ficha.json`) verificando campos obligatorios de trazabilidad (`proposito`, `datos_entrenamiento`, `responsable`).
- Evaluar métricas desagregadas por subgrupo (`error_medio_min` global vs. `error_medio_min_zona_rural`) para detectar sesgos ocultos tras buenos promedios generales.
- Implementar una puerta automatizada (`puerta_modelo.sh`) con `jq` que bloquee la publicación de un modelo si falta documentación, un grupo incumple su umbral o el prompt contiene datos personales (PII).

*Prerrequisitos: `jq` 1.6 o superior. Crea `academia-labs/cloud/gobierno-ia`. En un proyecto real, la ficha viene del registro de modelos (SageMaker Model Registry, MLflow) y las métricas de la evaluación.*

**Problema real:** Un modelo de estimación de tiempos de entrega de RutaFlow muestra un error promedio excelente de 6.2 minutos y pasa a producción. Dos semanas después, las quejas en zonas rurales se disparan porque allí el error medio es de 14.8 minutos, y además auditoría detecta una cédula real de un cliente incrustada como ejemplo dentro del `prompt_sistema`.

**Modelo mental:** Una puerta de gobierno de IA es un control de calidad automatizado en CI/CD: antes de promover una versión a producción, el pipeline exige tres sellos independientes —ficha completa, desempeño justo por subgrupo y ausencia de PII— y bloquea el despliegue si falla cualquiera de ellos.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    M["versión del modelo"] --> F{"¿ficha completa?"}
    F -->|no| X["BLOQUEADO"]
    F -->|sí| G{"¿cada grupo cumple su umbral?"}
    G -->|no| X
    G -->|sí| P{"¿prompt sin datos personales?"}
    P -->|no| X
    P -->|sí| A["APROBADO + registro"]
```

1. **Tres puertas secuenciales antes de publicar:** Cada nueva versión del modelo pasa por tres controles automáticos obligatorios: ficha de modelo completa (*model card*), cumplimiento del umbral de precisión/equidad en cada subgrupo evaluado y ausencia de datos personales (PII) en los prompts.
2. **Bloqueo ante cualquier incumplimiento:** Si cualquiera de las tres verificaciones falla, la tubería marca el lanzamiento como `BLOQUEADO`, impidiendo publicar modelos sesgados, indocumentados o con fugas de privacidad.
3. **Aprobación auditable:** Solo cuando las tres compuertas responden que sí se emite `APROBADO` junto con un registro trazable de qué versión cumplió cada criterio y cuándo.

#### Conceptos clave
- **Ficha de modelo (Model Card):** Documento estructurado que registra propósito, datos de entrenamiento, responsable, métricas de evaluación y limitaciones de una versión específica de un modelo.
- **Evaluación desagregada por grupo:** Medición de desempeño separada por segmentos (por ejemplo, urbano vs. rural) para impedir que un buen promedio global oculte fallos graves en un subgrupo.
- **PII (Personally Identifiable Information):** Datos personales que permiten identificar a una persona (como nombres completos o números de documento de identidad) y que no deben filtrarse en prompts de sistema ni logs.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

La ficha del modelo que el equipo quiere publicar va en `ficha.json` (en la vida real viene del registro de modelos):

```json
{
  "nombre": "estimador-tiempo-entrega", "version": "3",
  "proposito": "estimar minutos de entrega por parada",
  "datos_entrenamiento": "entregas 2025 anonimizadas",
  "responsable": "equipo-datos",
  "metricas": {"error_medio_min": 6.2, "error_medio_min_zona_rural": 14.8},
  "prompt_sistema": "Responde con minutos. Ejemplo: cliente Ana Pérez, cédula 1020304050."
}
```

Crea `puerta_modelo.sh`. `jq` revisa los campos obligatorios, compara cada métrica con su umbral y busca en el prompt
números que parecen documentos de identidad:

```bash
#!/usr/bin/env bash
# puerta_modelo.sh — bloquea la publicación si la ficha está incompleta, hay sesgo o el prompt tiene PII
jq -r '
  ["proposito", "datos_entrenamiento", "responsable"] as $requisitos
  | {"error_medio_min": 8.0, "error_medio_min_zona_rural": 12.0} as $umbrales   # el rural no puede quedar atrás
  | . as $f
  | [ ($requisitos[] | select(($f[.] // "") == "") | "falta el campo \(.) en la ficha"),
      ($umbrales | to_entries[] | select($f.metricas[.key] > .value)
        | "\(.key) = \($f.metricas[.key]) supera \(.value)"),
      (select($f.prompt_sistema | test("\\b\\d{8,10}\\b"))   # números que parecen documentos de identidad
        | "el prompt de sistema contiene datos personales") ] as $problemas
  | "\($f.nombre) v\($f.version): \(if ($problemas | length) > 0 then "BLOQUEADO" else "APROBADO" end)",
    ($problemas[] | " - \(.)")
' ficha.json
```

```bash
cd academia-labs/cloud/gobierno-ia
chmod +x puerta_modelo.sh
./puerta_modelo.sh
```

```text
estimador-tiempo-entrega v3: BLOQUEADO
 - error_medio_min_zona_rural = 14.8 supera 12.0
 - el prompt de sistema contiene datos personales
```

**Trampa común:** Validar únicamente la métrica promedio global (`error_medio_min <= 8.0`) o dejar que `puerta_modelo.sh` imprima `"BLOQUEADO"` devolviendo código de salida `0`. En un pipeline CI/CD real, si el script no termina con código de salida distinto de cero al bloquear, el despliegue continuará pese a la advertencia.

#### Ejercicio verificable 4

Con `ficha.json` y `puerta_modelo.sh`, ¿por qué el modelo `estimador-tiempo-entrega v3` queda `BLOQUEADO` aunque su `error_medio_min` global (6.2) está por debajo de 8.0, y qué dos cambios mínimos en `ficha.json` harían que pase a `APROBADO`?

**Respuesta esperada:** Queda `BLOQUEADO` por dos motivos independientes: la métrica desagregada `error_medio_min_zona_rural` (14.8) supera su umbral de 12.0, y `prompt_sistema` contiene un número de 10 dígitos (`1020304050`) que dispara la detección de PII. Para pasar a `APROBADO`, el modelo debe reentrenarse/ajustarse hasta lograr `error_medio_min_zona_rural <= 12.0` y el `prompt_sistema` debe eliminar el dato personal (usando un ejemplo sintético sin documento de identidad).

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Bedrock Runtime y respuestas stub deterministas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **IA y servicios especializados: Bedrock, Textract y Transcribe** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se otorga permiso `AdministratorAccess` (`*:*`) a una función o instancia cuando solo necesitaba leer un bucket concreto (violando mínimo privilegio).

#### Procedimiento recomendado antes de programar (IA y servicios especializados: Bedrock, Textract y Transcribe)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **IA y servicios especializados: Bedrock, Textract y Transcribe** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **IA y servicios especializados: Bedrock, Textract y Transcribe** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **IA y servicios especializados: Bedrock, Textract y Transcribe** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **IA y servicios especializados: Bedrock, Textract y Transcribe** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **IA y servicios especializados: Bedrock, Textract y Transcribe** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **IA y servicios especializados: Bedrock, Textract y Transcribe** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 24](/curso/cloud/24) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 26](/curso/cloud/26).
