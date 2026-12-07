# Módulo 0: Orientación, entorno Python 3 y Diagnóstico

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `foundations` (lógica básica de programación y uso de terminal).
> - **Resultado verificable:** Escribir scripts modulares en Python 3, procesar archivos/JSON/HTTP, automatizar tareas CLI y validarlas con `pytest`.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre análisis estadístico avanzado ni frameworks web complejos; prepara la base directa para `ciberseguridad` y ciencia de datos.

**Objetivo:** Instalación de Python 3, entornos virtuales `venv` y puerta de entrada diagnóstica.

#### Problema de apertura
Ejecutas un script en otro equipo y falla por versiones distintas de librerías. ¿Cómo lo evitas desde el día cero?

#### Marco teórico y modelo mental
Un entorno virtual (`python3 -m venv .venv`) aísla dependencias por proyecto evitando conflictos globales en el sistema operativo.


**Ficha conceptual (las 5 preguntas clave para Orientación, entorno Python 3 y Diagnóstico):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Orientación, entorno Python 3 y Diagnóstico** dentro de `python`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Orientación, entorno Python 3 y Diagnóstico** en proyectos de python. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `python`. |
| **Por qué se aplica aquí** | Porque dominar **Orientación, entorno Python 3 y Diagnóstico** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Orientación, entorno Python 3 y Diagnóstico**. |


### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows:** descarga Python 3.12+ desde python.org marcando *Add Python to PATH* y verifica `python --version`.
- **macOS:** ejecuta `brew install python` y verifica `python3 --version`.
- **Linux:** ejecuta `sudo apt update && sudo apt install -y python3 python3-venv python3-pip`.

### Tema 1: Orientación, entorno Python 3 y Diagnóstico · Fundamentos · 0,5 h

Un entorno virtual (`python3 -m venv .venv`) aísla dependencias por proyecto evitando conflictos globales en el sistema operativo.

#### Procedimiento y ejemplo resuelto paso a paso

Paso 1: verifica versión con `python3 --version`. Paso 2: crea entorno con `python3 -m venv .venv`. Paso 3: actívalo (`source .venv/bin/activate`) y congela dependencias en `requirements.txt`.

#### Puerta de entrada (Orientación y Diagnóstico de 10 preguntas)
Responde mentalmente: 1) ¿Qué es una variable?; 2) Diferencia entre texto y entero; 3) ¿Qué hace `if/else`?; 4) ¿Para qué sirve un bucle?; 5) ¿Qué devuelve una función?; 6) ¿Qué es la terminal?; 7) ¿Qué es un archivo JSON?; 8) ¿Qué indica un código HTTP 200 vs 404?; 9) ¿Por qué usar `venv`?; 10) ¿Qué hace `git status`?

<details>
<summary>Ver respuestas rápidas del diagnóstico</summary>

1) Espacio nombrado para un dato; 2) `str` vs `int`; 3) bifurcación condicional; 4) repetir acciones; 5) un valor con `return`; 6) interfaz de comandos; 7) formato clave-valor; 8) éxito vs no encontrado; 9) aislar paquetes; 10) muestra estado del repo.

</details>

#### Práctica guiada (predice antes de desplegar)
Predice dónde instala paquetes `pip install` si olvidaste activar `.venv`.

<details>
<summary>Comprobar predicción</summary>

En el Python global del sistema o usuario, contaminando otros proyectos.

</details>

#### Detecta el error
Un alumno instala paquetes con `sudo pip install` en Linux del sistema. Explica por qué rompe paquetes del SO.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Orientación, entorno Python 3 y Diagnóstico** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Orientación, entorno Python 3 y Diagnóstico** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** En el Python global del sistema o usuario, contaminando otros proyectos.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno instala paquetes con `sudo pip install` en Linux del sistema. Explica por qué rompe paquetes del SO.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno instala paquetes con `sudo pip install` en Linux del sistema. **TE PIDEN:** Explica por qué rompe paquetes del SO.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Orientación, entorno Python 3 y Diagnóstico** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Orientación, entorno Python 3 y Diagnóstico** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación, entorno Python 3 y Diagnóstico** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
