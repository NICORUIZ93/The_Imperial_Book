# Módulo 0: Orientación y Diagnóstico de Lectura Técnica

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Ninguno (Capa 0 Transversal).
> - **Resultado verificable:** Leer documentación técnica, datasheets, stack traces y RFCs sin traducir palabra por palabra.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre gramática conversacional general ni escritura de informes (`escritura-tecnica`).

**Objetivo:** Módulo 0 de orientación y puerta de entrada diagnóstica de 10 preguntas en inglés técnico.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** abre cualquier navegador o terminal con diccionario técnico y hojas de referencia MDN / Python Docs.

#### Problema de apertura
Te aparece `Permission denied (publickey)` o `Deprecated since 3.10` en consola. ¿Cómo interpretas al instante la causa y acción?

#### Marco teórico y modelo mental
El inglés técnico usa un vocabulario acotado y estructuras repetitivas (imperativos, condicionales, voz pasiva y falsos cognados). Dominar esas piezas desbloquea el 90 % de la documentación real.

**Ficha conceptual (las 5 preguntas clave para Orientación y Diagnóstico de Lectura Técnica):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: Orientación y Diagnóstico de Lectura Técnica · Fundamentos · 0,5 h

El inglés técnico usa un vocabulario acotado y estructuras repetitivas (imperativos, condicionales, voz pasiva y falsos cognados). Dominar esas piezas desbloquea el 90 % de la documentación real.

#### Procedimiento y ejemplo resuelto paso a paso

Responde el diagnóstico de 10 términos: 1) `Deprecated`, 2) `Fallback`, 3) `Throughput`, 4) `Overhead`, 5) `Idempotent`, 6) `Breaking change`, 7) `Upstream`, 8) `Stale`, 9) `Threshold`, 10) `Pin a version`.

**Respuestas:** 1) Obsoleto/pronto a retirarse; 2) Plan B automático; 3) Caudal procesado por segundo; 4) Costo extra de cómputo/red; 5) Repetible sin cambiar resultado; 6) Cambio incompatible; 7) Origen/servidor destino; 8) Desactualizado; 9) Umbral; 10) Fijar versión exacta.

#### Práctica guiada (predice antes de desplegar)
¿Qué significa `Actually` en un texto técnico frente a `Currently`?

<details>
<summary>Comprobar predicción</summary>

`Actually` significa *en realidad*, no *actualmente* (`currently`).

</details>

#### Detecta el error
Un estudiante traduce `eventually consistent` como «eventualmente consistente (quizás nunca)» en vez de *consistente con el tiempo (consistencia final)*.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Orientación y Diagnóstico de Lectura Técnica** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Orientación y Diagnóstico de Lectura Técnica** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** `Actually` significa *en realidad*, no *actualmente* (`currently`).
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante traduce `eventually consistent` como «eventualmente consistente (quizás nunca)» en vez de *consistente con el tiempo (consistencia final)*.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un estudiante traduce `eventually consistent` como «eventualmente consistente (quizás nunca)» en vez de *consistente con el tiempo (consistencia final)*. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Se descompone el problema de ingles tecnico separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Orientación y Diagnóstico de Lectura Técnica** y aplica la regla correcta.
- **Comprobación:** Ejecuta la solución sobre el caso nominal y al menos un caso borde verificando la salida y ausencia de errores.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Orientación y Diagnóstico de Lectura Técnica** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Diagnóstico de Lectura Técnica** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
