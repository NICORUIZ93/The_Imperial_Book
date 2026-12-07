# Módulo 4: Bloques combinacionales: Multiplexores, Decodificadores y Sumadores

**Objetivo:** Selector MUX, decodificador de direcciones, Half-Adder y Full-Adder con acarreo.

#### Problema de apertura
Un MUX 4:1 necesita cuántas líneas de selección?

#### Marco teórico y modelo mental
Un multiplexor (MUX) actúa como un selector digital de canales; conectado en cascada puede implementar cualquier tabla de verdad.

**Ficha conceptual (las 5 preguntas clave para Bloques combinacionales: Multiplexores, Decodificadores y Sumadores):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Bloques combinacionales: Multiplexores, Decodificadores y Sumadores · Aplicación · 2 h

Un multiplexor (MUX) actúa como un selector digital de canales; conectado en cascada puede implementar cualquier tabla de verdad.

#### Procedimiento y ejemplo resuelto paso a paso

**2 líneas** de selección (\(2^2 = 4\) entradas).

#### Práctica guiada (predice antes de desplegar)
¿Qué diferencia a un Full-Adder de un Half-Adder?

<details>
<summary>Comprobar predicción</summary>

El Full-Adder incluye una tercera entrada para el acarreo previo (*Carry-in*).

</details>

#### Detecta el error
Un alumno olvida conectar el acarreo de salida al siguiente bit del sumador.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Bloques combinacionales: Multiplexores, Decodificadores y Sumadores** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Bloques combinacionales: Multiplexores, Decodificadores y Sumadores** justificando cada paso.
- **Regla aplicada y por qué:** Álgebra de Boole, Mapa de Karnaugh, Verilog concurrente/secuencial o timing.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** El Full-Adder incluye una tercera entrada para el acarreo previo (*Carry-in*).
- **Comprobación:** Prueba las combinaciones de la tabla de verdad y verifica ausencia de latches.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno olvida conectar el acarreo de salida al siguiente bit del sumador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un alumno olvida conectar el acarreo de salida al siguiente bit del sumador.
- **Regla aplicada y por qué:** Álgebra de Boole, Mapa de Karnaugh, Verilog concurrente/secuencial o timing.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Bloques combinacionales: Multiplexores, Decodificadores y Sumadores** y aplica la regla correcta.
- **Comprobación:** Prueba las combinaciones de la tabla de verdad y verifica ausencia de latches.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Bloques combinacionales: Multiplexores, Decodificadores y Sumadores** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Bloques combinacionales: Multiplexores, Decodificadores y Sumadores** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
