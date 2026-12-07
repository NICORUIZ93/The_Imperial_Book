# Módulo 5: Ondas electromagnéticas, ruido EMI y líneas de transmisión

**Objetivo:** Acoplamiento capacitivo/inductivo en PCBs y velocidad de propagación de señales.

#### Problema de apertura
¿Por qué se usa cable par trenzado en redes Ethernet o sensores?

#### Marco teórico y modelo mental
En electrónica rápida, los cables no son ideales: trazas paralelas forman capacitancias parásitas y lazos de retorno grandes forman antenas que captan ruido EMI.

**Ficha conceptual (las 5 preguntas clave para Ondas electromagnéticas, ruido EMI y líneas de transmisión):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Ondas electromagnéticas, ruido EMI y líneas de transmisión · Integración · 1,5 h

En electrónica rápida, los cables no son ideales: trazas paralelas forman capacitancias parásitas y lazos de retorno grandes forman antenas que captan ruido EMI.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** El trenzado alterna la posición de ambos hilos. **Paso 2:** El flujo magnético externo se cancela entre vueltas adyacentes, reduciendo ruido inducido.

#### Práctica guiada (predice antes de desplegar)
¿Por qué los planos de tierra continuos en PCB reducen la interferencia?

<details>
<summary>Comprobar predicción</summary>

Minimizan el área del lazo de retorno de corriente y con ello \(\Phi_B\).

</details>

#### Detecta el error
Un diseñador deja un lazo de tierra gigante bajo un conmutador de potencia y sufre reinicios del microcontrolador.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Ondas electromagnéticas, ruido EMI y líneas de transmisión** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Ondas electromagnéticas, ruido EMI y líneas de transmisión** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Minimizan el área del lazo de retorno de corriente y con ello \(\Phi_B\).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un diseñador deja un lazo de tierra gigante bajo un conmutador de potencia y sufre reinicios del microcontrolador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un diseñador deja un lazo de tierra gigante bajo un conmutador de potencia y sufre reinicios del microcontrolador. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** El controlador modifica los polos y ceros de lazo abierto para cumplir especificaciones de estado transitorio (\(M_p, t_s\)) y error en estado estacionario (determinado por el tipo de sistema y la constante de error \(K_p, K_v, K_a\) vía Teorema del Valor Final).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Ondas electromagnéticas, ruido EMI y líneas de transmisión** y aplica la regla correcta.
- **Comprobación:** Verifica que la ganancia o polos añadidos mantengan la estabilidad en lazo cerrado y reduzcan el error al valor pedido.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Ondas electromagnéticas, ruido EMI y líneas de transmisión** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Ondas electromagnéticas, ruido EMI y líneas de transmisión** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
