# Módulo 3: Variables aleatorias, esperanza y varianza

**Objetivo:** Variables aleatorias discretas/continuas, valor esperado \(E[X]\) y varianza \(\operatorname{Var}(X)\).

#### Problema de apertura
Dos rutas de red tienen la misma latencia promedio de 50 ms, pero una tiene desviación estándar de 3 ms y otra de 40 ms. ¿Cuál prefieres para tiempo real?

#### Marco teórico y modelo mental
La esperanza \(E[X] = \sum x\,P(X=x)\) es el centro de masa de la distribución; la varianza \(\sigma^2 = E[(X-\mu)^2] = E[X^2]-\mu^2\) mide qué tan dispersos están los resultados respecto a esa media.

### Tema 1: Variables aleatorias, esperanza y varianza · Aplicación · 2 h

La esperanza \(E[X] = \sum x\,P(X=x)\) es el centro de masa de la distribución; la varianza \(\sigma^2 = E[(X-\mu)^2] = E[X^2]-\mu^2\) mide qué tan dispersos están los resultados respecto a esa media.

#### Procedimiento y ejemplo resuelto paso a paso

Para una variable con valores \(10\,\text{ms}\) (prob 0.8) y \(210\,\text{ms}\) (prob 0.2): Paso 1: \(E[X] = 10(0.8) + 210(0.2) = 50\,\text{ms}\). Paso 2: \(\operatorname{Var}(X) = (10-50)^2(0.8) + (210-50)^2(0.2) = 1280 + 5120 = 6400 \implies \sigma = \mathbf{80\,\text{ms}}\).

#### Práctica guiada (predice antes de desplegar)
Si duplicas todas las medidas \(Y = 2X\), ¿por cuánto se multiplica la varianza?

<details>
<summary>Comprobar predicción</summary>

Por \(2^2 = 4\): \(\operatorname{Var}(aX) = a^2\operatorname{Var}(X)\).

</details>

#### Detecta el error
Un estudiante suma desviaciones estándar directamente: \(\sigma_{X+Y} = \sigma_X + \sigma_Y\). Corrige usando suma de varianzas para independientes.

