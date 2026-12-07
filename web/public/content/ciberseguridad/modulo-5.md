# Módulo 5: Preparación de un pentest profesional: alcance, reglas y laboratorio víctima

## Objetivos de aprendizaje
- Internalizar las tres reglas de mentalidad profesional: metodología sobre herramientas, documentar todo y entender antes de lanzar.
- Crear desde cero un `docker-compose.yml` para levantar tu propio entorno víctima aislado únicamente en `127.0.0.1`.
- Organizar una bitácora de auditoría en Markdown y carpeta de salidas reproducibles.

## Aprende construyendo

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

## Bibliografía recomendada para profundizar
- **Kali Linux para hackers** — Cap. 1–2 (Metodología de pruebas de penetración y diseño de laboratorio aislado).
- **Kali Linux — Curso práctico** — Cap. 1 (Entornos de laboratorio controlados).

