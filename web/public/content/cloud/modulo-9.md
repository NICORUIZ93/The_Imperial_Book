# Módulo 9: Observabilidad con CloudWatch: logs, métricas y alarmas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Observabilidad con CloudWatch: logs, métricas y alarmas**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Log groups, log streams y correlation ID**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Observabilidad con CloudWatch: logs, métricas y alarmas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Observabilidad con CloudWatch: logs, métricas y alarmas**.

**Ficha conceptual (las 5 preguntas clave para Observabilidad con CloudWatch: logs, métricas y alarmas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Observabilidad con CloudWatch: logs, métricas y alarmas** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Observabilidad con CloudWatch: logs, métricas y alarmas** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Observabilidad con CloudWatch: logs, métricas y alarmas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Observabilidad con CloudWatch: logs, métricas y alarmas**. |


### Tema 1: Log groups, log streams y correlation ID · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Organizar trazas de ejecución en CloudWatch Logs mediante log groups y log streams bien estructurados.
- Propagar `shipmentId` como correlation ID real a través de API Gateway, la Lambda `confirmar-entrega`, SQS y workers asíncronos en RutaFlow.
- Filtrar eventos de log por correlation ID con `aws logs filter-log-events` para reconstruir el recorrido exacto de una entrega.

*Prerrequisitos: Módulo 5 completo.*

**Problema real:** Un cliente de RutaFlow reporta que su envío `env-4471` nunca recibió confirmación, pero hay miles de peticiones concurrentes por minuto. Sin un identificador común en cada línea de log, es imposible saber qué invocación de Lambda o qué mensaje en SQS correspondió a esa entrega específica.

**Modelo mental:** Un log group es el archivador de un servicio (`/rutaflow/confirmar-entrega`), cada log stream es una carpeta de una instancia o ejecución concreta, y el correlation ID es el número de expediente impreso en cada hoja para poder reunir toda la historia de una transacción con una sola búsqueda.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    AG["API Gateway\nlog: shipmentId=env-4471"] --> L["Lambda confirmar-entrega\nlog: shipmentId=env-4471"]
    L --> Q["SQS DeliveryCommands\nmensaje: shipmentId=env-4471"]
    Q --> W["Worker asíncrono\nlog: shipmentId=env-4471"]
```

1. **Inyección en la frontera:** API Gateway recibe la solicitud y registra el primer log con `shipmentId=env-4471`, propagando ese mismo identificador hacia la Lambda `confirmar-entrega`.
2. **Continuidad a través de la cola:** La Lambda registra su ejecución con `shipmentId=env-4471` e incluye ese atributo dentro del mensaje enviado a `SQS DeliveryCommands`.
3. **Trazabilidad extremo a extremo:** Cuando el worker asíncrono procesa el mensaje segundos después, vuelve a imprimir `shipmentId=env-4471`, permitiendo reconstruir en CloudWatch Logs todo el recorrido distribuido con una sola búsqueda.

#### Conceptos clave
- **Log group:** Contenedor lógico en CloudWatch Logs que agrupa streams de una misma aplicación o función y comparte configuración de retención y permisos.
- **Log stream:** Secuencia cronológica de eventos de log emitidos por una misma fuente concreta (por ejemplo, una instancia de contenedor o ejecución de Lambda).
- **Correlation ID:** Identificador único (como `shipmentId` o un UUID) generado al inicio de una operación y propagado en todos los logs, encabezados y mensajes derivados para correlacionar una transacción distribuida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
aws logs create-log-group --log-group-name /mi-app/backend
aws logs create-log-stream --log-group-name /mi-app/backend --log-stream-name app-001
AHORA_MS=$(( $(date +%s) * 1000 ))   # CloudWatch Logs espera milisegundos desde 1970
aws logs put-log-events --log-group-name /mi-app/backend --log-stream-name app-001 --log-events "[{\"timestamp\":$AHORA_MS,\"message\":\"ERROR request_id=abc tarea_id=001 msg=fallo\"}]"
```

En la aplicación, el mismo identificador acompaña cada línea de log de la petición (`java CorrelationId.java`):

```java
// CorrelationId.java — un identificador por petición, repetido en cada línea de log
import java.util.UUID;
import java.util.logging.*;

public class CorrelationId {
    public static void main(String[] args) {
        System.setProperty("java.util.logging.SimpleFormatter.format", "%4$s %5$s%n");
        Logger log = Logger.getLogger("tareas");
        String correlationId = UUID.randomUUID().toString();
        log.info("correlation_id=" + correlationId + " accion=procesar_tarea");
        log.info("correlation_id=" + correlationId + " accion=tarea_guardada");
    }
}
```

```text
INFO correlation_id=5e4cb908-9175-4b8d-a8b7-089ac5e2e211 accion=procesar_tarea
INFO correlation_id=5e4cb908-9175-4b8d-a8b7-089ac5e2e211 accion=tarea_guardada
```

```bash
aws logs create-log-group --log-group-name /rutaflow/confirmar-entrega
aws logs create-log-stream --log-group-name /rutaflow/confirmar-entrega --log-stream-name invocacion-001
aws logs put-log-events --log-group-name /rutaflow/confirmar-entrega --log-stream-name invocacion-001 \
  --log-events "[{\"timestamp\":$(date +%s000),\"message\":\"shipmentId=env-4471 accion=confirmar status=delivered\"}]"
aws logs filter-log-events --log-group-name /rutaflow/confirmar-entrega --filter-pattern "env-4471"
```

> **Trampa común:** Enviar el `timestamp` en segundos (`date +%s`) en lugar de milisegundos al invocar `put-log-events`, o registrar mensajes de texto libre sin incluir el `shipmentId` de forma consistente. CloudWatch Logs rechaza timestamps fuera de rango o los ubica en 1970, haciendo que los filtros por ventana temporal no encuentren nada.

#### Ejercicio verificable 1

Si registras dos eventos en `/rutaflow/confirmar-entrega` —uno con `shipmentId=env-4471` y otro con `shipmentId=env-5002`— ¿por qué `aws logs filter-log-events --log-group-name /rutaflow/confirmar-entrega --filter-pattern "env-4471"` devuelve solo la traza del primer envío sin necesidad de especificar el nombre del log stream?

**Respuesta esperada:** Porque `filter-log-events` busca a través de todos los log streams que pertenecen al log group `/rutaflow/confirmar-entrega` y filtra únicamente los eventos cuyo mensaje coincide con el patrón `"env-4471"`, permitiendo reconstruir la traza aunque la transacción haya pasado por múltiples streams.

</details>

### Tema 2: Metric filters y alarmas · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Transformar el error real de validación de `confirmar-entrega` (`"comando de entrega inválido"`) en una métrica numérica mediante un metric filter de CloudWatch Logs.
- Configurar una alarma de CloudWatch con agregación (`Sum`), período, umbral (`--threshold`) y períodos de evaluación (`--evaluation-periods`).
- Consultar el conteo derivado con `aws cloudwatch get-metric-statistics` para verificar que el pipeline de alerta funciona de extremo a extremo.

*Prerrequisitos: Tema 1 de este módulo.*

**Problema real:** Una actualización defectuosa de la app móvil de conductores empezó a enviar PINs de 4 dígitos en lugar de 6. La Lambda `confirmar-entrega` rechazó cientos de entregas escribiendo `"comando de entrega inválido"` en los logs, pero nadie se enteró hasta que soporte recibió decenas de llamadas porque no existía ninguna métrica ni alarma sobre ese error.

**Modelo mental:** Un metric filter es un lector automático que vigila el flujo de logs y presiona un contador cada vez que detecta una frase clave; la alarma es el timbre conectado a ese contador que suena cuando el ritmo de fallos cruza el umbral definido.

#### LA ANALOGÍA
Un metric filter transforma una marca de texto repetida en los logs en un contador numérico observable, sin que tengas que instrumentar manualmente cada punto del código.

**Conceptos clave:** convertir patrones de texto en logs a métricas numéricas monitoreables, más económico que métricas custom manuales.

```bash
aws logs put-metric-filter --log-group-name /mi-app/backend --filter-name ContarErrores --filter-pattern "ERROR" --metric-transformations metricName=Errores,metricNamespace=MiApp,metricValue=1
aws cloudwatch put-metric-alarm --alarm-name MuchosErrores --metric-name Errores --namespace MiApp --statistic Sum --period 60 --threshold 5 --comparison-operator GreaterThanThreshold --evaluation-periods 1
```

En el primer comando, `--filter-name` identifica el filtro; `--filter-pattern` es el texto o patrón que buscás dentro de cada línea de log (acá, literalmente `"ERROR"`); `--metric-transformations` define cómo ese patrón se convierte en métrica: `--namespace` (dentro del mismo flag) agrupa métricas relacionadas, `--metric-name` es el nombre de la métrica resultante, y su valor es cuánto suma cada coincidencia. En el segundo comando, `--alarm-name` identifica la alarma; `--statistic` es la agregación que evalúa (`Sum`, `Average`...); `--period` es la ventana de tiempo en segundos sobre la que se calcula esa agregación; `--threshold` es el valor límite; `--comparison-operator` define la comparación (por ejemplo, "mayor que"); y `--evaluation-periods` es cuántos períodos consecutivos deben cumplir esa condición antes de disparar la alarma. En resumen: `--metric-transformations` es la bandera que define cómo se deriva la métrica desde el patrón de log, y `--evaluation-periods` es la bandera que fija cuántos períodos consecutivos se exigen antes de disparar la alarma.

Un metric filter examina continuamente los logs entrantes de un log group buscando un patrón específico (`"ERROR"`), incrementando una métrica numérica cada vez que ese patrón aparece, sin que la aplicación necesite emitir explícitamente una métrica custom por separado además del log de error mismo: la métrica se deriva automáticamente del log ya existente, aprovechando información que la aplicación ya está registrando de todas formas por razones de depuración, en vez de duplicar ese esfuerzo instrumentando manualmente un contador de métricas custom adicional para el mismo propósito, lo que hace a los metric filters considerablemente más económicos en esfuerzo de instrumentación que las métricas custom manuales.

Una alarma configurada sobre esa métrica derivada (`threshold=5`, `evaluation-periods=1`) dispara una notificación automáticamente cuando el conteo de errores supera el umbral definido dentro del período configurado, permitiendo que el equipo de desarrollo se entere de un problema de producción de forma proactiva (antes de que múltiples usuarios reporten el mismo problema por otros canales), cerrando el ciclo completo desde "el código registra un error" hasta "el equipo responsable recibe una notificación automática accionable".

**Analogía:** un metric filter es como un sistema de conteo automático que registra cuántas veces aparece una palabra clave específica en los reportes diarios ya existentes de una oficina, sin requerir un formulario de conteo separado adicional; una alarma es como una campana automática que suena cuando ese conteo supera un umbral preocupante dentro de un período específico, alertando al supervisor antes de que el problema se vuelva evidente por sus consecuencias visibles.

**¿Por qué es importante?** Un metric filter es más barato que una métrica custom porque deriva la métrica automáticamente de logs que la aplicación ya emite, sin instrumentación manual adicional; las alarmas permiten detectar problemas proactivamente antes de que los usuarios los reporten por otros canales.

#### CÓMO FUNCIONA

```mermaid
flowchart LR
    A["Log #quot;ERROR ...#quot; emitido"] --> B["metric filter cuenta ocurrencias"] --> C["métrica #quot;Errores#quot; incrementa"]
    C --> D["métrica #quot;Errores#quot; > 5 en 60s"] --> E["alarma se dispara"] --> F["notificación automática al equipo"]
```

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Genera un error controlado al confirmar una entrega y haz que active el filtro y la alarma definidos. Registra la demora observada y el enlace al diagnóstico que recibirá la persona de guardia.

#### Conceptos clave
- **Metric filter:** Regla de CloudWatch Logs que evalúa cada línea de log entrante contra un patrón y publica un punto de dato en una métrica de CloudWatch por cada coincidencia.
- **Namespace (de métricas):** Contenedor lógico (como `RutaFlow` o `MiApp`) que aísla las métricas de una aplicación para evitar colisiones de nombres con otros servicios.
- **Evaluation periods:** Número de períodos consecutivos durante los cuales la métrica debe infringir el umbral para que una alarma cambie al estado `ALARM`, evitando falsos positivos por picos aislados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
aws logs put-metric-filter --log-group-name /mi-app/backend --filter-name ContarErrores --filter-pattern "ERROR" --metric-transformations metricName=Errores,metricNamespace=MiApp,metricValue=1
aws cloudwatch put-metric-alarm --alarm-name MuchosErrores --metric-name Errores --namespace MiApp --statistic Sum --period 60 --threshold 5 --comparison-operator GreaterThanThreshold --evaluation-periods 1
```

```bash
aws logs put-metric-filter --log-group-name /rutaflow/confirmar-entrega --filter-name ComandosInvalidos \
  --filter-pattern "\"comando de entrega inválido\"" \
  --metric-transformations metricName=ComandosInvalidos,metricNamespace=RutaFlow,metricValue=1
aws logs put-log-events --log-group-name /rutaflow/confirmar-entrega --log-stream-name invocacion-001 \
  --log-events "[{\"timestamp\":$(date +%s000),\"message\":\"shipmentId=env-6001 comando de entrega inválido\"}]"
aws cloudwatch get-metric-statistics --namespace RutaFlow --metric-name ComandosInvalidos \
  --start-time "$(date -u -v-5M +%Y-%m-%dT%H:%M:%S)" --end-time "$(date -u +%Y-%m-%dT%H:%M:%S)" --period 60 --statistics Sum
```

> **Trampa común:** Olvidar escapar las comillas dobles al buscar una frase con espacios en `--filter-pattern` (por ejemplo, pasar `"comando de entrega inválido"` sin comillas literales internas). Sin comillas literales, CloudWatch trata cada palabra como términos independientes en lugar de la frase exacta, provocando coincidencias inesperadas.

#### Ejercicio verificable 2

Con la alarma `MuchosErrores` configurada con `--statistic Sum --period 60 --threshold 5 --comparison-operator GreaterThanThreshold --evaluation-periods 1`, ¿se dispara la alarma si llegan exactamente 5 logs con `"ERROR"` en un minuto? ¿Qué valor cambiarías si quisieras exigir 2 minutos seguidos de errores antes de alertar?

**Respuesta esperada:** No se dispara con exactamente 5 errores porque el operador es `GreaterThanThreshold` (estrictamente mayor que 5, es decir, 6 o más). Para exigir 2 minutos consecutivos superando el umbral, cambiarías `--evaluation-periods 1` a `--evaluation-periods 2`.

</details>

### Tema 3: Diagnóstico sistemático y X-Ray · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Aplicar un flujo ordenado de 4 pasos (logs de error, correlation ID, métricas y trazas distribuidas) para investigar incidentes desde cero.
- Aislar primero las líneas `ERROR` y luego reconstruir la secuencia completa de una transacción afectada usando su `shipmentId`.
- Identificar cuándo es necesario pasar de logs y métricas a AWS X-Ray para ubicar cuellos de botella por segmento de latencia.

*Prerrequisitos: Node.js y Docker; verifica `node --version`.*

**Problema real:** Ante una alerta de latencia alta en producción, un equipo empieza a reiniciar contenedores y revisar código al azar sin saber si el fallo está en API Gateway, en la Lambda o en DynamoDB. Ese enfoque improvisado alarga el tiempo de recuperación (MTTR) y suele ocultar la evidencia original del incidente.

**Modelo mental:** Diagnosticar un incidente es como enfocar un microscopio paso a paso: primero detectas el síntoma global (patrón `ERROR`), luego aíslas una muestra completa (`shipmentId`), revisas los signos vitales del sistema (métricas) y finalmente mides cuánto tardó cada órgano en la cadena (segmentos de X-Ray).

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    A["1. Filtrar logs por patrón de error"] --> A1["¿cuándo y con qué frecuencia?"]
    A1 --> B["2. Extraer correlation ID"] --> B1["reconstruir el recorrido completo de la transacción afectada"]
    B1 --> C["3. Consultar dashboard de métricas"] --> C1["contexto general del sistema en ese momento"]
    C1 --> D["4. X-Ray trace"] --> D1["latencia exacta por segmento de la solicitud"]
```

1. **Acotar el síntoma en logs:** Empiezas filtrando los logs por patrón de error para determinar cuándo comenzó el fallo y con qué frecuencia se repite, y de ahí extraes un `correlation ID` representativo.
2. **Reconstruir la transacción y su contexto:** Con ese `correlation ID` sigues la secuencia completa entre servicios y consultas el dashboard de métricas para verificar si el pico coincide con saturación de CPU, errores 5xx o un despliegue reciente.
3. **Aislar el cuello de botella con X-Ray:** Finalmente abres la traza de X-Ray para ver la latencia exacta por segmento (API Gateway, Lambda, DynamoDB) y señalar qué componente provocó la degradación.

#### Conceptos clave
- **Diagnóstico sistemático:** Metodología paso a paso basada en evidencia (síntoma → traza de entidad → contexto de métricas → perfil de latencia) para encontrar la causa raíz sin adivinar.
- **AWS X-Ray:** Servicio de trazado distribuido que registra el viaje completo de una solicitud a través de múltiples microservicios y desglosa el tiempo consumido por cada segmento y subsegmento.
- **Segmento (en X-Ray):** Registro de trabajo realizado por un servicio concreto dentro de una traza, incluyendo hora de inicio, duración, estado HTTP y posibles errores o reintentos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-incidente && cd ejemplo-incidente
aws logs create-log-group --log-group-name /rutaflow/confirmar-entrega
aws logs create-log-stream --log-group-name /rutaflow/confirmar-entrega --log-stream-name incidente-001
AHORA_MS=$(( $(date +%s) * 1000 ))
aws logs put-log-events --log-group-name /rutaflow/confirmar-entrega --log-stream-name incidente-001 --log-events \
  "[{\"timestamp\":$AHORA_MS,\"message\":\"INFO shipmentId=env-4471 accion=recibir\"},{\"timestamp\":$((AHORA_MS+1)),\"message\":\"ERROR shipmentId=env-4471 msg=tabla no encontrada\"},{\"timestamp\":$((AHORA_MS+2)),\"message\":\"INFO shipmentId=env-5002 accion=recibir\"}]"
aws logs filter-log-events --log-group-name /rutaflow/confirmar-entrega --filter-pattern "ERROR" --query 'events[].message' --output text
aws logs filter-log-events --log-group-name /rutaflow/confirmar-entrega --filter-pattern '"env-4471"' --query 'events[].message' --output text
```

**Trampa común:** Quedarse únicamente con el filtro `ERROR` y no hacer la segunda consulta por el `shipmentId` afectado. Al ver solo la línea de error pierdes los eventos `INFO` previos (como parámetros recibidos o pasos completados antes del fallo) que explican por qué se produjo la excepción.

#### Ejercicio verificable 3

Al ejecutar las dos consultas `filter-log-events` sobre `/rutaflow/confirmar-entrega`, ¿qué diferencia clave obtienes entre filtrar por `"ERROR"` y filtrar por `'"env-4471"'`, y por qué `env-5002` queda fuera de ambos resultados?

**Respuesta esperada:** El filtro `"ERROR"` devuelve solo la línea del fallo (`ERROR shipmentId=env-4471 msg=tabla no encontrada`), revelando el `shipmentId` afectado; el filtro `'"env-4471"'` reconstruye toda la secuencia de ese envío (tanto el `INFO` inicial como el `ERROR`). `env-5002` queda fuera porque solo registró un evento `INFO` y pertenece a otro correlation ID.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Log groups, log streams y correlation ID**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Observabilidad con CloudWatch: logs, métricas y alarmas** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucket de almacenamiento o base de datos se crea con acceso público (`0.0.0.0/0`) durante pruebas y nunca se restringe a la subred privada.

#### Procedimiento recomendado antes de programar (Observabilidad con CloudWatch: logs, métricas y alarmas)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Observabilidad con CloudWatch: logs, métricas y alarmas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Observabilidad con CloudWatch: logs, métricas y alarmas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Observabilidad con CloudWatch: logs, métricas y alarmas** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Observabilidad con CloudWatch: logs, métricas y alarmas** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Observabilidad con CloudWatch: logs, métricas y alarmas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Observabilidad con CloudWatch: logs, métricas y alarmas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/cloud/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/cloud/10).
