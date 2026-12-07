# Módulo 1: Capas TCP/IP, Direccionamiento IP y Subredes CIDR

**Objetivo:** Encapsulación por capas, direcciones privadas RFC 1918 y máscaras `/24`, `/16`.

#### Problema de apertura
¿Cuántas IPs utilizables caben en una subred `192.168.10.0/24`?

#### Marco teórico y modelo mental
La máscara CIDR `/N` indica cuántos bits identifican la red y cuántos al host (`32 - N`). En redes privadas (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) se aislan servicios internos.

**Ficha conceptual (las 5 preguntas clave para Capas TCP/IP, Direccionamiento IP y Subredes CIDR):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Capas TCP/IP, Direccionamiento IP y Subredes CIDR** dentro de `redes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Capas TCP/IP, Direccionamiento IP y Subredes CIDR** en proyectos de redes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `redes`. |
| **Por qué se aplica aquí** | Porque dominar **Capas TCP/IP, Direccionamiento IP y Subredes CIDR** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Capas TCP/IP, Direccionamiento IP y Subredes CIDR**. |


### Tema 1: Capas TCP/IP, Direccionamiento IP y Subredes CIDR · Fundamentos · 2 h

La máscara CIDR `/N` indica cuántos bits identifican la red y cuántos al host (`32 - N`). En redes privadas (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) se aislan servicios internos.

![Diagrama conceptual de redes](/content/figures/fundamentos/gap-redes.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Bits de host = \(32 - 24 = 8\). **Paso 2:** \(2^8 - 2 = \mathbf{254}\) hosts utilizables (descontando red `.0` y broadcast `.255`).

#### Práctica guiada (predice antes de desplegar)
¿Qué representa `0.0.0.0` al enlazar un servidor (`bind`)?

<details>
<summary>Comprobar predicción</summary>

Escuchar en todas las interfaces de red de la máquina.

</details>

#### Detecta el error
Un servicio escucha solo en `127.0.0.1` dentro de un contenedor Docker y nadie puede alcanzarlo desde fuera.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Capas TCP/IP, Direccionamiento IP y Subredes CIDR** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Capas TCP/IP, Direccionamiento IP y Subredes CIDR** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las redes de computadores operan por encapsulación en capas: IP enruta paquetes entre subredes (L3), TCP garantiza entrega ordenada con control de flujo (L4), UDP prioriza baja latencia y DNS/ARP resuelven nombres y direcciones físicas.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Escuchar en todas las interfaces de red de la máquina.
- **Comprobación:** Comprueba tablas de enrutamiento, máscaras/CIDR o captura de paquetes verificando puertos y cabeceras esperadas.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un servicio escucha solo en `127.0.0.1` dentro de un contenedor Docker y nadie puede alcanzarlo desde fuera.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un servicio escucha solo en `127.0.0.1` dentro de un contenedor Docker y nadie puede alcanzarlo desde fuera. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Capas TCP/IP, Direccionamiento IP y Subredes CIDR** y aplica la regla correcta.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Capas TCP/IP, Direccionamiento IP y Subredes CIDR** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Capas TCP/IP, Direccionamiento IP y Subredes CIDR** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
