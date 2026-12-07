# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `calculo` (derivadas e integrales básicas) y `trigonometria` (vectores/ángulos).
> - **Resultado verificable:** Deducir la física de condensadores (\(i = C\,dv/dt\)), bobinas (\(v = L\,di/dt\)) e interferencia electromagnética.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre análisis nodal/mallas de circuitos (`circuitos-electronica`), al cual sirve de base física.

**Objetivo:** Módulo 0 de orientación y test diagnóstico de 10 preguntas sobre vectores y derivadas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** calculadora científica y cuaderno para diagramas de campo.

#### Problema de apertura
¿Por qué un inductor se opone a cambios bruscos de corriente mientras un condensador se opone a cambios bruscos de voltaje?

#### Marco teórico y modelo mental
Las leyes de Kirchhoff y las ecuaciones de \(C\) y \(L\) no son reglas mágicas: son consecuencias directas de los campos eléctrico y magnético.

**Ficha conceptual (las 5 preguntas clave para Orientación y Puerta de Entrada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

Las leyes de Kirchhoff y las ecuaciones de \(C\) y \(L\) no son reglas mágicas: son consecuencias directas de los campos eléctrico y magnético.

#### Procedimiento y ejemplo resuelto paso a paso

Completa el diagnóstico de 10 preguntas sobre derivadas, integrales y vectores antes del Módulo 1.

#### Práctica guiada (predice antes de desplegar)
¿Qué unidad mide la carga eléctrica en el Sistema Internacional?

<details>
<summary>Comprobar predicción</summary>

El culombio (\(\text{C}\)).

</details>

#### Detecta el error
Un alumno confunde campo eléctrico (\(\text{N/C}\)) con fuerza eléctrica (\(\text{N}\)).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** El culombio (\(\text{C}\)).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno confunde campo eléctrico (\(\text{N/C}\)) con fuerza eléctrica (\(\text{N}\)).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno confunde campo eléctrico (\(\text{N/C}\)) con fuerza eléctrica (\(\text{N}\)). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Las leyes del electromagnetismo relacionan fuentes (cargas y corrientes) con campos \(\vec{E}\) y \(\vec{B}\) mediante integrales de superficie (Gauss) y línea (Ampère), y la inducción electromagnética establece \(\mathcal{E} = -d\Phi_B/dt\) (Faraday-Lenz).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Orientación y Puerta de Entrada** y aplica la regla correcta.
- **Comprobación:** Verifica las unidades del SI (N/C, V/m, T, Wb) y el signo/dirección física por regla de la mano derecha o Ley de Lenz.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Orientación y Puerta de Entrada** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Puerta de Entrada** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
