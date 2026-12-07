# Módulo 2: Architecture Decision Records (ADRs)

**Objetivo:** Registrar decisiones de diseño con Contexto, Opciones evaluadas, Decisión y Consecuencias.

#### Problema de apertura
Dentro de 6 meses alguien pregunta por qué eligieron PostgreSQL en vez de DynamoDB.

#### Marco teórico y modelo mental
Un ADR es un registro inmutable corto (1 página): *Contexto*, *Opciones consideradas*, *Decisión*, *Consecuencias positivas y negativas (trade-offs)*. Si cambia la decisión, creas un nuevo ADR que reemplaza al anterior.

**Ficha conceptual (las 5 preguntas clave para Architecture Decision Records (ADRs)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: Architecture Decision Records (ADRs) · Aplicación · 1,5 h

Un ADR es un registro inmutable corto (1 página): *Contexto*, *Opciones consideradas*, *Decisión*, *Consecuencias positivas y negativas (trade-offs)*. Si cambia la decisión, creas un nuevo ADR que reemplaza al anterior.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Describe restricciones actuales. **Paso 2:** Compara 2–3 opciones con pros/contras reales. **Paso 3:** Documenta qué deuda o costo aceptas.

#### Práctica guiada (predice antes de desplegar)
¿Un ADR describe *solo* las ventajas de la opción elegida?

<details>
<summary>Comprobar predicción</summary>

**No.** Toda decisión técnica tiene compromisos (*trade-offs*) negativos que deben quedar explícitos.

</details>

#### Detecta el error
Un equipo borra y sobrescribe el ADR viejo en lugar de marcarlo como *Superseded by ADR-009*.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Architecture Decision Records (ADRs)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Architecture Decision Records (ADRs)** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** **No.** Toda decisión técnica tiene compromisos (*trade-offs*) negativos que deben quedar explícitos.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un equipo borra y sobrescribe el ADR viejo en lugar de marcarlo como *Superseded by ADR-009*.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un equipo borra y sobrescribe el ADR viejo en lugar de marcarlo como *Superseded by ADR-009*. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Architecture Decision Records (ADRs)** y aplica la regla correcta.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Architecture Decision Records (ADRs)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Architecture Decision Records (ADRs)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
