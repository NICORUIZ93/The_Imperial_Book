# Módulo 10: Método algebraico y asignación polinomial (Ecuación Diofántica)

**Objetivo:** Diseño de controladores \(C(s) = B_c(s)/A_c(s)\) igualando coeficientes con un polinomio deseado.

#### Problema de apertura
¿Qué condición exige la ecuación diofántica sobre \(A(s)\) y \(B(s)\)?

#### Marco teórico y modelo mental
Cuando planta \(B(s)/A(s)\) es coprima, resolver \(A(s)A_c(s) + B(s)B_c(s) = A_{\text{des}}(s)\) fija exactamente todos los polos en lazo cerrado.

### Tema 1: Método algebraico y asignación polinomial (Ecuación Diofántica) · Experto · 2 h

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

- **Regla aplicada y por qué:** Criterio de estabilidad interna en lazo cerrado: todas las funciones de transferencia internas (no solo \(Y/R\)) deben ser estables.
- **Desarrollo paso a paso:** El modo inestable queda oculto en la función entrada-salida \(Y(s)/R(s)\), pero aparece en las transferencias internas desde perturbaciones o ruido hacia la señal de control \(U(s)/D(s)\), haciendo divergir el sistema.
- **Comprobación:** Si \(A(s)\) y \(B_c(s)\) comparten una raíz en \(\operatorname{Re}(s)\ge 0\), esa raíz es un factor común no cancelable de \(A_{\text{des}}(s)\) que vuelve el lazo internamente inestable. \(\checkmark\)

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Método algebraico y asignación polinomial (Ecuación Diofántica)** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Método algebraico y asignación polinomial (Ecuación Diofántica)** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
