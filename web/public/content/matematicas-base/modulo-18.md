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

- **Regla aplicada y por qué:** Propiedades algebraicas de números reales, exponentes, radicales o complejos.
- **Desarrollo paso a paso:** \(c = \sqrt{12^2 + 5^2} = \mathbf{13\,\text{m}}\), \(\operatorname{sen}\theta = \mathbf{5/13}\), \(\cos\theta = \mathbf{12/13}\).
- **Comprobación:** Sustituye la solución obtenida en la expresión inicial para comprobar la igualdad.

</details>

#### Problema 2 (Intermedio)

Convierte \(135^\circ\) a radianes y calcula la distancia de arco en un rotor de radio \(0.4\,\text{m}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Propiedades algebraicas de números reales, exponentes, radicales o complejos.
- **Desarrollo paso a paso:** \(135^\circ = \frac{3\pi}{4}\,\text{rad}\); \(s = r\theta = 0.4\cdot\frac{3\pi}{4} \approx \mathbf{0.942\,\text{m}}\).
- **Comprobación:** Sustituye la solución obtenida en la expresión inicial para comprobar la igualdad.

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Compara \(v(t) = 12\cos(100t + 15^\circ)\) con \(i(t) = 4\operatorname{sen}(100t - 20^\circ)\): ¿cuál adelanta y por cuántos grados?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Compara \(v(t) = 12\cos(100t + 15^\circ)\) con \(i(t) = 4\operatorname{sen}(100t - 20^\circ)\): ¿cuál adelanta y por cuántos grados?
- **Regla aplicada y por qué:** Propiedades algebraicas de números reales, exponentes o complejos sin omitir signos.
- **Desarrollo paso a paso:** Pasando \(i\) a coseno (\(\operatorname{sen}\alpha = \cos(\alpha - 90^\circ)\)): \(i(t) = 4\cos(100t - 110^\circ)\). Diferencia: \(15^\circ - (-110^\circ) = \mathbf{125^\circ}\) (el voltaje adelanta).
- **Comprobación:** Sustituye la solución en la expresión inicial y verifica la igualdad.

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
