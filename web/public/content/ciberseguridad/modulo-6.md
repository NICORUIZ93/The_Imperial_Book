# Módulo 6: Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque

## Objetivos de aprendizaje
- Distinguir reconocimiento pasivo (sin tocar el objetivo) de reconocimiento activo controlado.
- Auditar registros DNS clave (A, MX, NS, TXT/SPF/DMARC) y cabeceras HTTP reveladoras.
- Construir un inventario estructurado de activos antes de pasar al escaneo.

## Aprende construyendo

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

## Bibliografía recomendada para profundizar
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 5 (Footprinting y OSINT).
- **Kali Linux para hackers** — Cap. 3 (Recopilación de información pasiva y activa).

