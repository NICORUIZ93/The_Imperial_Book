# Módulo 4: Distribuciones clave: Binomial, Poisson, Exponencial y Normal

**Objetivo:** Modelado de éxitos (Binomial), conteo de llegadas (Poisson), tiempos entre fallos (Exponencial) y errores de medida (Normal).

#### Problema de apertura
Llegan en promedio \(\lambda = 3\) errores 5xx por minuto. ¿Cuál es la probabilidad de tener 0 errores en un minuto?

#### Marco teórico y modelo mental
Cada fenómeno físico tiene su distribución natural: Binomial cuenta éxitos en \(n\) intentos; Poisson cuenta eventos en intervalos de tiempo a tasa \(\lambda\); Exponencial mide el tiempo de espera entre llegadas de Poisson; Normal surge al sumar muchos efectos independientes.

**Ficha conceptual (las 5 preguntas clave para Distribuciones clave: Binomial, Poisson, Exponencial y Normal):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de modelos probabilísticos, distribuciones e inferencia estadística centrada en **Distribuciones clave: Binomial, Poisson, Exponencial y Normal**. |
| **Para qué sirve** | Para cuantificar incertidumbre, ruido en señales y confiabilidad de sistemas dentro del flujo de Distribuciones clave: Binomial, Poisson, Exponencial y Normal. |
| **De dónde sale** | Surge de los axiomas de Kolmogorov y el teorema de Bayes. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Distribuciones clave: Binomial, Poisson, Exponencial y Normal** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica probabilidades en [0,1] y suma/integral unitaria. |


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

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Distribuciones clave: Binomial, Poisson, Exponencial y Normal** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** El cálculo diferencial e integral modela tasas de cambio instantáneas y acumulación continua. Para resolver límites indeterminados se factoriza o aplica L'Hôpital; en integrales se busca una antiderivada por sustitución o partes; en EDOs se separa o usa ecuación característica.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Alrededor del **95.4 %** (regla empírica 68–95–99.7).
- **Comprobación:** Deriva la antiderivada hallada o sustituye la función solución en la EDO original para verificar la identidad.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno usa Binomial asumiendo probabilidad fija \(p\) en muestreos sin reemplazo sobre poblaciones muy pequeñas.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno usa Binomial asumiendo probabilidad fija \(p\) en muestreos sin reemplazo sobre poblaciones muy pequeñas. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Distribuciones clave: Binomial, Poisson, Exponencial y Normal** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Distribuciones clave: Binomial, Poisson, Exponencial y Normal** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Distribuciones clave: Binomial, Poisson, Exponencial y Normal** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
