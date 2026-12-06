# Módulo 2: La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos

> **De dónde venimos:** Con redes, DNS y puertos claros, ahora entras en la capa donde ocurre la mayoría de las vulnerabilidades modernas: la web y las APIs.

## Objetivos de aprendizaje
- Leer e inspeccionar peticiones y respuestas HTTP crudas (métodos, rutas, cabeceras y códigos de estado).
- Comprender cómo funcionan cookies y sesiones y qué protege cada bandera (`HttpOnly`, `Secure`, `SameSite`).
- Identificar la frontera de confianza entre navegador, servidor API y base de datos.

## Aprende construyendo

### Tema 1: Anatomía de HTTP, cabeceras de seguridad y frontera de confianza · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Quien solo usa el navegador no ve los encabezados ocultos, redirecciones ni parámetros que manipula cualquier herramienta de auditoría.

> **Modelo mental:** HTTP es un intercambio de cartas de texto plano: una **petición** (`GET /perfil HTTP/1.1` + cabeceras) y una **respuesta** (`200 OK` + cabeceras + cuerpo HTML o JSON).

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

> **En 60 segundos:** El navegador no es una frontera de confianza: valida identidad, permisos y datos siempre en el servidor y blinda cookies con `HttpOnly; Secure; SameSite`.

> **Sí vs No:**
> - **Sí:** Usar `curl -i` para ver código de estado y cabeceras reales de cualquier endpoint.
> - **No:** Guardar roles (`isAdmin=true`) en una cookie modificable o confiar en validaciones solo de JavaScript.

> **Predice antes de ejecutar:** Si una aplicación web sufre un fallo XSS (inyección de JavaScript), ¿puede ese script leer una cookie marcada con `HttpOnly` usando `document.cookie`?
>
> **Respuesta:** No. La bandera **`HttpOnly`** impide que JavaScript lea esa cookie desde el DOM; el navegador solo la adjunta automáticamente en las peticiones HTTP.

> **Trampa común:** Olvidar la bandera `Secure` en cookies de sesión: si el usuario cae en una petición HTTP sin cifrar, la cookie viaja en texto claro.

#### Glosario del tema
- **HttpOnly:** Atributo de cookie que impide su lectura desde `document.cookie` en JavaScript.
- **Frontera de confianza:** Límite arquitectónico donde los datos que entran dejan de considerarse confiables y deben validarse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `src/mini_http_lab.py` · Comando de verificación: `python3 src/mini_http_lab.py`.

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


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **La web por dentro: peticiones HTTP, cookies, sesiones, APIs y bases de datos** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `python3 src/mini_http_lab.py` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `src/mini_http_lab.py` |
| **Purple Team (Cierre)** | Repite la prueba tras aplicar el parche (retest) para confirmar mitigación | Checklist firmado en bitácora del laboratorio |

> **En 60 segundos:** Nunca cierres un tema solo leyendo: reproduce la prueba en tu laboratorio local, anota el resultado real y confirma qué defensa lo bloquea.

> **Sí vs No:**
> - **Sí:** Guardar la salida exacta de tus comandos en `evidencias/` o `docs/` para poder auditar el antes y el después.
> - **No:** Dar por seguro un sistema sin repetir la prueba de verificación tras cambiar una configuración.

> **Trampa común:** Asumir que un control funciona porque "se cambió el archivo de configuración", sin reiniciar el servicio ni re-ejecutar la prueba verificable.

#### Glosario del tema
- **Retest de verificación:** Repetición controlada de la prueba técnica después de aplicar una corrección para confirmar que el riesgo quedó cerrado.
- **Evidencia reproducible:** Comando exacto, fecha UTC y salida capturada que permite a cualquier compañero obtener el mismo resultado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que actualizas ahora: `docs/bitacora-progreso.md` · Comando de verificación: `tail -n 6 docs/bitacora-progreso.md`.

**Paso 1 — Registra la evidencia verificable de este módulo en tu bitácora viva:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
printf -- "- [Módulo 2] %s | Artefacto: src/mini_http_lab.py | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 2** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `src/mini_http_lab.py` y a la comprobación reproducible `python3 src/mini_http_lab.py`.

</details>

## Bibliografía recomendada para profundizar
- **Seguridad en aplicaciones Web Java** — Cap. 1–2 (Protocolo HTTP, sesiones y superficie de ataque web).
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 6 (Arquitectura y seguridad web).

> **Hacia dónde vamos:** Ahora que ves exactamente cómo habla un servidor web, en el [Módulo 3: Python para ciberseguridad](/curso/ciberseguridad/3) programarás tus propios scripts de auditoría TCP y HTTP.
