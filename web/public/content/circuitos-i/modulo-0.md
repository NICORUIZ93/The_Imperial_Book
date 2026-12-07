# Módulo 0: Orientación y Puerta de Entrada (Circuitos I DC)

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `matematicas-base` (sistemas 2×2, 3×3 y prefijos SI).
> - **Resultado verificable:** Resolver cualquier red lineal en corriente continua (Ohm, Kirchhoff, Nodos, Mallas, Superposición, Thévenin y Norton).
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre circuitos AC fasoriales (`circuitos-ii`), transitorios/semiconductores (`electronica-i`) ni lógica digital (`diseno-digital`).

**Objetivo:** Verificar los prerrequisitos de entrada antes de comenzar el Módulo 1.

#### Problema de apertura
¿Cuentas con el dominio algebraico, físico o matemático previo necesario para abordar **Orientación y Puerta de Entrada (Circuitos I DC)** sin atascarte en despejes o signos?

#### Marco teórico y modelo mental
El Módulo 0 sirve exclusivamente como orientación, mapa de ruta y puerta de entrada diagnóstica. El contenido técnico formal inicia en el Módulo 1.

**Ficha conceptual (las 5 preguntas clave para Orientación y Puerta de Entrada (Circuitos I DC)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Relación física entre voltaje, corriente, resistencia y potencia en redes de corriente continua. |
| **Para qué sirve** | Calcular corrientes, caídas de tensión y potencias en cualquier circuito lineal DC. |
| **De dónde sale** | De las leyes de conservación de carga (LKC) y energía (LKV) junto a la Ley de Ohm. |
| **Por qué se aplica aquí** | Porque todo diseño electrónico o de control parte de polarizar y alimentar correctamente redes DC. |
| **Cómo se comprueba** | Verificando que en cada nodo \(\sum I = 0\) y en la red completa \(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\). |


### Tema 1: Puerta de entrada (Diagnóstico de 10 preguntas) · Básico · 30 min

#### Procedimiento y ejemplo resuelto paso a paso (Diagnóstico)

1) `1 mA` en amperios; 2) `4.7 kΩ` en ohmios; 3) despeja `I` en `12 = 4·I`; 4) resuelve `2x + y = 5, x - y = 1`; 5) `1/(1/6 + 1/3)`; 6) potencia si `V=10 V, I=2 A`; 7) unidad de carga; 8) signos en lazo cerrado; 9) `10^6` prefijo; 10) sistema 2×2 paralelo.

<details>
<summary>Ver respuestas del diagnóstico inicial</summary>

1) `10^-3 A`, 2) `4700 Ω`, 3) `3 A`, 4) `x=2, y=1`, 5) `2 Ω`, 6) `20 W`, 7) Culombio (C), 8) suma de caídas = suma de subidas, 9) Mega (M), 10) sin solución única.

</details>

#### Práctica guiada (predice antes de desplegar)
Identifica cuáles de las 10 preguntas fallaste o dudaste antes de abrir el desplegable.

<details>
<summary>Comprobar criterio de paso</summary>

Si acertaste al menos 8/10, avanza al Módulo 1; si no, repasa el prerrequisito indicado en el Contrato del curso.

</details>

#### Detecta el error
Un estudiante salta directamente a mallas o fasores sin dominar despejes 2×2 ni prefijos SI (m, µ, k, M) y pierde horas por errores de escala.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Completa y registra tus respuestas del diagnóstico inicial en tu bitácora.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Completa y registra tus respuestas del diagnóstico inicial en tu bitácora. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** 1) `10^-3 A`, 2) `4700 Ω`, 3) `3 A`, 4) `x=2, y=1`, 5) `2 Ω`, 6) `20 W`, 7) Culombio (C), 8) suma de caídas = suma de subidas, 9) Mega (M), 10) sin solución única.
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Aprobaste al menos 8/10 preguntas del diagnóstico? — Si fallas, vuelve al curso prerrequisito.
2. **Criterio 2:** ¿Tienes claro qué cubre y qué NO cubre este curso? — Si fallas, relee el *Contrato del curso*.
3. **Criterio 3:** ¿Tienes lista tu carpeta o cuaderno de laboratorio? — Si fallas, créala antes de pasar al Módulo 1.

#### Puente al siguiente módulo
Con el diagnóstico superado, inicia el Módulo 1.
