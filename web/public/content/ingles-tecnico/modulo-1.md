# Módulo 1: Anatomía de un Stack Trace y mensajes de error

**Objetivo:** Lectura rápida de excepciones, códigos de salida, causas raíz y falsos cognados en consola.

#### Problema de apertura
Tienes 80 líneas rojas de traceback en terminal. ¿Qué dos líneas lees primero para no perder 15 minutos?

#### Marco teórico y modelo mental
En un stack trace o log de error, el orden varía según el lenguaje: Java/JS muestran primero el error arriba y la pila debajo; Python muestra la pila arriba y el error real en la **última línea**.

**Ficha conceptual (las 5 preguntas clave para Anatomía de un Stack Trace y mensajes de error):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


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
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Anatomía de un Stack Trace y mensajes de error** y aplica la regla correcta.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Anatomía de un Stack Trace y mensajes de error** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Anatomía de un Stack Trace y mensajes de error** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
