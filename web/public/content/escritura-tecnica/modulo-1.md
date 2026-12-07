# Módulo 1: READMEs reproducibles y guías operativas (Runbooks)

**Objetivo:** Estructura mínima para que cualquier persona arranque un proyecto o resuelva una alerta a las 3 a.m.

#### Problema de apertura
Un compañero clona tu repo y falla al intentar levantarlo porque faltaban variables de entorno.

#### Marco teórico y modelo mental
Un README verificable responde en orden: qué hace, prerrequisitos exactos con versiones, comandos de arranque copia-y-pega, cómo verificar que funciona y qué hacer si falla.

**Ficha conceptual (las 5 preguntas clave para READMEs reproducibles y guías operativas (Runbooks)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: READMEs reproducibles y guías operativas (Runbooks) · Fundamentos · 1,5 h

Un README verificable responde en orden: qué hace, prerrequisitos exactos con versiones, comandos de arranque copia-y-pega, cómo verificar que funciona y qué hacer si falla.

![Diagrama conceptual de escritura-tecnica](/content/figures/fundamentos/gap-escritura.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Lista prerrequisitos. **Paso 2:** Provee `.env.example` documentado. **Paso 3:** Añade comando de verificación (`curl` o test) con la salida esperada.

#### Práctica guiada (predice antes de desplegar)
¿Qué debe ir primero en un Runbook de incidente?

<details>
<summary>Comprobar predicción</summary>

Cómo verificar el síntoma y cómo mitigar/revertir de forma segura antes de investigar la causa raíz profunda.

</details>

#### Detecta el error
Un README dice «instala las dependencias y corre el proyecto» sin comandos ni versiones.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **READMEs reproducibles y guías operativas (Runbooks)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **READMEs reproducibles y guías operativas (Runbooks)** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Cómo verificar el síntoma y cómo mitigar/revertir de forma segura antes de investigar la causa raíz profunda.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un README dice «instala las dependencias y corre el proyecto» sin comandos ni versiones.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un README dice «instala las dependencias y corre el proyecto» sin comandos ni versiones. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Se descompone el problema de escritura tecnica separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **READMEs reproducibles y guías operativas (Runbooks)** y aplica la regla correcta.
- **Comprobación:** Ejecuta la solución sobre el caso nominal y al menos un caso borde verificando la salida y ausencia de errores.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **READMEs reproducibles y guías operativas (Runbooks)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **READMEs reproducibles y guías operativas (Runbooks)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
