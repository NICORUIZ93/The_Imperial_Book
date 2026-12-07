# Módulo 3: Python para ciberseguridad: tu primera caja de herramientas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Python para ciberseguridad: tu primera caja de herramientas**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Aplicar variables, condicionales, bucles, diccionarios y funciones en scripts reales de auditoría.
- Construir un comprobador de puertos TCP local con `socket` y timeout controlado.
- Crear un auditor automático de cabeceras HTTP de seguridad reutilizable.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Automatizar auditorías: comprobador TCP y auditor de cabeceras HTTP**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Python para ciberseguridad: tu primera caja de herramientas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Python para ciberseguridad: tu primera caja de herramientas**.

**Ficha conceptual (las 5 preguntas clave para Python para ciberseguridad: tu primera caja de herramientas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Python para ciberseguridad: tu primera caja de herramientas** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Python para ciberseguridad: tu primera caja de herramientas** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Python para ciberseguridad: tu primera caja de herramientas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Python para ciberseguridad: tu primera caja de herramientas**. |


### Tema 1: Automatizar auditorías: comprobador TCP y auditor de cabeceras HTTP · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Comprobar manualmente 15 servicios o 20 cabeceras HTTP en cada despliegue es lento y propenso a olvidos.

**Modelo mental:** Un script en Python es una lista de verificación que **nunca se cansa**: recibe un objetivo autorizado, prueba una hipótesis y te entrega evidencia limpia en segundos.

#### Cómo funciona

Usando solo la librería estándar (`socket`, `urllib.request`, `http.server`), puedes comprobar puertos abiertos en `127.0.0.1` usando `connect_ex()` con un `timeout` corto, e inspeccionar qué cabeceras defensivas faltan en una aplicación web local.

```mermaid
flowchart LR
  List["Lista de puertos / URLs locales"] --> Loop["Bucle Python con timeout"]
  Loop -->|"connect_ex == 0"| Open["Registrar puerto abierto"]
  Loop -->|"Cabeceras faltantes"| Warn["Reportar hallazgo defensivo"]
```

> **Trampa común:** Olvidar cerrar sockets (no usar `with socket.socket() as s:`), agotando descriptores de archivo al escanear rangos grandes.

#### Conceptos clave
- **connect_ex():** Método de `socket` en Python que devuelve `0` si la conexión TCP tuvo éxito en lugar de lanzar excepción.
- **Timeout:** Tiempo máximo de espera antes de cancelar un intento de conexión para evitar bloqueos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **Python para ciberseguridad: tu primera caja de herramientas**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **Python para ciberseguridad: tu primera caja de herramientas**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Python para ciberseguridad: tu primera caja de herramientas** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Python para ciberseguridad: tu primera caja de herramientas** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **Python para ciberseguridad: tu primera caja de herramientas**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **Python para ciberseguridad: tu primera caja de herramientas**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

## Bibliografía recomendada para profundizar
- **Hacking ético con herramientas Python** — José Manuel Ortega Candel, Cap. 1–3 (Sockets, HTTP y automatización).
- **Black Hat Python** — Justin Seitz (Conceptos de networking con sockets estándar).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/ciberseguridad/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/ciberseguridad/4).