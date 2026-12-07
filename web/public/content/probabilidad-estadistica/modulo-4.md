# Módulo 4: Distribuciones clave: Binomial, Poisson, Exponencial y Normal

**Objetivo:** Modelado de éxitos (Binomial), conteo de llegadas (Poisson), tiempos entre fallos (Exponencial) y errores de medida (Normal).

#### Problema de apertura
Llegan en promedio \(\lambda = 3\) errores 5xx por minuto. ¿Cuál es la probabilidad de tener 0 errores en un minuto?

#### Marco teórico y modelo mental
Cada fenómeno físico tiene su distribución natural: Binomial cuenta éxitos en \(n\) intentos; Poisson cuenta eventos en intervalos de tiempo a tasa \(\lambda\); Exponencial mide el tiempo de espera entre llegadas de Poisson; Normal surge al sumar muchos efectos independientes.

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

- **Regla aplicada y por qué (teoría):** El cálculo diferencial e integral modela tasas de cambio instantáneas y acumulación continua. Para resolver límites indeterminados se factoriza o aplica L'Hôpital; en integrales se busca una antiderivada por sustitución o partes; en EDOs se separa o usa ecuación característica.
- **Paso 1 · Planteamiento y cálculo:** **Resultado:** Alrededor del **95.4 %** (regla empírica 68–95–99.7).
- **Comprobación:** Deriva la antiderivada hallada o sustituye la función solución en la EDO original para verificar la identidad.

</details>

