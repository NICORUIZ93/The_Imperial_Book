# Módulo 0: Señales: clasificación, energía y potencia

**Vienes de:** [Circuitos y Electrónica, módulo 26](/curso/circuitos-electronica/26) — ya analizas circuitos en tiempo y frecuencia.
**Necesitas:** Integrales impropias ([Cálculo, módulo 9](/curso/calculo/9)) y RMS ([Circuitos, módulo 16](/curso/circuitos-electronica/16)).
**Al terminar podrás:**
- Distinguir señales continuas, discretas, periódicas, pares e impares.
- Calcular energía \(E\) y potencia media \(P\) de señales continuas y discretas.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

### Tema 1: Qué es una señal: continua, discreta, analógica y digital · Básico · 25 min

#### Problema de apertura
¿Cómo mides el tamaño de una señal que se extingue con el tiempo frente a una señal periódica que dura para siempre?

Una **señal** es una función que transporta información sobre un fenómeno físico: en tiempo continuo \(x(t)\) está definida para todo \(t \in \mathbb{R}\); en tiempo discreto \(x[n]\) solo existe en instantes enteros \(n \in \mathbb{Z}\).

![Señal continua y señal discreta](/content/figures/senales/s00-continua-discreta.svg)

### Tema 2: Señales periódicas, pares e impares · Básico · 20 min

Una señal es **periódica** de periodo fundamental \(T > 0\) si \(x(t + T) = x(t)\) para todo \(t\). Toda señal se descompone en parte **par** (\(x_p(-t) = x_p(t)\)) e **impar** (\(x_i(-t) = -x_i(t)\)):

\[
\boxed{\,x_p(t) = \frac{x(t) + x(-t)}{2}, \qquad x_i(t) = \frac{x(t) - x(-t)}{2}\,}
\]

### Tema 3: Energía y potencia de una señal · Básico · 30 min

Tomando una resistencia unitaria \(R = 1\,\Omega\), la potencia instantánea es \(\lvert x(t)\rvert^2\). Integrando en todo el tiempo obtenemos la **energía total** \(E\), y promediando en un intervalo grande la **potencia media** \(P\):

\[
\boxed{\,E = \int_{-\infty}^\infty \lvert x(t)\rvert^2\,dt, \qquad P = \lim_{T\to\infty}\frac{1}{T}\int_{-T/2}^{T/2} \lvert x(t)\rvert^2\,dt\,}
\]

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Energía de exponencial causal](/content/figures/senales/s00-continua-discreta.svg)

Calcula la energía total de \(x(t) = 4 e^{-2t} u(t)\) (donde \(u(t)=1\) para \(t \ge 0\) y \(0\) antes).

<details>
<summary>Ver solución paso a paso</summary>

\[E = \int_0^\infty 16 e^{-4t}\,dt = 16\left[-\frac{1}{4}e^{-4t}\right]_0^\infty = \mathbf{4\,\text{J}}\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Potencia media de senoide](/content/figures/senales/s00-continua-discreta.svg)

Calcula la potencia media de \(x(t) = 10\cos(50t + 30^\circ)\).

<details>
<summary>Ver solución paso a paso</summary>

En un periodo, el promedio de \(\cos^2\) es \(1/2\): \(P = \frac{10^2}{2} = \mathbf{50\,\text{W}}\).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Descomposición par/impar](/content/figures/senales/s00-continua-discreta.svg)

Halla la parte par e impar de \(x(t) = e^{-t} u(t)\) para \(t \neq 0\).

<details>
<summary>Ver solución paso a paso</summary>

\(x_p(t) = \frac{1}{2}e^{-\lvert t\rvert}\), \(x_i(t) = \frac{1}{2}\operatorname{sgn}(t)e^{-\lvert t\rvert}\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Periodo fundamental de suma de senoides](/content/figures/senales/s00-continua-discreta.svg)

Halla el periodo fundamental de \(x(t) = \cos(2\pi t) + \operatorname{sen}(3\pi t)\).

<details>
<summary>Ver solución paso a paso</summary>

\(T_1 = 1\,\text{s}\), \(T_2 = 2/3\,\text{s}\). El mínimo común múltiplo es \(T = \mathbf{2\,\text{s}}\).

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Energía de señal discreta](/content/figures/senales/s00-continua-discreta.svg)

Calcula la energía de \(x[n] = (0.5)^n u[n]\).

<details>
<summary>Ver solución paso a paso</summary>

Serie geométrica ([Cálculo, módulo 10](/curso/calculo/10)): \(E = \sum_{n=0}^\infty (0.25)^n = \frac{1}{1 - 0.25} = \mathbf{\frac{4}{3}}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice si una senoide infinita tiene energía finita o infinita.

<details>
<summary>Comprobar predicción</summary>

Energía infinita, pero potencia media finita (\(A^2/2\)).

</details>

#### Detecta el error
Un compañero calculó la energía de \(u(t)\) integrando solo de \(0\) a \(1\). Explica por qué el escalón es señal de potencia, no de energía.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa el inicio de esta unidad.
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 1](/curso/senales-sistemas/1).

## Resumen de fórmulas
\(E = \int_{-\infty}^\infty \lvert x(t)\rvert^2\,dt\), \(P = \lim_{T\to\infty}\frac{1}{T}\int_{-T/2}^{T/2}\lvert x(t)\rvert^2\,dt\).

## Bibliografía
- Oppenheim, A. *Señales y sistemas*, Pearson, Cap. 1.
