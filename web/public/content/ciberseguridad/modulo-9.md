# Módulo 9: Explotación controlada: credenciales débiles, OWASP Web, Command Injection y shells

## Objetivos de aprendizaje
- Comprender las tres puertas de entrada reales: credenciales débiles, fallos de código web y servicios desactualizados.
- Reproducir de forma segura una inyección de comandos en una mini app local y corregirla con lista blanca.
- Entender la diferencia entre bind shell y reverse shell frente a firewalls perimetrales.

## Aprende construyendo

### Tema 1: Command Injection reproducible, corrección segura y anatomía de shells · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Concatenar texto del usuario dentro de un comando del sistema (`os.system`, `shell=True`) convierte una simple herramienta de diagnóstico en ejecución remota de código (RCE).

**Modelo mental:** Si una cocina deja que el cliente escriba directamente las órdenes al chef en un papel sin filtro, el cliente puede pedir *"café; y dame la caja registradora"*.

#### Cómo funciona

Cuando un endpoint ejecuta `ping -c 1 <entrada>` pasando la cadena por una shell, caracteres como `;`, `&&`, `|` o `$()` encadenan un segundo comando arbitrario. La corrección definitiva combina **lista blanca estricta** (solo formato IP válido) y ejecución **sin shell** (`subprocess.run(["ping", "-c", "1", ip], shell=False)`). En explotación real, una **reverse shell** hace que la víctima inicie la conexión saliente hacia el atacante (atravesando firewalls que bloquean puertos entrantes).

```mermaid
flowchart LR
  In["Entrada: 127.0.0.1; whoami"] --> Bad["shell=True (VULNERABLE: ejecuta whoami)"]
  In --> Good["Regex IP + shell=False (SEGURO: rechaza entrada)"]
```

> **Trampa común:** Creer que escapar comillas a mano es suficiente para evitar inyecciones de comandos o SQL: siempre usa APIs parametrizadas sin intérprete intermedio.

#### Conceptos clave
- **Command Injection:** Vulnerabilidad donde datos del usuario se interpretan como comandos del sistema operativo.
- **Reverse shell:** Sesión donde el equipo comprometido inicia la conexión saliente hacia el oyente controlado en laboratorio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

### Tema 2: Ejercicios prácticos Red Team / Blue Team · Aplicación · 25 min

## Bibliografía recomendada para profundizar
- **Kali Linux para hackers** — Cap. 5–6 (Explotación web controlada y manejo de sesiones).
- **Seguridad en aplicaciones Web Java** — Cap. 4–5 (Inyecciones y validación segura).

