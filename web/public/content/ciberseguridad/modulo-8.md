# Módulo 8: Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Diferenciar CWE (tipo de debilidad), CVE (vulnerabilidad concreta) y CVSS (severidad numérica).
- Clasificar hallazgos por criticidad CVSS (Baja, Media, Alta, Crítica) ajustada al contexto real.
- Aplicar la regla de oro: auditar y entender el código de cualquier exploit antes de ejecutarlo.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **De la versión al CVE, escala CVSS y priorización por riesgo real**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar**.

**Ficha conceptual (las 5 preguntas clave para Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar**. |


### Tema 1: De la versión al CVE, escala CVSS y priorización por riesgo real · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Los escáneres automáticos escupen cientos de alertas con falsos positivos; reportarlas sin validar destruye la credibilidad del auditor.

**Modelo mental:** **CWE** es la enfermedad ("inyección SQL"), **CVE** es el caso clínico registrado (`CVE-2024-XXXX`) y **CVSS** es la escala de urgencia de triaje (0.1 a 10.0).

#### Cómo funciona

Para priorizar bien combinas la puntuación CVSS base con la **exposición real**: un fallo 7.5 expuesto en Internet con exploit público suele ser más urgente que un fallo 9.0 atrapado detrás de una VPN y un firewall interno. Antes de lanzar cualquier PoC (Proof of Concept), lee cada línea para asegurarte de que no borra datos ni abre puertas traseras.

```mermaid
flowchart LR
  Ver["Versión detectada (ej. nginx 1.18)"] --> CVE["Buscar CVE / NVD / Advisory"]
  CVE --> Val["Validar versión y parches (evitar falso positivo)"]
  Val --> Risk["CVSS + Exposición real = Prioridad"]
```

| Rango CVSS | Gravedad | Significado práctico | Ventana recomendada |
|---|---|---|---|
| **9.0 – 10.0** | Crítica | Explotable de forma trivial, impacto total (RCE/root) | 24 – 48 horas |
| **7.0 – 8.9** | Alta | Acceso a cuentas o datos sensibles | 7 días |
| **4.0 – 6.9** | Media | Requiere condiciones extra o privilegio previo | 30 días |
| **0.1 – 3.9** | Baja | Información útil con impacto acotado | 90 días |

> **Trampa común:** Ejecutar scripts de GitHub que prometen "PoC de CVE reciente" sin leer el código: muchos repositorios falsos contienen malware dirigido a pentesters.

#### Conceptos clave
- **CVE:** Identificador público único asignado a una vulnerabilidad concreta de software (`CVE-AÑO-NÚMERO`).
- **Backporting:** Práctica de distribuciones Linux de aplicar parches de seguridad modernos sobre una versión base estable sin cambiar su número principal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea `src/cvss_triaje.py` para clasificar hallazgos con prioridad contextual:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > src/cvss_triaje.py
hallazgos = [
    {"id": "H-01", "titulo": "Command Injection en /api/ping", "cvss": 9.8, "expuesto": True},
    {"id": "H-02", "titulo": "Puerto MySQL abierto en LAN", "cvss": 7.5, "expuesto": False},
    {"id": "H-03", "titulo": "Cabecera Server revela versión", "cvss": 3.1, "expuesto": True},
]

def nivel(score: float) -> str:
    if score >= 9.0: return "CRÍTICA"
    if score >= 7.0: return "ALTA"
    if score >= 4.0: return "MEDIA"
    return "BAJA"

for h in sorted(hallazgos, key=lambda x: (x["expuesto"], x["cvss"]), reverse=True):
    zona = "INTERNET" if h["expuesto"] else "INTERNO"
    print(f"{h['id']} | {nivel(h['cvss']):7s} ({h['cvss']}) | {zona:8s} | {h['titulo']}")
EOF
python3 src/cvss_triaje.py
```

#### Ejercicio verificable 1

Ejecuta `python3 src/cvss_triaje.py`. ¿Cuál hallazgo queda en prioridad 1 y qué cuatro rangos componen la escala CVSS?

**Respuesta esperada:** Prioridad 1 es `H-01` (CRÍTICA 9.8 expuesta a Internet). Los rangos son Baja (0.1–3.9), Media (4.0–6.9), Alta (7.0–8.9) y Crítica (9.0–10.0).

</details>

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

## Bibliografía recomendada para profundizar
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 7 (Gestión y análisis de vulnerabilidades).
- **Ciberseguridad — Curso práctico** — Cap. 4 (Evaluación de riesgos y CVSS).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/ciberseguridad/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/ciberseguridad/9).