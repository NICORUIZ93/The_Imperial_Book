# Módulo 4: Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)

**Objetivo:** Discretización temporal de sistemas dinámicos \(\dot{y} = f(t,y)\) y estabilidad del paso \(h\).

#### Problema de apertura
Simula 1 paso de Euler para \(\dot{y} = -2y\) con \(y(0)=1\) y paso \(h=0.1\).

#### Marco teórico y modelo mental
El método de Euler avanza usando solo la pendiente inicial \(y_{n+1} = y_n + h\,f(t_n,y_n)\), acumulando error rápido. **RK4** evalúa 4 pendientes intermedias por paso logrando precisión de cuarto orden \(O(h^4)\).

**Ficha conceptual (las 5 preguntas clave para Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de algoritmos iterativos y discretos de aproximación matemática centrada en **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)**. |
| **Para qué sirve** | Para resolver ecuaciones, integrales y EDOs sin solución analítica cerrada dentro del flujo de Simulación de EDOs: Método de Euler y Runge-Kutta (RK4). |
| **De dónde sale** | Surge del desarrollo de Taylor y discretización en diferencias finitas. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: evalúa residuo |f(x)| y convergencia al refinar el paso h. |


### Tema 1: Simulación de EDOs: Método de Euler y Runge-Kutta (RK4) · Integración · 2,5 h

El método de Euler avanza usando solo la pendiente inicial \(y_{n+1} = y_n + h\,f(t_n,y_n)\), acumulando error rápido. **RK4** evalúa 4 pendientes intermedias por paso logrando precisión de cuarto orden \(O(h^4)\).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(f(0,1) = -2\). **Paso 2:** \(y(0.1) \approx 1 + 0.1(-2) = \mathbf{0.8}\) (exacto: \(e^{-0.2} \approx 0.8187\)).

#### Práctica guiada (predice antes de desplegar)
¿Qué ocurre si eliges un paso \(h\) demasiado grande en Euler explícito para un polo rápido?

<details>
<summary>Comprobar predicción</summary>

La simulación numérica oscila y explota aunque el sistema físico real sea estable.

</details>

#### Detecta el error
Un estudiante interpreta una explosión numérica por \(h\) grande como inestabilidad física del circuito.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La dinámica de un sistema LTI está gobernada por los polos de su función de transferencia en lazo cerrado: la parte real \(-\sigma\) fija la rapidez de decaimiento (\(t_s \approx 4/\sigma\)) y la parte imaginaria \(\omega_d\) fija la oscilación. Todos los polos deben tener \(\operatorname{Re}(s) < 0\) para estabilidad.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** La simulación numérica oscila y explota aunque el sistema físico real sea estable.
- **Comprobación:** Comprueba que los coeficientes del polinomio característico sean positivos y que los polos queden en el semiplano izquierdo.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante interpreta una explosión numérica por \(h\) grande como inestabilidad física del circuito.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un estudiante interpreta una explosión numérica por \(h\) grande como inestabilidad física del circuito. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La dinámica de un sistema LTI está gobernada por los polos de su función de transferencia en lazo cerrado: la parte real \(-\sigma\) fija la rapidez de decaimiento (\(t_s \approx 4/\sigma\)) y la parte imaginaria \(\omega_d\) fija la oscilación. Todos los polos deben tener \(\operatorname{Re}(s) < 0\) para estabilidad.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)** y aplica la regla correcta.
- **Comprobación:** Comprueba que los coeficientes del polinomio característico sean positivos y que los polos queden en el semiplano izquierdo.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
