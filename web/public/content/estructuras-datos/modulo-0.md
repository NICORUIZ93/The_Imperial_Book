# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `foundations` y un lenguaje base (`python`, `javascript` o `java`).
> - **Resultado verificable:** Analizar complejidad temporal/espacial (Big-O) y elegir o implementar la estructura óptima para búsquedas, grafos y ordenamiento.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre demostraciones formales de lógica discreta (`matematicas-discretas`), aunque las aplica.

**Objetivo:** Módulo 0 de orientación y test diagnóstico de 10 preguntas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** Python 3, Node.js o Java para implementar y medir tiempos.

#### Problema de apertura
Tienes que buscar si un ID existe entre 1 millón de usuarios 1000 veces por segundo. ¿Lista o Hash Set?

#### Marco teórico y modelo mental
Escribir código que funcione con 10 registros es fácil; que siga respondiendo en milisegundos con 10 millones depende de tu elección de estructura de datos y algoritmo.

**Ficha conceptual (las 5 preguntas clave para Orientación y Puerta de Entrada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

Escribir código que funcione con 10 registros es fácil; que siga respondiendo en milisegundos con 10 millones depende de tu elección de estructura de datos y algoritmo.

#### Procedimiento y ejemplo resuelto paso a paso

Completa el diagnóstico inicial sobre bucles, recursión básica y referencias en memoria antes del Módulo 1.

#### Práctica guiada (predice antes de desplegar)
¿Cuántas comparaciones máximas necesita la búsqueda binaria en 1024 elementos ordenados?

<details>
<summary>Comprobar predicción</summary>

Solo \(\log_2(1024) = 10\) comparaciones.

</details>

#### Detecta el error
Un desarrollador anida dos bucles sobre 100 000 elementos (\(10^{10}\) operaciones) esperando que tarde milisegundos.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Solo \(\log_2(1024) = 10\) comparaciones.
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un desarrollador anida dos bucles sobre 100 000 elementos (\(10^{10}\) operaciones) esperando que tarde milisegundos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un desarrollador anida dos bucles sobre 100 000 elementos (\(10^{10}\) operaciones) esperando que tarde milisegundos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Se descompone el problema de estructuras datos separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Orientación y Puerta de Entrada** y aplica la regla correcta.
- **Comprobación:** Ejecuta la solución sobre el caso nominal y al menos un caso borde verificando la salida y ausencia de errores.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Orientación y Puerta de Entrada** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Puerta de Entrada** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
