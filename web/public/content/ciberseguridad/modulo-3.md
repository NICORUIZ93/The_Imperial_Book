# Módulo 3: Python para ciberseguridad: tu primera caja de herramientas

> **De dónde venimos:** Ya dominas la terminal, redes y HTTP. Ahora darás un salto enorme: dejarás de depender solo de herramientas de terceros y escribirás tus propios scripts de seguridad.

## Objetivos de aprendizaje
- Aplicar variables, condicionales, bucles, diccionarios y funciones en scripts reales de auditoría.
- Construir un comprobador de puertos TCP local con `socket` y timeout controlado.
- Crear un auditor automático de cabeceras HTTP de seguridad reutilizable.

## Aprende construyendo

### Tema 1: Automatizar auditorías: comprobador TCP y auditor de cabeceras HTTP · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Comprobar manualmente 15 servicios o 20 cabeceras HTTP en cada despliegue es lento y propenso a olvidos.

> **Modelo mental:** Un script en Python es una lista de verificación que **nunca se cansa**: recibe un objetivo autorizado, prueba una hipótesis y te entrega evidencia limpia en segundos.

#### Cómo funciona

Usando solo la librería estándar (`socket`, `urllib.request`, `http.server`), puedes comprobar puertos abiertos en `127.0.0.1` usando `connect_ex()` con un `timeout` corto, e inspeccionar qué cabeceras defensivas faltan en una aplicación web local.

```mermaid
flowchart LR
  List["Lista de puertos / URLs locales"] --> Loop["Bucle Python con timeout"]
  Loop -->|"connect_ex == 0"| Open["Registrar puerto abierto"]
  Loop -->|"Cabeceras faltantes"| Warn["Reportar hallazgo defensivo"]
```

> **En 60 segundos:** Con 30 líneas de Python estándar (`socket` + `urllib`) construyes auditores repetibles, portables y sin dependencias externas.

> **Sí vs No:**
> - **Sí:** Definir siempre `settimeout(0.5)` y limitar los scripts de prueba a `127.0.0.1` o objetivos autorizados.
> - **No:** Lanzar bucles masivos sin timeout ni control de tasa que cuelguen tu propia sesión o saturen un servicio.

> **Predice antes de ejecutar:** ¿Qué devuelve `sock.connect_ex(("127.0.0.1", puerto))` cuando un puerto TCP acepta la conexión?
>
> **Respuesta:** Devuelve exactamente **`0`** (sin error). Cualquier código distinto de cero indica puerto cerrado o inalcanzable.

> **Trampa común:** Olvidar cerrar sockets (no usar `with socket.socket() as s:`), agotando descriptores de archivo al escanear rangos grandes.

#### Glosario del tema
- **connect_ex():** Método de `socket` en Python que devuelve `0` si la conexión TCP tuvo éxito en lugar de lanzar excepción.
- **Timeout:** Tiempo máximo de espera antes de cancelar un intento de conexión para evitar bloqueos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `src/port_and_header_audit.py` · Comando de verificación: `python3 src/port_and_header_audit.py`.

**Paso 1 — Crea `src/port_and_header_audit.py` (levanta un mini servicio temporal y lo audita):**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > src/port_and_header_audit.py
import http.server, socket, threading, urllib.request

class DemoApp(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(b"OK")
    def log_message(self, *args): pass

srv = http.server.HTTPServer(("127.0.0.1", 0), DemoApp)
puerto_demo = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()

def check_port(host: str, port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.3)
        return s.connect_ex((host, port)) == 0

for p in [puerto_demo, puerto_demo + 1]:
    print(f"Puerto {p}: {'ABIERTO' if check_port('127.0.0.1', p) else 'CERRADO'}")

requeridas = ["Strict-Transport-Security", "Content-Security-Policy", "X-Content-Type-Options"]
with urllib.request.urlopen(f"http://127.0.0.1:{puerto_demo}/") as r:
    presentes = {k.lower() for k in r.headers.keys()}
    for h in requeridas:
        estado = "PRESENTE" if h.lower() in presentes else "FALTA"
        print(f"  Cabecera {h:27s}: {estado}")
srv.shutdown()
EOF
python3 src/port_and_header_audit.py
```

#### Ejercicio verificable 1

Al ejecutar `python3 src/port_and_header_audit.py`, ¿cuáles dos cabeceras reporta como `FALTA` y por qué conviene añadirlas en producción?

**Respuesta esperada:** Reporta como `FALTA` a `Strict-Transport-Security` (protege contra downgrade a HTTP) y `Content-Security-Policy` (mitiga ejecución de scripts XSS).

</details>


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *Python para ciberseguridad: tu primera caja de herramientas* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **Python para ciberseguridad: tu primera caja de herramientas** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `python3 src/port_and_header_audit.py` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `src/port_and_header_audit.py` |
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
printf -- "- [Módulo 3] %s | Artefacto: src/port_and_header_audit.py | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 3** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `src/port_and_header_audit.py` y a la comprobación reproducible `python3 src/port_and_header_audit.py`.

</details>

## Bibliografía recomendada para profundizar
- **Hacking ético con herramientas Python** — José Manuel Ortega Candel, Cap. 1–3 (Sockets, HTTP y automatización).
- **Black Hat Python** — Justin Seitz (Conceptos de networking con sockets estándar).

> **Hacia dónde vamos:** Con tu caja de herramientas Python operativa, en el [Módulo 4: Criptografía aplicada](/curso/ciberseguridad/4) dominarás SHA-256, Base64 vs cifrado, HMAC, AES y TLS.
