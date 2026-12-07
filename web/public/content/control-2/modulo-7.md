# Módulo 7: Observadores de estado y Principio de Separación

**Objetivo:** Estimador de Luenberger \(\dot{\hat{\mathbf{x}}} = A\hat{\mathbf{x}} + Bu + L(y - C\hat{\mathbf{x}})\) y diseño de \(L\).

#### Problema de apertura
¿Qué tan rápidos deben elegirse los polos del observador respecto a los polos del controlador?

#### Marco teórico y modelo mental
Cuando solo mides la salida \(y\), el observador corrige el modelo interno con la innovación \((y - C\hat{\mathbf{x}})\). Por el **Principio de Separación**, los polos del sistema completo son la unión independiente de los polos de \((A-BK)\) y \((A-LC)\).

### Tema 1: Observadores de estado y Principio de Separación · Integración · 2,5 h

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

- **Regla aplicada y por qué:** Principio de Separación en sistemas lineales: la matriz de estado aumentada \([\mathbf{x},\, \mathbf{e}]^T\) es triangular por bloques.
- **Desarrollo paso a paso:** **No.** En sistemas lineales, los autovalores totales son la unión de \(\operatorname{eig}(A-BK)\) y \(\operatorname{eig}(A-LC)\), por lo que controlador y observador se diseñan por separado.
- **Comprobación:** El error de estimación \(\dot{\mathbf{e}}=(A-LC)\mathbf{e}\) no depende de \(K\) ni de \(u\). \(\checkmark\)

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Observadores de estado y Principio de Separación** sin confundir dominio continuo y discreto? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo paso a paso? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Corregí el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Observadores de estado y Principio de Separación** consolidado, avanzas al siguiente bloque de Control Digital y Moderno.
