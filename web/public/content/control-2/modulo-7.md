# Módulo 7: Observadores de estado y Principio de Separación

**Objetivo:** Estimador de Luenberger \(\dot{\hat{\mathbf{x}}} = A\hat{\mathbf{x}} + Bu + L(y - C\hat{\mathbf{x}})\) y diseño de \(L\).

#### Problema de apertura
¿Qué tan rápidos deben elegirse los polos del observador respecto a los polos del controlador?

#### Marco teórico y modelo mental
Cuando solo mides la salida \(y\), el observador corrige el modelo interno con la innovación \((y - C\hat{\mathbf{x}})\). Por el **Principio de Separación**, los polos del sistema completo son la unión independiente de los polos de \((A-BK)\) y \((A-LC)\).

**Ficha conceptual (las 5 preguntas clave para Observadores de estado y Principio de Separación):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Control en tiempo discreto (plano \(z\)) y control moderno en espacio de estados (LQR, observadores, Kalman). |
| **Para qué sirve** | Implementar controladores reales en microcontroladores y controlar sistemas MIMO con estados no medidos. |
| **De dónde sale** | Del muestreo ZOH (\(z = e^{sT_s}\)) y el álgebra lineal de matrices de estado \((A,B,C,D)\). |
| **Por qué se aplica aquí** | Porque los controladores actuales corren en firmware digital y muchas variables internas se estiman. |
| **Cómo se comprueba** | Comprobando polos dentro de \(|z|<1\), rango completo de controlabilidad/observabilidad y simulación con ruido. |


### Tema 1: Observadores de estado y Principio de Separación · Integración · 2,5 h

Cuando solo mides la salida \(y\), el observador corrige el modelo interno con la innovación \((y - C\hat{\mathbf{x}})\). Por el **Principio de Separación**, los polos del sistema completo son la unión independiente de los polos de \((A-BK)\) y \((A-LC)\).

#### Procedimiento y ejemplo resuelto paso a paso

Entre **2 y 5 veces más rápidos** (más a la izquierda en \(s\)) para que el error de estimación desaparezca pronto sin amplificar demasiado el ruido.

#### Práctica guiada (predice antes de desplegar)
¿Cambia el diseño de \(K\) si cambias la matriz \(L\) del observador?

<details>
<summary>Comprobar predicción</summary>

**No.** En sistemas lineales, controlador y observador se diseñan por separado.

</details>

#### Detecta el error
Un estudiante diseña el observador más lento que el controlador.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Resuelve el caso planteado en *Práctica guiada* para **Observadores de estado y Principio de Separación**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso planteado en *Práctica guiada* para **Observadores de estado y Principio de Separación**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Mapeo al círculo unitario \(|z|<1\), ecuaciones en diferencias o matrices de estado \((A,B,C,D)\).
- **Desarrollo paso a paso:** **No.** En sistemas lineales, controlador y observador se diseñan por separado.
- **Comprobación:** Verifica autovalores estables y dimensiones consistentes de matrices.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Observadores de estado y Principio de Separación** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Observadores de estado y Principio de Separación** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
