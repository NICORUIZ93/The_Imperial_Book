# Módulo 1: Carga eléctrica, Ley de Coulomb y Campo Eléctrico

**Objetivo:** Fuerza electrostática \(F = k\frac{q_1 q_2}{r^2}\) y campo \(\mathbf{E} = \mathbf{F}/q_0\).

#### Problema de apertura
Calcula la magnitud del campo eléctrico a \(1\,\text{m}\) de una carga puntual de \(1\,\mu\text{C}\).

#### Marco teórico y modelo mental
Una carga modifica el espacio circundante creando un campo vectorial \(\mathbf{E}\). El campo apunta saliendo de cargas positivas y entrando hacia cargas negativas.

**Ficha conceptual (las 5 preguntas clave para Carga eléctrica, Ley de Coulomb y Campo Eléctrico):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Carga eléctrica, Ley de Coulomb y Campo Eléctrico · Fundamentos · 2 h

Una carga modifica el espacio circundante creando un campo vectorial \(\mathbf{E}\). El campo apunta saliendo de cargas positivas y entrando hacia cargas negativas.

![Diagrama conceptual de fisica-em](/content/figures/fundamentos/gap-fisica-em.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(E = k\frac{|q|}{r^2} = (8.99\times 10^9)\frac{10^{-6}}{1^2}\). **Paso 2:** \(E \approx 8.99\times 10^3\,\text{N/C}\).

#### Práctica guiada (predice antes de desplegar)
Si duplicas la distancia \(r\) a una carga, ¿qué pasa con el campo \(E\)?

<details>
<summary>Comprobar predicción</summary>

Se reduce a la cuarta parte (\(1/2^2 = 1/4\)).

</details>

#### Detecta el error
Un estudiante olvida elevar al cuadrado la distancia \(r\) en la Ley de Coulomb.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Carga eléctrica, Ley de Coulomb y Campo Eléctrico** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Carga eléctrica, Ley de Coulomb y Campo Eléctrico** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Se reduce a la cuarta parte (\(1/2^2 = 1/4\)).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante olvida elevar al cuadrado la distancia \(r\) en la Ley de Coulomb.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un estudiante olvida elevar al cuadrado la distancia \(r\) en la Ley de Coulomb. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Las leyes del electromagnetismo relacionan fuentes (cargas y corrientes) con campos \(\vec{E}\) y \(\vec{B}\) mediante integrales de superficie (Gauss) y línea (Ampère), y la inducción electromagnética establece \(\mathcal{E} = -d\Phi_B/dt\) (Faraday-Lenz).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Carga eléctrica, Ley de Coulomb y Campo Eléctrico** y aplica la regla correcta.
- **Comprobación:** Verifica las unidades del SI (N/C, V/m, T, Wb) y el signo/dirección física por regla de la mano derecha o Ley de Lenz.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Carga eléctrica, Ley de Coulomb y Campo Eléctrico** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Carga eléctrica, Ley de Coulomb y Campo Eléctrico** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
