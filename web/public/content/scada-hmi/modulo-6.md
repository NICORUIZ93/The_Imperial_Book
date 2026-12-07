# Módulo 6: Proyecto integrador: pantalla SCADA completa con alarmas y OEE

**Objetivo:** Panel Nivel 1–2 conectado vía OPC-UA/Modbus a simulación de proceso industrial.

#### Problema de apertura
En una aplicación real de **Proyecto SCADA**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Proyecto integrador: pantalla SCADA completa con alarmas y OEE**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Panel Nivel 1–2 conectado vía OPC-UA/Modbus a simulación de proceso industrial.). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Proyecto integrador: pantalla SCADA completa con alarmas y OEE):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de supervisión centralizada, historiadores, alarmas ISA-18.2 y KPIs (OEE) centrada en **Proyecto integrador: pantalla SCADA completa con alarmas y OEE**. |
| **Para qué sirve** | Para dar visibilidad operativa segura y trazabilidad de planta en tiempo real dentro del flujo de Proyecto integrador: pantalla SCADA completa con alarmas y OEE. |
| **De dónde sale** | Surge de la ergonomía operativa ISA-101 y adquisición vía OPC-UA/Modbus. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Proyecto integrador: pantalla SCADA completa con alarmas y OEE** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica gestión de alarmas sin inundación y cálculo exacto de OEE. |


### Tema 1: Proyecto integrador: pantalla SCADA completa con alarmas y OEE · Experto · 2,5 h

Panel Nivel 1–2 conectado vía OPC-UA/Modbus a simulación de proceso industrial.

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Proyecto SCADA**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Proyecto integrador: pantalla SCADA completa con alarmas y OEE** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Proyecto SCADA** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Proyecto integrador: pantalla SCADA completa con alarmas y OEE** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Proyecto integrador: pantalla SCADA completa con alarmas y OEE**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Proyecto integrador: pantalla SCADA completa con alarmas y OEE**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En automatización industrial, las señales analógicas se transmiten en lazo de corriente \(4\text{–}20\,\text{mA}\) (inmune a caídas de tensión y con detección de rotura de hilo bajo \(4\,\text{mA}\)); la lógica secuencial en PLC sigue el ciclo leer entradas → ejecutar programa → escribir salidas, y los buses deterministas validan tramas con CRC y tiempos de ciclo.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Verifica que la corriente viva esté en \([4, 20]\,\text{mA}\), que la lógica contemple falla segura (NC) y coherencia de unidades.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Proyecto integrador: pantalla SCADA completa con alarmas y OEE** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Proyecto integrador: pantalla SCADA completa con alarmas y OEE** consolidado, avanzas al siguiente eslabón de la ruta.
