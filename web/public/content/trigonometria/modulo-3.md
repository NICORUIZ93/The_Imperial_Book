# Módulo 3: Identidades trigonométricas fundamentales

**Objetivo:** Identidad pitagórica \(\sin^2\theta + \cos^2\theta = 1\), suma de ángulos y ángulo doble/mitad.

#### Problema de apertura
Expresa \(\cos^2(\omega t)\) en función de \(\cos(2\omega t)\) para calcular potencia promedio AC.

#### Marco teórico y modelo mental
Las identidades permiten convertir productos de senoides en sumas de frecuencias (modulación en comunicaciones e integrales trigonométricas).

**Ficha conceptual (las 5 preguntas clave para Identidades trigonométricas fundamentales):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Identidades trigonométricas fundamentales · Aplicación · 2 h

Las identidades permiten convertir productos de senoides en sumas de frecuencias (modulación en comunicaciones e integrales trigonométricas).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Usa \(\cos(2\theta) = 2\cos^2\theta - 1\). **Paso 2:** Despeja: \(\cos^2(\omega t) = \frac{1 + \cos(2\omega t)}{2}\), mostrando componente DC de \(1/2\) más doble frecuencia.

#### Práctica guiada (predice antes de desplegar)
¿Cuánto vale el promedio en un periodo completo de \(\cos(2\omega t)\)?

<details>
<summary>Comprobar predicción</summary>

Cero (por simetría positiva y negativa).

</details>

#### Detecta el error
Un estudiante escribe \(\sin(a+b) = \sin a + \sin b\). Corrige con la identidad real de suma.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Identidades trigonométricas fundamentales** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Identidades trigonométricas fundamentales** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Cero (por simetría positiva y negativa).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante escribe \(\sin(a+b) = \sin a + \sin b\). Corrige con la identidad real de suma.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un estudiante escribe \(\sin(a+b) = \sin a + \sin b\). Corrige con la identidad real de suma. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Identidades trigonométricas fundamentales** y aplica la regla correcta.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Identidades trigonométricas fundamentales** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Identidades trigonométricas fundamentales** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
