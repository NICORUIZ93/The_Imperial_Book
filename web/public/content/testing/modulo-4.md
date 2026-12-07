# Módulo 4: Pruebas de Integración, Contratos y Bases de Datos

**Objetivo:** Pruebas contra BD real efímera, aislamiento entre tests y validación de contratos API.

#### Problema de apertura
Dos tests fallan solo cuando corren juntos porque comparten la misma fila en base de datos.

#### Marco teórico y modelo mental
Mockear SQL en memoria oculta errores reales de dialecto, restricciones e índices. En integración usas la base real (SQLite/Testcontainers) limpiando o revirtiendo transacciones por test.

**Ficha conceptual (las 5 preguntas clave para Pruebas de Integración, Contratos y Bases de Datos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: Pruebas de Integración, Contratos y Bases de Datos · Integración · 2 h

Mockear SQL en memoria oculta errores reales de dialecto, restricciones e índices. En integración usas la base real (SQLite/Testcontainers) limpiando o revirtiendo transacciones por test.

#### Procedimiento y ejemplo resuelto paso a paso

**Causa:** Falta aislamiento de estado. **Solución:** Cada test crea datos únicos o corre dentro de una transacción con rollback.

#### Práctica guiada (predice antes de desplegar)
¿Qué verifica una prueba de contrato entre microservicios?

<details>
<summary>Comprobar predicción</summary>

Que productor y consumidor respetan el mismo esquema JSON, tipos y códigos HTTP sin levantar todo el clúster.

</details>

#### Detecta el error
Un test de integración depende del orden en que se ejecutan los archivos.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Pruebas de Integración, Contratos y Bases de Datos** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Pruebas de Integración, Contratos y Bases de Datos** justificando cada paso.
- **Regla aplicada y por qué:** Separación de responsabilidades, manejo explícito de errores/tipos y validación de bordes.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Que productor y consumidor respetan el mismo esquema JSON, tipos y códigos HTTP sin levantar todo el clúster.
- **Comprobación:** Ejecuta la prueba, comando o petición HTTP verificando el estado y la salida esperada.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un test de integración depende del orden en que se ejecutan los archivos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un test de integración depende del orden en que se ejecutan los archivos.
- **Regla aplicada y por qué:** Separación de responsabilidades, manejo explícito de errores/tipos y validación de bordes.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Pruebas de Integración, Contratos y Bases de Datos** y aplica la regla correcta.
- **Comprobación:** Ejecuta la prueba, comando o petición HTTP verificando el estado y la salida esperada.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Pruebas de Integración, Contratos y Bases de Datos** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Pruebas de Integración, Contratos y Bases de Datos** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
