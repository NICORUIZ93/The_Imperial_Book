# Módulo 4: Distribuciones clave: Binomial, Poisson, Exponencial y Normal

**Objetivo:** Modelado de éxitos (Binomial), conteo de llegadas (Poisson), tiempos entre fallos (Exponencial) y errores de medida (Normal).

#### Problema de apertura
Llegan en promedio \(\lambda = 3\) errores 5xx por minuto. ¿Cuál es la probabilidad de tener 0 errores en un minuto?

#### Marco teórico y modelo mental
Cada fenómeno físico tiene su distribución natural: Binomial cuenta éxitos en \(n\) intentos; Poisson cuenta eventos en intervalos de tiempo a tasa \(\lambda\); Exponencial mide el tiempo de espera entre llegadas de Poisson; Normal surge al sumar muchos efectos independientes.

**Ficha conceptual (las 5 preguntas clave para Distribuciones clave: Binomial, Poisson, Exponencial y Normal):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Distribuciones clave: Binomial, Poisson, Exponencial y Normal · Aplicación · 2,5 h

Cada fenómeno físico tiene su distribución natural: Binomial cuenta éxitos en \(n\) intentos; Poisson cuenta eventos en intervalos de tiempo a tasa \(\lambda\); Exponencial mide el tiempo de espera entre llegadas de Poisson; Normal surge al sumar muchos efectos independientes.

#### Procedimiento y ejemplo resuelto paso a paso

Con modelo de Poisson \(P(K=k) = \frac{\lambda^k e^{-\lambda}}{k!}\): Paso 1: \(\lambda = 3, k = 0\). Paso 2: \(P(K=0) = \frac{3^0 e^{-3}}{0!} = e^{-3} \approx \mathbf{0.0498}\) (\(\approx 5\%\)).

#### Práctica guiada (predice antes de desplegar)
¿En una distribución Normal estándar \(\mathcal{N}(0,1)\), qué porcentaje aproximado cae entre \(-2\sigma\) y \(+2\sigma\)?

<details>
<summary>Comprobar predicción</summary>

Alrededor del **95.4 %** (regla empírica 68–95–99.7).

</details>

#### Detecta el error
Un alumno usa Binomial asumiendo probabilidad fija \(p\) en muestreos sin reemplazo sobre poblaciones muy pequeñas.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Distribuciones clave: Binomial, Poisson, Exponencial y Normal** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Aplica directamente el concepto central de **Distribuciones clave: Binomial, Poisson, Exponencial y Normal** al caso planteado en la práctica guiada y comprueba tus cálcu
- **Regla aplicada y por qué:** Axiomas de probabilidad, Teorema de Bayes, distribución o percentil.
- **Desarrollo paso a paso:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Alrededor del **95.4 %** (regla empírica 68–95–99.7).
- **Comprobación:** Verifica que toda probabilidad esté en [0,1] y la suma total sea 1.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno usa Binomial asumiendo probabilidad fija \(p\) en muestreos sin reemplazo sobre poblaciones muy pequeñas.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno usa Binomial asumiendo probabilidad fija \(p\) en muestreos sin reemplazo sob
- **Regla aplicada y por qué:** Axiomas de probabilidad, Teorema de Bayes, distribución o percentil.
- **Desarrollo paso a paso:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Distribuciones clave: Binomial, Poisson, Exponencial y Normal** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica que toda probabilidad esté en [0,1] y la suma total sea 1.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Distribuciones clave: Binomial, Poisson, Exponencial y Normal** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Distribuciones clave: Binomial, Poisson, Exponencial y Normal** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
