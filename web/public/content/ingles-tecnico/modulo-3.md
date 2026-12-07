# Módulo 3: Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)

**Objetivo:** Interpretación exacta de requisitos RFC 2119 y hojas de datos de componentes electrónicos.

#### Problema de apertura
Un datasheet dice *Absolute Max Vcc = 6 V, Recommended Operating = 3.3 V*. ¿A qué voltaje lo alimentas?

#### Marco teórico y modelo mental
En estándares de red (RFC 2119), `MUST` / `SHALL` es requisito absoluto, `SHOULD` es recomendado salvo razón justificada y `MAY` es opcional. En datasheets electrónicos, *Absolute Maximum Ratings* marca el límite de destrucción física, nunca el punto de operación normal.

**Ficha conceptual (las 5 preguntas clave para Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)** dentro de `ingles-tecnico`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)** en proyectos de ingles tecnico. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ingles-tecnico`. |
| **Por qué se aplica aquí** | Porque dominar **Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)**. |


### Tema 1: Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY) · Aplicación · 1,5 h

En estándares de red (RFC 2119), `MUST` / `SHALL` es requisito absoluto, `SHOULD` es recomendado salvo razón justificada y `MAY` es opcional. En datasheets electrónicos, *Absolute Maximum Ratings* marca el límite de destrucción física, nunca el punto de operación normal.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Revisa *Recommended Operating Conditions*. **Paso 2:** Alimenta a **3.3 V** (nunca cerca de 6 V, límite de daño físico).

#### Práctica guiada (predice antes de desplegar)
En un RFC, ¿qué obligación impone la palabra `MUST`?

<details>
<summary>Comprobar predicción</summary>

Es un requisito absoluto e innegociable de la especificación.

</details>

#### Detecta el error
Un ingeniero diseña un circuito operando de forma continua en el valor *Absolute Maximum Rating*.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Se descompone el problema de ingles tecnico separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Es un requisito absoluto e innegociable de la especificación.
- **Comprobación:** Ejecuta la solución sobre el caso nominal y al menos un caso borde verificando la salida y ausencia de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un ingeniero diseña un circuito operando de forma continua en el valor *Absolute Maximum Rating*.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un ingeniero diseña un circuito operando de forma continua en el valor *Absolute Maximum Rating*. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Se descompone el problema de ingles tecnico separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)** y aplica la regla correcta.
- **Comprobación:** Ejecuta la solución sobre el caso nominal y al menos un caso borde verificando la salida y ausencia de errores.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
