# Módulo 4: Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)

**Objetivo:** Discretización temporal de sistemas dinámicos \(\dot{y} = f(t,y)\) y estabilidad del paso \(h\).

#### Problema de apertura
Simula 1 paso de Euler para \(\dot{y} = -2y\) con \(y(0)=1\) y paso \(h=0.1\).

#### Marco teórico y modelo mental
El método de Euler avanza usando solo la pendiente inicial \(y_{n+1} = y_n + h\,f(t_n,y_n)\), acumulando error rápido. **RK4** evalúa 4 pendientes intermedias por paso logrando precisión de cuarto orden \(O(h^4)\).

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

**Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** La simulación numérica oscila y explota aunque el sistema físico real sea estable.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante interpreta una explosión numérica por \(h\) grande como inestabilidad física del circuito.

<details>
<summary>Ver solución paso a paso</summary>

**Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)** y aplica la regla correcta.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
