# Módulo 6: Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque

> **De dónde venimos:** Tienes el alcance y el laboratorio víctima definidos. Antes de escanear puertos o probar exploits, un profesional mapea toda la superficie expuesta.

## Objetivos de aprendizaje
- Distinguir reconocimiento pasivo (sin tocar el objetivo) de reconocimiento activo controlado.
- Auditar registros DNS clave (A, MX, NS, TXT/SPF/DMARC) y cabeceras HTTP reveladoras.
- Construir un inventario estructurado de activos antes de pasar al escaneo.

## Aprende construyendo

### Tema 1: OSINT pasivo vs reconocimiento activo y huella tecnológica · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Muchas brechas empiezan por un subdominio olvidado (`staging.empresa.com`) o un registro DNS mal configurado que el propio equipo desconocía.

> **Modelo mental:** El reconocimiento pasivo es leer los planos públicos del edificio en el registro municipal sin acercarte a la puerta; el activo es caminar por la acera y mirar qué ventanas tienen luz.

#### Cómo funciona

En reconocimiento pasivo consultas fuentes de terceros (DNS públicos, logs de transparencia de certificados como `crt.sh`, WHOIS). En reconocimiento activo interactúas directamente con el objetivo autorizado (`curl -I`, robots.txt, cabeceras `Server`/`X-Powered-By`), dejando rastro en los logs del servidor.

```mermaid
flowchart LR
  Target["Objetivo autorizado"] --> Pas["Pasivo: DNS / WHOIS / Certificados"]
  Target --> Act["Activo: curl -I / rutas / banners"]
  Pas --> Map["Mapa de superficie de ataque"]
  Act --> Map
```

> **En 60 segundos:** Empieza siempre por reconocimiento pasivo (cero ruido en el objetivo) y pasa al activo solo dentro del alcance autorizado.

> **Sí vs No:**
> - **Sí:** Registrar cada dominio, IP, tecnología y cabecera encontrada en tu inventario antes de escanear.
> - **No:** Lanzar diccionarios masivos contra rutas web sin haber revisado primero DNS, cabeceras y tecnología base.

> **Predice antes de ejecutar:** ¿Qué pista crítica le da a un atacante la cabecera `X-Powered-By: Express 4.16.0` en una respuesta HTTP?
>
> **Respuesta:** Le revela el framework exacto y la versión desactualizada, permitiéndole buscar CVEs específicos en segundos sin adivinar.

> **Trampa común:** Olvidar revisar los registros DNS `TXT` (SPF y DMARC): su ausencia facilita ataques de suplantación de correo (phishing) contra el dominio.

#### Glosario del tema
- **OSINT:** Inteligencia obtenida a partir de fuentes públicas y abiertas sin invadir sistemas privados.
- **Superficie de ataque:** Conjunto total de puntos expuestos (IPs, puertos, rutas, APIs, formularios) por donde un atacante puede interactuar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `src/recon_activo_local.py` · Comando de verificación: `python3 src/recon_activo_local.py`.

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


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **Reconocimiento pasivo y activo: OSINT, DNS y superficie de ataque** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `python3 src/recon_activo_local.py` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `src/recon_activo_local.py` |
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
printf -- "- [Módulo 6] %s | Artefacto: src/recon_activo_local.py | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 6** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `src/recon_activo_local.py` y a la comprobación reproducible `python3 src/recon_activo_local.py`.

</details>

## Bibliografía recomendada para profundizar
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 5 (Footprinting y OSINT).
- **Kali Linux para hackers** — Cap. 3 (Recopilación de información pasiva y activa).

> **Hacia dónde vamos:** Con el mapa de activos y cabeceras en mano, en el [Módulo 7: Escaneo de puertos y enumeración con Nmap](/curso/ciberseguridad/7) descubrirás servicios y versiones exactas.
