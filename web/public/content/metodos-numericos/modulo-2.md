# Módulo 2: Sistemas lineales numéricos y condicionamiento

**Objetivo:** Pivoteo parcial en eliminación gaussiana, métodos iterativos (Gauss-Seidel) y número de condición.

#### Problema de apertura
¿Por qué se intercambia la fila con el mayor pivote absoluto antes de eliminar?

#### Marco teórico y modelo mental
Matrices mal condicionadas amplifican pequeños errores de medición en la entrada por un factor proporcional al número de condición \(\kappa(A)\).

### Tema 1: Sistemas lineales numéricos y condicionamiento · Aplicación · 2 h

Matrices mal condicionadas amplifican pequeños errores de medición en la entrada por un factor proporcional al número de condición \(\kappa(A)\).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Evita dividir entre números cercanos a cero. **Paso 2:** Reduce drásticamente el error de redondeo acumulado.

#### Práctica guiada (predice antes de desplegar)
Si una matriz tiene \(\kappa(A) = 10^8\), ¿cuántos dígitos de precisión puedes perder?

<details>
<summary>Comprobar predicción</summary>

Aproximadamente 8 dígitos decimales.

</details>

#### Detecta el error
Un script divide por un pivote \(10^{-15}\) destruyendo toda la solución.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Sistemas lineales numéricos y condicionamiento** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Paso 1 · Planteamiento y cálculo:** **Resultado:** Aproximadamente 8 dígitos decimales.

</details>

