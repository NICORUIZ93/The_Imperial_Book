# Módulo 8: Inversores monofásicos y trifásicos (SPWM y SVPWM)

**Objetivo:** Puente H, modulación senoidal SPWM, espacio vectorial SVPWM y distorsión armónica (THD).

#### Problema de apertura
En una aplicación real de **Inversores**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Inversores monofásicos y trifásicos (SPWM y SVPWM)**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Puente H, modulación senoidal SPWM, espacio vectorial SVPWM y distorsión armónica (THD).). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Inversores monofásicos y trifásicos (SPWM y SVPWM)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de convertidores conmutados (rectificadores, DC-DC, inversores PWM) centrada en **Inversores monofásicos y trifásicos (SPWM y SVPWM)**. |
| **Para qué sirve** | Para transformar energía eléctrica con alta eficiencia hacia cargas y motores dentro del flujo de Inversores monofásicos y trifásicos (SPWM y SVPWM). |
| **De dónde sale** | Surge del balance volt-segundo en inductores y carga en capacitores. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Inversores monofásicos y trifásicos (SPWM y SVPWM)** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica ciclo útil D en (0,1), rizado y pérdidas térmicas. |


### Tema 1: Inversores monofásicos y trifásicos (SPWM y SVPWM) · Experto · 2,5 h

Puente H, modulación senoidal SPWM, espacio vectorial SVPWM y distorsión armónica (THD).

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Inversores**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Inversores monofásicos y trifásicos (SPWM y SVPWM)** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Inversores** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Inversores monofásicos y trifásicos (SPWM y SVPWM)** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Inversores monofásicos y trifásicos (SPWM y SVPWM)**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Inversores monofásicos y trifásicos (SPWM y SVPWM)**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Con realimentación negativa, el Op-Amp ideal cumple dos reglas físicas: no entra corriente por sus entradas (\(i_+ = i_- = 0\)) y las iguala en tensión (\(v_+ = v_-\), cortocircuito virtual). En Op-Amp reales se añaden límites de rieles (\(\pm V_{CC}\)), ancho de banda (\(f_c = \text{GBWP}/|A_v|\)) y Slew Rate.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Comprueba \(|V_o| < V_{\text{sat}}\) (sin recorte contra rieles) y la LKC en el nodo inversor.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Inversores monofásicos y trifásicos (SPWM y SVPWM)** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Inversores monofásicos y trifásicos (SPWM y SVPWM)** consolidado, avanzas al siguiente eslabón de la ruta.
