# Módulo 8: Control Óptimo Cuadrático (LQR)

**Objetivo:** Función de costo \(J = \int_0^\infty (\mathbf{x}^T Q\mathbf{x} + \mathbf{u}^T R\mathbf{u})\,dt\) y ecuación algebraica de Riccati.

#### Problema de apertura
Si aumentas el peso \(R\) manteniendo fijo \(Q\), ¿qué ocurre con la respuesta y la señal de control \(u\)?

#### Marco teórico y modelo mental
En vez de adivinar polos a mano, **LQR** encuentra la ganancia óptima \(K = R^{-1}B^T P\) que equilibra el error de estado (penalizado por \(Q\)) frente al gasto de energía/actuador (penalizado por \(R\)).

**Ficha conceptual (las 5 preguntas clave para Control Óptimo Cuadrático (LQR)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Control en tiempo discreto (plano \(z\)) y control moderno en espacio de estados (LQR, observadores, Kalman). |
| **Para qué sirve** | Implementar controladores reales en microcontroladores y controlar sistemas MIMO con estados no medidos. |
| **De dónde sale** | Del muestreo ZOH (\(z = e^{sT_s}\)) y el álgebra lineal de matrices de estado \((A,B,C,D)\). |
| **Por qué se aplica aquí** | Porque los controladores actuales corren en firmware digital y muchas variables internas se estiman. |
| **Cómo se comprueba** | Comprobando polos dentro de \(|z|<1\), rango completo de controlabilidad/observabilidad y simulación con ruido. |


### Tema 1: Control Óptimo Cuadrático (LQR) · Experto · 2,5 h

En vez de adivinar polos a mano, **LQR** encuentra la ganancia óptima \(K = R^{-1}B^T P\) que equilibra el error de estado (penalizado por \(Q\)) frente al gasto de energía/actuador (penalizado por \(R\)).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Penalizar más \(R\) encarece el esfuerzo de control. **Paso 2:** El LQR produce ganancias \(K\) menores, actuador más suave y respuesta algo más lenta.

#### Práctica guiada (predice antes de desplegar)
¿Qué propiedad de robustez clásica garantiza el LQR SISO?

<details>
<summary>Comprobar predicción</summary>

Margen de fase de al menos \(60^\circ\) y margen de ganancia infinito hacia arriba.

</details>

#### Detecta el error
Un ingeniero elige matrices \(Q\) o \(R\) no definidas positivas rompiendo la convergencia de Riccati.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Resuelve el caso planteado en *Práctica guiada* para **Control Óptimo Cuadrático (LQR)**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso planteado en *Práctica guiada* para **Control Óptimo Cuadrático (LQR)**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Mapeo al círculo unitario \(|z|<1\), ecuaciones en diferencias o matrices de estado \((A,B,C,D)\).
- **Desarrollo paso a paso:** Margen de fase de al menos \(60^\circ\) y margen de ganancia infinito hacia arriba.
- **Comprobación:** Verifica autovalores estables y dimensiones consistentes de matrices.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Control Óptimo Cuadrático (LQR)** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Control Óptimo Cuadrático (LQR)** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
