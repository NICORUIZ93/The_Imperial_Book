# Módulo 11: Proyecto integrador de Control Digital y Moderno

**Objetivo:** Implementación completa de planta discretizada, observador/Kalman y LQR/PID digital en Python.

#### Problema de apertura
¿Cómo validas en simulación que tu LQR + observador cumple tiempo de establecimiento sin saturar el actuador?

#### Marco teórico y modelo mental
Integrar todo el ciclo (discretización ZOH, cálculo de \(K\) LQR, observador discreto y validación ante ruido y saturación) cierra la brecha entre la teoría moderna y el firmware real.

### Tema 1: Proyecto integrador de Control Digital y Moderno · Experto · 3 h

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Simula la planta discreta \(\mathbf{x}[k+1] = \Phi\mathbf{x}[k] + \Gamma u[k]\) con saturación realista. **Paso 2:** Grafica estados reales vs estimados \(\hat{\mathbf{x}}\) y esfuerzo \(u[k]\).

#### Práctica guiada (predice antes de desplegar)
¿Por qué siempre pruebas con ruido de sensor y perturbación de carga en la simulación final?

<details>
<summary>Comprobar predicción</summary>

Para comprobar que la ganancia del observador y del controlador no saturan ni amplifican ruido excesivo.

</details>

#### Detecta el error
Un proyecto prueba solo con condiciones iniciales ideales sin ruido ni límites del actuador.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Resuelve el caso planteado en *Práctica guiada* para **Proyecto integrador de Control Digital y Moderno**.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Validación de compromiso entre ancho de banda, amplificación de ruido de medición y límites físicos de saturación del actuador.
- **Desarrollo paso a paso:** Para comprobar que las ganancias del observador y del controlador no saturan el actuador ni amplifican excesivamente el ruido de alta frecuencia del sensor.
- **Comprobación:** Verificar que \(u[k]\) se mantenga dentro de \([u_{\min}, u_{\max}]\) y que el error de estimación \(\mathbf{x}[k]-\hat{\mathbf{x}}[k]\) permanezca acotado. \(\checkmark\)

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Proyecto integrador de Control Digital y Moderno** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Proyecto integrador de Control Digital y Moderno** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
