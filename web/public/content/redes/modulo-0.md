# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `linux` (uso básico de terminal).
> - **Resultado verificable:** Calcular subredes IPv4, diagnosticar DNS/TCP/HTTP con `dig`, `ss` y `curl`, y explicar el handshake TLS.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre pentesting ofensivo (`ciberseguridad`) ni configuración de routers físicos de proveedor.

**Objetivo:** Módulo 0 de orientación y test diagnóstico de 10 preguntas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** terminal con `curl`, `ping`, `dig`/`nslookup` y `ss`/`netstat`.

#### Problema de apertura
Una app dice *Connection timed out* vs *Connection refused*. ¿Cómo sabes al instante si es un firewall o un proceso caído?

#### Marco teórico y modelo mental
Cada petición API, consulta de base de datos o ataque de red viaja encapsulada en tramas, paquetes IP, segmentos TCP/UDP y mensajes de aplicación.

**Ficha conceptual (las 5 preguntas clave para Orientación y Puerta de Entrada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Orientación y Puerta de Entrada** dentro de `redes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Orientación y Puerta de Entrada** en proyectos de redes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `redes`. |
| **Por qué se aplica aquí** | Porque dominar **Orientación y Puerta de Entrada** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Orientación y Puerta de Entrada**. |


### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

Cada petición API, consulta de base de datos o ataque de red viaja encapsulada en tramas, paquetes IP, segmentos TCP/UDP y mensajes de aplicación.

#### Procedimiento y ejemplo resuelto paso a paso

Completa el diagnóstico de 10 preguntas sobre IPs, puertos y protocolos antes de iniciar el Módulo 1.

#### Práctica guiada (predice antes de desplegar)
¿Qué puerto estándar usa HTTPS y cuál PostgreSQL?

<details>
<summary>Comprobar predicción</summary>

HTTPS usa `443` y PostgreSQL `5432`.

</details>

#### Detecta el error
Un desarrollador confunde `127.0.0.1` (loopback local) con la IP LAN de la máquina.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** HTTPS usa `443` y PostgreSQL `5432`.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un desarrollador confunde `127.0.0.1` (loopback local) con la IP LAN de la máquina.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un desarrollador confunde `127.0.0.1` (loopback local) con la IP LAN de la máquina. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las redes de computadores operan por encapsulación en capas: IP enruta paquetes entre subredes (L3), TCP garantiza entrega ordenada con control de flujo (L4), UDP prioriza baja latencia y DNS/ARP resuelven nombres y direcciones físicas.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Orientación y Puerta de Entrada** y aplica la regla correcta.
- **Comprobación:** Comprueba tablas de enrutamiento, máscaras/CIDR o captura de paquetes verificando puertos y cabeceras esperadas.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Orientación y Puerta de Entrada** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Puerta de Entrada** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
