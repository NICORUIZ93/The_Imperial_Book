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

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Mapas de Karnaugh y minimización combinacional** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Únicamente potencias de 2: `1, 2, 4, 8, 16`.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante forma un grupo de 3 unos en un mapa de Karnaugh.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un estudiante forma un grupo de 3 unos en un mapa de Karnaugh. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En diseño digital, la lógica combinacional minimiza compuertas mediante leyes booleanas y mapas de Karnaugh; la lógica secuencial sincroniza transiciones de estado con flancos de reloj respetando los tiempos de establecimiento (\(t_{\text{setup}}\)) y retención (\(t_{\text{hold}}\)).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Mapas de Karnaugh y minimización combinacional** y aplica la regla correcta.
- **Comprobación:** Comprueba las filas clave de la tabla de verdad / mapa K y verifica que no queden latches no deseados ni violaciones de timing.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Mapas de Karnaugh y minimización combinacional** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Mapas de Karnaugh y minimización combinacional** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
