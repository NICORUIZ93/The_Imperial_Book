# Módulo 11: Proyecto integrador de Control Digital y Moderno

**Objetivo:** Implementación completa de planta discretizada, observador/Kalman y LQR/PID digital en Python.

#### Problema de apertura
¿Cómo validas en simulación que tu LQR + observador cumple tiempo de establecimiento sin saturar el actuador?

#### Marco teórico y modelo mental
Integrar todo el ciclo (discretización ZOH, cálculo de \(K\) LQR, observador discreto y validación ante ruido y saturación) cierra la brecha entre la teoría moderna y el firmware real.

**Ficha conceptual (las 5 preguntas clave para Proyecto integrador de Control Digital y Moderno):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Control en tiempo discreto (plano \(z\)) y control moderno en espacio de estados (LQR, observadores, Kalman). |
| **Para qué sirve** | Implementar controladores reales en microcontroladores y controlar sistemas MIMO con estados no medidos. |
| **De dónde sale** | Del muestreo ZOH (\(z = e^{sT_s}\)) y el álgebra lineal de matrices de estado \((A,B,C,D)\). |
| **Por qué se aplica aquí** | Porque los controladores actuales corren en firmware digital y muchas variables internas se estiman. |
| **Cómo se comprueba** | Comprobando polos dentro de \(|z|<1\), rango completo de controlabilidad/observabilidad y simulación con ruido. |


### Tema 1: Proyecto integrador de Control Digital y Moderno · Experto · 3 h

Integrar todo el ciclo (discretización ZOH, cálculo de \(K\) LQR, observador discreto y validación ante ruido y saturación) cierra la brecha entre la teoría moderna y el firmware real.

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

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso planteado en *Práctica guiada* para **Proyecto integrador de Control Digital y Moderno**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Mapeo al círculo unitario \(|z|<1\), ecuaciones en diferencias o matrices de estado \((A,B,C,D)\).
- **Desarrollo paso a paso:** Para comprobar que la ganancia del observador y del controlador no saturan ni amplifican ruido excesivo.
- **Comprobación:** Verifica autovalores estables y dimensiones consistentes de matrices.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Proyecto integrador de Control Digital y Moderno** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Proyecto integrador de Control Digital y Moderno** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
