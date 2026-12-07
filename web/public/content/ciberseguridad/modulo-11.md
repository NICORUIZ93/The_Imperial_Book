# Módulo 11: Informe profesional de pentest y comunicación de hallazgos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Informe profesional de pentest y comunicación de hallazgos**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Separar la narrativa ejecutiva (riesgo de negocio, sin jerga) del detalle técnico reproducible.
- Redactar hallazgos completos con severidad CVSS, activo afectado, pasos reproducibles, evidencia y remediación.
- Planificar el retest para confirmar el cierre efectivo de cada vulnerabilidad.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Estructura del informe, anatomía de un hallazgo y retest**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Informe profesional de pentest y comunicación de hallazgos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Informe profesional de pentest y comunicación de hallazgos**.

**Ficha conceptual (las 5 preguntas clave para Informe profesional de pentest y comunicación de hallazgos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Informe profesional de pentest y comunicación de hallazgos** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Informe profesional de pentest y comunicación de hallazgos** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Informe profesional de pentest y comunicación de hallazgos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Informe profesional de pentest y comunicación de hallazgos**. |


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

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **Informe profesional de pentest y comunicación de hallazgos**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **Informe profesional de pentest y comunicación de hallazgos**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Informe profesional de pentest y comunicación de hallazgos** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Informe profesional de pentest y comunicación de hallazgos** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **Informe profesional de pentest y comunicación de hallazgos**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **Informe profesional de pentest y comunicación de hallazgos**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

## Bibliografía recomendada para profundizar
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 10 (Documentación e informes profesionales).
- **Kali Linux para hackers** — Cap. 9 (Redacción de reportes ejecutivos y técnicos).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/ciberseguridad/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/ciberseguridad/12).