# Módulo 3: Corriente, densidad de corriente y campo magnético (Biot-Savart)

**Objetivo:** Fuerza de Lorentz \(\mathbf{F} = q(\mathbf{E} + \mathbf{v}\times\mathbf{B})\) y regla de la mano derecha.

#### Problema de apertura
Por un cable largo circulan \(5\,\text{A}\). ¿Qué pasa con la magnitud de \(B\) si te alejas al doble de distancia?

#### Marco teórico y modelo mental
Toda carga en movimiento (corriente eléctrica) genera un campo magnético circular alrededor del conductor, descrito por la Ley de Biot-Savart y la Ley de Ampère.

**Ficha conceptual (las 5 preguntas clave para Corriente, densidad de corriente y campo magnético (Biot-Savart)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Corriente, densidad de corriente y campo magnético (Biot-Savart) · Aplicación · 2 h

Toda carga en movimiento (corriente eléctrica) genera un campo magnético circular alrededor del conductor, descrito por la Ley de Biot-Savart y la Ley de Ampère.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(B = \frac{\mu_0 I}{2\pi r}\). **Paso 2:** Al duplicar \(r\), el campo magnético \(B\) cae a la mitad.

#### Práctica guiada (predice antes de desplegar)
¿Una carga en reposo dentro de un campo magnético constante siente fuerza magnética?

<details>
<summary>Comprobar predicción</summary>

No, porque \(\mathbf{v}=0 \implies q(\mathbf{v}\times\mathbf{B}) = 0\).

</details>

#### Detecta el error
Un estudiante aplica la regla de la mano derecha invertida confundiendo la dirección de \(B\).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Corriente, densidad de corriente y campo magnético (Biot-Savart)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Corriente, densidad de corriente y campo magnético (Biot-Savart)** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** No, porque \(\mathbf{v}=0 \implies q(\mathbf{v}\times\mathbf{B}) = 0\).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante aplica la regla de la mano derecha invertida confundiendo la dirección de \(B\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un estudiante aplica la regla de la mano derecha invertida confundiendo la dirección de \(B\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Las leyes del electromagnetismo relacionan fuentes (cargas y corrientes) con campos \(\vec{E}\) y \(\vec{B}\) mediante integrales de superficie (Gauss) y línea (Ampère), y la inducción electromagnética establece \(\mathcal{E} = -d\Phi_B/dt\) (Faraday-Lenz).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Corriente, densidad de corriente y campo magnético (Biot-Savart)** y aplica la regla correcta.
- **Comprobación:** Verifica las unidades del SI (N/C, V/m, T, Wb) y el signo/dirección física por regla de la mano derecha o Ley de Lenz.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Corriente, densidad de corriente y campo magnético (Biot-Savart)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Corriente, densidad de corriente y campo magnético (Biot-Savart)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
