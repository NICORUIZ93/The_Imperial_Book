# Módulo 3: Funciones, módulos y manejo de excepciones

**Objetivo:** Definición `def`, argumentos por defecto, type hints, importación de módulos y bloques `try/except`.

#### Problema de apertura
Tu script de auditoría falla por completo cuando una sola línea del archivo CSV tiene un formato inválido.

#### Marco teórico y modelo mental
Separar lógica en funciones puras con anotaciones de tipo (`def calcular(x: int) -> int:`) hace el código legible y testeable. Manejar excepciones específicas (`except ValueError:`) evita ocultar fallos graves con un `except:` genérico.

**Ficha conceptual (las 5 preguntas clave para Funciones, módulos y manejo de excepciones):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Funciones, módulos y manejo de excepciones** dentro de `python`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Funciones, módulos y manejo de excepciones** en proyectos de python. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `python`. |
| **Por qué se aplica aquí** | Porque dominar **Funciones, módulos y manejo de excepciones** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Funciones, módulos y manejo de excepciones**. |


### Tema 1: Funciones, módulos y manejo de excepciones · Aplicación · 2 h

Separar lógica en funciones puras con anotaciones de tipo (`def calcular(x: int) -> int:`) hace el código legible y testeable. Manejar excepciones específicas (`except ValueError:`) evita ocultar fallos graves con un `except:` genérico.

#### Procedimiento y ejemplo resuelto paso a paso

```python
def parsear_puerto(texto: str) -> int | None:
    try:
        p = int(texto.strip())
        return p if 1 <= p <= 65535 else None
    except ValueError:
        return None
```

#### Práctica guiada (predice antes de desplegar)
¿Qué pasa si usas una lista mutable `def f(x, lista=[])` como valor por defecto?

<details>
<summary>Comprobar predicción</summary>

La misma lista se reutiliza entre todas las llamadas a `f`, causando fugas de estado; usa `lista=None`.

</details>

#### Detecta el error
Un script atrapa `except Exception: pass` silenciando errores de red y sintaxis. Explica el peligro.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Funciones, módulos y manejo de excepciones** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Funciones, módulos y manejo de excepciones** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** La misma lista se reutiliza entre todas las llamadas a `f`, causando fugas de estado; usa `lista=None`.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un script atrapa `except Exception: pass` silenciando errores de red y sintaxis. Explica el peligro.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un script atrapa `except Exception: pass` silenciando errores de red y sintaxis. **TE PIDEN:** Explica el peligro.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Funciones, módulos y manejo de excepciones** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Funciones, módulos y manejo de excepciones** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Funciones, módulos y manejo de excepciones** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
