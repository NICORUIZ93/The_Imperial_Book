# Módulo 15: Respuesta a incidentes, informática forense y Capstone Purple Team

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Respuesta a incidentes, informática forense y Capstone Purple Team**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Ejecutar las 6 fases PICERL de respuesta a incidentes evitando el error fatal de apagar la máquina comprometida.
- Preservar evidencias digitales con integridad verificable (hashes SHA-256 y cadena de custodia).
- Completar el Capstone Purple Team uniendo ataque controlado, detección SOC, contención y reporte.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Respuesta a incidentes (PICERL), preservación forense y Capstone Purple Team**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Respuesta a incidentes, informática forense y Capstone Purple Team**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Respuesta a incidentes, informática forense y Capstone Purple Team**.

**Ficha conceptual (las 5 preguntas clave para Respuesta a incidentes, informática forense y Capstone Purple Team):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Respuesta a incidentes, informática forense y Capstone Purple Team** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Respuesta a incidentes, informática forense y Capstone Purple Team** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Respuesta a incidentes, informática forense y Capstone Purple Team** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Respuesta a incidentes, informática forense y Capstone Purple Team**. |


### Tema 1: Respuesta a incidentes (PICERL), preservación forense y Capstone Purple Team · Experto · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Cuando salta una intrusión real, el instinto de pánico es reiniciar o apagar el servidor: al hacerlo se destruye la memoria RAM (procesos ocultos, claves, conexiones activas) y se arruina la investigación.

**Modelo mental:** Ante una escena del crimen no pasas la escoba ni apagas las cámaras: **acordonas el área** (aislar de la red), **fotografías y sellas pruebas** (volcado + hash SHA-256) y solo después limpias y reconstruyes.

#### Cómo funciona

La respuesta a incidentes sigue el ciclo **PICERL**: **P**reparación → **I**dentificación → **C**ontención (aislar de red sin apagar) → **E**rradicación → **R**ecuperación → **L**ecciones aprendidas. En informática forense rige una regla sagrada: **preserva antes de analizar** (trabaja siempre sobre copias, nunca sobre el original) y firma cada artefacto con su hash SHA-256 dentro de una **cadena de custodia** (qué, quién, cuándo y dónde).

```mermaid
flowchart LR
  P["1. Preparación"] --> I["2. Identificación"]
  I --> C["3. Contención (aislar red, NO apagar)"]
  C --> E["4. Erradicación + Forense SHA-256"]
  E --> R["5. Recuperación verificada"]
  R --> L["6. Lecciones aprendidas"]
```

> **Trampa común:** Limpiar el malware sin cerrar la vulnerabilidad inicial que permitió la entrada: el atacante volverá a entrar en horas.

#### Conceptos clave
- **Cadena de custodia:** Registro cronológico verificable de quién recolectó, custodió y analizó cada evidencia digital, respaldado por hashes criptográficos.
- **Purple Team:** Colaboración directa entre Red Team y Blue Team donde cada ataque controlado mejora de inmediato las reglas de detección y hardening.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Ejecuta tu Capstone Purple Team verificable en `scripts/capstone_purple_team.py` (genera paquete forense + manifiesto SHA-256 + verificación completa del portafolio):**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > scripts/capstone_purple_team.py
import hashlib, json, os
from datetime import datetime, timezone

artefactos = [
    "docs/reglas-de-combate.md",
    "docs/informe-pentest.md",
    "docs/sshd_config.demo",
    "logs/auth_sample.log",
]

manifiesto = {
    "proyecto": "Aurora Cyber — Capstone Purple Team",
    "timestamp_utc": datetime.now(timezone.utc).isoformat(),
    "evidencias": []
}

for ruta in artefactos:
    if os.path.isfile(ruta):
        data = open(ruta, "rb").read()
        digest = hashlib.sha256(data).hexdigest()
        manifiesto["evidencias"].append({"archivo": ruta, "bytes": len(data), "sha256": digest})
        print(f"[PRESERVADO] {ruta:28s} | SHA-256: {digest[:20]}...")
    else:
        print(f"[PENDIENTE]  {ruta} (créalo ejecutando su módulo correspondiente)")

os.makedirs("evidencias", exist_ok=True)
out = "evidencias/cadena-de-custodia.json"
with open(out, "w", encoding="utf-8") as f:
    json.dump(manifiesto, f, indent=2, ensure_ascii=False)
print(f"\nManifiesto forense generado en {out} ({len(manifiesto['evidencias'])} evidencias selladas).")
EOF
python3 scripts/capstone_purple_team.py
```

#### Ejercicio verificable 1

Ejecuta `python3 scripts/capstone_purple_team.py` y verifica `evidencias/cadena-de-custodia.json`. ¿Qué dos datos clave de cada evidencia garantiza este manifiesto?

**Respuesta esperada:** Garantiza la **marca de tiempo UTC** de recolección y la **huella criptográfica SHA-256** que demuestra que ningún archivo fue alterado tras su preservación.

</details>

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **Respuesta a incidentes, informática forense y Capstone Purple Team**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **Respuesta a incidentes, informática forense y Capstone Purple Team**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Respuesta a incidentes, informática forense y Capstone Purple Team** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Respuesta a incidentes, informática forense y Capstone Purple Team** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **Respuesta a incidentes, informática forense y Capstone Purple Team**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **Respuesta a incidentes, informática forense y Capstone Purple Team**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

## Bibliografía recomendada para profundizar
- **Informática Forense** — Ortiz, Cap. 1–4 (Cadena de custodia, preservación de memoria volátil y análisis forense).
- **Análisis de Firmware en Dispositivos Industriales** — INCIBE-CERT (Metodología de análisis técnico y evidencias).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 14](/curso/ciberseguridad/14) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **ciberseguridad**.