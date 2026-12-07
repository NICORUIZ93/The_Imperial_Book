# Módulo 4: HTTP/1.1, HTTP/2 y el Handshake TLS (HTTPS)

**Objetivo:** Métodos idempotentes, cabeceras, certificados X.509, cifrado asimétrico inicial y clave de sesión simétrica.

#### Problema de apertura
¿Qué diferencia hay entre HTTP `401 Unauthorized` y `403 Forbidden`?

#### Marco teórico y modelo mental
TLS autentica al servidor con su certificado firmado por una CA, negocia una clave de sesión mediante intercambio asimétrico (ECDHE) y luego cifra todo el tráfico HTTP con cifrado simétrico rápido (AES-GCM).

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

