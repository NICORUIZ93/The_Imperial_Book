# Módulo 3: Mapas de Karnaugh y minimización combinacional

**Objetivo:** Código Gray en ejes, agrupación en potencias de 2 (1, 2, 4, 8) y condiciones *don't care* (`X`).

#### Problema de apertura
¿Por qué el encabezado de un mapa de Karnaugh de 2 variables sigue el orden `00, 01, 11, 10` y no `00, 01, 10, 11`?

#### Marco teórico y modelo mental
Un Mapa de Karnaugh ordena las combinaciones en Código Gray para que celdas adyacentes difieran en un solo bit, haciendo visual la cancelación \(B + \overline{B} = 1\).

**Ficha conceptual (las 5 preguntas clave para Mapas de Karnaugh y minimización combinacional):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de lógica combinacional, secuencial y descripción de hardware (HDL/FPGA) centrada en **Mapas de Karnaugh y minimización combinacional**. |
| **Para qué sirve** | Para construir circuitos digitales síncronos verificables en silicio/FPGA dentro del flujo de Mapas de Karnaugh y minimización combinacional. |
| **De dónde sale** | Surge del álgebra de Boole y máquinas de estados finitos (FSM). |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Mapas de Karnaugh y minimización combinacional** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: valida tabla de verdad, simulación y tiempos setup/hold. |


### Tema 1: Mapas de Karnaugh y minimización combinacional · Aplicación · 2 h

Un Mapa de Karnaugh ordena las combinaciones en Código Gray para que celdas adyacentes difieran en un solo bit, haciendo visual la cancelación \(B + \overline{B} = 1\).

#### Procedimiento y ejemplo resuelto paso a paso

Para que entre columnas vecinas (incluyendo los bordes izquierdo y derecho) cambie **exactamente 1 bit**.

#### Práctica guiada (predice antes de desplegar)
¿De cuántos unos pueden ser los grupos en un mapa de Karnaugh?

<details>
<summary>Comprobar predicción</summary>

Únicamente potencias de 2: `1, 2, 4, 8, 16`.

</details>

#### Detecta el error
Un estudiante forma un grupo de 3 unos en un mapa de Karnaugh.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Mapas de Karnaugh y minimización combinacional** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un mapa de Karnaugh con unos (`1`) y condiciones *don't care* (`X`). **TE PIDEN:** Determinar los tamaños válidos permitidos para los agrupamientos rectangulares.
- **Regla aplicada y por qué (teoría):** Cada agrupamiento rectangular en un mapa de Karnaugh elimina \(k\) variables cuando combina \(2^k\) celdas adyacentes en Código Gray (aplicando \(X + \overline{X} = 1\) repetidamente).
- **Paso 1 · Planteamiento y cálculo:** Para \(k = 0, 1, 2, 3, 4\), el tamaño del grupo solo puede ser una potencia de 2: \(2^k \in \{\mathbf{1, 2, 4, 8, 16}\}\).
- **Comprobación:** Un grupo de tamaño 2 elimina 1 variable; de 4 elimina 2 variables; de 8 elimina 3 variables. Ningún número que no sea potencia de 2 cancela un número entero de variables.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante forma un grupo de 3 unos en un mapa de Karnaugh.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un estudiante agrupa 3 unos consecutivos en un mapa de Karnaugh. **TE PIDEN:** Identificar el error algebraico y mostrar cómo agrupar correctamente.
- **Regla aplicada y por qué (teoría):** En un mapa de Karnaugh los grupos deben tener exactamente \(2^k\) celdas (potencias de 2) y forma rectangular; un grupo de 3 celdas no corresponde a ningún producto booleano simple porque no factoriza en potencias de 2.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El grupo de 3 unos es inválido (\(3 \neq 2^k\)). **Corrección:** Divide los 3 unos en **dos grupos solapados de 2 unos** cada uno (por ejemplo, celdas `00, 01` y celdas `01, 11`), ya que compartir un `1` es válido por idempotencia (\(X + X = X\)).
- **Comprobación:** Evalúa la expresión resultante en las 3 celdas originales (`1`) y en la cuarta celda adyacente (`0`): debe dar `1` únicamente en las 3 celdas del grupo.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Mapas de Karnaugh y minimización combinacional** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Mapas de Karnaugh y minimización combinacional** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
