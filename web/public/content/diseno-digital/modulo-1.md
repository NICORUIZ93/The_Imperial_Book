# Módulo 1: Sistemas numéricos: Binario, Hexadecimal y Complemento a 2

**Objetivo:** Conversión entre bases, aritmética binaria y representación de negativos en complemento a 2.

#### Problema de apertura
Representa `-5` en binario de 4 bits usando complemento a 2.

#### Marco teórico y modelo mental
El complemento a 2 permite sumar y restar números negativos usando exactamente el mismo circuito sumador: inviertes bits y sumas 1.

**Ficha conceptual (las 5 preguntas clave para Sistemas numéricos: Binario, Hexadecimal y Complemento a 2):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de lógica combinacional, secuencial y descripción de hardware (HDL/FPGA) centrada en **Sistemas numéricos: Binario, Hexadecimal y Complemento a 2**. |
| **Para qué sirve** | Para construir circuitos digitales síncronos verificables en silicio/FPGA dentro del flujo de Sistemas numéricos: Binario, Hexadecimal y Complemento a 2. |
| **De dónde sale** | Surge del álgebra de Boole y máquinas de estados finitos (FSM). |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Sistemas numéricos: Binario, Hexadecimal y Complemento a 2** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: valida tabla de verdad, simulación y tiempos setup/hold. |


### Tema 1: Sistemas numéricos: Binario, Hexadecimal y Complemento a 2 · Fundamentos · 2 h

El complemento a 2 permite sumar y restar números negativos usando exactamente el mismo circuito sumador: inviertes bits y sumas 1.

![Diagrama conceptual de diseno-digital](/content/figures/fundamentos/gap-digital.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** `+5` en 4 bits es `0101`. **Paso 2:** Invierte bits: `1010`. **Paso 3:** Suma `1`: **`1011`**.

#### Práctica guiada (predice antes de desplegar)
¿Por qué se usa hexadecimal en direcciones de memoria y registros?

<details>
<summary>Comprobar predicción</summary>

Porque cada dígito hex agrupa exactamente 4 bits (`0`–`F`), compactando cadenas binarias largas.

</details>

#### Detecta el error
Un alumno lee `1111` en complemento a 2 de 4 bits como `15` en vez de `-1`.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Sistemas numéricos: Binario, Hexadecimal y Complemento a 2** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Sistemas numéricos: Binario, Hexadecimal y Complemento a 2** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La manipulación algebraica y trigonométrica exige respetar la prioridad de operaciones, las leyes de exponentes/logaritmos y las identidades en el círculo unitario (\(\operatorname{sen}^2\theta + \cos^2\theta = 1\)), cuidando el cuadrante al pasar a forma polar.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Porque cada dígito hex agrupa exactamente 4 bits (`0`–`F`), compactando cadenas binarias largas.
- **Comprobación:** Sustituye el valor obtenido en la expresión o ecuación original para confirmar la igualdad numérica.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno lee `1111` en complemento a 2 de 4 bits como `15` en vez de `-1`.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno lee `1111` en complemento a 2 de 4 bits como `15` en vez de `-1`. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** El cálculo de probabilidades exige definir el espacio muestral, verificar independencia o aplicar Teorema de Bayes para probabilidades condicionales. Las variables aleatorias se caracterizan por su esperanza, varianza y distribución acumulada.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Sistemas numéricos: Binario, Hexadecimal y Complemento a 2** y aplica la regla correcta.
- **Comprobación:** Comprueba que toda probabilidad pertenezca a \([0, 1]\) y que la suma o integral sobre todo el espacio sea \(1\).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Sistemas numéricos: Binario, Hexadecimal y Complemento a 2** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Sistemas numéricos: Binario, Hexadecimal y Complemento a 2** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
