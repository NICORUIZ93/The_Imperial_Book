# Módulo 1: Variables, tipos, cadenas y control de flujo

**Objetivo:** Tipado dinámico fuerte, `f-strings`, condicionales `if/elif/else` y bucles `for`/`while`.

#### Problema de apertura
Necesitas clasificar puertos de red escaneados según rango (bien conocidos `<1024`, registrados o dinámicos).

#### Marco teórico y modelo mental
Python utiliza **indentación obligatoria** (4 espacios) para delimitar bloques en lugar de llaves. Sus tipos principales (`int`, `float`, `str`, `bool`) no se mezclan implícitamente en operaciones incompatibles como sumar texto y número.

**Ficha conceptual (las 5 preguntas clave para Variables, tipos, cadenas y control de flujo):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Variables, tipos, cadenas y control de flujo** dentro de `python`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Variables, tipos, cadenas y control de flujo** en proyectos de python. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `python`. |
| **Por qué se aplica aquí** | Porque dominar **Variables, tipos, cadenas y control de flujo** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Variables, tipos, cadenas y control de flujo**. |


### Tema 1: Variables, tipos, cadenas y control de flujo · Fundamentos · 1,5 h

Python utiliza **indentación obligatoria** (4 espacios) para delimitar bloques en lugar de llaves. Sus tipos principales (`int`, `float`, `str`, `bool`) no se mezclan implícitamente en operaciones incompatibles como sumar texto y número.

![Flujo de entrada, condición y salida en Python](/content/figures/fundamentos/py-flujo.svg)

#### Procedimiento y ejemplo resuelto paso a paso

```python
puerto = 443
if puerto < 1024:
    tipo = 'sistema'
elif puerto <= 49151:
    tipo = 'registrado'
else:
    tipo = 'dinamico'
print(f'Puerto {puerto}: {tipo}')
```

#### Práctica guiada (predice antes de desplegar)
Predice qué imprime `for i in range(1, 4): print(i)`.

<details>
<summary>Comprobar predicción</summary>

Imprime `1`, `2`, `3` (el límite superior de `range` es exclusivo).

</details>

#### Detecta el error
Un desarrollador escribe `if edad = 18:` en lugar de `==`. Explica qué error lanza Python.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Variables, tipos, cadenas y control de flujo** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Variables, tipos, cadenas y control de flujo** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Imprime `1`, `2`, `3` (el límite superior de `range` es exclusivo).
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un desarrollador escribe `if edad = 18:` en lugar de `==`. Explica qué error lanza Python.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un desarrollador escribe `if edad = 18:` en lugar de `==`. **TE PIDEN:** Explica qué error lanza Python.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Variables, tipos, cadenas y control de flujo** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Variables, tipos, cadenas y control de flujo** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Variables, tipos, cadenas y control de flujo** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
