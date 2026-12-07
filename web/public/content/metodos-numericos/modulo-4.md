# Módulo 4: Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)

**Objetivo:** Discretización temporal de sistemas dinámicos \(\dot{y} = f(t,y)\) y estabilidad del paso \(h\).

#### Problema de apertura
Simula 1 paso de Euler para \(\dot{y} = -2y\) con \(y(0)=1\) y paso \(h=0.1\).

#### Marco teórico y modelo mental
El método de Euler avanza usando solo la pendiente inicial \(y_{n+1} = y_n + h\,f(t_n,y_n)\), acumulando error rápido. **RK4** evalúa 4 pendientes intermedias por paso logrando precisión de cuarto orden \(O(h^4)\).

**Ficha conceptual (las 5 preguntas clave para Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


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

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)** justificando cada paso.
- **Regla aplicada y por qué:** Esquema iterativo/discreto (Newton, Simpson, Euler/RK4) con tolerancia de error.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** La simulación numérica oscila y explota aunque el sistema físico real sea estable.
- **Comprobación:** Compara con un paso h menor o evalúa el residuo |f(x)| < tol.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante interpreta una explosión numérica por \(h\) grande como inestabilidad física del circuito.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un estudiante interpreta una explosión numérica por \(h\) grande como inestabilidad física del circuito.
- **Regla aplicada y por qué:** Esquema iterativo/discreto (Newton, Simpson, Euler/RK4) con tolerancia de error.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)** y aplica la regla correcta.
- **Comprobación:** Compara con un paso h menor o evalúa el residuo |f(x)| < tol.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
