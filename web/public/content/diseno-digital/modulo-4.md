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

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Bloques combinacionales: Multiplexores, Decodificadores y Sumadores** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Con realimentación negativa, el Op-Amp ideal cumple dos reglas físicas: no entra corriente por sus entradas (\(i_+ = i_- = 0\)) y las iguala en tensión (\(v_+ = v_-\), cortocircuito virtual). En Op-Amp reales se añaden límites de rieles (\(\pm V_{CC}\)), ancho de banda (\(f_c = \text{GBWP}/|A_v|\)) y Slew Rate.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** El Full-Adder incluye una tercera entrada para el acarreo previo (*Carry-in*).
- **Comprobación:** Comprueba \(|V_o| < V_{\text{sat}}\) (sin recorte contra rieles) y la LKC en el nodo inversor.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno olvida conectar el acarreo de salida al siguiente bit del sumador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno olvida conectar el acarreo de salida al siguiente bit del sumador. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Con realimentación negativa, el Op-Amp ideal cumple dos reglas físicas: no entra corriente por sus entradas (\(i_+ = i_- = 0\)) y las iguala en tensión (\(v_+ = v_-\), cortocircuito virtual). En Op-Amp reales se añaden límites de rieles (\(\pm V_{CC}\)), ancho de banda (\(f_c = \text{GBWP}/|A_v|\)) y Slew Rate.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Bloques combinacionales: Multiplexores, Decodificadores y Sumadores** y aplica la regla correcta.
- **Comprobación:** Comprueba \(|V_o| < V_{\text{sat}}\) (sin recorte contra rieles) y la LKC en el nodo inversor.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Bloques combinacionales: Multiplexores, Decodificadores y Sumadores** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Bloques combinacionales: Multiplexores, Decodificadores y Sumadores** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
