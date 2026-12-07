# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `automatizacion-industrial` y `redes-industriales`.
> - **Resultado verificable:** Diseñar interfaces HMI de alto rendimiento (sin fatiga visual), configurar ciclos de vida de alarmas y calcular OEE en planta.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre programación interna de lógica PLC (`automatizacion-industrial`).

**Objetivo:** Módulo 0 de orientación y diagnóstico sobre PLCs y redes Modbus/OPC-UA.

#### Problema de apertura
En una aplicación real de **Orientación**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Orientación y Puerta de Entrada**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Módulo 0 de orientación y diagnóstico sobre PLCs y redes Modbus/OPC-UA.). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Orientación y Puerta de Entrada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de supervisión centralizada, historiadores, alarmas ISA-18.2 y KPIs (OEE) centrada en **Orientación y Puerta de Entrada**. |
| **Para qué sirve** | Para dar visibilidad operativa segura y trazabilidad de planta en tiempo real dentro del flujo de Orientación y Puerta de Entrada. |
| **De dónde sale** | Surge de la ergonomía operativa ISA-101 y adquisición vía OPC-UA/Modbus. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Orientación y Puerta de Entrada** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica gestión de alarmas sin inundación y cálculo exacto de OEE. |


### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows:** Python 3 / OpenPLC Editor / simulador SCADA web según el módulo.
- **macOS:** Python 3 (`brew install python`) y simuladores en navegador/Docker.
- **Linux:** `sudo apt install python3` y herramientas abiertas de simulación.

### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

Módulo 0 de orientación y diagnóstico sobre PLCs y redes Modbus/OPC-UA.

#### Procedimiento y ejemplo resuelto paso a paso

1. Verifica tus respuestas del diagnóstico inicial de 10 preguntas sobre los prerrequisitos declarados antes de pasar al Módulo 1.

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Orientación**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Orientación y Puerta de Entrada** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Orientación** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Orientación y Puerta de Entrada** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Orientación y Puerta de Entrada**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Orientación y Puerta de Entrada**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** El cálculo diferencial e integral modela tasas de cambio instantáneas y acumulación continua. Para resolver límites indeterminados se factoriza o aplica L'Hôpital; en integrales se busca una antiderivada por sustitución o partes; en EDOs se separa o usa ecuación característica.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Deriva la antiderivada hallada o sustituye la función solución en la EDO original para verificar la identidad.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Orientación y Puerta de Entrada** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Puerta de Entrada** consolidado, avanzas al siguiente eslabón de la ruta.
