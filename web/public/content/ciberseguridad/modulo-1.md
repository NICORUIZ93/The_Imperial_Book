# Módulo 1: Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Diferenciar direcciones IP, direcciones MAC, resolución DNS y puertos TCP/UDP.
- Visualizar el 3-way handshake TCP y cómo viaja una petición HTTPS de extremo a extremo.
- Consultar registros DNS reales con `dig` y analizar puertos abiertos en el laboratorio interactivo.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **IP, MAC y DNS: del nombre legible a la dirección física**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS**.

**Ficha conceptual (las 5 preguntas clave para Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS**. |


### Tema 1: IP, MAC y DNS: del nombre legible a la dirección física · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Muchos confunden dominio, IP pública, IP privada y dirección MAC, lo que impide diagnosticar firewalls, NAT o ataques en red local.

**Modelo mental:** El **DNS** es la agenda telefónica que traduce `example.com` a una **IP** (la dirección postal del edificio). Dentro del edificio (red local), la **MAC** identifica la tarjeta de red exacta de cada equipo.

#### Cómo funciona

Cuando escribes un dominio, tu sistema consulta al resolver DNS por el registro `A` (IPv4) o `AAAA` (IPv6). En tu LAN doméstica o corporativa usas IPs privadas (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) que salen a Internet a través de un router con NAT.

```mermaid
flowchart LR
  User["Navegador: example.com"] --> DNS["Resolver DNS"]
  DNS -->|"Registro A: 93.184.216.34"| User
  User -->|"Paquete IP destino"| Router["Router NAT (IP privada -> pública)"]
  Router --> Server["Servidor destino :443"]
```

> **Trampa común:** Confundir DNS (capa aplicación, puerto 53) con DHCP (asignación automática de IP en la red local).

#### Conceptos clave
- **DNS (Domain Name System):** Sistema jerárquico que traduce nombres de dominio legibles a direcciones IP.
- **Loopback (127.0.0.1):** Interfaz virtual interna del propio equipo; inaccesible desde otros dispositivos de la red.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea y ejecuta `src/dns_check.py` para resolver nombres de forma reproducible:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > src/dns_check.py
import socket

for host in ["localhost", "example.com"]:
    try:
        ip = socket.gethostbyname(host)
        print(f"{host:15s} -> {ip}")
    except socket.gaierror as err:
        print(f"{host:15s} -> sin resolución ({err})")
EOF
python3 src/dns_check.py
```
*(Si tienes `dig` instalado, prueba también `dig +noall +answer example.com A`.)*

#### Ejercicio verificable 1

¿A qué dirección IPv4 resuelve siempre `localhost`, y qué registro DNS devuelve una dirección IPv6?

**Respuesta esperada:** `localhost` resuelve a `127.0.0.1` (IPv4) o `::1` (IPv6). El registro DNS para IPv6 es `AAAA`.

</details>

### Tema 2: Puertos TCP/UDP, 3-way handshake y el laboratorio visual de red · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Un mismo servidor corre SSH, HTTP, HTTPS y base de datos al mismo tiempo; sin entender puertos y el handshake TCP es imposible interpretar Nmap o firewalls.

**Modelo mental:** La IP es el **edificio**; el **puerto** (0–65535) es el **número de apartamento**. Cada servicio escucha en su puerta: `22` (SSH), `53` (DNS), `80` (HTTP), `443` (HTTPS), `5432` (PostgreSQL).

#### Cómo funciona

TCP garantiza entrega ordenada abriendo cada conexión con un apretón de manos de tres pasos (**SYN → SYN-ACK → ACK**). Si el puerto está cerrado, el servidor devuelve **RST**; si un firewall descarta el paquete en silencio, no hay respuesta y el escáner lo marca como **filtered**. UDP, en cambio, envía datagramas sin handshake (más rápido, usado en DNS y streaming).

```mermaid
sequenceDiagram
  participant C as Cliente
  participant S as Servidor (:443)
  C->>S: SYN (¿podemos hablar?)
  S-->>C: SYN-ACK (sí, puerto abierto)
  C->>S: ACK (conexión establecida)
  Note over C,S: Intercambio TLS + HTTP cifrado
```

[Laboratorio visual interactivo: DNS, Escáner de Puertos y Firewall UFW](/visuals/temas/ciberseguridad/pentest-soc-lab.html)

> **Trampa común:** Pensar que cambiar SSH del puerto 22 al 2222 "hace invisible" al servidor: ayuda contra ruido básico, pero nunca sustituye llaves SSH ni Fail2ban.

#### Conceptos clave
- **3-way handshake:** Secuencia SYN, SYN-ACK y ACK con la que TCP establece una conexión fiable.
- **Puerto filtrado:** Puerto cuyos paquetes de prueba son bloqueados por un firewall sin devolver respuesta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea un servidor y cliente TCP local autocontenido en `src/tcp_banner_local.py` (sin depender de internet):**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > src/tcp_banner_local.py
import socket, threading

def servidor(puerto_list):
    with socket.socket() as srv:
        srv.bind(("127.0.0.1", 0))
        puerto_list.append(srv.getsockname()[1])
        srv.listen(1)
        conn, _ = srv.accept()
        with conn:
            conn.sendall(b"Aurora-Service 1.0 (Lab Local)
")

puerto = []
t = threading.Thread(target=servidor, args=(puerto,), daemon=True)
t.start()
while not puerto:
    pass

with socket.create_connection(("127.0.0.1", puerto[0]), timeout=2) as cli:
    banner = cli.recv(128).decode().strip()
    print(f"Conectado a 127.0.0.1:{puerto[0]} -> Banner: {banner}")
t.join(timeout=1)
EOF
python3 src/tcp_banner_local.py
```

#### Ejercicio verificable 2

Ejecuta `python3 src/tcp_banner_local.py`. ¿Qué banner devuelve el servidor local y qué paquete TCP indicó que el puerto estaba abierto?

**Respuesta esperada:** Devuelve `Aurora-Service 1.0 (Lab Local)`. El paquete que confirma puerto abierto en el handshake TCP es **`SYN-ACK`**.

</details>

## Bibliografía recomendada para profundizar
- **Hacking ético de redes y comunicaciones — Curso práctico** — Cap. 1–2 (Arquitectura TCP/IP, puertos y protocolos).
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 3 (Redes TCP/IP y servicios).

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **IP, MAC y DNS: del nombre legible a la dirección física**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una regla de firewall permite entrada abierta a puertos administrativos (SSH/RDP) desde cualquier IP sin VPN ni autenticación por clave.

#### Procedimiento recomendado antes de programar (Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Redes para ciberseguridad: IP, MAC, DNS, puertos, TCP/UDP y HTTP/HTTPS** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/ciberseguridad/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/ciberseguridad/2).
