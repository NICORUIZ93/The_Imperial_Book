# Módulo 3: Modbus TCP: encapsulación Ethernet y mapeo de registros

**Objetivo:** Puerto 502, MBAP Header, *endianness* (Big/Little Endian en floats de 32 bits) y diagnóstico.

#### Problema de apertura
En una aplicación real de **Modbus TCP**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Modbus TCP: encapsulación Ethernet y mapeo de registros**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Puerto 502, MBAP Header, *endianness* (Big/Little Endian en floats de 32 bits) y diagnóstico.). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Modbus TCP: encapsulación Ethernet y mapeo de registros):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de buses de campo deterministas (Modbus, Profinet, EtherCAT, CAN, OPC-UA) centrada en **Modbus TCP: encapsulación Ethernet y mapeo de registros**. |
| **Para qué sirve** | Para interconectar PLCs, sensores y accionamientos con latencia acotada dentro del flujo de Modbus TCP: encapsulación Ethernet y mapeo de registros. |
| **De dónde sale** | Surge del modelo OSI adaptado a entornos industriales con ruido eléctrico. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Modbus TCP: encapsulación Ethernet y mapeo de registros** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica tramas CRC, direccionamiento y tiempos de ciclo. |


### Tema 1: Modbus TCP: encapsulación Ethernet y mapeo de registros · Aplicación · 2 h

Puerto 502, MBAP Header, *endianness* (Big/Little Endian en floats de 32 bits) y diagnóstico.

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Modbus TCP**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Modbus TCP: encapsulación Ethernet y mapeo de registros** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Modbus TCP** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Modbus TCP: encapsulación Ethernet y mapeo de registros** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Modbus TCP: encapsulación Ethernet y mapeo de registros**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Modbus TCP: encapsulación Ethernet y mapeo de registros**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En automatización industrial, las señales analógicas se transmiten en lazo de corriente \(4\text{–}20\,\text{mA}\) (inmune a caídas de tensión y con detección de rotura de hilo bajo \(4\,\text{mA}\)); la lógica secuencial en PLC sigue el ciclo leer entradas → ejecutar programa → escribir salidas, y los buses deterministas validan tramas con CRC y tiempos de ciclo.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Verifica que la corriente viva esté en \([4, 20]\,\text{mA}\), que la lógica contemple falla segura (NC) y coherencia de unidades.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Modbus TCP: encapsulación Ethernet y mapeo de registros** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Modbus TCP: encapsulación Ethernet y mapeo de registros** consolidado, avanzas al siguiente eslabón de la ruta.
