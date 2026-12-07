# Módulo 5: Preparación de un pentest profesional: alcance, reglas y laboratorio víctima

## Objetivos de aprendizaje
- Internalizar las tres reglas de mentalidad profesional: metodología sobre herramientas, documentar todo y entender antes de lanzar.
- Crear desde cero un `docker-compose.yml` para levantar tu propio entorno víctima aislado únicamente en `127.0.0.1`.
- Organizar una bitácora de auditoría en Markdown y carpeta de salidas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Metodología de 5 fases, bitácora y entorno víctima en Docker Compose**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Preparación de un pentest profesional: alcance, reglas y laboratorio víctima**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Preparación de un pentest profesional: alcance, reglas y laboratorio víctima**.

**Ficha conceptual (las 5 preguntas clave para Preparación de un pentest profesional: alcance, reglas y laboratorio víctima):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Preparación de un pentest profesional: alcance, reglas y laboratorio víctima** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Preparación de un pentest profesional: alcance, reglas y laboratorio víctima** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Preparación de un pentest profesional: alcance, reglas y laboratorio víctima** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Preparación de un pentest profesional: alcance, reglas y laboratorio víctima**. |


### Tema 1: Metodología de 5 fases, bitácora y entorno víctima en Docker Compose · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** El principiante lanza comandos al azar sin anotar qué probó ni aislar su máquina víctima; al final no puede reproducir ni explicar nada.

**Modelo mental:** Un pentest es como una investigación científica: defines el perímetro, registras cada experimento en tu cuaderno y guardas la evidencia cruda.

#### Cómo funciona

Toda prueba profesional recorre cinco fases ordenadas: **1) Preparación y alcance**, **2) Reconocimiento**, **3) Escaneo y enumeración**, **4) Análisis de vulnerabilidades y explotación controlada**, **5) Post-explotación e informe**. Para practicar sin riesgo ni hardware costoso, crearemos un archivo `docker-compose.yml` que publica el objetivo de práctica exclusivamente en `127.0.0.1:8085` (nunca en `0.0.0.0`).

```mermaid
flowchart LR
  P1["1. Alcance y lab"] --> P2["2. Reconocimiento"]
  P2 --> P3["3. Escaneo Nmap"]
  P3 --> P4["4. Vulns y Explotación"]
  P4 --> P5["5. Informe y Cierre"]
```

> **Trampa común:** Dejar contenedores vulnerables encendidos permanentemente cuando terminas de estudiar; apágalos siempre con `docker compose down`.

#### Conceptos clave
- **Bitácora de pentest:** Documento vivo en Markdown con fecha, objetivo, comandos ejecutados y hallazgos verificados.
- **OWASP Juice Shop:** Aplicación web moderna diseñada intencionalmente con vulnerabilidades OWASP para entrenamiento legal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea desde cero `lab-victima/docker-compose.yml` y tu bitácora inicial:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
mkdir -p lab-victima salidas
cat << 'EOF' > lab-victima/docker-compose.yml
services:
  juice-shop:
    image: bkimminich/juice-shop:latest
    container_name: aurora-victima-web
    ports:
      - "127.0.0.1:8085:3000"
    restart: "no"
EOF

cat << 'EOF' > docs/bitacora-objetivo-01.md
# Bitácora de Auditoría — Objetivo 01 (Local)
- **Alcance autorizado:** 127.0.0.1:8085 (aurora-victima-web)
- **Objetivo:** Inventariar superficie web, detectar fallos OWASP y documentar remediación.
- **Carpeta de salidas:** ./salidas/
EOF
cat lab-victima/docker-compose.yml
```
*(Cuando quieras encender la víctima: `docker compose -f lab-victima/docker-compose.yml up -d`; al terminar: `docker compose -f lab-victima/docker-compose.yml down`.)*

#### Ejercicio verificable 1

Crea `lab-victima/docker-compose.yml` y comprueba por qué la directiva `restart: "no"` junto con `127.0.0.1:8085:3000` sigue buenas prácticas de seguridad de laboratorio.

**Respuesta esperada:** Garantiza que la aplicación vulnerable solo es accesible desde tu propio equipo (`127.0.0.1`) y no se reinicia sola al encender el computador.

</details>

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **Preparación de un pentest profesional: alcance, reglas y laboratorio víctima**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **Preparación de un pentest profesional: alcance, reglas y laboratorio víctima**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Preparación de un pentest profesional: alcance, reglas y laboratorio víctima** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Preparación de un pentest profesional: alcance, reglas y laboratorio víctima** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **Preparación de un pentest profesional: alcance, reglas y laboratorio víctima**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **Preparación de un pentest profesional: alcance, reglas y laboratorio víctima**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En seguridad defensiva (Blue/Red Team), se aplica mínimo privilegio, validación estricta en frontera de confianza, detección de superficie expuesta (`ss`/`lsof`/`nmap`) y verificación reproducible tras mitigar (*Auditar → Mitigar → Retest*).
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Repite exactamente la prueba de exposición o payload original tras aplicar el control y confirma que queda bloqueado y registrado en logs.

</details>

## Bibliografía recomendada para profundizar
- **Kali Linux para hackers** — Cap. 1–2 (Metodología de pruebas de penetración y diseño de laboratorio aislado).
- **Kali Linux — Curso práctico** — Cap. 1 (Entornos de laboratorio controlados).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/ciberseguridad/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/ciberseguridad/6).