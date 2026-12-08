# Módulo 0: Orientación, entorno Python 3 y Diagnóstico

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre análisis estadístico avanzado ni frameworks web complejos; prepara la base directa para `ciberseguridad` y ciencia de datos.

**Objetivo:** Instalación de Python 3, entornos virtuales `venv` y puerta de entrada diagnóstica.

#### Problema de apertura
Ejecutas un script en otro equipo y falla por versiones distintas de librerías. ¿Cómo lo evitas desde el día cero?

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

