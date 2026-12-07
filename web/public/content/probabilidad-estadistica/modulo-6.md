# Módulo 6: Inferencia, intervalos de confianza y pruebas de hipótesis

**Objetivo:** Teorema Central del Límite, intervalos de confianza, p-valor, error Tipo I/II y pruebas A/B.

#### Problema de apertura
Cambias un algoritmo de caché y la conversión sube de 4.0 % a 4.4 % en 500 usuarios. ¿Es mejora real o azar?

#### Marco teórico y modelo mental
Una prueba A/B decide si una mejora real existe o es puro ruido muestral. El **p-valor** mide qué tan probable sería observar una diferencia igual o mayor suponiendo que la hipótesis nula (sin efecto) es cierta.

**Ficha conceptual (las 5 preguntas clave para Inferencia, intervalos de confianza y pruebas de hipótesis):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Inferencia, intervalos de confianza y pruebas de hipótesis · Experto · 2,5 h

Una prueba A/B decide si una mejora real existe o es puro ruido muestral. El **p-valor** mide qué tan probable sería observar una diferencia igual o mayor suponiendo que la hipótesis nula (sin efecto) es cierta.

#### Procedimiento y ejemplo resuelto paso a paso

Paso 1: plantea \(H_0: p_B = p_A\). Paso 2: calcula el error estándar \(SE = \sqrt{\frac{p(1-p)}{n}}\). Paso 3: construye el intervalo al 95 % (\(\hat{p} \pm 1.96\,SE\)): si incluye la diferencia cero, no hay evidencia suficiente para rechazar \(H_0\).

#### Práctica guiada (predice antes de desplegar)
Si obtienes \(p = 0.02\) con umbral \(\alpha = 0.05\), ¿se rechaza \(H_0\)?

<details>
<summary>Comprobar predicción</summary>

Sí, porque \(0.02 < 0.05\): el resultado es estadísticamente significativo al nivel del 5 %.

</details>

#### Detecta el error
Un analista detiene un test A/B apenas ve \(p < 0.05\) al segundo día (*peeking*). Explica por qué infla falsos positivos.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Inferencia, intervalos de confianza y pruebas de hipótesis** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Inferencia, intervalos de confianza y pruebas de hipótesis** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Sí, porque \(0.02 < 0.05\): el resultado es estadísticamente significativo al nivel del 5 %.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un analista detiene un test A/B apenas ve \(p < 0.05\) al segundo día (*peeking*). Explica por qué infla falsos positivos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un analista detiene un test A/B apenas ve \(p < 0.05\) al segundo día (*peeking*). Explica por qué infla falsos positivos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Inferencia, intervalos de confianza y pruebas de hipótesis** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Inferencia, intervalos de confianza y pruebas de hipótesis** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Inferencia, intervalos de confianza y pruebas de hipótesis** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
