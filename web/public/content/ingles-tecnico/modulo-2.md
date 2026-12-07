# Módulo 2: Lectura eficiente de Documentación Oficial y APIs

**Objetivo:** Estrategia de escaneo para MDN, Spring Docs, Kubernetes Docs y man pages (`Synopsis`, `Flags`, `Caveats`).

#### Problema de apertura
Necesitas usar una función nueva en 3 minutos sin leer un tutorial de 20 páginas.

#### Marco teórico y modelo mental
La documentación oficial sigue un patrón estable: *Signature / Synopsis* (qué entra y qué sale), *Parameters / Flags*, *Return value*, *Throws / Errors* y *Caveats / Warnings*.

**Ficha conceptual (las 5 preguntas clave para Lectura eficiente de Documentación Oficial y APIs):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: Lectura eficiente de Documentación Oficial y APIs · Aplicación · 1,5 h

La documentación oficial sigue un patrón estable: *Signature / Synopsis* (qué entra y qué sale), *Parameters / Flags*, *Return value*, *Throws / Errors* y *Caveats / Warnings*.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Lee la firma y tipos de retorno. **Paso 2:** Revisa los *Warnings/Notes* (ahí viven las trampas). **Paso 3:** Copia el ejemplo mínimo verificable.

#### Práctica guiada (predice antes de desplegar)
En un `man page` de Linux, ¿qué indican los corchetes `[--flag]`?

<details>
<summary>Comprobar predicción</summary>

Que la bandera o argumento es **opcional**.

</details>

#### Detecta el error
Un desarrollador omite la sección *Thread safety / Caveats* y usa un objeto no seguro en paralelo.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Lectura eficiente de Documentación Oficial y APIs** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Lectura eficiente de Documentación Oficial y APIs** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Que la bandera o argumento es **opcional**.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un desarrollador omite la sección *Thread safety / Caveats* y usa un objeto no seguro en paralelo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un desarrollador omite la sección *Thread safety / Caveats* y usa un objeto no seguro en paralelo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Lectura eficiente de Documentación Oficial y APIs** y aplica la regla correcta.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Lectura eficiente de Documentación Oficial y APIs** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Lectura eficiente de Documentación Oficial y APIs** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
