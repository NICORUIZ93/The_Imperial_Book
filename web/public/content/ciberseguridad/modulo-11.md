# Módulo 11: Informe profesional de pentest y comunicación de hallazgos

> **De dónde venimos:** Completaste todas las fases técnicas del pentest. Pero en la industria real, tu trabajo se juzga por la claridad y utilidad del informe final.

## Objetivos de aprendizaje
- Separar la narrativa ejecutiva (riesgo de negocio, sin jerga) del detalle técnico reproducible.
- Redactar hallazgos completos con severidad CVSS, activo afectado, pasos reproducibles, evidencia y remediación.
- Planificar el retest para confirmar el cierre efectivo de cada vulnerabilidad.

## Aprende construyendo

### Tema 1: Estructura del informe, anatomía de un hallazgo y retest · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un reporte que solo dice "hay SQLi en el login" sin pasos exactos ni solución priorizada rebota entre equipos y el fallo sigue abierto meses.

> **Modelo mental:** El informe tiene dos lectores con objetivos distintos: **Dirección** quiere saber *"¿qué riesgo tenemos y qué arreglamos primero?"*; **Ingeniería** quiere *"cómo lo reproduzco en 2 minutos y qué línea cambio"*.

#### Cómo funciona

Un informe profesional incluye: portada con clasificación `CONFIDENCIAL`, **Resumen Ejecutivo** (1–2 páginas sin jerga), **Alcance y Metodología**, **Tabla Resumen de Hallazgos** ordenada de Crítica a Baja, fichas técnicas individuales y **Plan de Remediación** a 48 h / 7 d / 30 d.

```mermaid
flowchart LR
  Exec["1. Resumen Ejecutivo (riesgo negocio)"] --> Scope["2. Alcance y Metodología"]
  Scope --> Find["3. Hallazgos (CVSS + Pasos + Evidencia)"]
  Find --> Fix["4. Remediación + Retest"]
```

> **En 60 segundos:** Sin informe claro, el pentest no protege a nadie. Cada hallazgo debe ser reproducible en 3 minutos y traer solución concreta.

> **Sí vs No:**
> - **Sí:** Incluir pasos numerados, evidencia limpia (ofuscando datos sensibles) y un parche exacto verificable.
> - **No:** Pegar volcados de 500 líneas de terminal sin explicación ni incluir contraseñas reales de clientes en texto plano.

> **Predice antes de ejecutar:** ¿Por qué se recomienda redactar la sección de remediación de cada hallazgo pensando en la causa raíz y no solo en el síntoma?
>
> **Respuesta:** Porque parchar solo un parámetro deja el mismo patrón inseguro vivo en otros 20 endpoints; corregir la causa raíz (ej. validación centralizada) elimina toda la familia de fallos.

> **Trampa común:** Entregar el informe sin programar una fase de **retest** para comprobar que el parche realmente cerró el hallazgo.

#### Glosario del tema
- **Resumen ejecutivo:** Síntesis orientada a negocio que traduce vulnerabilidades técnicas en impacto, urgencia y plan de acción.
- **Retest:** Verificación posterior al parcheo donde se repite la prueba original para confirmar el cierre del hallazgo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `docs/informe-pentest.md` · Comando de verificación: `cat docs/informe-pentest.md`.

**Paso 1 — Genera tu plantilla profesional completa en `docs/informe-pentest.md`:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > docs/informe-pentest.md
# Informe de Pruebas de Penetración — Laboratorio Aurora Cyber
- **Alcance:** 127.0.0.1 (entorno local aislado)
- **Clasificación:** CONFIDENCIAL

## 1. Resumen Ejecutivo
Durante la auditoría controlada se identificaron 1 hallazgo Crítico y 1 hallazgo Bajo. Corregir la validación de entrada en el endpoint de diagnóstico elimina el riesgo de ejecución de comandos en menos de 48 horas.

## 2. Hallazgo H-01 — Inyección de comandos en diagnóstico de red
- **Gravedad:** Crítica (CVSS 9.8)
- **Activo afectado:** `src/cmd_injection_lab.py`
- **Pasos para reproducir:** Enviar `127.0.0.1; whoami` en el parámetro `host`.
- **Remediación:** Validar con `ipaddress.ip_address()` y ejecutar con `shell=False`.
- **Estado Retest:** Cerrado y verificado.
EOF
cat docs/informe-pentest.md
```

#### Ejercicio verificable 1

Revisa `docs/informe-pentest.md`. ¿Qué cuatro campos obligatorios permiten al equipo de ingeniería reproducir y cerrar el hallazgo `H-01`?

**Respuesta esperada:** Gravedad (CVSS), activo afectado, pasos exactos para reproducir (con evidencia) y remediación concreta verificable en retest.

</details>


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *Informe profesional de pentest y comunicación de hallazgos* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **Informe profesional de pentest y comunicación de hallazgos** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `cat docs/informe-pentest.md` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `docs/informe-pentest.md` |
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
printf -- "- [Módulo 11] %s | Artefacto: docs/informe-pentest.md | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 11** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `docs/informe-pentest.md` y a la comprobación reproducible `cat docs/informe-pentest.md`.

</details>

## Bibliografía recomendada para profundizar
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 10 (Documentación e informes profesionales).
- **Kali Linux para hackers** — Cap. 9 (Redacción de reportes ejecutivos y técnicos).

> **Hacia dónde vamos:** Cerraste el bloque Ofensivo (Volumen 2). En el [Módulo 12: Logs y telemetría (Blue Team)](/curso/ciberseguridad/12) cambias de lado para detectar estos mismos ataques.
