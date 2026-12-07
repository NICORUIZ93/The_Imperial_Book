# Módulo 0: Fundamentos del computador, Linux esencial y laboratorio aislado desde cero

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `linux` y `python` (requisito para scripting de seguridad en M3).
> - **Resultado verificable:** Ejecutar reconocimiento, escaneo Nmap, análisis CVE/OWASP, hardening y detección Blue Team/SIEM.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña fundamentos de Python (`python`) ni administración básica Linux (`linux`).

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero**, comprobando su comportamiento con pruebas reproducibles.

## Objetivos de aprendizaje
- Instalar desde cero Python 3, curl, Nmap y Docker en Windows, macOS o Linux y comprobar su funcionamiento.
- Entender cómo representa el computador los datos (bits, bytes, binario, hexadecimal), procesos y permisos Linux.
- Aplicar el marco ético y legal (Ley 1273 de 2009 en Colombia y equivalentes internacionales) para practicar solo en laboratorios autorizados.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Instalación del ambiente desde cero (Windows, macOS y Linux) y carpeta viva**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La ciberseguridad analiza la tríada **Confidencialidad, Integridad y Disponibilidad (CIA)** desde la mentalidad de superficie de ataque y modelo de amenazas. Toda práctica defensiva u ofensiva ética exige entornos aislados, evidencia reproducible y mitigaciones verificables sobre configuraciones reales. En este módulo aplicas exactamente ese principio al trabajar con **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero**.

**Ficha conceptual (las 5 preguntas clave para Fundamentos del computador, Linux esencial y laboratorio aislado desde cero):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero** dentro de `ciberseguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero** en proyectos de ciberseguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `ciberseguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero**. |


### Tema 1: Instalación del ambiente desde cero (Windows, macOS y Linux) y carpeta viva · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Muchos estudiantes abandonan en la primera semana porque los tutoriales asumen que ya tienes Nmap, Python, Docker y una terminal UNIX instalados y en el PATH.

**Modelo mental:** Tu laboratorio es como un taller de electrónica con tapete antiestático: antes de tocar circuitos, montas la mesa, pruebas el multímetro y te aseguras de que ningún cable toque fuera del banco.

#### Cómo funciona

Instalaremos cuatro piezas universales (Git/terminal, Python 3, Nmap y Docker) usando el gestor oficial de tu sistema operativo. Después crearemos desde cero la carpeta viva `~/labs/ciberseguridad/aurora-cyber` donde vivirán tus scripts, notas y evidencias durante los 16 módulos.

```mermaid
flowchart LR
  OS["Tu SO (Windows / macOS / Linux)"] --> Tools["Instalar Python 3 + curl + Nmap + Docker"]
  Tools --> Check["Verificar --version y PATH"]
  Check --> Lab["Carpeta viva ~/labs/ciberseguridad/aurora-cyber"]
```

| Sistema Operativo | Gestor oficial | Comando de instalación base |
|---|---|---|
| **Windows 11/10** | `winget` (PowerShell admin) | `winget install Python.Python.3.12 Insecure.Nmap Docker.DockerDesktop Git.Git` |
| **macOS (Apple Silicon / Intel)** | Homebrew (`brew`) | `brew install python nmap curl && brew install --cask docker` |
| **Linux (Ubuntu / Debian)** | `apt` | `sudo apt update && sudo apt install -y python3 python3-venv curl nmap dnsutils docker.io docker-compose-v2` |

> **Trampa común:** Olvidar reiniciar la terminal tras instalar con `winget` o `brew`, o no añadir tu usuario al grupo `docker` en Linux (`sudo usermod -aG docker $USER`).

#### Conceptos clave
- **PATH:** Lista de carpetas donde la terminal busca programas cuando escribes un comando.
- **Laboratorio aislado:** Entorno local (contenedores o VMs en red privada) donde practicar ataques y defensas sin afectar a terceros.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Instala las herramientas según tu sistema operativo:**

- **Windows (PowerShell como Administrador):**
```powershell
winget install -e --id Python.Python.3.12
winget install -e --id Insecure.Nmap
winget install -e --id Docker.DockerDesktop
# Si tras reiniciar PowerShell no reconoce python o nmap, verifica PATH:
$env:Path -split ';' | Select-String -Pattern 'Python|Nmap'
```

- **macOS (Terminal):**
```bash
# Si no tienes Homebrew, instálalo desde https://brew.sh
brew install python nmap curl
brew install --cask docker
# Si brew no aparece en Apple Silicon, agrega a ~/.zshrc:
# eval "$(/opt/homebrew/bin/brew shellenv)"
```

- **Linux (Ubuntu / Debian):**
```bash
sudo apt update && sudo apt install -y python3 python3-venv curl nmap dnsutils docker.io docker-compose-v2
sudo usermod -aG docker "$USER"
```

**Paso 2 — Verifica que todo responda en tu terminal:**
```bash
python3 --version && curl --version | head -n 1 && nmap --version | head -n 1
```

**Paso 3 — Crea desde cero la carpeta viva y tu script de verificación `scripts/check_env.py`:**
```bash
mkdir -p ~/labs/ciberseguridad/aurora-cyber/{scripts,src,docs,evidencias,logs}
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > scripts/check_env.py
import shutil, sys, platform

tools = ["python3", "curl", "nmap", "docker"]
print(f"SO detectado: {platform.system()} {platform.release()} | Python {sys.version.split()[0]}")
for tool in tools:
    loc = shutil.which(tool)
    estado = f"OK -> {loc}" if loc else "NO ENCONTRADO (revisar instalación / PATH)"
    print(f"  - {tool:8s}: {estado}")
EOF
python3 scripts/check_env.py
```

#### Ejercicio verificable 1

Ejecuta `python3 scripts/check_env.py` y anota la ruta exacta (`OK -> ...`) donde vive `python3` y `nmap` en tu equipo. ¿Qué comando usarías en Linux/macOS para ver el contenido actual de tu variable `PATH`?

**Respuesta esperada:** `echo "$PATH"` (en Windows PowerShell: `$env:Path`). El script debe mostrar `OK -> <ruta>` para las herramientas instaladas.

</details>

### Tema 2: Bits, bytes, binario, hexadecimal, procesos y permisos Linux · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** Cuando ves `0x7f`, `chmod 600` o un volcado hexadecimal en un analizador de tráfico o forense, si no dominas bytes y permisos todo parece jeroglífico.

**Modelo mental:** Un bit es un interruptor (0/1). Ocho interruptores forman un byte (0–255). El hexadecimal agrupa 4 bits en un solo símbolo (0–F) para que los humanos podamos leer memoria y paquetes sin ahogarnos en unos y ceros.

#### Cómo funciona

Todo archivo, contraseña, paquete de red o programa en memoria es una secuencia de bytes. En Linux, cada archivo además tiene propietario, grupo y permisos separados para Lectura (`r=4`), Escritura (`w=2`) y Ejecución (`x=1`).

```mermaid
flowchart LR
  Bit["1 bit (0 o 1)"] --> Byte["1 byte = 8 bits (0..255)"]
  Byte --> Hex["2 dígitos Hex (0x00..0xFF)"]
  Perm["Permiso octal 750"] --> U["Dueño: 7 (rwx)"]
  Perm --> G["Grupo: 5 (r-x)"]
  Perm --> O["Otros: 0 (---)"]
```

| Octal | Binario | Permisos | Uso seguro típico |
|---|---|---|---|
| `7` | `111` | `rwx` | Carpetas y scripts ejecutables del dueño |
| `6` | `110` | `rw-` | Claves privadas SSH (`chmod 600 id_ed25519`) |
| `5` | `101` | `r-x` | Scripts compartidos solo lectura/ejecución |
| `4` | `100` | `r--` | Archivos de configuración de solo lectura |

> **Trampa común:** Confundir permisos de lectura de una carpeta (`r`, listar nombres) con ejecución (`x`, poder entrar con `cd` y acceder a los archivos).

#### Conceptos clave
- **Byte:** Unidad básica de 8 bits capaz de representar valores de 0 a 255 (`0x00` a `0xFF`).
- **Proceso (PID):** Instancia de un programa en ejecución en memoria con su propio identificador y usuario efectivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea `src/bytes_y_permisos.py` dentro de `~/labs/ciberseguridad/aurora-cyber`:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > src/bytes_y_permisos.py
texto = "SSH"
print("Texto -> Decimal -> Binario -> Hex:")
for ch in texto:
    code = ord(ch)
    print(f"  '{ch}' -> {code:3d} -> {code:08b} -> 0x{code:02X}")

def explicar_chmod(octal: str) -> str:
    mapa = {"7":"rwx","6":"rw-","5":"r-x","4":"r--","3":"-wx","2":"-w-","1":"--x","0":"---"}
    u, g, o = [mapa[d] for d in octal]
    return f"{octal} => dueño:{u} | grupo:{g} | otros:{o}"

for modo in ["600", "640", "755", "777"]:
    print(" ", explicar_chmod(modo))
EOF
python3 src/bytes_y_permisos.py
```

#### Ejercicio verificable 2

¿Cuál es la representación hexadecimal de la letra `"A"` (ASCII 65) y qué permisos exactos otorga `chmod 640`?

**Respuesta esperada:** `"A"` = `0x41` (`01000001` en binario). `chmod 640` otorga `rw-` al dueño, `r--` al grupo y `---` (ninguno) a otros.

</details>

### Tema 3: Ética profesional, marco legal (Ley 1273 de 2009) y reglas de laboratorio · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

**Problema real:** La misma herramienta (`nmap`, `curl`, Python) sirve para auditar tus propios servidores o para cometer un delito penal si la apuntas contra un tercero sin permiso.

**Modelo mental:** Un cerrajero profesional tiene ganzúas idénticas a las de un ladrón; la diferencia legal y ética absoluta es la **autorización escrita del dueño** y el **alcance pactado**.

#### Cómo funciona

En Colombia, la **Ley 1273 de 2009** tipifica delitos informáticos como acceso abusivo a un sistema informático (Art. 269A), obstaculización ilegítima (Art. 269B) e interceptación de datos (Art. 269C), con leyes equivalentes en EE. UU. (CFAA) y Europa (Directiva 2013/40/UE). Por eso toda práctica ofensiva se realiza estrictamente sobre tus contenedores locales, máquinas virtuales propias o plataformas legales de entrenamiento (`scanme.nmap.org`, TryHackMe, Hack The Box).

```mermaid
flowchart TD
  Q{"¿Tienes permiso escrito o es tu propio lab local?"} -->|Sí| Scope["Verificar alcance exacto (IP/dominio/horario)"]
  Scope --> OK["Práctica ética y legal"]
  Q -->|No| Stop["DETENERSE: posible delito informático (Ley 1273)"]
```

**Trampa común:** Creer que "no dañé nada, solo miré" exime de responsabilidad legal: el acceso no autorizado ya constituye infracción.

#### Conceptos clave
- **Alcance (Scope):** Lista exacta de IPs, dominios, fechas y técnicas expresamente permitidas en una auditoría.
- **Divulgación responsable:** Protocolo ético para reportar un fallo descubierto al fabricante antes de hacerlo público.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Crea tu documento de reglas de laboratorio `docs/reglas-de-combate.md`:**
```bash
cd ~/labs/ciberseguridad/aurora-cyber
cat << 'EOF' > docs/reglas-de-combate.md
# Reglas de Combate — Laboratorio Aurora Cyber
- Objetivos permitidos: únicamente 127.0.0.1, redes Docker internas y VMs propias.
- Prohibido: escaneo o explotación contra activos de terceros sin autorización escrita.
- Marco de referencia: Ley 1273 de 2009 (Colombia) y ética profesional Red/Blue Team.
EOF
cat docs/reglas-de-combate.md
```

#### Ejercicio verificable 3

Menciona los tres criterios mínimos que debe cumplir cualquier objetivo antes de lanzar una prueba activa.

**Respuesta esperada:** 1) Propiedad propia o autorización escrita explícita, 2) alcance acotado (IP/dominio y ventana horaria) y 3) técnicas permitidas claramente definidas.

</details>

## Bibliografía recomendada para profundizar
- **El Libro Blanco del Hacker (2ª ed.)** — Pablo Gutiérrez Salazar, Cap. 1–2 (Ética, legislación y fundamentos técnicos).
- **Ciberseguridad — Curso práctico** — Cap. 1 (Introducción a la seguridad informática y preparación del laboratorio).

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Instalación del ambiente desde cero (Windows, macOS y Linux) y carpeta viva**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al analizar tráfico o logs de un incidente se ejecutan comandos o binarios sospechosos en la máquina anfitriona fuera del laboratorio aislado.

#### Procedimiento recomendado antes de programar (Fundamentos del computador, Linux esencial y laboratorio aislado desde cero)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Fundamentos del computador, Linux esencial y laboratorio aislado desde cero** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/ciberseguridad/1).
