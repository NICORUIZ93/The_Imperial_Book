# Módulo 2: Probabilidad condicional, independencia y Teorema de Bayes

**Objetivo:** Probabilidad condicional \(P(A|B)\), independencia y actualización de creencias con Bayes.

#### Problema de apertura
Un detector de intrusiones alerta con 95 % de sensibilidad, pero las intrusiones reales son raras (1 %). Si salta una alerta, ¿cuál es la probabilidad real de ataque?

#### Marco teórico y modelo mental
La información nueva restringe el espacio muestral al evento observado \(B\): \(P(A|B) = \frac{P(A\cap B)}{P(B)}\). El Teorema de Bayes invierte el condicionamiento para diagnosticar causas probables a partir de síntomas o alertas.

### Tema 1: Probabilidad condicional, independencia y Teorema de Bayes · Aplicación · 2,5 h

La información nueva restringe el espacio muestral al evento observado \(B\): \(P(A|B) = \frac{P(A\cap B)}{P(B)}\). El Teorema de Bayes invierte el condicionamiento para diagnosticar causas probables a partir de síntomas o alertas.

#### Procedimiento y ejemplo resuelto paso a paso

Sean \(P(I)=0.01\), \(P(A|I)=0.95\) y falso positivo \(P(A|\neg I)=0.05\). Paso 1: \(P(A) = 0.01(0.95) + 0.99(0.05) = 0.059\). Paso 2: \(P(I|A) = \frac{0.0095}{0.059} \approx \mathbf{16.1\%}\). La mayoría de alertas son falsos positivos por baja tasa base.

#### Práctica guiada (predice antes de desplegar)
¿Cuándo dos eventos \(A\) y \(B\) son independientes?

<details>
<summary>Comprobar predicción</summary>

Cuando \(P(A\cap B) = P(A)\cdot P(B)\), es decir, saber que ocurrió \(B\) no cambia la probabilidad de \(A\).

</details>

#### Detecta el error
Un estudiante confunde \(P(\text{Alerta}|\text{Ataque})\) con \(P(\text{Ataque}|\text{Alerta})\) (falacia del fiscal).

