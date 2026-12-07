# Módulo 2: TCP vs UDP y ciclo de vida de sockets

**Objetivo:** Three-way handshake (`SYN`, `SYN-ACK`, `ACK`), retransmisiones, estados `LISTEN` y `TIME_WAIT`.

#### Problema de apertura
¿Qué significa ver un socket en estado `LISTEN` vs `ESTABLISHED` en `ss -tulnp`?

#### Marco teórico y modelo mental
TCP garantiza orden y entrega fiable mediante secuencia y confirmaciones; UDP envía datagramas sin conexión ni retransmisión (ideal para DNS, streaming, VoIP).

**Ficha conceptual (las 5 preguntas clave para TCP vs UDP y ciclo de vida de sockets):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **TCP vs UDP y ciclo de vida de sockets** dentro de `redes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **TCP vs UDP y ciclo de vida de sockets** en proyectos de redes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `redes`. |
| **Por qué se aplica aquí** | Porque dominar **TCP vs UDP y ciclo de vida de sockets** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **TCP vs UDP y ciclo de vida de sockets**. |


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

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **TCP vs UDP y ciclo de vida de sockets** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Porque el host respondió activamente con un paquete `RST` (nadie escucha en ese puerto), mientras que un timeout suele indicar paquete descartado silenciosamente por un firewall.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno culpa a TCP de ser lento cuando el servidor simplemente agotó su pool de conexiones.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno culpa a TCP de ser lento cuando el servidor simplemente agotó su pool de conexiones. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las redes de computadores operan por encapsulación en capas: IP enruta paquetes entre subredes (L3), TCP garantiza entrega ordenada con control de flujo (L4), UDP prioriza baja latencia y DNS/ARP resuelven nombres y direcciones físicas.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **TCP vs UDP y ciclo de vida de sockets** y aplica la regla correcta.
- **Comprobación:** Comprueba tablas de enrutamiento, máscaras/CIDR o captura de paquetes verificando puertos y cabeceras esperadas.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **TCP vs UDP y ciclo de vida de sockets** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **TCP vs UDP y ciclo de vida de sockets** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
