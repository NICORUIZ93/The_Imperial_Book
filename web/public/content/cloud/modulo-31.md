# Módulo 31: Arquitectura cloud resiliente — redes, landing zones y recuperación

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Arquitectura cloud resiliente — redes, landing zones y recuperación**, comprobando su comportamiento con pruebas reproducibles.

Una colección de servicios funcionales todavía puede fallar como sistema. La arquitectura experta hace explícitas las fronteras de red y gobierno, conecta disponibilidad con necesidades del negocio y demuestra recuperación mediante experimentos. El objetivo no es dibujar nubes redundantes, sino justificar y verificar qué ocurre cuando una zona, una identidad o un conjunto de datos deja de estar disponible.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Una red segura empieza por flujos, no por subredes**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Arquitectura cloud resiliente — redes, landing zones y recuperación**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Arquitectura cloud resiliente — redes, landing zones y recuperación**.

**Ficha conceptual (las 5 preguntas clave para Arquitectura cloud resiliente — redes, landing zones y recuperación):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Arquitectura cloud resiliente — redes, landing zones y recuperación** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Arquitectura cloud resiliente — redes, landing zones y recuperación** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Arquitectura cloud resiliente — redes, landing zones y recuperación** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Arquitectura cloud resiliente — redes, landing zones y recuperación**. |


### Tema 1: Una red segura empieza por flujos, no por subredes · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: declarar explícitamente el flujo de red que `demo-nodo` (Módulo 21) necesita hacia la base de datos de facturación (Módulo 13) mediante referencia de Security Group en lugar de rangos CIDR abiertos. Prerrequisitos: Módulos 13 y 21 completos.

**Problema real:** En arquitecturas reales de AWS, abrir el puerto `5432` de PostgreSQL a toda la subred privada (`10.0.0.0/16`) o a `0.0.0.0/0` permite que cualquier instancia comprometida o pod vecino intente conectarse a la base de datos si logra entrar a la VPC, además de romper cuando el autoscaling asigna nuevas IPs dinámicas a la API.

**Modelo mental:** Un Security Group referenciando a otro Security Group modela una relación de confianza por identidad lógica de carga de trabajo ("solo instancias que portan la insignia `demo-nodo` pueden hablar al puerto `5432` de `rutaflow-db-interna`"), con estado automático para el tráfico de retorno, independientemente de las direcciones IP efímeras.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    I["Internet"] --> W["edge/WAF"] --> B["balanceador"] --> A["API privada"] --> D["DB privada"]
    B --> L["logs/metrics"]
    A --> EP["endpoint privado"]
    ND["flujo no declarado"] -->|bloqueado| X["✗"]
```

1. **Flujo principal explícito de extremo a extremo:** Cada salto permitido está declarado: `Internet → edge/WAF → balanceador → API privada → DB privada`, con observabilidad obligatoria desde el balanceador hacia `logs/metrics` y salida de la API hacia servicios cloud por `endpoint privado`.
2. **Denegación por defecto de todo lo demás:** Cualquier tráfico que no figure en esa matriz de flujos declarados (`flujo no declarado`) cae automáticamente en bloqueo (`✗`).
3. **Por qué pensar en flujos antes que en subredes:** Diseñar primero quién debe hablar con quién, por qué puerto y en qué dirección evita reglas permisivas tipo `0.0.0.0/0` y facilita auditar el perímetro de seguridad.

#### Conceptos clave
- **Referencia de Security Group:** Regla de entrada o salida que autoriza tráfico usando el ID de otro Security Group (`source_security_group_id`) en vez de bloques IP estáticos.
- **Firewall con estado (stateful):** Mecanismo de inspección donde el tráfico de respuesta de una conexión permitida se autoriza automáticamente sin reglas inversas explícitas.
- **Movimiento lateral:** Desplazamiento de un atacante desde un servicio comprometido hacia otros recursos internos cuando la segmentación permite tráfico innecesario entre subredes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Usar `--cidr 0.0.0.0/0` temporalmente "para probar conectividad" en un Security Group de RDS y olvidarlo abierto, o referenciar un Security Group por nombre en una VPC distinta en lugar de usar su `GroupId` en la misma VPC.
```hcl
resource "aws_security_group_rule" "api_to_db" {
  type                     = "ingress"
  security_group_id        = aws_security_group.db.id
  source_security_group_id = aws_security_group.api.id
  from_port                = 5432
  to_port                  = 5432
  protocol                 = "tcp"
  description              = "Solo la API accede a PostgreSQL"
}
```

```bash
DB_SG=$(aws ec2 create-security-group --group-name rutaflow-db-interna \
  --description "Solo accesible desde demo-nodo" --query GroupId --output text)
aws ec2 authorize-security-group-ingress --group-id "$DB_SG" --protocol tcp --port 5432 \
  --source-group demo-nodo
```

#### Ejercicio verificable 1
Inspecciona las reglas de entrada del grupo `rutaflow-db-interna` con `aws ec2 describe-security-groups --group-ids "$DB_SG"` y comprueba que el puerto `5432` solo referencia al grupo origen `demo-nodo` sin ninguna entrada en `IpRanges` (`0.0.0.0/0`).

**Respuesta esperada:** La consulta JSON devuelve `IpPermissions` con `FromPort: 5432`, `ToPort: 5432`, `IpProtocol: "tcp"`, una entrada en `UserIdGroupPairs` apuntando al ID de `demo-nodo` y una lista `IpRanges: []` vacía.

</details>

### Tema 2: Una landing zone convierte gobierno en una base repetible · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: diseñar y simular el guardrail organizacional que impide desactivar `CloudTrail` en la cuenta de producción de RutaFlow, estableciendo una base repetible de gobierno multi-cuenta. Prerrequisitos: Módulo 29 (STS, cuentas).

**Problema real:** Cuando múltiples equipos operan cuentas cloud con permisos administrativos locales, un incidente, un script mal parametrizado o un atacante con credenciales elevadas puede ejecutar `cloudtrail:StopLogging` para borrar huellas o evitar alertas, dejando a seguridad sin trazabilidad forense.

**Modelo mental:** Una landing zone separa las cargas por función en cuentas independientes (seguridad/logs, producción, no-producción, sandbox) y aplica barreras preventivas (SCPs o políticas de denegación explícita) desde la raíz organizacional; en IAM, un `Deny` explícito siempre prevalece sobre cualquier `Allow` local.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    ID["identidad federada"] --> ORG["organización RutaFlow"]
    ORG --> SEC["cuenta seguridad/logs
(inmutables)"]
    ORG --> PROD["cuenta producción"]
    ORG --> NOPROD["cuenta no-producción"]
    ORG --> SAND["cuenta sandbox"]
    SEC -.->|"guardrail: Deny StopLogging"| PROD
```

1. **Acceso federado y aislamiento por cuentas:** Los usuarios entran mediante identidad federada a la organización `RutaFlow`, que separa las cargas en cuentas independientes (`seguridad/logs`, `producción`, `no-producción` y `sandbox`) para contener errores y costos.
2. **Registro centralizado e inmutable:** Los logs de auditoría se envían a la cuenta de `seguridad/logs`, fuera del alcance de los administradores cotidianos de producción.
3. **Guardrails preventivos a nivel organización:** Una política de control (`Deny StopLogging`) impuesta desde la organización impide que incluso un rol privilegiado en `producción` apague la auditoría, convirtiendo el gobierno en una base repetible.

#### Conceptos clave
- **Landing Zone:** Estructura multi-cuenta base y automatizada que entrega redes, identidad federada, bitácoras centralizadas y controles de cumplimiento antes de desplegar aplicaciones.
- **Guardrail preventivo:** Política de control (como una Service Control Policy o un `Deny` condicional) que bloquea acciones prohibidas antes de que se ejecuten, incluso para administradores de cuenta.
- **Evaluación explícita de denegación:** Regla de IAM donde cualquier sentencia `Deny` aplicable anula de inmediato cualquier permiso `Allow` concedido en otras políticas adjuntas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Escribir un `Deny` sobre `cloudtrail:StopLogging` sin la condición de excepción (`StringNotLike` sobre `aws:PrincipalArn`) bloquea incluso al pipeline de automatización de seguridad cuando necesita rotar o mantener el trail, o bien olvidar proteger `cloudtrail:DeleteTrail` y `cloudtrail:UpdateTrail`.
```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Deny",
    "Action": "cloudtrail:StopLogging",
    "Resource": "*",
    "Condition": {"StringNotLike": {"aws:PrincipalArn": "*/SecurityAutomation"}}
  }]
}
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

Crea el archivo `guardrail-cloudtrail.json`:

```json
{"Version":"2012-10-17","Statement":[{"Effect":"Deny","Action":"cloudtrail:StopLogging","Resource":"*",
  "Condition":{"StringNotLike":{"aws:PrincipalArn":"*/SecurityAutomation"}}}]}
```

```bash
aws iam simulate-custom-policy --policy-input-list file://guardrail-cloudtrail.json \
  --action-names cloudtrail:StopLogging --resource-arns "*"
```

#### Ejercicio verificable 2
Ejecuta `aws iam simulate-custom-policy` usando `guardrail-cloudtrail.json` junto con una política permisiva `Allow *` y el contexto simulado de un rol operativo distinto a `SecurityAutomation`, verificando que la acción `cloudtrail:StopLogging` sea rechazada.

**Respuesta esperada:** La salida del simulador muestra `"EvalDecision": "explicitDeny"` para `cloudtrail:StopLogging`, confirmando que el guardrail anula el `Allow *` cuando `aws:PrincipalArn` no coincide con `*/SecurityAutomation`.

</details>

### Tema 3: Disponibilidad y recuperación responden preguntas distintas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: definir métricas concretas de RTO y RPO para tres servicios críticos de RutaFlow (`confirmar-entrega`, `ShipmentEvents` y `rutaflow-facturacion`), diferenciando alta disponibilidad intra-región de recuperación ante desastres. Prerrequisitos: Módulos 4 y 13 completos.

**Problema real:** Exigir "cero caída y cero pérdida de datos" para todo el sistema dispara el costo de infraestructura (multi-región activo-activo, replicación síncrona costosa) mientras deja sin plan real a los flujos críticos cuando ocurre corrupción lógica de datos o falla toda una región.

**Modelo mental:** La disponibilidad responde "¿cuánto tiempo sobrevive el servicio sin degradarse ante fallos locales de hardware o zona?" (Multi-AZ); la recuperación responde "¿cuánto tiempo tarda volver a operar tras un desastre mayor (`RTO`) y cuántos minutos de datos recientes acepta perder el negocio (`RPO`)?".

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["región A: zonas A/B
(disponibilidad)"] -->|"réplica/backup"| B["región B o almacén aislado
(recuperación)"]
    F["fallo"] --> DET["detectar"] --> CONT["contener"] --> REST["conmutar/restaurar"] --> VAL["validar"] --> COM["comunicar"]
```

1. **Disponibilidad dentro de la región vs recuperación fuera de ella:** Replicar entre `zonas A/B` en `región A` mantiene el servicio activo ante la caída de un centro de datos (disponibilidad), mientras copiar backups o réplicas hacia `región B` o un almacén aislado protege contra la pérdida completa de una región o un borrado masivo (recuperación).
2. **Secuencia operativa ante un fallo:** Ninguna arquitectura sirve sin un procedimiento claro: `detectar` el incidente, `contener` el daño, `conmutar o restaurar`, `validar` que los datos y endpoints responden bien y `comunicar` el estado a usuarios y negocio.
3. **Causa y efecto:** Confundir alta disponibilidad con respaldo deja a la empresa indefensa ante corrupción lógica de datos, porque un `DELETE` accidental se replica en milisegundos entre zonas.

#### Conceptos clave
- **RTO (Recovery Time Objective):** Tiempo máximo tolerable desde que ocurre la interrupción hasta que el servicio vuelve a estar operativo y validado para el negocio.
- **RPO (Recovery Point Objective):** Ventana máxima de pérdida de datos aceptable medida hacia atrás desde el momento del incidente, determinada por la frecuencia de backups o replicación.
- **Warm Standby:** Estrategia de recuperación donde existe una versión reducida pero activa del entorno en otra región lista para escalar y asumir tráfico durante un failover.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Confundir alta disponibilidad Multi-AZ con respaldo ante borrado accidental: una réplica síncrona replica de inmediato un `DELETE` o `DROP TABLE` sin `WHERE`, por lo que sin PITR o snapshots aislados el RPO real frente a corrupción lógica no es cero.

```text
Servicio         RTO       RPO       Estrategia
catálogo         4 h       24 h      reconstruir + backup
pedidos          30 min    5 min     warm standby + réplica
pagos            5 min     ~0        proveedor idempotente + failover ensayado
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```text
Servicio                  RTO       RPO       Estrategia
confirmar-entrega         5 min     ~0        rol IAM temporal + reintentos (Módulo 5), sin estado propio que perder
ShipmentEvents            30 min    5 min     PITR de DynamoDB (Módulo 4) + réplica
rutaflow-facturacion      4 h       24 h      snapshot diario (Módulo 13) + restore probado
```

#### Ejercicio verificable 3
Documenta en un archivo `matriz-dr-rutaflow.md` la tabla de RTO/RPO para los tres servicios y verifica con `aws dynamodb describe-continuous-backups --table-name ShipmentEvents` que PITR está habilitado en estado `ENABLED` para respaldar el RPO de 5 minutos.

**Respuesta esperada:** El archivo contiene las tres filas con RTO, RPO y estrategia justificada sin valores genéricos, y `describe-continuous-backups` reporta `"PointInTimeRecoveryStatus": "ENABLED"`.

</details>

### Tema 4: Un backup solo existe operativamente después de restaurarlo · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: restaurar de forma aislada el snapshot de `rutaflow-facturacion` (Módulo 13), ejecutar una validación funcional con datos reales y medir el RTO real frente al objetivo definido en el Tema 3, además de estructurar un experimento de ingeniería del caos controlado. Prerrequisitos: Módulo 13 Tema 2, Tema 3 de este módulo.

**Problema real:** Muchos equipos descubren en medio de un incidente real que sus respaldos estaban vacíos, cifrados con una clave KMS revocada, o que restaurar una base de datos de producción tarda 6 horas cuando su SLA prometía un RTO de 2 horas.

**Modelo mental:** Un respaldo automático es solo una promesa en disco; únicamente se convierte en capacidad de recuperación cuando se restaura en un entorno aislado, pasa pruebas de integridad de esquema/filas y el reloj confirma que cabe dentro del RTO acordado.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    B["backup"] --> R["restaurar aislado"] --> I["integridad"] --> PF["prueba funcional"] --> M["medir RTO/RPO"]
    H["hipótesis"] --> L["limitar"] --> IF["inyectar fallo"] --> O["observar"] --> AB["abortar/recuperar"] --> AP["aprender"]
```

1. **Ciclo de validación real del backup:** Un respaldo solo cuenta cuando se restaura en un entorno aislado, se comprueba su integridad, se ejecuta una prueba funcional de la aplicación y se miden el `RTO` (tiempo de recuperación) y el `RPO` (datos perdidos) reales.
2. **Experimentos controlados de resiliencia:** En paralelo, el ciclo de ingeniería del caos formula una hipótesis, limita el radio de impacto, inyecta un fallo controlado, observa el comportamiento, aborta o recupera si supera el umbral y documenta lo aprendido.
3. **Valor operativo:** Ambos bucles sustituyen suposiciones optimistas por evidencia medida antes de enfrentar una emergencia real.

#### Conceptos clave
- **GameDay:** Simulacro programado donde el equipo ejecuta fallos o restauraciones reales en un entorno aislado para medir tiempos de respuesta, validar runbooks y detectar brechas operativas.
- **Estado estable (Steady State):** Línea base medible de salud del sistema (por ejemplo, tasa de éxito >= 99% y latencia p95 < 500 ms) usada para decidir si un experimento degrada el servicio.
- **Radio de explosión (Blast Radius):** Alcance máximo del impacto que puede provocar una falla inyectada o un cambio defectuoso, acotado explícitamente antes de iniciar una prueba.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Restaurar un snapshot de RDS sobre el mismo identificador de producción o dentro de la misma subred sin cambiar credenciales ni deshabilitar triggers de notificación externa, provocando envíos duplicados o sobrescritura de datos vigentes.

```yaml
experiment:
  hypothesis: "La API conserva su SLO al perder una réplica"
  steady_state: "success_rate >= 0.99 and p95_ms < 500"
  action: "terminar una réplica no líder"
  abort: "error_rate > 0.05 for 2m"
  verify: ["alarm fired", "traffic shifted", "capacity recovered"]
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
time aws rds restore-db-instance-from-db-snapshot --db-instance-identifier rutaflow-facturacion-gameday \
  --db-snapshot-identifier snap-facturacion-001
aws rds wait db-instance-available --db-instance-identifier rutaflow-facturacion-gameday
psql -h localhost -U admin -d postgres -c "SELECT count(*) FROM facturas;"
```

#### Ejercicio verificable 4
Ejecuta la restauración cronometrada del snapshot `snap-facturacion-001` hacia `rutaflow-facturacion-gameday`, espera el estado `available` con `aws rds wait` y valida la tabla `facturas` mediante `psql` registrando el tiempo total transcurrido.

**Respuesta esperada:** El comando `aws rds describe-db-instances --db-instance-identifier rutaflow-facturacion-gameday` reporta `DBInstanceStatus: "available"`, `SELECT count(*) FROM facturas;` retorna un conteo mayor o igual a 1 sin errores, y la suma de tiempos `real` medidos es menor a las 4 horas del RTO objetivo.

</details>

### Tema 5: Well-Architected: revisar una arquitectura con los seis pilares · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: evaluar una arquitectura cloud frente a los seis pilares del marco Well-Architected (Excelencia operativa, Seguridad, Confiabilidad, Eficiencia de rendimiento, Optimización de costos y Sostenibilidad), priorizando los riesgos altos antes del backlog operativo. Prerrequisitos: JDK 21 o superior, carpeta `academia-labs/cloud/well-architected` y diagrama de la arquitectura del proyecto integrador.

**Problema real:** Revisar una arquitectura "a ojo" suele concentrarse en rendimiento o precio e ignorar silenciosamente brechas críticas como ausencia de Multi-AZ en la base de datos o roles IAM con permisos excesivos que terminan causando caídas o incidentes de seguridad evitables.

**Modelo mental:** Well-Architected funciona como una lista de verificación estructurada de compensaciones (trade-offs) por pilar: convierte decisiones implícitas de diseño en preguntas binarias auditables que clasifican cada brecha en riesgo alto (bloqueante) o riesgo medio (planificable).

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["Arquitectura RutaFlow"] --> P["6 pilares<br/>preguntas sí/no"]
    P --> H["riesgos altos"]
    P --> M["riesgos medios"]
    H --> X["plan: resolver primero"]
    M --> Y["backlog con fecha"]
```

1. **Evaluación estructurada con los 6 pilares:** La `Arquitectura RutaFlow` se revisa sistemáticamente con preguntas binarias (sí/no) que cubren excelencia operativa, seguridad, fiabilidad, eficiencia de rendimiento, optimización de costos y sostenibilidad.
2. **Clasificación por severidad de riesgo:** Cada brecha detectada se etiqueta como riesgo alto (afecta seguridad, pérdida de datos o caída crítica) o riesgo medio (deuda técnica o eficiencia mejorable).
3. **Plan de remediación priorizado:** Los riesgos altos entran de inmediato en un plan de resolución prioritaria, mientras los medios pasan a un backlog con fecha comprometida para que la revisión se traduzca en mejoras concretas.

#### Conceptos clave
- **Pilar de Confiabilidad:** Dimensión arquitectónica enfocada en la capacidad de una carga de trabajo para recuperarse de fallos de infraestructura o servicio y escalar ante la demanda.
- **Riesgo Alto (High Risk Issue):** Brecha identificada en una revisión Well-Architected que expone la operación a pérdida de datos, indisponibilidad grave o compromisos de seguridad inmediatos.
- **Compensación arquitectónica (Trade-off):** Decisión consciente donde se prioriza un atributo (por ejemplo, menor latencia o mayor disponibilidad) aceptando un costo adicional o complejidad operativa medida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Tratar la revisión Well-Architected como un trámite puntual antes de salir a producción y nunca volver a ejecutarla tras añadir nuevos microservicios, bases de datos o integraciones de terceros.

```java
// RevisionWa.java — revisión ligera de Well-Architected: cada pilar con preguntas de sí/no y su riesgo
import java.util.*;
import java.util.stream.Collectors;

public class RevisionWa {
    public static void main(String[] args) {
        Map<String, Map<String, Boolean>> revision = new LinkedHashMap<>();   // conserva el orden de los pilares
        revision.put("Excelencia operativa", mapa("runbooks versionados", true, "despliegues automatizados", true));
        revision.put("Seguridad", mapa("MFA en todas las cuentas", true, "cifrado en reposo", true,
                "mínimo privilegio revisado", false));
        revision.put("Confiabilidad", mapa("multi-AZ en la base", false, "respaldos restaurados en prueba", true));
        revision.put("Eficiencia de rendimiento", mapa("pruebas de carga recientes", false, "caché frente a la base", true));
        revision.put("Optimización de costos", mapa("etiquetas de costo", true, "presupuestos con alerta", true));
        revision.put("Sostenibilidad", mapa("apagado nocturno de entornos de prueba", false,
                "instancias Graviton evaluadas", true));
        Set<String> altoRiesgo = Set.of("multi-AZ en la base", "mínimo privilegio revisado");

        int altos = 0;
        for (var pilar : revision.entrySet()) {
            Map<String, Boolean> preguntas = pilar.getValue();
            List<String> faltan = preguntas.entrySet().stream().filter(p -> !p.getValue()).map(Map.Entry::getKey).toList();
            long cumplidas = preguntas.size() - faltan.size();
            String detalle = faltan.isEmpty() ? "" : " · falta: " + faltan.stream()
                    .map(p -> p + (altoRiesgo.contains(p) ? " (riesgo alto)" : "")).collect(Collectors.joining(", "));
            System.out.printf("%s%s: %d/%d%s%n", faltan.isEmpty() ? "OK " : "!! ", pilar.getKey(), cumplidas,
                    preguntas.size(), detalle);
            altos += (int) faltan.stream().filter(altoRiesgo::contains).count();
        }
        System.out.println("Riesgos altos a resolver primero: " + altos);
    }

    /** Pares pregunta, respuesta en el orden en que se escriben. */
    static Map<String, Boolean> mapa(Object... pares) {
        Map<String, Boolean> m = new LinkedHashMap<>();
        for (int i = 0; i < pares.length; i += 2) m.put((String) pares[i], (Boolean) pares[i + 1]);
        return m;
    }
}
```

```bash
cd academia-labs/cloud/well-architected
java RevisionWa.java
```

```text
OK Excelencia operativa: 2/2
!! Seguridad: 2/3 · falta: mínimo privilegio revisado (riesgo alto)
!! Confiabilidad: 1/2 · falta: multi-AZ en la base (riesgo alto)
!! Eficiencia de rendimiento: 1/2 · falta: pruebas de carga recientes
OK Optimización de costos: 2/2
!! Sostenibilidad: 1/2 · falta: apagado nocturno de entornos de prueba
Riesgos altos a resolver primero: 2
```

#### Ejercicio verificable 5
Modifica `RevisionWa.java` para marcar `"multi-AZ en la base"` y `"mínimo privilegio revisado"` como `true` tras remediar esas brechas en tu diseño, y agrega una pregunta de sostenibilidad sobre retención de logs; vuelve a ejecutar `java RevisionWa.java`.

**Respuesta esperada:** La salida de consola muestra `OK Seguridad: 3/3`, `OK Confiabilidad: 2/2` y la línea final cambia a `Riesgos altos a resolver primero: 0`.

</details>

### Tema 6: Residencia y soberanía de datos: que los datos personales vivan donde la ley permite · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: automatizar en CI/CD una compuerta de cumplimiento de residencia y soberanía de datos usando `jq` sobre la salida JSON de `terraform plan`, bloqueando despliegues de recursos con datos personales fuera de las regiones autorizadas. Prerrequisitos: `jq` 1.6 o superior, carpeta `academia-labs/cloud/residencia` y un archivo `plan.json` exportado con `terraform show -json`.

**Problema real:** Un desarrollador puede copiar un módulo de Terraform de otro proyecto con `region = "eu-west-1"` o crear un bucket de respaldo en una región por defecto distinta, violando regulaciones de protección de datos personales y disparando sanciones legales sin que el pipeline lo detecte.

**Modelo mental:** La gobernanza de residencia de datos no debe depender de revisiones manuales en consola: se implementa como política como código (Policy as Code) determinista que inspecciona el grafo de cambios de Terraform (`resource_changes`) antes del `apply` y aborta el despliegue si la etiqueta de clasificación PII aparece en una región no permitida.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    P["terraform plan -json"] --> R["residencia.sh"]
    R --> C{"¿datos=personales<br/>fuera de regiones permitidas?"}
    C -->|sí| B["BLOQUEADO: CI falla"]
    C -->|no| A["apply"]
```

1. **Inspección previa en formato estructurado:** Antes de tocar la nube, el pipeline genera `terraform plan -json` y se lo entrega al script de política `residencia.sh`.
2. **Verificación automática de jurisdicción:** El script analiza todos los recursos etiquetados con `datos=personales` y comprueba si alguno intenta desplegarse fuera de las regiones geográficas permitidas por la regulación.
3. **Prevención antes del aprovisionamiento:** Si detecta una región prohibida, el CI falla y bloquea el despliegue; solo cuando todos los recursos cumplen la política de residencia se habilita `terraform apply`.

#### Conceptos clave
- **Residencia de datos:** Requisito legal o contractual que restringe en qué países o regiones geográficas físicas pueden almacenarse y procesarse determinados datos.
- **Policy as Code:** Expresión de reglas de seguridad, cumplimiento o arquitectura en archivos ejecutables versionados que validan automáticamente planes de infraestructura en CI/CD.
- **PII (Personally Identifiable Information):** Datos personales que permiten identificar directa o indirectamente a una persona natural y requieren controles estrictos de ubicación y acceso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Validar únicamente `aws_s3_bucket` olvidando que el proveedor AWS en Terraform suele heredar la región del bloque `provider` cuando el recurso no define un atributo `region` propio, o confiar en etiquetas aplicadas manualmente después del `apply` en lugar de `tags_all`.

Crea `residencia.sh`. `jq` recorre los cambios del plan de Terraform y la salida decide si el CI falla:

```bash
#!/usr/bin/env bash
# residencia.sh — falla si un recurso con datos personales queda fuera de las regiones permitidas
# Regla acordada con el área legal: los datos personales de clientes de Colombia solo viven en estas regiones.
REGIONES_PERMITIDAS='["us-east-1", "sa-east-1"]'
salida=$(jq -r --argjson permitidas "$REGIONES_PERMITIDAS" '
  .region as $defecto
  | [ .resource_changes[]
      | (.change.after // {}) as $despues
      | select(($despues.tags_all // {}).datos == "personales")    # la etiqueta datos=personales marca PII
      | ($despues.region // $defecto) as $region
      | select($permitidas | index($region) | not)
      | "\(.address): datos personales en \($region)" ] as $hallazgos
  | ($hallazgos[] | "BLOQUEADO \(.)"), "\($hallazgos | length) problema(s) de residencia"
' "$1")
echo "$salida"
! grep -q '^BLOQUEADO' <<<"$salida"
```

```json
{
  "region": "us-east-1",
  "resource_changes": [
    {"address": "aws_s3_bucket.fotos", "change": {"after": {"tags_all": {"datos": "personales"}}}},
    {"address": "aws_s3_bucket.respaldo_eu", "change": {"after": {"region": "eu-west-1", "tags_all": {"datos": "personales"}}}},
    {"address": "aws_s3_bucket.logs_eu", "change": {"after": {"region": "eu-west-1", "tags_all": {"datos": "tecnicos"}}}}
  ]
}
```

```bash
cd academia-labs/cloud/residencia
chmod +x residencia.sh
./residencia.sh plan.json; echo "salida: $?"
```

```text
BLOQUEADO aws_s3_bucket.respaldo_eu: datos personales en eu-west-1
1 problema(s) de residencia
salida: 1
```

#### Ejercicio verificable 6
Corrige `plan.json` moviendo `aws_s3_bucket.respaldo_eu` a `"sa-east-1"`, añade `"us-east-2"` a `REGIONES_PERMITIDAS` solo si decides probar una nueva región aprobada, o mantén la lista original y ejecuta `./residencia.sh plan.json; echo "salida: $?"`.

**Respuesta esperada:** El script imprime `0 problema(s) de residencia` sin ninguna línea que comience por `BLOQUEADO`, y el código de salida impreso es `salida: 0`.

</details>

#### Vigilancia de retiros en la nube y proyecto de ampliación

1. **Detección continua de deprecaciones:** consulta qué funciones Lambda mantienen runtimes antiguos (`python3.9`, `nodejs18.x`) y programa su actualización antes de la ventana de fin de soporte:

```bash
aws lambda list-functions --query 'Functions[?Runtime==`nodejs18.x` || Runtime==`python3.9`].{Nombre:FunctionName,Runtime:Runtime}'
```

2. **Proyecto de ampliación:** combina en Terraform un pipeline completo (API Gateway -> Lambda `nodejs24.x` -> SQS con DLQ -> DynamoDB con PITR y alarmas CloudWatch), ejecútalo sobre Floci en local y automatiza la destrucción limpia (`terraform destroy`) y recreación reproducible en CI.

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Una red segura empieza por flujos, no por subredes**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Arquitectura cloud resiliente — redes, landing zones y recuperación** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se otorga permiso `AdministratorAccess` (`*:*`) a una función o instancia cuando solo necesitaba leer un bucket concreto (violando mínimo privilegio).

#### Procedimiento recomendado antes de programar (Arquitectura cloud resiliente — redes, landing zones y recuperación)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Arquitectura cloud resiliente — redes, landing zones y recuperación** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Arquitectura cloud resiliente — redes, landing zones y recuperación** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Arquitectura cloud resiliente — redes, landing zones y recuperación** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Arquitectura cloud resiliente — redes, landing zones y recuperación** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Arquitectura cloud resiliente — redes, landing zones y recuperación** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Arquitectura cloud resiliente — redes, landing zones y recuperación** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 30](/curso/cloud/30) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 32](/curso/cloud/32).
