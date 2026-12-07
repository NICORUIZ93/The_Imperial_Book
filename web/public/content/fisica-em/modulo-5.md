# Módulo 5: Ondas electromagnéticas, ruido EMI y líneas de transmisión

**Objetivo:** Acoplamiento capacitivo/inductivo en PCBs y velocidad de propagación de señales.

#### Problema de apertura
¿Por qué se usa cable par trenzado en redes Ethernet o sensores?

#### Marco teórico y modelo mental
En electrónica rápida, los cables no son ideales: trazas paralelas forman capacitancias parásitas y lazos de retorno grandes forman antenas que captan ruido EMI.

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

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un diseñador deja un lazo de tierra gigante bajo un conmutador de potencia y sufre reinicios del microcontrolador.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** El controlador modifica los polos y ceros de lazo abierto para cumplir especificaciones de estado transitorio (\(M_p, t_s\)) y error en estado estacionario (determinado por el tipo de sistema y la constante de error \(K_p, K_v, K_a\) vía Teorema del Valor Final).
- **Comprobación:** Verifica que la ganancia o polos añadidos mantengan la estabilidad en lazo cerrado y reduzcan el error al valor pedido.

</details>

