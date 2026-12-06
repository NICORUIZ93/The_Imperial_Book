# Módulo 5: Preparación de un pentest profesional: alcance, reglas y laboratorio víctima

> **De dónde venimos:** Completaste los 5 módulos de Fundamentos. Ahora inicias el bloque **Ofensivo (Red Team)** siguiendo la metodología exacta de un pentest profesional.

## Objetivos de aprendizaje
- Internalizar las tres reglas de mentalidad profesional: metodología sobre herramientas, documentar todo y entender antes de lanzar.
- Crear desde cero un `docker-compose.yml` para levantar tu propio entorno víctima aislado únicamente en `127.0.0.1`.
- Organizar una bitácora de auditoría en Markdown y carpeta de salidas reproducibles.

## Aprende construyendo

### Tema 1: Metodología de 5 fases, bitácora y entorno víctima en Docker Compose · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** El principiante lanza comandos al azar sin anotar qué probó ni aislar su máquina víctima; al final no puede reproducir ni explicar nada.

> **Modelo mental:** Un pentest es como una investigación científica: defines el perímetro, registras cada experimento en tu cuaderno y guardas la evidencia cruda.

#### Cómo funciona

Toda prueba profesional recorre cinco fases ordenadas: **1) Preparación y alcance**, **2) Reconocimiento**, **3) Escaneo y enumeración**, **4) Análisis de vulnerabilidades y explotación controlada**, **5) Post-explotación e informe**. Para practicar sin riesgo ni hardware costoso, crearemos un archivo `docker-compose.yml` que publica el objetivo de práctica exclusivamente en `127.0.0.1:8085` (nunca en `0.0.0.0`).

```mermaid
flowchart LR
  P1["1. Alcance y lab"] --> P2["2. Reconocimiento"]
  P2 --> P3["3. Escaneo Nmap"]
  P3 --> P4["4. Vulns y Explotación"]
  P4 --> P5["5. Informe y Cierre"]
```

> **En 60 segundos:** Metodología > herramientas. Publica tus contenedores víctima únicamente en `127.0.0.1` y guarda toda salida en carpetas versionadas.

> **Sí vs No:**
> - **Sí:** Enlazar puertos de laboratorio con `"127.0.0.1:8085:3000"` para que ningún vecino de tu Wi-Fi acceda a tu app vulnerable.
> - **No:** Publicar una app intencionalmente vulnerable con `"8085:3000"` abierto a toda la red local.

> **Predice antes de ejecutar:** ¿Cuál es la diferencia de seguridad entre `"8085:3000"` y `"127.0.0.1:8085:3000"` en un `docker-compose.yml`?
>
> **Respuesta:** `"8085:3000"` escucha en `0.0.0.0` (toda tu red local); `"127.0.0.1:8085:3000"` restringe el acceso exclusivamente a tu propio equipo.

> **Trampa común:** Dejar contenedores vulnerables encendidos permanentemente cuando terminas de estudiar; apágalos siempre con `docker compose down`.

#### Glosario del tema
- **Bitácora de pentest:** Documento vivo en Markdown con fecha, objetivo, comandos ejecutados y hallazgos verificados.
- **OWASP Juice Shop:** Aplicación web moderna diseñada intencionalmente con vulnerabilidades OWASP para entrenamiento legal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `lab-victima/docker-compose.yml` · Comando de verificación: `cat lab-victima/docker-compose.yml`.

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


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *Preparación de un pentest profesional: alcance, reglas y laboratorio víctima* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **Preparación de un pentest profesional: alcance, reglas y laboratorio víctima** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `cat lab-victima/docker-compose.yml` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `lab-victima/docker-compose.yml` |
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
printf -- "- [Módulo 5] %s | Artefacto: lab-victima/docker-compose.yml | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 5** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `lab-victima/docker-compose.yml` y a la comprobación reproducible `cat lab-victima/docker-compose.yml`.

</details>

## Bibliografía recomendada para profundizar
- **Kali Linux para hackers** — Cap. 1–2 (Metodología de pruebas de penetración y diseño de laboratorio aislado).
- **Kali Linux — Curso práctico** — Cap. 1 (Entornos de laboratorio controlados).

> **Hacia dónde vamos:** Con tu laboratorio víctima corriendo de forma segura en `127.0.0.1`, en el [Módulo 6: Reconocimiento pasivo y activo](/curso/ciberseguridad/6) mapearás la superficie de ataque con método.
