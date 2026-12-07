# Módulo 3: Integración numérica: Trapecios y Regla de Simpson

**Objetivo:** Aproximación de integrales definidas con \(O(h^2)\) (Trapecios) y \(O(h^4)\) (Simpson 1/3).

#### Problema de apertura
Aproxima \(\int_0^2 x^2\,dx\) con 2 subintervalos (\(h=1\)) usando Trapecios.

#### Marco teórico y modelo mental
Cuando solo tienes muestras discretas de un sensor o una integral sin primitiva elemental, el método de Trapecios une puntos con rectas y Simpson usa parábolas.

### Tema 1: Integración numérica: Trapecios y Regla de Simpson · Aplicación · 2 h

Cuando solo tienes muestras discretas de un sensor o una integral sin primitiva elemental, el método de Trapecios une puntos con rectas y Simpson usa parábolas.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Evalúa \(f(0)=0, f(1)=1, f(2)=4\). **Paso 2:** \(I \approx \frac{1}{2}[0 + 2(1) + 4] = \mathbf{3}\) (valor exacto: \(8/3 \approx 2.67\)).

#### Práctica guiada (predice antes de desplegar)
¿Qué ventaja tiene Simpson frente a Trapecios con el mismo paso \(h\)?

<details>
<summary>Comprobar predicción</summary>

Error de orden \(O(h^4)\) en vez de \(O(h^2)\): es exacto para polinomios hasta grado 3.

</details>

#### Detecta el error
Un alumno aplica Simpson 1/3 con un número impar de subintervalos.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Integración numérica: Trapecios y Regla de Simpson** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Paso 1 · Planteamiento y cálculo:** **Resultado:** Error de orden \(O(h^4)\) en vez de \(O(h^2)\): es exacto para polinomios hasta grado 3.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno aplica Simpson 1/3 con un número impar de subintervalos.

