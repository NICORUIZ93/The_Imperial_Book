# Módulo 9: Estimación Óptima y Filtro de Kalman

**Objetivo:** Fusión de modelo dinámico con mediciones ruidosas mediante covarianzas de proceso \(Q_k\) y medición \(R_k\).

#### Problema de apertura
Si el ruido de medición del sensor \(R_k\) es enorme comparado con \(Q_k\), ¿en quién confía más el Filtro de Kalman?

#### Marco teórico y modelo mental
El Filtro de Kalman es el observador óptimo frente a ruido gaussiano: alterna **Predicción** (propagar estado y covarianza \(P\)) y **Actualización** (ponderar predicción vs sensor mediante la ganancia de Kalman \(K_k\)).

**Ficha conceptual (las 5 preguntas clave para Estimación Óptima y Filtro de Kalman):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Control en tiempo discreto (plano \(z\)) y control moderno en espacio de estados (LQR, observadores, Kalman). |
| **Para qué sirve** | Implementar controladores reales en microcontroladores y controlar sistemas MIMO con estados no medidos. |
| **De dónde sale** | Del muestreo ZOH (\(z = e^{sT_s}\)) y el álgebra lineal de matrices de estado \((A,B,C,D)\). |
| **Por qué se aplica aquí** | Porque los controladores actuales corren en firmware digital y muchas variables internas se estiman. |
| **Cómo se comprueba** | Comprobando polos dentro de \(|z|<1\), rango completo de controlabilidad/observabilidad y simulación con ruido. |


### Tema 1: Estimación Óptima y Filtro de Kalman · Experto · 2,5 h

El Filtro de Kalman es el observador óptimo frente a ruido gaussiano: alterna **Predicción** (propagar estado y covarianza \(P\)) y **Actualización** (ponderar predicción vs sensor mediante la ganancia de Kalman \(K_k\)).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(K_k \propto P / (P + R_k)\). **Paso 2:** Al crecer \(R_k\), \(K_k \to 0\): el filtro confía más en la predicción del modelo que en el sensor ruidoso.

#### Práctica guiada (predice antes de desplegar)
¿Qué combinación forma un controlador **LQG**?

<details>
<summary>Comprobar predicción</summary>

Un regulador **LQR** conectado en serie con un estimador **Kalman** (principio de separación estocástico).

</details>

#### Detecta el error
Un alumno fija la matriz de covarianza de medición \(R_k = 0\) causando división por cero o seguimiento ciego del ruido.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Resuelve el caso planteado en *Práctica guiada* para **Estimación Óptima y Filtro de Kalman**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso planteado en *Práctica guiada* para **Estimación Óptima y Filtro de Kalman**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Mapeo al círculo unitario \(|z|<1\), ecuaciones en diferencias o matrices de estado \((A,B,C,D)\).
- **Desarrollo paso a paso:** Un regulador **LQR** conectado en serie con un estimador **Kalman** (principio de separación estocástico).
- **Comprobación:** Verifica autovalores estables y dimensiones consistentes de matrices.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Estimación Óptima y Filtro de Kalman** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Estimación Óptima y Filtro de Kalman** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
