# Módulo 5: Especificaciones técnicas (RFC internos) y síntesis ejecutiva

**Objetivo:** Propuestas de diseño antes de codificar grandes cambios y resúmenes en pirámide invertida.

#### Problema de apertura
Debes proponer una migración de mensajería a dirección técnica en 1 página.

### Tema 1: Especificaciones técnicas (RFC internos) y síntesis ejecutiva · Integración · 1,5 h

La pirámide invertida coloca la conclusión y el impacto en las primeras 3 líneas, dejando los detalles técnicos y anexos después.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Resumen en 3 líneas (problema, propuesta, costo/beneficio). **Paso 2:** Arquitectura y riesgos. **Paso 3:** Plan de rollback.

#### Práctica guiada (predice antes de desplegar)
¿Por qué escribir un RFC antes de programar un cambio grande?

<details>
<summary>Comprobar predicción</summary>

Detectar fallos de diseño en texto cuesta horas; detectarlos tras programar cuesta semanas.

</details>

#### Detecta el error
Un documento empieza con 4 páginas de historia antes de decir qué propone hacer.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un documento empieza con 4 páginas de historia antes de decir qué propone hacer.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Se descompone el problema de escritura tecnica separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.

</details>

