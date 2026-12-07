# Módulo 9: Polos dominantes, polos adicionales y ceros

Un sistema de tercer orden no siempre necesita análisis de tercer orden. Aquí aprendes cuándo se puede aproximar por un segundo orden y cómo un polo o un cero cambian la respuesta.

**Objetivo:** Evaluar cuándo un par de polos complejos es dominante y predecir cualitativamente cómo un polo o cero adicional altera el sobreimpulso y la rapidez.

#### Problema de apertura
Agregaste un compensador que introduce un cero cerca del origen o un tercer polo en \(s = -15\) frente a tus polos dominantes en \(-1 \pm j2\). ¿Cuál de los dos elementos puede disparar el sobreimpulso aunque \(\zeta\) no haya cambiado?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Polos dominantes, polos adicionales y ceros**.

**Ficha conceptual (las 5 preguntas clave para Polos dominantes, polos adicionales y ceros):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Polos dominantes

En la descomposición en fracciones parciales, cada polo aporta un término \(A_i e^{s_i t}\). El que decae más lento domina la respuesta.

**Criterio práctico.** Un polo \(s_1\) domina sobre \(s_2\) si su parte real es al menos 5 veces menor en magnitud:

\[
\begin{aligned}
\frac{|\operatorname{Re}(s_2)|}{|\operatorname{Re}(s_1)|} \ge 5
\end{aligned}
\]

Entonces \(e^{\operatorname{Re}(s_2)t}\) se extingue mucho antes y el sistema se aproxima por el polo dominante.

**Por qué 5 y no 2.** Con una relación de 5, el término rápido decae a \(e^{-5}=0.0067\) cuando el lento aún vale \(e^{-1}=0.368\): aporta menos del 2%. Con relación 2, todavía pesa.

**Ejemplo resuelto.** \(G(s)=\dfrac{100}{(s+10)(s^2+2s+100)}\). Los polos del segundo orden están en \(-1\pm j9.95\); el polo adicional, en \(-10\). Relación \(10/1=10\): el polo de \(-10\) es no dominante.

Aproximación:

\[
\begin{aligned}
G(s) &\approx \frac{100}{10(s^2+2s+100)} = \frac{10}{s^2+2s+100}
\end{aligned}
\]

El factor 10 sale de evaluar el polo adicional en \(s=0\): \((0+10)=10\). La ganancia de continua se conserva.

![Polos dominantes y polo adicional en el plano \(s\)](/content/figures/control-1/polos-dominantes.svg)

#### Ejercicio 1 (Nivel 1 · Básico)

¿Se puede aproximar \(G(s)=\dfrac{20}{(s+2)(s^2+4s+20)}\) por su segundo orden?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Se puede aproximar \(G(s)=\dfrac{20}{(s+2)(s^2+4s+20)}\) por su segundo orden? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** Los polos del segundo orden tienen parte real \(-2\), igual que el polo adicional. La relación es 1: el polo adicional no es despreciable. La aproximación fallaría.
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)

Aproxima \(G(s)=\dfrac{50}{(s+20)(s^2+2s+50)}\) y calcula \(M_p\) del modelo reducido.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aproxima \(G(s)=\dfrac{50}{(s+20)(s^2+2s+50)}\) y calcula \(M_p\) del modelo reducido. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** Relación \(20/1=20\): se desprecia el polo de \(-20\).
- **Paso 2 · Despeje y cálculo:** \[
- **Paso 3 · Despeje y cálculo:** \begin{aligned}
- **Paso 4 · Resultado final:** G(s) &\approx \frac{50}{20(s^2+2s+50)} = \frac{2.5}{s^2+2s+50} \\ \omega_n &= \sqrt{50}=7.071, \qquad \zeta=\frac{2}{2(7.071)}=0.141 \\ M_p &= e^{-\pi(0.141)/\sqrt{0.98}} = e^{-0.447}=0.639=63.9\% \end{aligned} \]
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

### Tema 2: Efecto de un polo adicional

Un polo adicional en \(-p\) agrega una exponencial rápida y **reduce** el sobrepico, porque suaviza el arranque. Su efecto es notable si \(p\) no está mucho más a la izquierda que los polos dominantes.

**Regla de ingeniería.** Si \(p\ge 5|\operatorname{Re}(s_{\text{dom}})|\), el polo se ignora. Si está entre 2 y 5 veces, se nota pero se puede corregir. Si está cerca, hay que analizar el sistema completo.

**Ejemplo resuelto.** Compara el sobrepico de \(G_2=\dfrac{100}{s^2+2s+100}\) con \(G_3=\dfrac{100\cdot10}{(s+10)(s^2+2s+100)}\).

Para \(G_2\): \(\zeta=0.1\), \(M_p=e^{-\pi(0.1)/\sqrt{0.99}}=e^{-0.3157}=72.9\%\).

Para \(G_3\), el polo en \(-10\) reduce el sobrepico real a aproximadamente \(48\%\). No se calcula con la fórmula de segundo orden: se simula o se obtiene la respuesta completa.

#### Ejercicio 3 (Nivel 2 · Aplicación)

¿Qué pasa con el sobrepico si el polo adicional se mueve de \(-10\) a \(-2\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué pasa con el sobrepico si el polo adicional se mueve de \(-10\) a \(-2\)? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La dinámica de un sistema LTI está gobernada por los polos de su función de transferencia en lazo cerrado: la parte real \(-\sigma\) fija la rapidez de decaimiento (\(t_s \approx 4/\sigma\)) y la parte imaginaria \(\omega_d\) fija la oscilación. Todos los polos deben tener \(\operatorname{Re}(s) < 0\) para estabilidad.
- **Paso 1 · Planteamiento:** Al acercarse a los polos dominantes, el polo adicional pesa más y reduce aún más el sobrepico, pero también hace más lenta la respuesta.
- **Paso 2 · Despeje y cálculo:** Ya no se puede aproximar por segundo orden.
- **Comprobación:** Comprueba que los coeficientes del polinomio característico sean positivos y que los polos queden en el semiplano izquierdo.

</details>

### Tema 3: Efecto de un cero

Un cero en \(-z\) agrega un término derivativo en la respuesta: adelanta y **aumenta** el sobrepico si está cerca del origen.

Forma normalizada con ganancia de continua 1:

\[
\begin{aligned}
G(s) &= \frac{s+z}{z}\cdot\frac{\omega_n^2}{s^2+2\zeta\omega_n s+\omega_n^2}
\end{aligned}
\]

**Por qué aumenta el sobrepico.** El cero aporta \((s+z)/z=1+s/z\): una componente proporcional a la derivada. La derivada de la salida es máxima justo antes del pico, así que el cero refuerza el pico.

**Cero de fase no mínima.** Un cero en el semiplano derecho (\(s=+z\)) produce una respuesta inversa al inicio: la salida primero va en dirección contraria y luego corrige. Es el comportamiento de sistemas con retardo o de algunos procesos térmicos y de nivel.

\[
\begin{aligned}
G_{\text{RHP}}(s) &= \frac{-s+z}{z}\cdot\frac{\omega_n^2}{s^2+2\zeta\omega_n s+\omega_n^2}
\end{aligned}
\]

Ese cero no se puede cancelar con un polo inestable sin perder estabilidad interna; limita la ganancia alcanzable.

![Efecto de un cero en la respuesta al escalón](/content/figures/control-1/efecto-cero.svg)

**Ejemplo resuelto.** \(G(s)=\dfrac{s+1}{1}\cdot\dfrac{100}{s^2+2s+100}\). El cero en \(-1\) está muy cerca del origen comparado con \(\omega_n=10\): el sobrepico supera ampliamente el \(72.9\%\) del segundo orden sin cero.

#### Ejercicio 4 (Nivel 2 · Aplicación)

¿Qué cero produce subrespuesta inicial: \(s+2\) o \(s-2\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué cero produce subrespuesta inicial: \(s+2\) o \(s-2\)? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La manipulación algebraica y trigonométrica exige respetar la prioridad de operaciones, las leyes de exponentes/logaritmos y las identidades en el círculo unitario (\(\operatorname{sen}^2\theta + \cos^2\theta = 1\)), cuidando el cuadrante al pasar a forma polar.
- **Paso 1 · Planteamiento:** El cero \(s-2\) está en el semiplano derecho (\(s=+2\)): es de fase no mínima y produce subrespuesta inicial.
- **Paso 2 · Despeje y cálculo:** El cero \(s+2\), en el semiplano izquierdo, adelanta sin invertir el sentido inicial.
- **Comprobación:** Sustituye el valor obtenido en la expresión o ecuación original para confirmar la igualdad numérica.

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Un sistema tiene \(G(s)=\dfrac{10(s+5)}{(s+1)(s+10)}\). Identifica polos, ceros y decide si el polo de \(-10\) es dominante.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Un sistema tiene \(G(s)=\dfrac{10(s+5)}{(s+1)(s+10)}\). Identifica polos, ceros y decide si el polo de \(-10\) es dominante.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Polos en \(-1\) y \(-10\); cero en \(-5\). El polo dominante es \(-1\). El polo de \(-10\) está 10 veces más a la izquierda: es no dominante para la dinámica lenta, pero el cero de \(-5\) está entre ambos y sí modifica la respuesta. La aproximación por primer orden con el polo \(-1\) es válida solo en régimen muy lento.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 5; Nise, *Sistemas de control moderno*, Cap. 4.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 12](/curso/control-1/12) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 14](/curso/control-1/14).
