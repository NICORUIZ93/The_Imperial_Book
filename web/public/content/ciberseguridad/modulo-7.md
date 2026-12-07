# Módulo 7: Escaneo de puertos y enumeración de servicios con Nmap

## Objetivos de aprendizaje
- Aplicar las cuatro preguntas del escaneo profesional: ¿está vivo?, ¿qué puertos escucha?, ¿qué versión corre?, ¿qué expone cada servicio?
- Dominar los flags esenciales de Nmap (`-sS`, `-sV`, `-sC`, `-p-`, `-oA`) y leer salidas reales.
- Diferenciar puertos `open`, `closed` y `filtered` y priorizar servicios expuestos.

## Aprende construyendo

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

## Bibliografía recomendada para profundizar
- **Kali Linux para hackers** — Cap. 4 (Escaneo de redes y enumeración avanzada con Nmap).
- **Hacking ético de redes y comunicaciones** — Cap. 4 (Descubrimiento de hosts y fingerprinting).

