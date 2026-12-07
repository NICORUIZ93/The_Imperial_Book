# Módulo 18: Radianes, círculo unitario, Pitágoras y senoides

**Vienes de:** [Módulo 10: Ecuación lineal](/curso/matematicas-base/10) y [Módulo 16: Funciones](/curso/matematicas-base/16).

**Objetivo:** Convertirás grados a radianes, demostrarás Pitágoras y leerás amplitud, frecuencia y fase de senoides \(A\operatorname{sen}(\omega t + \phi)\).

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Radianes, círculo unitario, Pitágoras y senoides**.

**Ficha conceptual (las 5 preguntas clave para Radianes, círculo unitario, Pitágoras y senoides):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
Una onda de corriente alterna oscila \(60\) veces por segundo. ¿Por qué en física e ingeniería escribimos \(\operatorname{sen}(120\pi t)\) en radianes en lugar de usar grados?

#### Concepto mínimo
El **radián** mide cuántas veces cabe el radio en el arco (\(\theta = s/r\)): una vuelta completa de circunferencia \(2\pi r\) equivale a \(2\pi\,\text{rad} = 360^\circ\), así que \(\pi\,\text{rad} = 180^\circ\). En el círculo unitario, un punto a ángulo \(\theta\) tiene coordenadas \((\cos\theta, \operatorname{sen}\theta)\).

![Círculo unitario y desfase entre senoides](/content/figures/matematicas-base/m09-senoides-circulo.svg)

#### Formalización y por qué funciona
Por Pitágoras en el círculo de radio \(1\), \(\cos^2\theta + \operatorname{sen}^2\theta = 1\). Para una senoide temporal \(A\operatorname{sen}(\omega t + \phi)\):

\[
\boxed{\,\omega = 2\pi f = \frac{2\pi}{T}, \qquad \cos^2\theta + \operatorname{sen}^2\theta = 1, \qquad \operatorname{sen}^2\theta = \frac{1 - \cos 2\theta}{2}\,}
\]

#### Ejemplo resuelto
Para \(v(t) = 170\operatorname{sen}(120\pi t - 30^\circ)\,\text{V}\): amplitud \(\mathbf{170\,\text{V}}\), \(\omega = \mathbf{120\pi\,\text{rad/s}}\), \(f = \frac{120\pi}{2\pi} = \mathbf{60\,\text{Hz}}\), \(T = \mathbf{16.67\,\text{ms}}\), fase \(\mathbf{-30^\circ}\) (atrasa).

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
**Predice** en el círculo unitario el signo de \(\operatorname{sen}(210^\circ)\) y \(\cos(210^\circ)\) y halla sus valores exactos.

<details>
<summary>Comprobar predicción y desarrollo</summary>

\(210^\circ\) está en el cuadrante III (ambas coordenadas negativas, ángulo de referencia \(30^\circ\)): \(\operatorname{sen}(210^\circ) = \mathbf{-1/2}\), \(\cos(210^\circ) = \mathbf{-\sqrt{3}/2}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

![Radianes, círculo unitario, Pitágoras y senoides - Problema 1](/content/figures/matematicas-base/m08-ex-triangulo.svg)

Halla la hipotenusa \(c\), \(\operatorname{sen}\theta\) y \(\cos\theta\) en la figura.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla la hipotenusa \(c\), \(\operatorname{sen}\theta\) y \(\cos\theta\) en la figura. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** \(c = \sqrt{12^2 + 5^2} = \mathbf{13\,\text{m}}\), \(\operatorname{sen}\theta = \mathbf{5/13}\), \(\cos\theta = \mathbf{12/13}\).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Problema 2 (Intermedio)

Convierte \(135^\circ\) a radianes y calcula la distancia de arco en un rotor de radio \(0.4\,\text{m}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Convierte \(135^\circ\) a radianes y calcula la distancia de arco en un rotor de radio \(0.4\,\text{m}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento y cálculo:** \(135^\circ = \frac{3\pi}{4}\,\text{rad}\); \(s = r\theta = 0.4\cdot\frac{3\pi}{4} \approx \mathbf{0.942\,\text{m}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Compara \(v(t) = 12\cos(100t + 15^\circ)\) con \(i(t) = 4\operatorname{sen}(100t - 20^\circ)\): ¿cuál adelanta y por cuántos grados?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Compara \(v(t) = 12\cos(100t + 15^\circ)\) con \(i(t) = 4\operatorname{sen}(100t - 20^\circ)\): **TE PIDEN:** ¿cuál adelanta y por cuántos grados?
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento:** Pasando \(i\) a coseno (\(\operatorname{sen}\alpha = \cos(\alpha - 90^\circ)\)): \(i(t) = 4\cos(100t - 110^\circ)\).
- **Paso 2 · Despeje y cálculo:** Diferencia: \(15^\circ - (-110^\circ) = \mathbf{125^\circ}\) (el voltaje adelanta).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Detecta el error
Un compañero calculó \(10\cos(60\,\text{rad})\) con su calculadora en modo `DEG` (grados). ¿Por qué da un resultado equivocado?

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Conviertes entre grados y radianes usando \(\pi\,\text{rad} = 180^\circ\).** — *Si fallas:* Repite el Problema 2.
2. **Lees amplitud, \(\omega\), frecuencia y desfase directamente de \(A\operatorname{sen}(\omega t + \phi)\).** — *Si fallas:* Repasa el Ejemplo resuelto.
3. **Pasas de seno a coseno restando \(90^\circ\) antes de comparar fases.** — *Si fallas:* Repite el Problema 3.

#### Puente a la siguiente unidad
En la **Unidad 20** unirás los complejos (U16) con las senoides (U19) mediante la fórmula de Euler.
