# Módulo 5: Vocabulario de Arquitectura, Cloud y Seguridad

**Objetivo:** Términos clave de sistemas distribuidos y seguridad (`Stateless`, `Idempotency`, `Blast radius`, `Least privilege`).

#### Problema de apertura
Un postmortem menciona: *The retry storm amplified the blast radius due to missing jitter*.

#### Marco teórico y modelo mental
Comprender términos como *blast radius* (alcance del daño), *backpressure* (contrapresión) y *graceful degradation* permite entender artículos de ingeniería de alto nivel sin ambigüedades.

**Ficha conceptual (las 5 preguntas clave para Vocabulario de Arquitectura, Cloud y Seguridad):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Vocabulario de Arquitectura, Cloud y Seguridad** dentro de `ingles-tecnico`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Vocabulario de Arquitectura, Cloud y Seguridad** en proyectos de ingles tecnico. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ingles-tecnico`. |
| **Por qué se aplica aquí** | Porque dominar **Vocabulario de Arquitectura, Cloud y Seguridad** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Vocabulario de Arquitectura, Cloud y Seguridad**. |


### Tema 1: Vocabulario de Arquitectura, Cloud y Seguridad · Integración · 1,5 h

Comprender términos como *blast radius* (alcance del daño), *backpressure* (contrapresión) y *graceful degradation* permite entender artículos de ingeniería de alto nivel sin ambigüedades.

#### Procedimiento y ejemplo resuelto paso a paso

Traducción técnica precisa: «La tormenta de reintentos amplió el radio de impacto por falta de variación aleatoria (*jitter*) en los tiempos de espera».

#### Práctica guiada (predice antes de desplegar)
¿Qué significa *Least privilege* en IAM o Linux?

<details>
<summary>Comprobar predicción</summary>

Otorgar únicamente los permisos mínimos estrictamente necesarios para operar.

</details>

#### Detecta el error
Un alumno traduce *latency* y *throughput* como sinónimos. Distingue tiempo por petición vs peticiones por segundo.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Vocabulario de Arquitectura, Cloud y Seguridad** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Vocabulario de Arquitectura, Cloud y Seguridad** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Otorgar únicamente los permisos mínimos estrictamente necesarios para operar.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno traduce *latency* y *throughput* como sinónimos. Distingue tiempo por petición vs peticiones por segundo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno traduce *latency* y *throughput* como sinónimos. Distingue tiempo por petición vs peticiones por segundo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Vocabulario de Arquitectura, Cloud y Seguridad** y aplica la regla correcta.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Vocabulario de Arquitectura, Cloud y Seguridad** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Vocabulario de Arquitectura, Cloud y Seguridad** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
