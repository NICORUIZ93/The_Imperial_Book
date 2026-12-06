# Módulo 9: Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells

> **De dónde venimos:** Ya sabes encontrar y priorizar vulnerabilidades. Ahora verás en un entorno 100 % local cómo se explotan y cómo se cierran de inmediato las tres puertas de entrada más comunes.

## Objetivos de aprendizaje
- Comprender las tres puertas de entrada reales: credenciales débiles, fallos de código web y servicios desactualizados.
- Reproducir de forma segura una inyección de comandos en una mini app local y corregirla con lista blanca.
- Entender la diferencia entre bind shell y reverse shell frente a firewalls perimetrales.

## Aprende construyendo

### Tema 1: Command Injection reproducible, corrección segura y anatomía de shells · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Concatenar texto del usuario dentro de un comando del sistema (`os.system`, `shell=True`) convierte una simple herramienta de diagnóstico en ejecución remota de código (RCE).

> **Modelo mental:** Si una cocina deja que el cliente escriba directamente las órdenes al chef en un papel sin filtro, el cliente puede pedir *"café; y dame la caja registradora"*.

#### Cómo funciona

Cuando un endpoint ejecuta `ping -c 1 <entrada>` pasando la cadena por una shell, caracteres como `;`, `&&`, `|` o `$()` encadenan un segundo comando arbitrario. La corrección definitiva combina **lista blanca estricta** (solo formato IP válido) y ejecución **sin shell** (`subprocess.run(["ping", "-c", "1", ip], shell=False)`). En explotación real, una **reverse shell** hace que la víctima inicie la conexión saliente hacia el atacante (atravesando firewalls que bloquean puertos entrantes).

```mermaid
flowchart LR
  In["Entrada: 127.0.0.1; whoami"] --> Bad["shell=True (VULNERABLE: ejecuta whoami)"]
  In --> Good["Regex IP + shell=False (SEGURO: rechaza entrada)"]
```

> **En 60 segundos:** Nunca pases entrada de usuario a una shell (`shell=True`). Usa validación por lista blanca y listas de argumentos con `shell=False`.

> **Sí vs No:**
> - **Sí:** Validar entradas con expresiones regulares estrictas (`ipaddress.ip_address`) y llamadas parametrizadas.
> - **No:** Intentar frenar inyecciones con listas negras frágiles ("bloquear solo `;`"), porque existen `&&`, `|`, backticks y saltos de línea.

> **Predice antes de ejecutar:** ¿Por qué un atacante prefiere normalmente una **reverse shell** frente a una **bind shell** en una red corporativa?
>
> **Respuesta:** Porque los firewalls suelen bloquear casi todas las conexiones **entrantes**, pero permiten tráfico **saliente** (por ejemplo hacia puertos 443 o 53).

> **Trampa común:** Creer que escapar comillas a mano es suficiente para evitar inyecciones de comandos o SQL: siempre usa APIs parametrizadas sin intérprete intermedio.

#### Glosario del tema
- **Command Injection:** Vulnerabilidad donde datos del usuario se interpretan como comandos del sistema operativo.
- **Reverse shell:** Sesión donde el equipo comprometido inicia la conexión saliente hacia el oyente controlado en laboratorio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `src/cmd_injection_lab.py` · Comando de verificación: `python3 src/cmd_injection_lab.py`.

**Paso 1 — Crea `src/cmd_injection_lab.py` que demuestra el riesgo en modo seguro (simulado) y la corrección real:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > src/cmd_injection_lab.py
import ipaddress

payload = "127.0.0.1; whoami"

# Versión vulnerable (simulada, solo muestra qué recibiría /bin/sh)
cmd_inseguro = f"ping -c 1 {payload}"
print("[VULNERABLE] Shell interpretaría DOS comandos:", cmd_inseguro)

# Versión segura: validación estricta + argumentos separados (shell=False)
def preparar_ping_seguro(host: str) -> list[str]:
    ip = str(ipaddress.ip_address(host.strip()))  # rechaza cualquier carácter extra
    return ["ping", "-c", "1", ip]

for prueba in ["127.0.0.1", payload]:
    try:
        print("[SEGURO] OK ->", preparar_ping_seguro(prueba))
    except ValueError:
        print(f"[SEGURO] BLOQUEADO payload malicioso -> {prueba!r}")
EOF
python3 src/cmd_injection_lab.py
```

#### Ejercicio verificable 1

Ejecuta `python3 src/cmd_injection_lab.py`. ¿Por qué `ipaddress.ip_address()` bloquea tanto `; whoami` como `$(id)` o `| ls` sin necesitar lista negra?

**Respuesta esperada:** Porque aplica una **lista blanca estricta**: solo acepta direcciones IP sintácticamente válidas y rechaza cualquier otro carácter o metacaracter de shell.

</details>


### Tema 2: Taller guiado Red Team vs Blue Team y verificación rápida · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Entender la teoría de *Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells* sin cruzar la vista del atacante (Red Team) con la del defensor (Blue Team) deja puntos ciegos al operar en entornos reales.

> **Modelo mental:** Todo control de seguridad tiene dos caras de la misma moneda: cómo un atacante intenta aprovechar una mala configuración y qué telemetría o regla defensiva cierra esa puerta de raíz.

#### Cómo funciona

En este taller de refuerzo contrastas los pasos ofensivos de auditoría de **Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells** con las contramedidas verificables de Blue Team. Cada comprobación deja una evidencia reproducible dentro de `~/labs/ciberseguridad/aurora-cyber`.

| Perspectiva | Qué busca o valida | Evidencia o control resultante |
|---|---|---|
| **Red Team (Auditoría)** | Comprueba exposición real y reproducibilidad dentro del alcance autorizado | Salida guardada de `python3 src/cmd_injection_lab.py` |
| **Blue Team (Defensa)** | Reduce superficie de ataque, endurece permisos y genera alerta en logs | Regla verificable y configuración en `src/cmd_injection_lab.py` |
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
printf -- "- [Módulo 9] %s | Artefacto: src/cmd_injection_lab.py | Verificado OK\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >> docs/bitacora-progreso.md
tail -n 6 docs/bitacora-progreso.md
```

#### Ejercicio verificable 2

Explica en dos líneas en tu bitácora qué señal concreta en logs o configuración demuestra que el control principal del **Módulo 9** está activo y funcionando.

**Respuesta esperada:** Una entrada fechada en UTC dentro de `docs/bitacora-progreso.md` vinculada al artefacto `src/cmd_injection_lab.py` y a la comprobación reproducible `python3 src/cmd_injection_lab.py`.

</details>

## Bibliografía recomendada para profundizar
- **Kali Linux para hackers** — Cap. 5–6 (Explotación web controlada y manejo de sesiones).
- **Seguridad en aplicaciones Web Java** — Cap. 4–5 (Inyecciones y validación segura).

> **Hacia dónde vamos:** Una vez comprendida la entrada inicial controlada, en el [Módulo 10: Post-explotación y escalada de privilegios en Linux](/curso/ciberseguridad/10) auditarás qué pasa dentro del sistema.
