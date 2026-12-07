# Módulo 1: Anatomía de un Stack Trace y mensajes de error

**Objetivo:** Lectura rápida de excepciones, códigos de salida, causas raíz y falsos cognados en consola.

#### Problema de apertura
Tienes 80 líneas rojas de traceback en terminal. ¿Qué dos líneas lees primero para no perder 15 minutos?

#### Marco teórico y modelo mental
En un stack trace o log de error, el orden varía según el lenguaje: Java/JS muestran primero el error arriba y la pila debajo; Python muestra la pila arriba y el error real en la **última línea**.

### Tema 1: Anatomía de un Stack Trace y mensajes de error · Fundamentos · 1,5 h

En un stack trace o log de error, el orden varía según el lenguaje: Java/JS muestran primero el error arriba y la pila debajo; Python muestra la pila arriba y el error real en la **última línea**.

![Diagrama conceptual de ingles-tecnico](/content/figures/fundamentos/gap-ingles.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Ubica la clase de error (`NullPointerException`, `KeyError`, `ECONNREFUSED`). **Paso 2:** Lee el mensaje literal (`connection refused on port 5432`). **Paso 3:** Busca la primera línea que apunta a *tu propio código*, no a librerías.

#### Práctica guiada (predice antes de desplegar)
¿Qué significa `EADDRINUSE` al levantar un servidor?

<details>
<summary>Comprobar predicción</summary>

Que otro proceso ya está ocupando ese mismo puerto TCP.

</details>

#### Detecta el error
Un alumno intenta arreglar un error leyendo solo la línea del framework interno en vez de buscar su archivo en la traza.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno intenta arreglar un error leyendo solo la línea del framework interno en vez de buscar su archivo en la traza.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En inglés técnico para ingeniería, se prioriza precisión terminológica (*latency vs throughput*, *idempotent*, *deprecated*), verbos imperativos claros en documentación/PRs y lectura estructurada de RFCs y errores.
- **Comprobación:** Verifica que el término elegido coincida exactamente con el contexto técnico (arquitectura, código, log o ticket).

</details>

