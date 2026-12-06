# Módulo 7: Escaneo de puertos y enumeración de servicios con Nmap

> **De dónde venimos:** Tienes el inventario inicial del reconocimiento. Ahora responderás en orden las cuatro preguntas clave sobre cada host autorizado.

## Objetivos de aprendizaje
- Aplicar las cuatro preguntas del escaneo profesional: ¿está vivo?, ¿qué puertos escucha?, ¿qué versión corre?, ¿qué expone cada servicio?
- Dominar los flags esenciales de Nmap (`-sS`, `-sV`, `-sC`, `-p-`, `-oA`) y leer salidas reales.
- Diferenciar puertos `open`, `closed` y `filtered` y priorizar servicios expuestos.

## Aprende construyendo

### Tema 1: Las 4 preguntas del escaneo, flags de Nmap y lectura de resultados · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Ejecutar `nmap` sin método o sin guardar salida obliga a repetir escaneos lentos y deja puertos altos (`>1024`) sin descubrir.

> **Modelo mental:** Escanea en dos pasadas como un médico: primero un chequeo rápido de signos vitales (puertos comunes), y luego un examen detallado (`-sV -sC`) solo sobre los puertos que respondieron.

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

> **En 60 segundos:** Responde en orden: vivo → puertos → versiones (`-sV`) → enumeración (`-sC`). Guarda siempre las salidas con `-oN`/`-oA`.

> **Sí vs No:**
> - **Sí:** Escanear primero `127.0.0.1` o `scanme.nmap.org` guardando la salida en `salidas/`.
> - **No:** Lanzar `-T5` (insane) contra entornos sensibles ni olvidar guardar la salida en disco.

> **Predice antes de ejecutar:** Si `nmap -sV 127.0.0.1` reporta `3306/tcp open mysql 8.0.36` en un servidor web público, ¿por qué es un hallazgo grave incluso con contraseña fuerte?
>
> **Respuesta:** Porque una base de datos nunca debe exponerse a toda la red: aumenta innecesariamente la superficie de fuerza bruta y CVEs de red; debe escuchar solo en `127.0.0.1` o red privada.

> **Trampa común:** Confiar solo en los 1000 puertos por defecto: muchos paneles de administración y APIs viven en puertos altos como `8085`, `9000` o `9200`.

#### Glosario del tema
- **Banner grabbing:** Lectura del texto o firma inicial que devuelve un servicio al conectarse, revelando nombre y versión.
- **NSE (Nmap Scripting Engine):** Colección de scripts de Nmap para enumeración y validación segura de servicios.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `salidas/scan_local.nmap` · Comando de verificación: `nmap -sV -p 80,443,8085 127.0.0.1 -oN salidas/scan_local.nmap`.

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


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *Escaneo de puertos y enumeración de servicios con Nmap* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **Escaneo de puertos y enumeración de servicios con Nmap** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `nmap -sV -p 80,443,8085 127.0.0.1 -oN salidas/scan_local.nmap` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `salidas/scan_local.nmap` |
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
printf -- "- [Módulo 7] %s | Artefacto: salidas/scan_local.nmap | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 7** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `salidas/scan_local.nmap` y a la comprobación reproducible `nmap -sV -p 80,443,8085 127.0.0.1 -oN salidas/scan_local.nmap`.

</details>

## Bibliografía recomendada para profundizar
- **Kali Linux para hackers** — Cap. 4 (Escaneo de redes y enumeración avanzada con Nmap).
- **Hacking ético de redes y comunicaciones** — Cap. 4 (Descubrimiento de hosts y fingerprinting).

> **Hacia dónde vamos:** Ya sabes exactamente qué programas y versiones corren en cada puerto. En el [Módulo 8: Análisis de vulnerabilidades (CVE y CVSS)](/curso/ciberseguridad/8) cruzarás esas versiones contra vulnerabilidades conocidas.
