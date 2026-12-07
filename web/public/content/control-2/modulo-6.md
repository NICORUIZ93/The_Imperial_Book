# Módulo 6: Controlabilidad, observabilidad y ubicación de polos (Ackermann)

**Objetivo:** Criterio de Kalman \(\mathcal{C}, \mathcal{O}\) y diseño de realimentación de estados \(u = -K\mathbf{x}\).

#### Problema de apertura
Para \(A=\begin{pmatrix}0 & 1\\ 0 & -2\end{pmatrix}, B=\begin{pmatrix}0\\ 1\end{pmatrix}\), verifica controlabilidad y halla \(K\) para polos en \(-3, -4\).

#### Marco teórico y modelo mental
Puedes reubicar todos los polos de \((A - BK)\) arbitrariamente si y solo si la matriz de controlabilidad \(\mathcal{C} = [B\; AB\; \dots\; A^{n-1}B]\) tiene rango completo \(n\).

**Ficha conceptual (las 5 preguntas clave para Controlabilidad, observabilidad y ubicación de polos (Ackermann)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Control en tiempo discreto (plano \(z\)) y control moderno en espacio de estados (LQR, observadores, Kalman). |
| **Para qué sirve** | Implementar controladores reales en microcontroladores y controlar sistemas MIMO con estados no medidos. |
| **De dónde sale** | Del muestreo ZOH (\(z = e^{sT_s}\)) y el álgebra lineal de matrices de estado \((A,B,C,D)\). |
| **Por qué se aplica aquí** | Porque los controladores actuales corren en firmware digital y muchas variables internas se estiman. |
| **Cómo se comprueba** | Comprobando polos dentro de \(|z|<1\), rango completo de controlabilidad/observabilidad y simulación con ruido. |


### Tema 1: Controlabilidad, observabilidad y ubicación de polos (Ackermann) · Integración · 2,5 h

Puedes reubicar todos los polos de \((A - BK)\) arbitrariamente si y solo si la matriz de controlabilidad \(\mathcal{C} = [B\; AB\; \dots\; A^{n-1}B]\) tiene rango completo \(n\).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(\mathcal{C} = \begin{pmatrix}0 & 1\\ 1 & -2\end{pmatrix}\), \(\det\mathcal{C} = -1 \neq 0\) (controlable). **Paso 2:** Polinomio deseado \(s^2+7s+12\); polinomio de \(A-BK\) es \(s^2+(2+k_2)s+k_1\). **Resultado:** \(K = [12\;\; 5]\).

#### Práctica guiada (predice antes de desplegar)
¿Si un sistema es no controlable, qué modos no puedes mover con \(u=-K\mathbf{x}\)?

<details>
<summary>Comprobar predicción</summary>

Los autovalores asociados al subespacio no controlable.

</details>

#### Detecta el error
Un diseñador asigna polos extremadamente rápidos (\(s=-200\)) saturando inmediatamente el actuador físico.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Resuelve el caso planteado en *Práctica guiada* para **Controlabilidad, observabilidad y ubicación de polos (Ackermann)**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso planteado en *Práctica guiada* para **Controlabilidad, observabilidad y ubicación de polos (Ackermann)**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Mapeo al círculo unitario \(|z|<1\), ecuaciones en diferencias o matrices de estado \((A,B,C,D)\).
- **Desarrollo paso a paso:** Los autovalores asociados al subespacio no controlable.
- **Comprobación:** Verifica autovalores estables y dimensiones consistentes de matrices.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Controlabilidad, observabilidad y ubicación de polos (Ackermann)** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Controlabilidad, observabilidad y ubicación de polos (Ackermann)** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
