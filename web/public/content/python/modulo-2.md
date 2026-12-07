# Módulo 2: Estructuras de datos: listas, diccionarios, tuplas y sets

**Objetivo:** Indexación, slicing, comprehensions, tablas hash (`dict` y `set`) e inmutabilidad (`tuple`).

#### Problema de apertura
Tienes un log con 10 000 IPs repetidas y debes contar cuántas veces aparece cada IP única.

#### Marco teórico y modelo mental
Elegir la estructura adecuada cambia la velocidad de O(n) a O(1): usa `list` para orden secuencial, `tuple` para registros inmutables, `set` para pertenencia única sin duplicados y `dict` para búsquedas rápidas por clave.

**Ficha conceptual (las 5 preguntas clave para Estructuras de datos: listas, diccionarios, tuplas y sets):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Estructuras de datos: listas, diccionarios, tuplas y sets** dentro de `python`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Estructuras de datos: listas, diccionarios, tuplas y sets** en proyectos de python. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `python`. |
| **Por qué se aplica aquí** | Porque dominar **Estructuras de datos: listas, diccionarios, tuplas y sets** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Estructuras de datos: listas, diccionarios, tuplas y sets**. |


### Tema 1: Estructuras de datos: listas, diccionarios, tuplas y sets · Fundamentos · 2 h

Elegir la estructura adecuada cambia la velocidad de O(n) a O(1): usa `list` para orden secuencial, `tuple` para registros inmutables, `set` para pertenencia única sin duplicados y `dict` para búsquedas rápidas por clave.

#### Procedimiento y ejemplo resuelto paso a paso

```python
ips = ['10.0.0.1', '10.0.0.2', '10.0.0.1']
conteo = {}
for ip in ips:
    conteo[ip] = conteo.get(ip, 0) + 1
print(conteo)  # {'10.0.0.1': 2, '10.0.0.2': 1}
```
Paso 1: `dict.get(ip, 0)` evita `KeyError`. Paso 2: la complejidad es lineal O(n).

#### Práctica guiada (predice antes de desplegar)
¿Qué devuelve `len({1, 2, 2, 3})`?

<details>
<summary>Comprobar predicción</summary>

Devuelve `3` porque un `set` elimina duplicados automáticamente.

</details>

#### Detecta el error
Un estudiante copia una lista haciendo `b = a` y al modificar `b.append(9)` altera `a`. Usa `b = a.copy()`.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Estructuras de datos: listas, diccionarios, tuplas y sets** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Estructuras de datos: listas, diccionarios, tuplas y sets** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Devuelve `3` porque un `set` elimina duplicados automáticamente.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante copia una lista haciendo `b = a` y al modificar `b.append(9)` altera `a`. Usa `b = a.copy()`.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante copia una lista haciendo `b = a` y al modificar `b.append(9)` altera `a`. Usa `b = a.copy()`. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En desarrollo móvil, la UI declarativa reacciona a un estado inmutable expuesto por el ViewModel/Controller, ejecutando E/S fuera del hilo principal (coroutines/async-await) para mantener 60–120 fps sin bloquear la interfaz.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Estructuras de datos: listas, diccionarios, tuplas y sets** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica ciclo de vida (rotación/background), manejo de estados *loading/error/data* y ausencia de fugas en el hilo UI.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Estructuras de datos: listas, diccionarios, tuplas y sets** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Estructuras de datos: listas, diccionarios, tuplas y sets** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
