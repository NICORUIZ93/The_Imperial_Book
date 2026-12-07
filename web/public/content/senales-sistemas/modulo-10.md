# Módulo 10: Transformada de Fourier

**Vienes de:** [Señales y Sistemas, módulo 9](/curso/senales-sistemas/9).
**Necesitas:** Series de Fourier ([Módulo 9](/curso/senales-sistemas/9)) y Laplace ([Módulo 5](/curso/senales-sistemas/5)).
**Al terminar podrás:**
- Definir la Transformada de Fourier continua y calcular espectros de señales aperiódicas.
- Conectar la Transformada de Fourier con Laplace evaluando en \(s = j\omega\).

### Tema 1: Del tiempo al espectro y relación s = jω · Integración · 35 min

Cuando el periodo \(T \to \infty\), las líneas discretas del espectro se juntan en un espectro continuo \(X(j\omega)\):

\[
\boxed{\,X(j\omega) = \int_{-\infty}^{\infty} x(t)\,e^{-j\omega t}\,dt, \qquad x(t) = \frac{1}{2\pi}\int_{-\infty}^{\infty} X(j\omega)\,e^{j\omega t}\,d\omega\,}
\]

Si \(x(t)\) es causal y estable, evaluando su Transformada de Laplace \(X(s)\) sobre el eje imaginario \(s = j\omega\) obtenemos directamente su Transformada de Fourier \(X(j\omega)\). Además, la **convolución en el tiempo se vuelve multiplicación en frecuencia**: \(Y(j\omega) = H(j\omega)X(j\omega)\).

![Convolución y respuesta en frecuencia](/content/figures/senales/s03-convolucion.svg)

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Fourier de exponencial causal](/content/figures/senales/s03-convolucion.svg)

Calcula la Transformada de Fourier de \(x(t) = e^{-3t}u(t)\) y su magnitud en \(\omega = 3\,\text{rad/s}\).

<details>
<summary>Ver solución paso a paso</summary>

\(X(j\omega) = \mathbf{\frac{1}{3 + j\omega}}\). En \(\omega=3\): \(\lvert X(j3)\rvert = \frac{1}{\sqrt{18}} = \mathbf{0.2357}\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Fourier del pulso rectangular](/content/figures/senales/s03-convolucion.svg)

Calcula \(X(j\omega)\) para el pulso \(x(t) = 1\) en \([-1, 1]\) y \(0\) fuera.

<details>
<summary>Ver solución paso a paso</summary>

\[X(j\omega) = \int_{-1}^1 e^{-j\omega t}\,dt = \frac{e^{j\omega} - e^{-j\omega}}{j\omega} = \mathbf{\frac{2\operatorname{sen}\omega}{\omega}}\]

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Teorema de Parseval (energía espectral)](/content/figures/senales/s03-convolucion.svg)

Calcula la energía de \(x(t) = e^{-2t}u(t)\) en el tiempo y confirma que coincide con \(\frac{1}{2\pi}\int_{-\infty}^\infty \frac{d\omega}{4 + \omega^2}\).

<details>
<summary>Ver solución paso a paso</summary>

En tiempo: \(E = \int_0^\infty e^{-4t}dt = \mathbf{1/4}\). En frecuencia: \(\frac{1}{2\pi}\left[\frac{1}{2}\arctan(\omega/2)\right]_{-\infty}^\infty = \frac{\pi/2}{2\pi} = \mathbf{1/4}\).

</details>

#### Ejercicio 4 (Nivel 3 · Examen)

![Filtrado ideal en frecuencia](/content/figures/senales/s03-convolucion.svg)

Una señal \(x(t) = 4 + 6\cos(10t) + 2\cos(500t)\) pasa por un filtro pasa-bajas ideal de corte \(\omega_c = 100\,\text{rad/s}\) y ganancia 1. Escribe la salida \(y(t)\).

<details>
<summary>Ver solución paso a paso</summary>

Solo pasan frecuencias \(\le 100\,\text{rad/s}\): \(\mathbf{y(t) = 4 + 6\cos(10t)}\).

</details>

## Resumen de fórmulas
\(X(j\omega) = \int_{-\infty}^\infty x(t)e^{-j\omega t}dt\); \(Y(j\omega) = H(j\omega)X(j\omega)\).

## Bibliografía
- Oppenheim, A. *Señales y sistemas*, Pearson, Cap. 4.
