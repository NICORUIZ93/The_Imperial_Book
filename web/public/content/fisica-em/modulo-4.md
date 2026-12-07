# Módulo 4: Ley de Faraday, Ley de Lenz e Inductancia (origen de v = L di/dt)

**Objetivo:** Flujo magnético \(\Phi_B\), fuerza electromotriz inducida \(\mathcal{E} = -N\frac{d\Phi_B}{dt}\) e inductancia \(L\).

#### Problema de apertura
Una bobina de \(20\,\text{mH}\) experimenta un cambio de corriente de \(50\,\text{A/s}\). Calcula el voltaje inducido.

#### Marco teórico y modelo mental
Un flujo magnético variable induce un voltaje que **se opone** al cambio que lo produjo (Ley de Lenz, signo menos). En una bobina con \(\Phi_B = Li/N\), resulta \(v = L\frac{di}{dt}\).

**Ficha conceptual (las 5 preguntas clave para Ley de Faraday, Ley de Lenz e Inductancia (origen de v = L di/dt)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Ley de Faraday, Ley de Lenz e Inductancia (origen de v = L di/dt) · Integración · 2,5 h

Un flujo magnético variable induce un voltaje que **se opone** al cambio que lo produjo (Ley de Lenz, signo menos). En una bobina con \(\Phi_B = Li/N\), resulta \(v = L\frac{di}{dt}\).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(v = L\frac{di}{dt}\). **Paso 2:** \(v = (20\times 10^{-3})(50) = 1.0\,\text{V}\).

#### Práctica guiada (predice antes de desplegar)
¿Por qué abrir de golpe un interruptor en serie con una bobina genera una chispa o pico de alto voltaje?

<details>
<summary>Comprobar predicción</summary>

Porque \(di/dt\) se vuelve enorme y \(v = L\,di/dt\) dispara la tensión.

</details>

#### Detecta el error
Un alumno olvida que un campo magnético constante (sin variación temporal) NO induce voltaje.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Ley de Faraday, Ley de Lenz e Inductancia (origen de v = L di/dt)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Ley de Faraday, Ley de Lenz e Inductancia (origen de v = L di/dt)** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Porque \(di/dt\) se vuelve enorme y \(v = L\,di/dt\) dispara la tensión.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno olvida que un campo magnético constante (sin variación temporal) NO induce voltaje.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno olvida que un campo magnético constante (sin variación temporal) NO induce voltaje. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Las leyes del electromagnetismo relacionan fuentes (cargas y corrientes) con campos \(\vec{E}\) y \(\vec{B}\) mediante integrales de superficie (Gauss) y línea (Ampère), y la inducción electromagnética establece \(\mathcal{E} = -d\Phi_B/dt\) (Faraday-Lenz).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Ley de Faraday, Ley de Lenz e Inductancia (origen de v = L di/dt)** y aplica la regla correcta.
- **Comprobación:** Verifica las unidades del SI (N/C, V/m, T, Wb) y el signo/dirección física por regla de la mano derecha o Ley de Lenz.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Ley de Faraday, Ley de Lenz e Inductancia (origen de v = L di/dt)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Ley de Faraday, Ley de Lenz e Inductancia (origen de v = L di/dt)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
