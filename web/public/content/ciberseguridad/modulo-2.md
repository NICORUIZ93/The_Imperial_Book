# Módulo 2: La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Leer e inspeccionar peticiones y respuestas HTTP crudas (métodos, rutas, cabeceras y códigos de estado).
- Comprender cómo funcionan cookies y sesiones y qué protege cada bandera (`HttpOnly`, `Secure`, `SameSite`).
- Identificar la frontera de confianza entre navegador, servidor API y base de datos.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Anatomía de HTTP, cabeceras de seguridad y frontera de confianza**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos**.

**Ficha conceptual (las 5 preguntas clave para La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos**. |


### Tema 1: Anatomía de HTTP, cabeceras de seguridad y frontera de confianza · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Quien solo usa el navegador no ve los encabezados ocultos, redirecciones ni parámetros que manipula cualquier herramienta de auditoría.

**Modelo mental:** HTTP es un intercambio de cartas de texto plano: una **petición** (`GET /perfil HTTP/1.1` + cabeceras) y una **respuesta** (`200 OK` + cabeceras + cuerpo HTML o JSON).

#### Cómo funciona

Todo lo que llega en la petición HTTP (URL, cabeceras `User-Agent`, `Cookie`, cuerpo JSON) está bajo control total del cliente. Por eso la seguridad real siempre se aplica en el **servidor**, que además instruye al navegador mediante cabeceras defensivas (`Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options`).

```mermaid
flowchart LR
  Cli["Cliente (controlable por atacante)"] -->|"GET /api/saldo + Cookie"| Srv["Servidor (frontera de confianza)"]
  Srv -->|"Consulta parametrizada"| DB[("Base de datos")]
  Srv -->|"200 OK + CSP + HSTS"| Cli
```

| Cabecera de respuesta | Qué protege |
|---|---|
| `Strict-Transport-Security` (HSTS) | Fuerza al navegador a usar solo HTTPS |
| `Content-Security-Policy` (CSP) | Limita orígenes de scripts para frenar XSS |
| `X-Content-Type-Options: nosniff` | Evita que el navegador adivine tipos MIME peligrosos |
| `Set-Cookie: ...; HttpOnly; Secure; SameSite=Lax` | Bloquea robo de cookie por JS, tránsito HTTP y CSRF básico |

> **Trampa común:** Olvidar la bandera `Secure` en cookies de sesión: si el usuario cae en una petición HTTP sin cifrar, la cookie viaja en texto claro.

#### Conceptos clave
- **HttpOnly:** Atributo de cookie que impide su lectura desde `document.cookie` en JavaScript.
- **Frontera de confianza:** Límite arquitectónico donde los datos que entran dejan de considerarse confiables y deben validarse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea un servidor y cliente HTTP local en `src/mini_http_lab.py` para inspeccionar cabeceras reales:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > src/mini_http_lab.py
import http.server, threading, urllib.request

class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Set-Cookie", "sid=abc123; HttpOnly; Secure; SameSite=Lax")
        self.end_headers()
        self.wfile.write(b'{"estado":"ok","lab":"aurora-cyber"}')
    def log_message(self, *args): pass

srv = http.server.HTTPServer(("127.0.0.1", 0), Handler)
port = srv.server_address[1]
threading.Thread(target=srv.handle_request, daemon=True).start()

with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/salud") as r:
    print("Status:", r.status)
    for k, v in r.headers.items():
        print(f"  {k}: {v}")
    print("Body:", r.read().decode())
EOF
python3 src/mini_http_lab.py
```

#### Ejercicio verificable 1

Ejecuta `python3 src/mini_http_lab.py` y verifica qué tres banderas defensivas incluye la cabecera `Set-Cookie`.

**Respuesta esperada:** `HttpOnly`, `Secure` y `SameSite=Lax`.

</details>

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

## Bibliografía recomendada para profundizar
- **Seguridad en aplicaciones Web Java** — Cap. 1–2 (Protocolo HTTP, sesiones y superficie de ataque web).
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 6 (Arquitectura y seguridad web).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/ciberseguridad/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/ciberseguridad/3).