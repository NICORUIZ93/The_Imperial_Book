# Módulo 5: Solución temporal y matriz de transición de estados e^{At}

**Objetivo:** Cálculo de \(\Phi(t) = e^{At} = \mathcal{L}^{-1}\{(sI-A)^{-1}\}\) y discretización exacta \(\Phi = e^{AT_s}\).

#### Problema de apertura
Halla \(e^{At}\) para \(A = \begin{pmatrix}-1 & 0\\ 0 & -3\end{pmatrix}\).

#### Marco teórico y modelo mental
La matriz de transición \(\Phi(t)\) evoluciona cualquier estado inicial \(\mathbf{x}(0)\) hacia \(\mathbf{x}(t) = \Phi(t)\mathbf{x}(0) + \int_0^t \Phi(t-\tau)B\mathbf{u}(\tau)\,d\tau\).

**Ficha conceptual (las 5 preguntas clave para Solución temporal y matriz de transición de estados e^{At}):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Control en tiempo discreto (plano \(z\)) y control moderno en espacio de estados (LQR, observadores, Kalman). |
| **Para qué sirve** | Implementar controladores reales en microcontroladores y controlar sistemas MIMO con estados no medidos. |
| **De dónde sale** | Del muestreo ZOH (\(z = e^{sT_s}\)) y el álgebra lineal de matrices de estado \((A,B,C,D)\). |
| **Por qué se aplica aquí** | Porque los controladores actuales corren en firmware digital y muchas variables internas se estiman. |
| **Cómo se comprueba** | Comprobando polos dentro de \(|z|<1\), rango completo de controlabilidad/observabilidad y simulación con ruido. |


### Tema 1: Solución temporal y matriz de transición de estados e^{At} · Integración · 2 h

La matriz de transición \(\Phi(t)\) evoluciona cualquier estado inicial \(\mathbf{x}(0)\) hacia \(\mathbf{x}(t) = \Phi(t)\mathbf{x}(0) + \int_0^t \Phi(t-\tau)B\mathbf{u}(\tau)\,d\tau\).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Al ser diagonal, \((sI-A)^{-1} = \operatorname{diag}(\frac{1}{s+1}, \frac{1}{s+3})\). **Paso 2:** \(e^{At} = \operatorname{diag}(e^{-t}, e^{-3t})\).

#### Práctica guiada (predice antes de desplegar)
¿Cuánto vale \(\Phi(0) = e^{A\cdot 0}\) para cualquier matriz \(A\)?

<details>
<summary>Comprobar predicción</summary>

La matriz identidad \(I\).

</details>

#### Detecta el error
Un alumno calcula \(e^{At}\) aplicando exponencial elemento por elemento a una matriz NO diagonal.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Resuelve el caso planteado en *Práctica guiada* para **Solución temporal y matriz de transición de estados e^{At}**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso planteado en *Práctica guiada* para **Solución temporal y matriz de transición de estados e^{At}**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Mapeo al círculo unitario \(|z|<1\), ecuaciones en diferencias o matrices de estado \((A,B,C,D)\).
- **Desarrollo paso a paso:** La matriz identidad \(I\).
- **Comprobación:** Verifica autovalores estables y dimensiones consistentes de matrices.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Solución temporal y matriz de transición de estados e^{At}** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Solución temporal y matriz de transición de estados e^{At}** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
