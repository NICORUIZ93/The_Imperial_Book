# Módulo 1: Anatomía de un Stack Trace y mensajes de error

**Objetivo:** Lectura rápida de excepciones, códigos de salida, causas raíz y falsos cognados en consola.

#### Problema de apertura
Tienes 80 líneas rojas de traceback en terminal. ¿Qué dos líneas lees primero para no perder 15 minutos?

#### Marco teórico y modelo mental
En un stack trace o log de error, el orden varía según el lenguaje: Java/JS muestran primero el error arriba y la pila debajo; Python muestra la pila arriba y el error real en la **última línea**.

**Ficha conceptual (las 5 preguntas clave para Anatomía de un Stack Trace y mensajes de error):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Anatomía de un Stack Trace y mensajes de error** dentro de `ingles-tecnico`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Anatomía de un Stack Trace y mensajes de error** en proyectos de ingles tecnico. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ingles-tecnico`. |
| **Por qué se aplica aquí** | Porque dominar **Anatomía de un Stack Trace y mensajes de error** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Anatomía de un Stack Trace y mensajes de error**. |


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

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Anatomía de un Stack Trace y mensajes de error** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Anatomía de un Stack Trace y mensajes de error** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Que otro proceso ya está ocupando ese mismo puerto TCP.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno intenta arreglar un error leyendo solo la línea del framework interno en vez de buscar su archivo en la traza.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno intenta arreglar un error leyendo solo la línea del framework interno en vez de buscar su archivo en la traza. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En inglés técnico para ingeniería, se prioriza precisión terminológica (*latency vs throughput*, *idempotent*, *deprecated*), verbos imperativos claros en documentación/PRs y lectura estructurada de RFCs y errores.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Anatomía de un Stack Trace y mensajes de error** y aplica la regla correcta.
- **Comprobación:** Verifica que el término elegido coincida exactamente con el contexto técnico (arquitectura, código, log o ticket).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Anatomía de un Stack Trace y mensajes de error** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Anatomía de un Stack Trace y mensajes de error** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
