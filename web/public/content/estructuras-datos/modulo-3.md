# Módulo 3: Tablas Hash (Diccionarios y Sets)

**Objetivo:** Función hash, cubetas, resolución de colisiones y factor de carga.

#### Problema de apertura
Dado un arreglo de enteros y un objetivo `target`, encuentra dos números que sumen `target` en \(O(n)\).

#### Marco teórico y modelo mental
Una tabla hash transforma una clave en un índice numérico en \(O(1)\) promedio, convirtiendo búsquedas cuadráticas en lineales.

**Ficha conceptual (las 5 preguntas clave para Tablas Hash (Diccionarios y Sets)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Tablas Hash (Diccionarios y Sets)** dentro de `estructuras-datos`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Tablas Hash (Diccionarios y Sets)** en proyectos de estructuras datos. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `estructuras-datos`. |
| **Por qué se aplica aquí** | Porque dominar **Tablas Hash (Diccionarios y Sets)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Tablas Hash (Diccionarios y Sets)**. |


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

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Tablas Hash (Diccionarios y Sets)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Tablas Hash (Diccionarios y Sets)** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** La búsqueda se degrada a \(O(n)\).
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un desarrollador usa un objeto mutable como clave de hash.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un desarrollador usa un objeto mutable como clave de hash. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Tablas Hash (Diccionarios y Sets)** y aplica la regla correcta.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Tablas Hash (Diccionarios y Sets)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Tablas Hash (Diccionarios y Sets)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
