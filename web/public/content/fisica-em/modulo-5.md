# Módulo 5: Ondas electromagnéticas, ruido EMI y líneas de transmisión

**Objetivo:** Acoplamiento capacitivo/inductivo en PCBs y velocidad de propagación de señales.

#### Problema de apertura
¿Por qué se usa cable par trenzado en redes Ethernet o sensores?

#### Marco teórico y modelo mental
En electrónica rápida, los cables no son ideales: trazas paralelas forman capacitancias parásitas y lazos de retorno grandes forman antenas que captan ruido EMI.

**Ficha conceptual (las 5 preguntas clave para Ondas electromagnéticas, ruido EMI y líneas de transmisión):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de campos eléctricos/magnéticos y leyes de Maxwell en forma integral centrada en **Ondas electromagnéticas, ruido EMI y líneas de transmisión**. |
| **Para qué sirve** | Para entender capacitancia, inductancia, blindaje y máquinas eléctricas dentro del flujo de Ondas electromagnéticas, ruido EMI y líneas de transmisión. |
| **De dónde sale** | Surge de las leyes experimentales de Coulomb, Gauss, Ampère y Faraday-Lenz. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Ondas electromagnéticas, ruido EMI y líneas de transmisión** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica unidades del SI y dirección por regla de la mano derecha. |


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
- **Regla aplicada y por qué (teoría):** Se plantean las ecuaciones físicas o matemáticas propias de fisica em a partir de los datos dados, despejando la incógnita paso a paso en unidades consistentes.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Minimizan el área del lazo de retorno de corriente y con ello \(\Phi_B\).
- **Comprobación:** Sustituye el valor obtenido en la ecuación original y verifica coherencia de unidades y signo.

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
