# Módulo 8: Análisis de vulnerabilidades: CVE, CVSS y validación antes de explotar

## Objetivos de aprendizaje
- Diferenciar CWE (tipo de debilidad), CVE (vulnerabilidad concreta) y CVSS (severidad numérica).
- Clasificar hallazgos por criticidad CVSS (Baja, Media, Alta, Crítica) ajustada al contexto real.
- Aplicar la regla de oro: auditar y entender el código de cualquier exploit antes de ejecutarlo.

## Aprende construyendo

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

## Bibliografía recomendada para profundizar
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 7 (Gestión y análisis de vulnerabilidades).
- **Ciberseguridad — Curso práctico** — Cap. 4 (Evaluación de riesgos y CVSS).

