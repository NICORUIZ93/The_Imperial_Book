# Módulo 3: Tablas Hash (Diccionarios y Sets)

**Objetivo:** Función hash, cubetas, resolución de colisiones y factor de carga.

#### Problema de apertura
Dado un arreglo de enteros y un objetivo `target`, encuentra dos números que sumen `target` en \(O(n)\).

### Tema 1: Tablas Hash (Diccionarios y Sets) · Aplicación · 2 h

Una tabla hash transforma una clave en un índice numérico en \(O(1)\) promedio, convirtiendo búsquedas cuadráticas en lineales.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Crea un diccionario `vistos`. **Paso 2:** Para cada `x`, busca si `target - x` está en `vistos` (\(O(1)\)); si no, guarda `x`.

#### Práctica guiada (predice antes de desplegar)
¿Qué ocurre en el peor caso teórico si todas las claves colisionan en la misma cubeta?

<details>
<summary>Comprobar predicción</summary>

La búsqueda se degrada a \(O(n)\).

</details>

#### Detecta el error
Un desarrollador usa un objeto mutable como clave de hash.

