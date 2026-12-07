# Módulo 7: Transformada inversa de Laplace

**Vienes de:** [Señales y Sistemas, módulo 6](/curso/senales-sistemas/6).
**Necesitas:** Fracciones parciales ([Cálculo, módulo 8](/curso/calculo/8)).
**Al terminar podrás:**
- Invertir funciones racionales \(F(s)\) con polos reales distintos, repetidos y complejos conjugados.
- Usar el método de cubrimiento y completar el cuadrado con precisión.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Cómo invertir polos complejos sin memorizar tablas gigantes
Cuando queda un factor cuadrático irreducible \(s^2 + bs + c\) en el denominador:
1. **Completa el cuadrado:** \((s + \alpha)^2 + \omega_d^2\), donde \(\alpha = b/2\) y \(\omega_d = \sqrt{c - \alpha^2}\).
2. **Reescribe el numerador en función de \((s + \alpha)\):** si tienes \(Ms + N\), escribe \(M(s + \alpha) + (N - M\alpha)\).
3. **Separa en dos fracciones:**
   - \(M\dfrac{s + \alpha}{(s + \alpha)^2 + \omega_d^2} \longleftrightarrow M e^{-\alpha t}\cos(\omega_d t)\,u(t)\)
   - \(\dfrac{N - M\alpha}{\omega_d}\cdot\dfrac{\omega_d}{(s + \alpha)^2 + \omega_d^2} \longleftrightarrow \dfrac{N - M\alpha}{\omega_d} e^{-\alpha t}\operatorname{sen}(\omega_d t)\,u(t)\)

#### Marco teórico y modelo mental
Una señal representa la evolución de una magnitud física y un sistema LTI se caracteriza por completo mediante su **respuesta al impulso** \(h(t)\) en el tiempo (convolución) o su **función de transferencia / respuesta en frecuencia** \(H(s), H(j\omega)\) en el dominio transformado, donde las ecuaciones diferenciales se vuelven productos algebraicos. En este módulo aplicas exactamente ese principio al trabajar con **Transformada inversa de Laplace**.

**Ficha conceptual (las 5 preguntas clave para Transformada inversa de Laplace):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Representación de señales y sistemas LTI en el tiempo (convolución) y en frecuencia/Laplace/Z. |
| **Para qué sirve** | Predecir la salida de cualquier sistema lineal y convertir ecuaciones diferenciales en álgebra. |
| **De dónde sale** | De la superposición de impulsos desplazados (convolución) y autofunciones exponenciales \(e^{st}\). |
| **Por qué se aplica aquí** | Porque es la base matemática directa de filtros, comunicaciones y Control 1–2. |
| **Cómo se comprueba** | Comprobando la Región de Convergencia (ROC), polos en \(\operatorname{Re}(s)<0\) y estabilidad BIBO. |


### Tema 1: Fracciones parciales para Laplace inversa · Aplicación · 45 min

**Fundamento teórico:** Al invertir \(X(s)\) mediante fracciones parciales en Señales y Sistemas, un mismo término algebraico \(\frac{A}{s-p}\) puede corresponder a una exponencial derecha causal \(Ae^{pt}u(t)\) o a una izquierda anticausal \(-Ae^{pt}u(-t)\). La **Región de Convergencia (ROC)** es quien decide el signo y el soporte temporal: derecha del polo indica causalidad; incluir el eje \(j\omega\) indica estabilidad.

#### Problema de apertura
Ya despejaste \(Y(s)\) en Laplace; ahora necesitas volver al tiempo \(y(t)\) cuando hay polos repetidos o complejos.

Para volver de \(F(s)\) al tiempo \(f(t) = \mathcal{L}^{-1}\{F(s)\}\), descomponemos \(F(s)\) en fracciones simples cuyas inversas ya conocemos:
1. **Polos reales distintos:** \(\frac{A}{s+a} \leftrightarrow A e^{-at} u(t)\), hallando \(A\) por **cubrimiento** ([Cálculo, módulo 8](/curso/calculo/8)).
2. **Polos repetidos:** \(\frac{B}{(s+a)^2} \leftrightarrow B t e^{-at} u(t)\) (por desplazamiento en \(s\) de \(1/s^2\)).
3. **Polos complejos conjugados:** completamos el cuadrado en el denominador como \((s+\alpha)^2 + \omega_d^2\) y separamos el numerador en múltiplo de \((s+\alpha)\) (coseno amortiguado) más constante (seno amortiguado).

![Polos en el plano s](/content/figures/senales/s07-plano-s.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Fracciones parciales para Laplace inversa)

- **Paso 1 — Caracteriza soporte temporal y linealidad/invariancia:** Para **Fracciones parciales para Laplace inversa**, escribe primero la expresión analítica por tramos con escalones \(u(t)\) o verifica si la señal es de energía/potencia y causal.
- **Paso 2 — Aplica la integral o transformada correspondiente:** Evalúa los límites de integración con cuidado (especialmente cuando intervienen \(\delta(t)\) o regiones de convergencia) y simplifica términos algebraicos.
- **Paso 3 — Interpreta física y espectralmente:** Verifica valores extremos (\(t=0\), \(t\to\infty\), \(\omega=0\)) y estabilidad BIBO.

*Ejemplo ilustrativo:* Al analizar \(x(t) = 2e^{-3t}u(t)\) en el contexto de **Fracciones parciales para Laplace inversa**, el escalón fija el límite inferior en \(t=0\), la parte exponencial garantiza convergencia para \(t\to\infty\) (polo en \(s=-3 < 0\)) y la evaluación directa produce un resultado finito verificable.

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Polos reales distintos](/content/figures/senales/senales-sistemas-m7-fig2-704.svg)

Halla \(f(t) = \mathcal{L}^{-1}\!\left\{\dfrac{6s + 14}{(s + 1)(s + 3)}\right\}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla \(f(t) = \mathcal{L}^{-1}\!\left\{\dfrac{6s + 14}{(s + 1)(s + 3)}\right\}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** Cubrimiento: \(A = \frac{8}{2} = 4\), \(B = \frac{-4}{-2} = 2\). **Respuesta:** \(\mathbf{(4e^{-t} + 2e^{-3t})u(t)}\).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Polos complejos completando cuadrado](/content/figures/senales/senales-sistemas-m7-fig3-704.svg)

Halla \(f(t) = \mathcal{L}^{-1}\!\left\{\dfrac{2s + 8}{s^2 + 4s + 13}\right\}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Halla \(f(t) = \mathcal{L}^{-1}\!\left\{\dfrac{2s + 8}{s^2 + 4s + 13}\right\}\).
- **Regla aplicada y por qué:** Convolución LTI, Transformada de Laplace/Fourier/Z y su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** Denominador \((s+2)^2 + 3^2\). Numerador \(2(s+2) + 4 = 2(s+2) + \frac{4}{3}(3)\).
**Respuesta:** \(\mathbf{e^{-2t}\left(2\cos 3t + \frac{4}{3}\operatorname{sen} 3t\right)u(t)}\).
- **Comprobación:** Verifica polos en Re(s)<0 (o |z|<1) para estabilidad BIBO.

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Polo repetido](/content/figures/senales/senales-sistemas-m7-fig4-704.svg)

Halla \(f(t) = \mathcal{L}^{-1}\!\left\{\dfrac{s + 5}{(s + 2)^2}\right\}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla \(f(t) = \mathcal{L}^{-1}\!\left\{\dfrac{s + 5}{(s + 2)^2}\right\}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** Escribimos \(\frac{(s+2) + 3}{(s+2)^2} = \frac{1}{s+2} + \frac{3}{(s+2)^2}\). **Respuesta:** \(\mathbf{(1 + 3t)e^{-2t}u(t)}\).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Fracción impropia](/content/figures/senales/senales-sistemas-m7-fig5-704.svg)

Halla \(\mathcal{L}^{-1}\!\left\{\dfrac{s + 3}{s + 1}\right\}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla \(\mathcal{L}^{-1}\!\left\{\dfrac{s + 3}{s + 1}\right\}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** Dividiendo: \(1 + \frac{2}{s+1} \implies \mathbf{\delta(t) + 2e^{-t}u(t)}\).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Tres polos (uno en el origen)](/content/figures/senales/senales-sistemas-m7-fig6-704.svg)

Halla \(\mathcal{L}^{-1}\!\left\{\dfrac{10}{s(s^2 + 2s + 5)}\right\}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Halla \(\mathcal{L}^{-1}\!\left\{\dfrac{10}{s(s^2 + 2s + 5)}\right\}\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\(\frac{10}{s(s^2+2s+5)} = \frac{A}{s} + \frac{Bs + C}{(s+1)^2 + 2^2}\). \(A = 2\). Igualando: \(2(s^2+2s+5) + s(Bs+C) = 10 \implies B=-2, C=-4\).\nLuego \(\frac{2}{s} - \frac{2(s+1) + 2}{(s+1)^2+2^2} \implies \mathbf{\bigl[2 - e^{-t}(2\cos 2t + \operatorname{sen} 2t)\bigr]u(t)}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice qué forma temporal produce un polo complejo en \(s = -2 \pm j3\).

<details>
<summary>Comprobar predicción</summary>

\(e^{-2t}(A\cos 3t + B\operatorname{sen} 3t)\).

</details>

#### Detecta el error
Un alumno invirtió \(\frac{1}{(s+2)^2}\) como \(e^{-2t}\). Corrige con el factor \(t e^{-2t}\).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 6](/curso/senales-sistemas/6).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 8](/curso/senales-sistemas/8).

## Resumen de fórmulas
\(\frac{1}{(s+a)^n} \leftrightarrow \frac{t^{n-1}}{(n-1)!}e^{-at}u(t)\).

## Bibliografía
- Ogata, K. *Ingeniería de control moderna*, Pearson, Cap. 2.3.