# Módulo 4: Bloques combinacionales: Multiplexores, Decodificadores y Sumadores

**Objetivo:** Selector MUX, decodificador de direcciones, Half-Adder y Full-Adder con acarreo.

#### Problema de apertura
Un MUX 4:1 necesita cuántas líneas de selección?

#### Marco teórico y modelo mental
Un multiplexor (MUX) actúa como un selector digital de canales; conectado en cascada puede implementar cualquier tabla de verdad.

**Ficha conceptual (las 5 preguntas clave para Bloques combinacionales: Multiplexores, Decodificadores y Sumadores):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de lógica combinacional, secuencial y descripción de hardware (HDL/FPGA) centrada en **Bloques combinacionales: Multiplexores, Decodificadores y Sumadores**. |
| **Para qué sirve** | Para construir circuitos digitales síncronos verificables en silicio/FPGA dentro del flujo de Bloques combinacionales: Multiplexores, Decodificadores y Sumadores. |
| **De dónde sale** | Surge del álgebra de Boole y máquinas de estados finitos (FSM). |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Bloques combinacionales: Multiplexores, Decodificadores y Sumadores** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: valida tabla de verdad, simulación y tiempos setup/hold. |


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

- **Mapa de la pregunta:** **TE DAN:** Dos bloques aritméticos combinacionales: Half-Adder (semisumador) y Full-Adder (sumador completo). **TE PIDEN:** Explicar la diferencia estructural y funcional entre ambos.
- **Regla aplicada y por qué (teoría):** Un Half-Adder suma dos bits (\(A, B\)) generando Suma \(S = A \oplus B\) y Acarreo \(C_{\text{out}} = A \cdot B\). Un Full-Adder añade una tercera entrada de acarreo previo (\(C_{\text{in}}\)) para poder encadenar sumadores de múltiples bits.
- **Paso 1 · Planteamiento y cálculo:** En el Full-Adder, \(S = A \oplus B \oplus C_{\text{in}}\) y \(C_{\text{out}} = AB + C_{\text{in}}(A \oplus B)\). Sin \(C_{\text{in}}\), solo se puede sumar el bit menos significativo (LSB).
- **Comprobación:** Verifica el caso \(A=1, B=1, C_{\text{in}}=1\): el Full-Adder entrega \(S=1\) y \(C_{\text{out}}=1\) (\(1+1+1 = 3_{10} = 11_2\)).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno olvida conectar el acarreo de salida al siguiente bit del sumador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un sumador multibit en cascada donde se omitió conectar el acarreo de salida \(C_{\text{out}}\) hacia el siguiente bit. **TE PIDEN:** Identificar la falla lógica y corregirla.
- **Regla aplicada y por qué (teoría):** En un sumador con propagación de acarreo (*ripple-carry adder*), el acarreo generado en el bit \(i\) (\(C_{\text{out},i}\)) representa una potencia de \(2^{i+1}\) y debe conectarse obligatoriamente a la entrada \(C_{\text{in},i+1}\) del bit siguiente.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Al dejar \(C_{\text{in},i+1}\) desconectado (o en `0`), cada bit suma de forma aislada y las sumas con acarreo (como `01 + 01`) producen un resultado erróneo (`00` en lugar de `10`). **Corrección:** Conecta \(C_{\text{out},i} \to C_{\text{in},i+1}\) en todos los Full-Adders en cascada.
- **Comprobación:** Prueba la suma `0011 + 0001` (`3 + 1`): con los acarreos conectados se propaga hasta el bit 2 dando `0100` (`4`) ✓.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Bloques combinacionales: Multiplexores, Decodificadores y Sumadores** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Bloques combinacionales: Multiplexores, Decodificadores y Sumadores** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
