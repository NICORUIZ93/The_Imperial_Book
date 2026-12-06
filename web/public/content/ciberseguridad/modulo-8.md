# Módulo 8: Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar

> **De dónde venimos:** Ya tienes la lista de servicios y versiones devuelta por Nmap. Ahora aprenderás a traducir una versión a riesgo real priorizable.

## Objetivos de aprendizaje
- Diferenciar CWE (tipo de debilidad), CVE (vulnerabilidad concreta) y CVSS (severidad numérica).
- Clasificar hallazgos por criticidad CVSS (Baja, Media, Alta, Crítica) ajustada al contexto real.
- Aplicar la regla de oro: auditar y entender el código de cualquier exploit antes de ejecutarlo.

## Aprende construyendo

### Tema 1: De la versión al CVE, escala CVSS y priorización por riesgo real · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Los escáneres automáticos escupen cientos de alertas con falsos positivos; reportarlas sin validar destruye la credibilidad del auditor.

> **Modelo mental:** **CWE** es la enfermedad ("inyección SQL"), **CVE** es el caso clínico registrado (`CVE-2024-XXXX`) y **CVSS** es la escala de urgencia de triaje (0.1 a 10.0).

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

> **En 60 segundos:** Versión → CVE → Validar falso positivo → CVSS + exposición real. Nunca lances un exploit sin leer primero qué hace exactamente.

> **Sí vs No:**
> - **Sí:** Comprobar si la distribución Linux aplicó *backport* de parches antes de marcar un CVE por número de versión.
> - **No:** Pegar la salida cruda de un escáner automático como si fuera un informe de auditoría.

> **Predice antes de ejecutar:** Ubuntu 22.04 reporta `OpenSSH 8.9p1 Ubuntu-3ubuntu0.10`, pero un escáner marca un CVE antiguo de `8.9p1`. ¿Por qué puede ser un falso positivo?
>
> **Respuesta:** Por **backporting**: Debian/Ubuntu mantienen el número base `8.9p1` pero aplican el parche de seguridad en el sufijo (`ubuntu0.10`).

> **Trampa común:** Ejecutar scripts de GitHub que prometen "PoC de CVE reciente" sin leer el código: muchos repositorios falsos contienen malware dirigido a pentesters.

#### Glosario del tema
- **CVE:** Identificador público único asignado a una vulnerabilidad concreta de software (`CVE-AÑO-NÚMERO`).
- **Backporting:** Práctica de distribuciones Linux de aplicar parches de seguridad modernos sobre una versión base estable sin cambiar su número principal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `src/cvss_triaje.py` · Comando de verificación: `python3 src/cvss_triaje.py`.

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


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `python3 src/cvss_triaje.py` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `src/cvss_triaje.py` |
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
printf -- "- [Módulo 8] %s | Artefacto: src/cvss_triaje.py | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 8** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `src/cvss_triaje.py` y a la comprobación reproducible `python3 src/cvss_triaje.py`.

</details>

## Bibliografía recomendada para profundizar
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 7 (Gestión y análisis de vulnerabilidades).
- **Ciberseguridad — Curso práctico** — Cap. 4 (Evaluación de riesgos y CVSS).

> **Hacia dónde vamos:** Con tus vulnerabilidades validadas y priorizadas, en el [Módulo 9: Explotación controlada](/curso/ciberseguridad/9) practicarás las tres puertas de entrada más comunes en laboratorio local.
