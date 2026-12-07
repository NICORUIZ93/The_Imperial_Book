# Módulo 5: TDD práctico y pruebas en CI

**Objetivo:** Ciclo Rojo-Verde-Refactor y métricas útiles (confianza ante refactorización, no cobertura vacía).

#### Problema de apertura
¿Cómo sabes si una prueba unitaria realmente detecta bugs?

#### Marco teórico y modelo mental
Escribir el test primero (Rojo) obliga a pensar la interfaz antes que la implementación; hacerlo pasar mínimo (Verde) y limpiar (Refactor) mantiene el código simple.

**Ficha conceptual (las 5 preguntas clave para TDD práctico y pruebas en CI):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **TDD práctico y pruebas en CI** dentro de `testing`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **TDD práctico y pruebas en CI** en proyectos de testing. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `testing`. |
| **Por qué se aplica aquí** | Porque dominar **TDD práctico y pruebas en CI** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **TDD práctico y pruebas en CI**. |


### Tema 1: TDD práctico y pruebas en CI · Integración · 1,5 h

Escribir el test primero (Rojo) obliga a pensar la interfaz antes que la implementación; hacerlo pasar mínimo (Verde) y limpiar (Refactor) mantiene el código simple.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Introduce intencionalmente un bug en la condición (ej. `>` por `>=`). **Paso 2:** Verifica que el test falle.

#### Práctica guiada (predice antes de desplegar)
¿100 % de cobertura de líneas garantiza 0 bugs?

<details>
<summary>Comprobar predicción</summary>

No; puedes ejecutar todas las líneas sin validar casos borde ni requisitos faltantes.

</details>

#### Detecta el error
Un desarrollador desactiva tests en CI con `.skip` para que el pipeline pase en verde.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **TDD práctico y pruebas en CI** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **TDD práctico y pruebas en CI** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** No; puedes ejecutar todas las líneas sin validar casos borde ni requisitos faltantes.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un desarrollador desactiva tests en CI con `.skip` para que el pipeline pase en verde.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un desarrollador desactiva tests en CI con `.skip` para que el pipeline pase en verde. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **TDD práctico y pruebas en CI** y aplica la regla correcta.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **TDD práctico y pruebas en CI** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **TDD práctico y pruebas en CI** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
