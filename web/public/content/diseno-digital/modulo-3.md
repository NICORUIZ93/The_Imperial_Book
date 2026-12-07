# Módulo 3: Mapas de Karnaugh y minimización combinacional

**Objetivo:** Código Gray en ejes, agrupación en potencias de 2 (1, 2, 4, 8) y condiciones *don't care* (`X`).

#### Problema de apertura
¿Por qué el encabezado de un mapa de Karnaugh de 2 variables sigue el orden `00, 01, 11, 10` y no `00, 01, 10, 11`?

#### Marco teórico y modelo mental
Un Mapa de Karnaugh ordena las combinaciones en Código Gray para que celdas adyacentes difieran en un solo bit, haciendo visual la cancelación \(B + \overline{B} = 1\).

**Ficha conceptual (las 5 preguntas clave para Mapas de Karnaugh y minimización combinacional):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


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

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Mapas de Karnaugh y minimización combinacional** justificando cada paso.
- **Regla aplicada y por qué:** Álgebra de Boole, Mapa de Karnaugh, Verilog concurrente/secuencial o timing.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Únicamente potencias de 2: `1, 2, 4, 8, 16`.
- **Comprobación:** Prueba las combinaciones de la tabla de verdad y verifica ausencia de latches.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante forma un grupo de 3 unos en un mapa de Karnaugh.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un estudiante forma un grupo de 3 unos en un mapa de Karnaugh.
- **Regla aplicada y por qué:** Álgebra de Boole, Mapa de Karnaugh, Verilog concurrente/secuencial o timing.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Mapas de Karnaugh y minimización combinacional** y aplica la regla correcta.
- **Comprobación:** Prueba las combinaciones de la tabla de verdad y verifica ausencia de latches.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Mapas de Karnaugh y minimización combinacional** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Mapas de Karnaugh y minimización combinacional** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
