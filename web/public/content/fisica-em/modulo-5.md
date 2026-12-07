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

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Ondas electromagnéticas, ruido EMI y líneas de transmisión** justificando cada paso.
- **Regla aplicada y por qué:** Leyes de Coulomb, Gauss, Faraday-Lenz o Biot-Savart en unidades del SI.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Minimizan el área del lazo de retorno de corriente y con ello \(\Phi_B\).
- **Comprobación:** Comprueba unidades (V/m, C, T, Wb) y dirección física por regla de mano derecha.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un diseñador deja un lazo de tierra gigante bajo un conmutador de potencia y sufre reinicios del microcontrolador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un diseñador deja un lazo de tierra gigante bajo un conmutador de potencia y sufre reinicios del microcontrolador.
- **Regla aplicada y por qué:** Leyes de Coulomb, Gauss, Faraday-Lenz o Biot-Savart en unidades del SI.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Ondas electromagnéticas, ruido EMI y líneas de transmisión** y aplica la regla correcta.
- **Comprobación:** Comprueba unidades (V/m, C, T, Wb) y dirección física por regla de mano derecha.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Ondas electromagnéticas, ruido EMI y líneas de transmisión** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Ondas electromagnéticas, ruido EMI y líneas de transmisión** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
