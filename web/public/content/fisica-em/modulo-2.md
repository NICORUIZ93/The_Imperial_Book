# Módulo 2: Potencial eléctrico y Capacitancia (origen de i = C dv/dt)

**Objetivo:** Diferencia de potencial \(V = -\int \mathbf{E}\cdot d\mathbf{l}\), condensador de placas paralelas \(C = \varepsilon A/d\).

#### Problema de apertura
Un condensador de \(10\,\mu\text{F}\) aumenta su tensión linealmente a \(1000\,\text{V/s}\). Halla la corriente.

#### Marco teórico y modelo mental
Al acumular carga \(q = Cv\) en dos placas separadas por un dieléctrico, derivar respecto al tiempo entrega automáticamente la ley de circuito \(i = C\frac{dv}{dt}\).

**Ficha conceptual (las 5 preguntas clave para Potencial eléctrico y Capacitancia (origen de i = C dv/dt)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Potencial eléctrico y Capacitancia (origen de i = C dv/dt) · Aplicación · 2 h

Al acumular carga \(q = Cv\) en dos placas separadas por un dieléctrico, derivar respecto al tiempo entrega automáticamente la ley de circuito \(i = C\frac{dv}{dt}\).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(i = C\frac{dv}{dt}\). **Paso 2:** \(i = (10\times 10^{-6})(1000) = 10\,\text{mA}\).

#### Práctica guiada (predice antes de desplegar)
Si acercas las dos placas de un condensador (reduces \(d\) a la mitad), ¿qué ocurre con \(C\)?

<details>
<summary>Comprobar predicción</summary>

Se duplica, porque \(C\) es inversamente proporcional a \(d\).

</details>

#### Detecta el error
Un alumno afirma que por un condensador en DC pasa corriente continua permanente a través del dieléctrico.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Potencial eléctrico y Capacitancia (origen de i = C dv/dt)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Potencial eléctrico y Capacitancia (origen de i = C dv/dt)** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Se duplica, porque \(C\) es inversamente proporcional a \(d\).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno afirma que por un condensador en DC pasa corriente continua permanente a través del dieléctrico.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno afirma que por un condensador en DC pasa corriente continua permanente a través del dieléctrico. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Potencial eléctrico y Capacitancia (origen de i = C dv/dt)** y aplica la regla correcta.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Potencial eléctrico y Capacitancia (origen de i = C dv/dt)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Potencial eléctrico y Capacitancia (origen de i = C dv/dt)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
