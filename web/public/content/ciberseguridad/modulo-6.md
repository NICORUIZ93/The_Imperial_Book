# Módulo 6: Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Distinguir reconocimiento pasivo (sin tocar el objetivo) de reconocimiento activo controlado.
- Auditar registros DNS clave (A, MX, NS, TXT/SPF/DMARC) y cabeceras HTTP reveladoras.
- Construir un inventario estructurado de activos antes de pasar al escaneo.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **OSINT pasivo vs reconocimiento activo y huella tecnológica**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque**.

**Ficha conceptual (las 5 preguntas clave para Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque**. |


### Tema 1: OSINT pasivo vs reconocimiento activo y huella tecnológica · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Muchas brechas empiezan por un subdominio olvidado (`staging.empresa.com`) o un registro DNS mal configurado que el propio equipo desconocía.

**Modelo mental:** El reconocimiento pasivo es leer los planos públicos del edificio en el registro municipal sin acercarte a la puerta; el activo es caminar por la acera y mirar qué ventanas tienen luz.

#### Cómo funciona

En reconocimiento pasivo consultas fuentes de terceros (DNS públicos, logs de transparencia de certificados como `crt.sh`, WHOIS). En reconocimiento activo interactúas directamente con el objetivo autorizado (`curl -I`, robots.txt, cabeceras `Server`/`X-Powered-By`), dejando rastro en los logs del servidor.

```mermaid
flowchart LR
  Target["Objetivo autorizado"] --> Pas["Pasivo: DNS / WHOIS / Certificados"]
  Target --> Act["Activo: curl -I / rutas / banners"]
  Pas --> Map["Mapa de superficie de ataque"]
  Act --> Map
```

> **Trampa común:** Olvidar revisar los registros DNS `TXT` (SPF y DMARC): su ausencia facilita ataques de suplantación de correo (phishing) contra el dominio.

#### Conceptos clave
- **OSINT:** Inteligencia obtenida a partir de fuentes públicas y abiertas sin invadir sistemas privados.
- **Superficie de ataque:** Conjunto total de puntos expuestos (IPs, puertos, rutas, APIs, formularios) por donde un atacante puede interactuar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea `src/recon_activo_local.py` para auditar huella tecnológica en un servicio local controlado:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > src/recon_activo_local.py
import http.server, threading, urllib.request

class AppConFuga(http.server.BaseHTTPRequestHandler):
    server_version = "DemoHTTP/1.4.2-viejo"
    def do_GET(self):
        self.send_response(200)
        self.send_header("X-Powered-By", "PHP/7.2.0")
        self.end_headers()
        self.wfile.write(b"Portal Lab")
    def log_message(self, *args): pass

srv = http.server.HTTPServer(("127.0.0.1", 0), AppConFuga)
port = srv.server_address[1]
threading.Thread(target=srv.handle_request, daemon=True).start()

with urllib.request.urlopen(f"http://127.0.0.1:{port}/") as r:
    for h in ["Server", "X-Powered-By"]:
        val = r.headers.get(h)
        if val:
            print(f"[FUGA DE VERSIÓN] {h}: {val} -> Recomendación: ocultar versión exacta.")
EOF
python3 src/recon_activo_local.py
```

#### Ejercicio verificable 1

Ejecuta `python3 src/recon_activo_local.py`. ¿Qué dos cabeceras revelaron versiones de software y qué acción Blue Team lo corrige?

**Respuesta esperada:** `Server: DemoHTTP/1.4.2-viejo` y `X-Powered-By: PHP/7.2.0`. Se corrige deshabilitando `server_tokens` / `expose_php` o eliminando cabeceras de versión en el proxy inverso.

</details>

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

## Bibliografía recomendada para profundizar
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 5 (Footprinting y OSINT).
- **Kali Linux para hackers** — Cap. 3 (Recopilación de información pasiva y activa).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/ciberseguridad/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/ciberseguridad/7).