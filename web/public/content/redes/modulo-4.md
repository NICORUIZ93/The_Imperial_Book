# Módulo 4: HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)

**Objetivo:** Métodos idempotentes, cabeceras, certificados X.509, cifrado asimétrico inicial y clave de sesión simétrica.

#### Problema de apertura
¿Qué diferencia hay entre HTTP `401 Unauthorized` y `403 Forbidden`?

#### Marco teórico y modelo mental
TLS autentica al servidor con su certificado firmado por una CA, negocia una clave de sesión mediante intercambio asimétrico (ECDHE) y luego cifra todo el tráfico HTTP con cifrado simétrico rápido (AES-GCM).

**Ficha conceptual (las 5 preguntas clave para HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS) · Integración · 2 h

TLS autentica al servidor con su certificado firmado por una CA, negocia una clave de sesión mediante intercambio asimétrico (ECDHE) y luego cifra todo el tráfico HTTP con cifrado simétrico rápido (AES-GCM).

#### Procedimiento y ejemplo resuelto paso a paso

`401` significa falta autenticación válida; `403` significa que estás autenticado pero no tienes permiso para ese recurso.

#### Práctica guiada (predice antes de desplegar)
¿Por qué TLS no usa RSA/ECDSA para cifrar todos los gigabytes de tráfico?

<details>
<summary>Comprobar predicción</summary>

Porque el cifrado asimétrico es órdenes de magnitud más lento que el simétrico.

</details>

#### Detecta el error
Un desarrollador devuelve `200 OK` con `{error: true}` en el cuerpo en vez de códigos HTTP semánticos.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)** justificando cada paso.
- **Regla aplicada y por qué:** Separación de responsabilidades, manejo explícito de errores/tipos y validación de bordes.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Porque el cifrado asimétrico es órdenes de magnitud más lento que el simétrico.
- **Comprobación:** Ejecuta la prueba, comando o petición HTTP verificando el estado y la salida esperada.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un desarrollador devuelve `200 OK` con `{error: true}` en el cuerpo en vez de códigos HTTP semánticos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un desarrollador devuelve `200 OK` con `{error: true}` en el cuerpo en vez de códigos HTTP semánticos.
- **Regla aplicada y por qué:** Separación de responsabilidades, manejo explícito de errores/tipos y validación de bordes.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)** y aplica la regla correcta.
- **Comprobación:** Ejecuta la prueba, comando o petición HTTP verificando el estado y la salida esperada.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
