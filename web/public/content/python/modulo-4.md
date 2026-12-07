# Módulo 4: Archivos, JSON, Regex y scripting CLI

**Objetivo:** Context managers (`with open(...)`), lectura/escritura JSON, expresiones regulares (`re`) y `argparse`.

#### Problema de apertura
Debes extraer todas las IPs sospechosas de un log de texto y exportarlas en un reporte JSON estructurado.

#### Marco teórico y modelo mental
El bloque `with open(..., encoding='utf-8') as f:` garantiza que el archivo se cierre automáticamente incluso si ocurre una excepción, previniendo fugas de descriptores.

**Ficha conceptual (las 5 preguntas clave para Archivos, JSON, Regex y scripting CLI):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Archivos, JSON, Regex y scripting CLI** dentro de `python`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Archivos, JSON, Regex y scripting CLI** en proyectos de python. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `python`. |
| **Por qué se aplica aquí** | Porque dominar **Archivos, JSON, Regex y scripting CLI** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Archivos, JSON, Regex y scripting CLI**. |


### Tema 1: Archivos, JSON, Regex y scripting CLI · Aplicación · 2 h

El bloque `with open(..., encoding='utf-8') as f:` garantiza que el archivo se cierre automáticamente incluso si ocurre una excepción, previniendo fugas de descriptores.

#### Procedimiento y ejemplo resuelto paso a paso

```python
import json, re
texto = 'Error desde 192.168.1.50 y 10.0.0.8'
ips = re.findall(r'\b(?:\d{1,3}\.){3}\d{1,3}\b', texto)
reporte = {'total': len(ips), 'ips': ips}
print(json.dumps(reporte, indent=2))
```

#### Práctica guiada (predice antes de desplegar)
¿Por qué usar `json.loads()` en lugar de `eval()` al leer texto externo?

<details>
<summary>Comprobar predicción</summary>

`eval()` ejecuta código arbitrario (RCE crítico); `json.loads()` solo parsea datos JSON.

</details>

#### Detecta el error
Un script abre archivos con `f = open('a.txt')` sin `close()` ni `with`. Explica qué ocurre en bucles largos.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Archivos, JSON, Regex y scripting CLI** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Archivos, JSON, Regex y scripting CLI** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** `eval()` ejecuta código arbitrario (RCE crítico); `json.loads()` solo parsea datos JSON.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un script abre archivos con `f = open('a.txt')` sin `close()` ni `with`. Explica qué ocurre en bucles largos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un script abre archivos con `f = open('a.txt')` sin `close()` ni `with`. **TE PIDEN:** Explica qué ocurre en bucles largos.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Archivos, JSON, Regex y scripting CLI** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Archivos, JSON, Regex y scripting CLI** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Archivos, JSON, Regex y scripting CLI** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
