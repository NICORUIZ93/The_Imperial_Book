# Módulo 5: NAT, Firewalls, Proxies Inversos y Diagnóstico

**Objetivo:** Diferencia entre proxy directo e inverso (Nginx), balanceo L4 vs L7 y flujo de diagnóstico por capas.

#### Problema de apertura
Un usuario no llega a tu API. ¿En qué orden exacto diagnosticas red?

#### Marco teórico y modelo mental
Un proxy inverso termina TLS en el borde, oculta los servidores internos y enruta peticiones HTTP según ruta o dominio.

**Ficha conceptual (las 5 preguntas clave para NAT, Firewalls, Proxies Inversos y Diagnóstico):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **NAT, Firewalls, Proxies Inversos y Diagnóstico** dentro de `redes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **NAT, Firewalls, Proxies Inversos y Diagnóstico** en proyectos de redes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `redes`. |
| **Por qué se aplica aquí** | Porque dominar **NAT, Firewalls, Proxies Inversos y Diagnóstico** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **NAT, Firewalls, Proxies Inversos y Diagnóstico**. |


### Tema 1: NAT, Firewalls, Proxies Inversos y Diagnóstico · Integración · 1,5 h

Un proxy inverso termina TLS en el borde, oculta los servidores internos y enruta peticiones HTTP según ruta o dominio.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Resolución DNS (`dig`). **Paso 2:** Conectividad TCP al puerto (`nc -vz` / `curl -v`). **Paso 3:** Certificado TLS y respuesta HTTP.

#### Práctica guiada (predice antes de desplegar)
¿Qué hace NAT (*Network Address Translation*) en tu router?

<details>
<summary>Comprobar predicción</summary>

Traduce múltiples IPs privadas internas a una IP pública compartida usando puertos.

</details>

#### Detecta el error
Un ingeniero reinicia la base de datos antes de comprobar si el DNS resolvía correctamente.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **NAT, Firewalls, Proxies Inversos y Diagnóstico** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **NAT, Firewalls, Proxies Inversos y Diagnóstico** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Traduce múltiples IPs privadas internas a una IP pública compartida usando puertos.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un ingeniero reinicia la base de datos antes de comprobar si el DNS resolvía correctamente.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un ingeniero reinicia la base de datos antes de comprobar si el DNS resolvía correctamente. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las redes de computadores operan por encapsulación en capas: IP enruta paquetes entre subredes (L3), TCP garantiza entrega ordenada con control de flujo (L4), UDP prioriza baja latencia y DNS/ARP resuelven nombres y direcciones físicas.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **NAT, Firewalls, Proxies Inversos y Diagnóstico** y aplica la regla correcta.
- **Comprobación:** Comprueba tablas de enrutamiento, máscaras/CIDR o captura de paquetes verificando puertos y cabeceras esperadas.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **NAT, Firewalls, Proxies Inversos y Diagnóstico** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **NAT, Firewalls, Proxies Inversos y Diagnóstico** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
