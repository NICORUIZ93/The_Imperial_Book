# Módulo 3: Inducción matemática y demostración de invariantes

**Objetivo:** Caso base, hipótesis inductiva y paso inductivo para demostrar bucles y sumatorias.

#### Problema de apertura
Demuestra que \(1 + 2 + \dots + n = \frac{n(n+1)}{2}\).

#### Marco teórico y modelo mental
La inducción demuestra una afirmación infinita en dos pasos: pruebas que vale en el primer peldaño (caso base) y que si vale en \(k\), necesariamente vale en \(k+1\).

**Ficha conceptual (las 5 preguntas clave para Inducción matemática y demostración de invariantes):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Inducción matemática y demostración de invariantes · Aplicación · 2 h

La inducción demuestra una afirmación infinita en dos pasos: pruebas que vale en el primer peldaño (caso base) y que si vale en \(k\), necesariamente vale en \(k+1\).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1 (Base \(n=1\)):** \(1 = 1(2)/2 = 1\). **Paso 2 (Paso):** Suma \(n+1\) a \(\frac{n(n+1)}{2}\) obteniendo \(\frac{(n+1)(n+2)}{2}\).

#### Práctica guiada (predice antes de desplegar)
¿Qué ocurre si omites el caso base en una inducción?

<details>
<summary>Comprobar predicción</summary>

Puedes «demostrar» afirmaciones falsas como \(n = n+1\) porque el paso inductivo nunca arranca desde una verdad.

</details>

#### Detecta el error
Un alumno asume lo que quiere demostrar dentro del caso base.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Inducción matemática y demostración de invariantes** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Inducción matemática y demostración de invariantes** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Puedes «demostrar» afirmaciones falsas como \(n = n+1\) porque el paso inductivo nunca arranca desde una verdad.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno asume lo que quiere demostrar dentro del caso base.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno asume lo que quiere demostrar dentro del caso base. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Inducción matemática y demostración de invariantes** y aplica la regla correcta.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Inducción matemática y demostración de invariantes** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Inducción matemática y demostración de invariantes** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
