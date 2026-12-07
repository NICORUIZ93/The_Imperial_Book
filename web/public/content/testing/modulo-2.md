# Módulo 2: Pirámide de pruebas: Unitarias, Integración y E2E

**Objetivo:** Velocidad, costo de mantenimiento y qué probar en cada nivel sin duplicar esfuerzos.

#### Problema de apertura
¿Dónde pruebas las 20 reglas fiscales de un carrito: en 20 tests E2E con navegador o en 20 tests unitarios?

#### Marco teórico y modelo mental
La base son pruebas unitarias rápidas en memoria (reglas de negocio puras); la capa media valida integración real con BD/HTTP (p. ej. Testcontainers); la punta E2E valida flujos críticos de punta a punta.

**Ficha conceptual (las 5 preguntas clave para Pirámide de pruebas: Unitarias, Integración y E2E):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Pirámide de pruebas: Unitarias, Integración y E2E** dentro de `testing`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Pirámide de pruebas: Unitarias, Integración y E2E** en proyectos de testing. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `testing`. |
| **Por qué se aplica aquí** | Porque dominar **Pirámide de pruebas: Unitarias, Integración y E2E** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Pirámide de pruebas: Unitarias, Integración y E2E**. |


### Tema 1: Pirámide de pruebas: Unitarias, Integración y E2E · Aplicación · 1,5 h

La base son pruebas unitarias rápidas en memoria (reglas de negocio puras); la capa media valida integración real con BD/HTTP (p. ej. Testcontainers); la punta E2E valida flujos críticos de punta a punta.

#### Procedimiento y ejemplo resuelto paso a paso

En **20 tests unitarios** (corren en milisegundos) y solo 1–2 flujos E2E para verificar que UI + API + BD conectan bien.

#### Práctica guiada (predice antes de desplegar)
¿Qué problema causa el anti-patrón «cono de helado» (casi todo E2E)?

<details>
<summary>Comprobar predicción</summary>

Suites lentas, frágiles ante cambios de CSS/DOM y difíciles de diagnosticar.

</details>

#### Detecta el error
Un equipo levanta Docker y navegador real solo para probar una función matemática pura.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Pirámide de pruebas: Unitarias, Integración y E2E** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Pirámide de pruebas: Unitarias, Integración y E2E** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Suites lentas, frágiles ante cambios de CSS/DOM y difíciles de diagnosticar.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un equipo levanta Docker y navegador real solo para probar una función matemática pura.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un equipo levanta Docker y navegador real solo para probar una función matemática pura. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Pirámide de pruebas: Unitarias, Integración y E2E** y aplica la regla correcta.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Pirámide de pruebas: Unitarias, Integración y E2E** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Pirámide de pruebas: Unitarias, Integración y E2E** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
