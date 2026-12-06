# Módulo 15: Respuesta a incidentes, informática forense y Capstone Purple Team

> **De dónde venimos:** Dominas fundamentos, pentesting (Red Team) y defensa preventiva/detectiva (Blue Team). En este módulo final cierras el ciclo completo ante un incidente real.

## Objetivos de aprendizaje
- Ejecutar las 6 fases PICERL de respuesta a incidentes evitando el error fatal de apagar la máquina comprometida.
- Preservar evidencias digitales con integridad verificable (hashes SHA-256 y cadena de custodia).
- Completar el Capstone Purple Team uniendo ataque controlado, detección SOC, contención y reporte.

## Aprende construyendo

### Tema 1: Respuesta a incidentes (PICERL), preservación forense y Capstone Purple Team · Experto · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Cuando salta una intrusión real, el instinto de pánico es reiniciar o apagar el servidor: al hacerlo se destruye la memoria RAM (procesos ocultos, claves, conexiones activas) y se arruina la investigación.

> **Modelo mental:** Ante una escena del crimen no pasas la escoba ni apagas las cámaras: **acordonas el área** (aislar de la red), **fotografías y sellas pruebas** (volcado + hash SHA-256) y solo después limpias y reconstruyes.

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

> **En 60 segundos:** Aísla de la red sin apagar, preserva evidencias con hash SHA-256 antes de tocar nada, erradica la causa raíz y documenta lecciones aprendidas.

> **Sí vs No:**
> - **Sí:** Calcular hashes SHA-256 inmediatamente al recolectar logs o artefactos y registrar fecha UTC y responsable.
> - **No:** Apagar el servidor comprometido por impulso o editar archivos de evidencia originales durante el análisis.

> **Predice antes de ejecutar:** ¿Por qué un analista forense siempre trabaja sobre una **copia bit a bit** verificada por hash y nunca sobre el disco o log original?
>
> **Respuesta:** Para garantizar la **integridad y admisibilidad** de la evidencia: cualquier lectura/escritura accidental en el original altera metadatos y rompe la cadena de custodia.

> **Trampa común:** Limpiar el malware sin cerrar la vulnerabilidad inicial que permitió la entrada: el atacante volverá a entrar en horas.

#### Glosario del tema
- **Cadena de custodia:** Registro cronológico verificable de quién recolectó, custodió y analizó cada evidencia digital, respaldado por hashes criptográficos.
- **Purple Team:** Colaboración directa entre Red Team y Blue Team donde cada ataque controlado mejora de inmediato las reglas de detección y hardening.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `scripts/capstone_purple_team.py` · Comando de verificación: `python3 scripts/capstone_purple_team.py`.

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


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *Respuesta a incidentes, informática forense y Capstone Purple Team* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **Respuesta a incidentes, informática forense y Capstone Purple Team** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `python3 scripts/capstone_purple_team.py` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `scripts/capstone_purple_team.py` |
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
printf -- "- [Módulo 15] %s | Artefacto: scripts/capstone_purple_team.py | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 15** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `scripts/capstone_purple_team.py` y a la comprobación reproducible `python3 scripts/capstone_purple_team.py`.

</details>

## Bibliografía recomendada para profundizar
- **Informática Forense** — Ortiz, Cap. 1–4 (Cadena de custodia, preservación de memoria volátil y análisis forense).
- **Análisis de Firmware en Dispositivos Industriales** — INCIBE-CERT (Metodología de análisis técnico y evidencias).

> **Hacia dónde vamos:** ¡Has completado los 16 módulos de **Ciberseguridad (Red Team + Blue Team)**! Puedes complementar tu perfil con [Seguridad de Aplicaciones (AppSec)](/curso/seguridad/0) o [Linux](/curso/linux/0).
