# Módulo 3: Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)

**Objetivo:** Interpretación exacta de requisitos RFC 2119 y hojas de datos de componentes electrónicos.

#### Problema de apertura
Un datasheet dice *Absolute Max Vcc = 6 V, Recommended Operating = 3.3 V*. ¿A qué voltaje lo alimentas?

#### Marco teórico y modelo mental
En estándares de red (RFC 2119), `MUST` / `SHALL` es requisito absoluto, `SHOULD` es recomendado salvo razón justificada y `MAY` es opcional. En datasheets electrónicos, *Absolute Maximum Ratings* marca el límite de destrucción física, nunca el punto de operación normal.

### Tema 1: Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY) · Aplicación · 1,5 h

En estándares de red (RFC 2119), `MUST` / `SHALL` es requisito absoluto, `SHOULD` es recomendado salvo razón justificada y `MAY` es opcional. En datasheets electrónicos, *Absolute Maximum Ratings* marca el límite de destrucción física, nunca el punto de operación normal.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Revisa *Recommended Operating Conditions*. **Paso 2:** Alimenta a **3.3 V** (nunca cerca de 6 V, límite de daño físico).

#### Práctica guiada (predice antes de desplegar)
En un RFC, ¿qué obligación impone la palabra `MUST`?

<details>
<summary>Comprobar predicción</summary>

Es un requisito absoluto e innegociable de la especificación.

</details>

#### Detecta el error
Un ingeniero diseña un circuito operando de forma continua en el valor *Absolute Maximum Rating*.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un ingeniero diseña un circuito operando de forma continua en el valor *Absolute Maximum Rating*.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Se descompone el problema de ingles tecnico separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.

</details>

