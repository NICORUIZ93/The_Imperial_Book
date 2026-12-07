# Módulo 4: Espacio de estados continuo y discreto (A, B, C, D)

**Objetivo:** Variables de estado, forma canónica controlable y relación con \(G(s) = C(sI-A)^{-1}B + D\).

#### Problema de apertura
Convierte \(\ddot{y} + 5\dot{y} + 6y = u\) a matrices de estado.

#### Marco teórico y modelo mental
Mientras \(G(s)\) solo ve entrada-salida con condiciones iniciales nulas, el espacio de estados \(\dot{\mathbf{x}} = A\mathbf{x} + B\mathbf{u},\; \mathbf{y} = C\mathbf{x} + D\mathbf{u}\) captura toda la energía y estados internos (incluso MIMO).

**Ficha conceptual (las 5 preguntas clave para Espacio de estados continuo y discreto (A, B, C, D)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Control en tiempo discreto (plano \(z\)) y control moderno en espacio de estados (LQR, observadores, Kalman). |
| **Para qué sirve** | Implementar controladores reales en microcontroladores y controlar sistemas MIMO con estados no medidos. |
| **De dónde sale** | Del muestreo ZOH (\(z = e^{sT_s}\)) y el álgebra lineal de matrices de estado \((A,B,C,D)\). |
| **Por qué se aplica aquí** | Porque los controladores actuales corren en firmware digital y muchas variables internas se estiman. |
| **Cómo se comprueba** | Comprobando polos dentro de \(|z|<1\), rango completo de controlabilidad/observabilidad y simulación con ruido. |


### Tema 1: Espacio de estados continuo y discreto (A, B, C, D) · Aplicación · 2,5 h

Mientras \(G(s)\) solo ve entrada-salida con condiciones iniciales nulas, el espacio de estados \(\dot{\mathbf{x}} = A\mathbf{x} + B\mathbf{u},\; \mathbf{y} = C\mathbf{x} + D\mathbf{u}\) captura toda la energía y estados internos (incluso MIMO).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Define \(x_1 = y,\; x_2 = \dot{y}\). **Paso 2:** \(\dot{x}_1 = x_2\), \(\dot{x}_2 = -6x_1 - 5x_2 + u\). **Resultado:** \(A = \begin{pmatrix}0 & 1\\ -6 & -5\end{pmatrix},\; B = \begin{pmatrix}0\\ 1\end{pmatrix},\; C = \begin{pmatrix}1 & 0\end{pmatrix}\).

#### Práctica guiada (predice antes de desplegar)
¿Qué polinomio determinan los autovalores de la matriz \(A\)?

<details>
<summary>Comprobar predicción</summary>

Exactamente los **polos** de la función de transferencia del sistema.

</details>

#### Detecta el error
Un estudiante calcula \(G(s)\) usando \((sI + A)^{-1}\) en vez de \((sI - A)^{-1}\).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Resuelve el caso planteado en *Práctica guiada* para **Espacio de estados continuo y discreto (A, B, C, D)**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso planteado en *Práctica guiada* para **Espacio de estados continuo y discreto (A, B, C, D)**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Mapeo al círculo unitario \(|z|<1\), ecuaciones en diferencias o matrices de estado \((A,B,C,D)\).
- **Desarrollo paso a paso:** Exactamente los **polos** de la función de transferencia del sistema.
- **Comprobación:** Verifica autovalores estables y dimensiones consistentes de matrices.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Espacio de estados continuo y discreto (A, B, C, D)** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Espacio de estados continuo y discreto (A, B, C, D)** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
