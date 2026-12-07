# Módulo 10: Método algebraico y asignación polinomial (Ecuación Diofántica)

**Objetivo:** Diseño de controladores \(C(s) = B_c(s)/A_c(s)\) igualando coeficientes con un polinomio deseado.

#### Problema de apertura
¿Qué condición exige la ecuación diofántica sobre \(A(s)\) y \(B(s)\)?

#### Marco teórico y modelo mental
Cuando planta \(B(s)/A(s)\) es coprima, resolver \(A(s)A_c(s) + B(s)B_c(s) = A_{\text{des}}(s)\) fija exactamente todos los polos en lazo cerrado.

**Ficha conceptual (las 5 preguntas clave para Método algebraico y asignación polinomial (Ecuación Diofántica)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Control en tiempo discreto (plano \(z\)) y control moderno en espacio de estados (LQR, observadores, Kalman). |
| **Para qué sirve** | Implementar controladores reales en microcontroladores y controlar sistemas MIMO con estados no medidos. |
| **De dónde sale** | Del muestreo ZOH (\(z = e^{sT_s}\)) y el álgebra lineal de matrices de estado \((A,B,C,D)\). |
| **Por qué se aplica aquí** | Porque los controladores actuales corren en firmware digital y muchas variables internas se estiman. |
| **Cómo se comprueba** | Comprobando polos dentro de \(|z|<1\), rango completo de controlabilidad/observabilidad y simulación con ruido. |


### Tema 1: Método algebraico y asignación polinomial (Ecuación Diofántica) · Experto · 2 h

Cuando planta \(B(s)/A(s)\) es coprima, resolver \(A(s)A_c(s) + B(s)B_c(s) = A_{\text{des}}(s)\) fija exactamente todos los polos en lazo cerrado.

#### Procedimiento y ejemplo resuelto paso a paso

Deben ser **coprimos** (sin polos y ceros comunes que se cancelen).

#### Práctica guiada (predice antes de desplegar)
¿Qué pasa si intentas cancelar un polo inestable de la planta con un cero del controlador?

<details>
<summary>Comprobar predicción</summary>

El modo inestable queda oculto internamente (sistema internamente inestable) y diverge ante cualquier perturbación.

</details>

#### Detecta el error
Un diseño cancela polos en el semiplano derecho.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Resuelve el caso planteado en *Práctica guiada* para **Método algebraico y asignación polinomial (Ecuación Diofántica)**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso planteado en *Práctica guiada* para **Método algebraico y asignación polinomial (Ecuación Diofántica)**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Mapeo al círculo unitario \(|z|<1\), ecuaciones en diferencias o matrices de estado \((A,B,C,D)\).
- **Desarrollo paso a paso:** El modo inestable queda oculto internamente (sistema internamente inestable) y diverge ante cualquier perturbación.
- **Comprobación:** Verifica autovalores estables y dimensiones consistentes de matrices.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Método algebraico y asignación polinomial (Ecuación Diofántica)** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Método algebraico y asignación polinomial (Ecuación Diofántica)** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
