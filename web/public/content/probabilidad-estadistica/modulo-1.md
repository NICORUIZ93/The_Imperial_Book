# Módulo 1: Espacio muestral, conteo y axiomas de probabilidad

**Objetivo:** Espacio muestral \(\Omega\), axiomas de Kolmogórov, complemento y regla de la suma.

#### Problema de apertura
Un sistema falla si cae la base de datos (\(P=0.02\)) o la red (\(P=0.01\)), y ambos coinciden con \(P=0.002\). ¿Cuál es la probabilidad de fallo?

#### Marco teórico y modelo mental
Toda probabilidad cumple tres axiomas: \(0 \le P(A) \le 1\), \(P(\Omega) = 1\) y para eventos mutuamente excluyentes \(P(A\cup B)=P(A)+P(B)\). Si los eventos se traslapan, debes restar la intersección \(P(A\cap B)\).

### Tema 1: Espacio muestral, conteo y axiomas de probabilidad · Fundamentos · 2 h

Toda probabilidad cumple tres axiomas: \(0 \le P(A) \le 1\), \(P(\Omega) = 1\) y para eventos mutuamente excluyentes \(P(A\cup B)=P(A)+P(B)\). Si los eventos se traslapan, debes restar la intersección \(P(A\cap B)\).

![Distribución acampanada y cola de percentiles p95/p99](/content/figures/fundamentos/prob-normal.svg)

#### Procedimiento y ejemplo resuelto paso a paso

Paso 1: aplica regla de la suma: \(P(A\cup B) = P(A) + P(B) - P(A\cap B)\). Paso 2: \(0.02 + 0.01 - 0.002 = \mathbf{0.028}\) (\(2.8\%\)).

#### Práctica guiada (predice antes de desplegar)
Si la probabilidad de éxito de una petición es \(0.995\), ¿cuál es la probabilidad de fallo?

<details>
<summary>Comprobar predicción</summary>

Por complemento: \(1 - 0.995 = 0.005\) (\(0.5\%\)).

</details>

#### Detecta el error
Un alumno calcula \(P(A\cup B) = 0.6 + 0.7 = 1.3\) olvidando restar \(P(A\cap B)\). Explica por qué ninguna probabilidad puede superar 1.

