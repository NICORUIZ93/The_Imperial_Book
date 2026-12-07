# Módulo 4: HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)

**Objetivo:** Métodos idempotentes, cabeceras, certificados X.509, cifrado asimétrico inicial y clave de sesión simétrica.

#### Problema de apertura
¿Qué diferencia hay entre HTTP `401 Unauthorized` y `403 Forbidden`?

#### Marco teórico y modelo mental
TLS autentica al servidor con su certificado firmado por una CA, negocia una clave de sesión mediante intercambio asimétrico (ECDHE) y luego cifra todo el tráfico HTTP con cifrado simétrico rápido (AES-GCM).

**Ficha conceptual (las 5 preguntas clave para HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)** dentro de `redes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)** en proyectos de redes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `redes`. |
| **Por qué se aplica aquí** | Porque dominar **HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)**. |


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

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Porque el cifrado asimétrico es órdenes de magnitud más lento que el simétrico.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un desarrollador devuelve `200 OK` con `{error: true}` en el cuerpo en vez de códigos HTTP semánticos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un desarrollador devuelve `200 OK` con `{error: true}` en el cuerpo en vez de códigos HTTP semánticos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad defensiva valida entradas por lista blanca y usa consultas parametrizadas (evita inyección), almacena contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`), y exige tokens firmados con expiración corta y verificación estricta de firma/audiencia.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)** y aplica la regla correcta.
- **Comprobación:** Prueba tanto el caso autorizado como entradas maliciosas/tokens expirados verificando rechazo explícito (`401`/`403`/`400`).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
