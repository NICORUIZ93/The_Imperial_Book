# Módulo 11: Informe profesional de pentest y comunicación de hallazgos

## Objetivos de aprendizaje
- Separar la narrativa ejecutiva (riesgo de negocio, sin jerga) del detalle técnico reproducible.
- Redactar hallazgos completos con severidad CVSS, activo afectado, pasos reproducibles, evidencia y remediación.
- Planificar el retest para confirmar el cierre efectivo de cada vulnerabilidad.

## Aprende construyendo

### Tema 1: Estructura del informe, anatomía de un hallazgo y retest · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Un reporte que solo dice "hay SQLi en el login" sin pasos exactos ni solución priorizada rebota entre equipos y el fallo sigue abierto meses.

**Modelo mental:** El informe tiene dos lectores con objetivos distintos: **Dirección** quiere saber *"¿qué riesgo tenemos y qué arreglamos primero?"*; **Ingeniería** quiere *"cómo lo reproduzco en 2 minutos y qué línea cambio"*.

#### Cómo funciona

Un informe profesional incluye: portada con clasificación `CONFIDENCIAL`, **Resumen Ejecutivo** (1–2 páginas sin jerga), **Alcance y Metodología**, **Tabla Resumen de Hallazgos** ordenada de Crítica a Baja, fichas técnicas individuales y **Plan de Remediación** a 48 h / 7 d / 30 d.

```mermaid
flowchart LR
  Exec["1. Resumen Ejecutivo (riesgo negocio)"] --> Scope["2. Alcance y Metodología"]
  Scope --> Find["3. Hallazgos (CVSS + Pasos + Evidencia)"]
  Find --> Fix["4. Remediación + Retest"]
```

> **Trampa común:** Entregar el informe sin programar una fase de **retest** para comprobar que el parche realmente cerró el hallazgo.

#### Conceptos clave
- **Resumen ejecutivo:** Síntesis orientada a negocio que traduce vulnerabilidades técnicas en impacto, urgencia y plan de acción.
- **Retest:** Verificación posterior al parcheo donde se repite la prueba original para confirmar el cierre del hallazgo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

## Bibliografía recomendada para profundizar
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 10 (Documentación e informes profesionales).
- **Kali Linux para hackers** — Cap. 9 (Redacción de reportes ejecutivos y técnicos).

