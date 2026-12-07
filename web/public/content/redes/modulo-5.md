# Módulo 5: NAT, Firewalls, Proxies Inversos y Diagnóstico

**Objetivo:** Diferencia entre proxy directo e inverso (Nginx), balanceo L4 vs L7 y flujo de diagnóstico por capas.

#### Problema de apertura
Un usuario no llega a tu API. ¿En qué orden exacto diagnosticas red?

#### Marco teórico y modelo mental
Un proxy inverso termina TLS en el borde, oculta los servidores internos y enruta peticiones HTTP según ruta o dominio.

**Ficha conceptual (las 5 preguntas clave para NAT, Firewalls, Proxies Inversos y Diagnóstico):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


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

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **NAT, Firewalls, Proxies Inversos y Diagnóstico** justificando cada paso.
- **Regla aplicada y por qué:** Separación de responsabilidades, manejo explícito de errores/tipos y validación de bordes.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Traduce múltiples IPs privadas internas a una IP pública compartida usando puertos.
- **Comprobación:** Ejecuta la prueba, comando o petición HTTP verificando el estado y la salida esperada.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un ingeniero reinicia la base de datos antes de comprobar si el DNS resolvía correctamente.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un ingeniero reinicia la base de datos antes de comprobar si el DNS resolvía correctamente.
- **Regla aplicada y por qué:** Separación de responsabilidades, manejo explícito de errores/tipos y validación de bordes.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **NAT, Firewalls, Proxies Inversos y Diagnóstico** y aplica la regla correcta.
- **Comprobación:** Ejecuta la prueba, comando o petición HTTP verificando el estado y la salida esperada.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **NAT, Firewalls, Proxies Inversos y Diagnóstico** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **NAT, Firewalls, Proxies Inversos y Diagnóstico** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
