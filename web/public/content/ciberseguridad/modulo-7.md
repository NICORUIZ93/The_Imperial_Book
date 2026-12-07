# Módulo 7: Escaneo de puertos y enumeración de servicios con Nmap

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Escaneo de puertos y enumeración de servicios con Nmap**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Aplicar las cuatro preguntas del escaneo profesional: ¿está vivo?, ¿qué puertos escucha?, ¿qué versión corre?, ¿qué expone cada servicio?
- Dominar los flags esenciales de Nmap (`-sS`, `-sV`, `-sC`, `-p-`, `-oA`) y leer salidas reales.
- Diferenciar puertos `open`, `closed` y `filtered` y priorizar servicios expuestos.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Las 4 preguntas del escaneo, flags de Nmap y lectura de resultados**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Escaneo de puertos y enumeración de servicios con Nmap**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Escaneo de puertos y enumeración de servicios con Nmap**.

**Ficha conceptual (las 5 preguntas clave para Escaneo de puertos y enumeración de servicios con Nmap):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Escaneo de puertos y enumeración de servicios con Nmap** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Escaneo de puertos y enumeración de servicios con Nmap** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Escaneo de puertos y enumeración de servicios con Nmap** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Escaneo de puertos y enumeración de servicios con Nmap**. |


### Tema 1: Las 4 preguntas del escaneo, flags de Nmap y lectura de resultados · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Ejecutar `nmap` sin método o sin guardar salida obliga a repetir escaneos lentos y deja puertos altos (`>1024`) sin descubrir.

**Modelo mental:** Escanea en dos pasadas como un médico: primero un chequeo rápido de signos vitales (puertos comunes), y luego un examen detallado (`-sV -sC`) solo sobre los puertos que respondieron.

#### Cómo funciona

Nmap prueba puertos enviando sondas TCP/UDP. `-sV` analiza el banner y comportamiento del servicio para identificar software y versión exacta; `-sC` ejecuta scripts NSE seguros por defecto; `-oA salidas/scan` guarda simultáneamente formato normal (`.nmap`), greppable (`.gnmap`) y XML (`.xml`).

```mermaid
flowchart LR
  Q1["1. ¿Host vivo? (-sn)"] --> Q2["2. ¿Puertos abiertos? (-p-)"]
  Q2 --> Q3["3. ¿Qué versión? (-sV)"]
  Q3 --> Q4["4. ¿Qué expone? (-sC / NSE)"]
  Q4 --> Save["Guardar evidencia (-oA)"]
```

| Flag Nmap | Qué hace | Cuándo usarlo |
|---|---|---|
| `-sV` | Detecta software y versión del servicio | Siempre sobre puertos abiertos |
| `-sC` | Ejecuta scripts NSE seguros por defecto | Enumeración inicial limpia |
| `-p 80,443,8085` | Escanea puertos específicos | Validación rápida y dirigida |
| `-Pn` | Omite ping previo (asume host vivo) | Cuando el firewall bloquea ICMP |
| `-oN archivo.txt` | Guarda la salida exacta en texto | Evidencia reproducible de auditoría |

[Laboratorio visual interactivo: Simulador Nmap y Hardening de Puertos](/visuals/temas/ciberseguridad/pentest-soc-lab.html)

> **Trampa común:** Confiar solo en los 1000 puertos por defecto: muchos paneles de administración y APIs viven en puertos altos como `8085`, `9000` o `9200`.

#### Conceptos clave
- **Banner grabbing:** Lectura del texto o firma inicial que devuelve un servicio al conectarse, revelando nombre y versión.
- **NSE (Nmap Scripting Engine):** Colección de scripts de Nmap para enumeración y validación segura de servicios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Ejecuta un escaneo controlado sobre tu propio equipo `127.0.0.1` y guarda la evidencia:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
nmap -sV -p 22,80,443,8085 127.0.0.1 -oN salidas/scan_local.nmap
cat salidas/scan_local.nmap
```

#### Ejercicio verificable 1

Revisa `salidas/scan_local.nmap`. ¿Qué bandera de Nmap añade detección de versiones y qué bandera guarda todos los formatos de salida a la vez?

**Respuesta esperada:** `-sV` detecta versiones de servicio y `-oA <prefijo>` guarda salida normal, greppable y XML simultáneamente.

</details>

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

#### Ejercicio 1 (Nivel 1 · Diagnóstico defensivo)
En el contexto de **Escaneo de puertos y enumeración de servicios con Nmap**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el contexto de **Escaneo de puertos y enumeración de servicios con Nmap**, identifica qué vector de exposición aparece si un servicio local se enlaza a `0.0.0.0` en lugar de `127.0.0.1` sin reglas de firewall y cómo verificarlo con un comando estándar de red.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Riesgo (Red Team):** Enlazar a `0.0.0.0` expone el puerto en todas las interfaces de red (no solo en el equipo local), permitiendo escaneos o acceso lateral desde otros hosts de la subred.
2. **Verificación:** Ejecuta `ss -tulnp` (Linux) o `lsof -iTCP -sTCP:LISTEN -P -n` (macOS) para comprobar la dirección exacta en la que escucha cada proceso.
3. **Mitigación (Blue Team):** Restringe el servicio a `127.0.0.1` o detrás de un proxy inverso con TLS y reglas de firewall explícitas (`ufw default deny incoming`).
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Retest y verificación reproducible)
Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Escaneo de puertos y enumeración de servicios con Nmap** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Describe el ciclo mínimo **Auditar → Mitigar → Retest** aplicado a **Escaneo de puertos y enumeración de servicios con Nmap** y por qué nunca debe cerrarse un hallazgo sin repetir exactamente la prueba original. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Auditar (antes):** Ejecuta la prueba controlada en tu laboratorio local (`~/labs/ciberseguridad/aurora-cyber`) y observa el fallo o exposición exacta.
2. **Mitigar:** Aplica la corrección (validación de entrada, permisos mínimos, cifrado o regla defensiva) y reinicia el servicio si aplica.
3. **Retest (después):** Vuelve a correr exactamente la misma prueba y confirma que el comportamiento inseguro dejó de reproducirse y que el evento quedó registrado en logs.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Criterio de defensa en profundidad)
Para **Escaneo de puertos y enumeración de servicios con Nmap**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para **Escaneo de puertos y enumeración de servicios con Nmap**, propón dos capas independientes de control (una preventiva y una detectiva) que eviten un punto único de fallo. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. **Capa preventiva:** Principio de mínimo privilegio + validación estricta de entradas/configuraciones para impedir la explotación inicial.
2. **Capa detectiva:** Registro estructurado de eventos de seguridad (autenticaciones fallidas, cambios de permisos o respuestas HTTP 401/403/500 anómalas) con alertas ante umbrales inusuales.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

## Bibliografía recomendada para profundizar
- **Kali Linux para hackers** — Cap. 4 (Escaneo de redes y enumeración avanzada con Nmap).
- **Hacking ético de redes y comunicaciones** — Cap. 4 (Descubrimiento de hosts y fingerprinting).

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/ciberseguridad/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/ciberseguridad/8).