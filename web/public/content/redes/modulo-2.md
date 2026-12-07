# Módulo 2: TCP vs UDP y ciclo de vida de sockets

**Objetivo:** Three-way handshake (`SYN`, `SYN-ACK`, `ACK`), retransmisiones, estados `LISTEN` y `TIME_WAIT`.

#### Problema de apertura
¿Qué significa ver un socket en estado `LISTEN` vs `ESTABLISHED` en `ss -tulnp`?

#### Marco teórico y modelo mental
TCP garantiza orden y entrega fiable mediante secuencia y confirmaciones; UDP envía datagramas sin conexión ni retransmisión (ideal para DNS, streaming, VoIP).

**Ficha conceptual (las 5 preguntas clave para TCP vs UDP y ciclo de vida de sockets):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: TCP vs UDP y ciclo de vida de sockets · Aplicación · 2 h

TCP garantiza orden y entrega fiable mediante secuencia y confirmaciones; UDP envía datagramas sin conexión ni retransmisión (ideal para DNS, streaming, VoIP).

#### Procedimiento y ejemplo resuelto paso a paso

`LISTEN` indica un servidor esperando conexiones entrantes; `ESTABLISHED` indica una conexión activa en curso.

#### Práctica guiada (predice antes de desplegar)
¿Por qué `Connection refused` suele diagnosticarse más rápido que `Timeout`?

<details>
<summary>Comprobar predicción</summary>

Porque el host respondió activamente con un paquete `RST` (nadie escucha en ese puerto), mientras que un timeout suele indicar paquete descartado silenciosamente por un firewall.

</details>

#### Detecta el error
Un alumno culpa a TCP de ser lento cuando el servidor simplemente agotó su pool de conexiones.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **TCP vs UDP y ciclo de vida de sockets** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **TCP vs UDP y ciclo de vida de sockets** justificando cada paso.
- **Regla aplicada y por qué:** Separación de responsabilidades, manejo explícito de errores/tipos y validación de bordes.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Porque el host respondió activamente con un paquete `RST` (nadie escucha en ese puerto), mientras que un timeout suele indicar paquete descartado silenciosamente por un firewall.
- **Comprobación:** Ejecuta la prueba, comando o petición HTTP verificando el estado y la salida esperada.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno culpa a TCP de ser lento cuando el servidor simplemente agotó su pool de conexiones.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un alumno culpa a TCP de ser lento cuando el servidor simplemente agotó su pool de conexiones.
- **Regla aplicada y por qué:** Separación de responsabilidades, manejo explícito de errores/tipos y validación de bordes.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **TCP vs UDP y ciclo de vida de sockets** y aplica la regla correcta.
- **Comprobación:** Ejecuta la prueba, comando o petición HTTP verificando el estado y la salida esperada.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **TCP vs UDP y ciclo de vida de sockets** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **TCP vs UDP y ciclo de vida de sockets** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
