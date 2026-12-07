# Módulo 1: Radianes y el Círculo Unitario

**Objetivo:** Definición geométrica de radián (\(s = r\theta\)) y coordenadas \((\cos\theta, \sin\theta)\) en el círculo de radio 1.

#### Problema de apertura
Convierte \(60^\circ\) a radianes y halla \(\sin(\pi/3), \cos(\pi/3)\).

#### Marco teórico y modelo mental
Un radián es el ángulo central cuyo arco mide exactamente igual que el radio. En el círculo unitario, \(\cos\theta\) es la coordenada horizontal \(x\) y \(\sin\theta\) la vertical \(y\), extendiendo la trigonometría a todos los cuadrantes.

**Ficha conceptual (las 5 preguntas clave para Radianes y el Círculo Unitario):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Radianes y el Círculo Unitario · Fundamentos · 2 h

Un radián es el ángulo central cuyo arco mide exactamente igual que el radio. En el círculo unitario, \(\cos\theta\) es la coordenada horizontal \(x\) y \(\sin\theta\) la vertical \(y\), extendiendo la trigonometría a todos los cuadrantes.

![Diagrama conceptual de trigonometria](/content/figures/fundamentos/gap-trig.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(60^\circ \cdot \frac{\pi}{180^\circ} = \frac{\pi}{3}\,\text{rad}\). **Paso 2:** En el primer cuadrante, \(\cos(\pi/3) = 1/2\) y \(\sin(\pi/3) = \sqrt{3}/2\).

#### Práctica guiada (predice antes de desplegar)
¿Qué signo tiene \(\cos\theta\) en el segundo cuadrante (\(90^\circ < \theta < 180^\circ\))?

<details>
<summary>Comprobar predicción</summary>

Negativo, porque la coordenada horizontal \(x\) está a la izquierda del origen.

</details>

#### Detecta el error
Un alumno calcula \(\sin(30)\) con la calculadora en radianes pensando que son \(30^\circ\).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Radianes y el Círculo Unitario** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Radianes y el Círculo Unitario** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Negativo, porque la coordenada horizontal \(x\) está a la izquierda del origen.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno calcula \(\sin(30)\) con la calculadora en radianes pensando que son \(30^\circ\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno calcula \(\sin(30)\) con la calculadora en radianes pensando que son \(30^\circ\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Radianes y el Círculo Unitario** y aplica la regla correcta.
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Radianes y el Círculo Unitario** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Radianes y el Círculo Unitario** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
