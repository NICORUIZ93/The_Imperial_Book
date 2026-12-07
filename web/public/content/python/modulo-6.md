# Módulo 6: Testing con pytest y proyecto CLI verificable

**Objetivo:** Aserciones limpias con `pytest`, parametrización, mocks simples y empaquetado CLI.

#### Problema de apertura
¿Cómo aseguras que tu parser de logs siga funcionando tras refactorizar las expresiones regulares?

#### Marco teórico y modelo mental
En Python, `pytest` detecta archivos `test_*.py` y funciones `test_*` usando `assert` nativo, generando reportes detallados de fallo sin código repetitivo.

**Ficha conceptual (las 5 preguntas clave para Testing con pytest y proyecto CLI verificable):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Testing con pytest y proyecto CLI verificable** dentro de `python`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Testing con pytest y proyecto CLI verificable** en proyectos de python. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `python`. |
| **Por qué se aplica aquí** | Porque dominar **Testing con pytest y proyecto CLI verificable** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Testing con pytest y proyecto CLI verificable**. |


### Tema 1: Testing con pytest y proyecto CLI verificable · Integración · 2 h

En Python, `pytest` detecta archivos `test_*.py` y funciones `test_*` usando `assert` nativo, generando reportes detallados de fallo sin código repetitivo.

#### Procedimiento y ejemplo resuelto paso a paso

```python
# test_parser.py
from parser_ips import extraer_ips
def test_extrae_ips_validas():
    assert extraer_ips('login 10.0.0.5 ok') == ['10.0.0.5']
    assert extraer_ips('sin ip') == []
```
Ejecuta `pytest -q` y verifica `1 passed`.

#### Práctica guiada (predice antes de desplegar)
¿Qué convención de nombres necesita `pytest` para descubrir tus pruebas automáticamente?

<details>
<summary>Comprobar predicción</summary>

Archivos `test_*.py` (o `*_test.py`) y funciones `test_*`.

</details>

#### Detecta el error
Un test hace `assert resultado` sin comparar con el valor esperado y aprueba cuando devuelve una cadena no vacía errónea.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Testing con pytest y proyecto CLI verificable** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Testing con pytest y proyecto CLI verificable** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Archivos `test_*.py` (o `*_test.py`) y funciones `test_*`.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un test hace `assert resultado` sin comparar con el valor esperado y aprueba cuando devuelve una cadena no vacía errónea.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un test hace `assert resultado` sin comparar con el valor esperado y aprueba cuando devuelve una cadena no vacía errónea. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Testing con pytest y proyecto CLI verificable** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Testing con pytest y proyecto CLI verificable** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Testing con pytest y proyecto CLI verificable** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
