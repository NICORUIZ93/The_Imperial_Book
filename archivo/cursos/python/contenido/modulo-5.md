# Módulo 5: Networking, HTTP y automatización práctica

**Objetivo:** Clientes HTTP (`urllib`/`requests`), códigos de estado, timeouts obligatorios y sockets TCP básicos.

#### Problema de apertura
Un script de monitoreo se queda congelado 2 horas cuando un servidor remoto deja de responder paquetes.

#### Marco teórico y modelo mental
Toda llamada de red debe definir un **`timeout`** explícito y verificar el código de estado HTTP antes de parsear el cuerpo JSON, porque la red externa puede colgar indefinidamente o devolver HTML de error.

### Tema 1: Networking, HTTP y automatización práctica · Aplicación · 2,5 h

Toda llamada de red debe definir un **`timeout`** explícito y verificar el código de estado HTTP antes de parsear el cuerpo JSON, porque la red externa puede colgar indefinidamente o devolver HTML de error.

#### Procedimiento y ejemplo resuelto paso a paso

```python
import socket
sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
sock.settimeout(1.5)
try:
    estado = sock.connect_ex(('127.0.0.1', 80))
    print('Abierto' if estado == 0 else 'Cerrado/Filtrado')
finally:
    sock.close()
```

#### Práctica guiada (predice antes de desplegar)
¿Qué devuelve `connect_ex` cuando la conexión TCP tiene éxito?

<details>
<summary>Comprobar predicción</summary>

Devuelve `0` (código de error cero).

</details>

#### Detecta el error
Un desarrollador hace `requests.get(url)` sin `timeout=`. Explica por qué el hilo queda bloqueado indefinidamente.

