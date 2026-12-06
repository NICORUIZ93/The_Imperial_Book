# Módulo 0: Fundamentos del computador, Linux esencial y laboratorio aislado desde cero

> **De dónde venimos:** Empiezas Ciberseguridad desde cero absoluto, sin dar por instalada ninguna herramienta ni conocida ninguna palabra técnica. Construirás tu entorno completo y tu carpeta viva `~/labs/ciberseguridad/aurora-cyber` paso a paso.

## Objetivos de aprendizaje
- Instalar desde cero Python 3, curl, Nmap y Docker en Windows, macOS o Linux y comprobar su funcionamiento.
- Entender cómo representa el computador los datos (bits, bytes, binario, hexadecimal), procesos y permisos Linux.
- Aplicar el marco ético y legal (Ley 1273 de 2009 en Colombia y equivalentes internacionales) para practicar solo en laboratorios autorizados.

## Aprende construyendo

### Tema 1: Instalación del ambiente desde cero (Windows, macOS y Linux) y carpeta viva · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Muchos estudiantes abandonan en la primera semana porque los tutoriales asumen que ya tienes Nmap, Python, Docker y una terminal UNIX instalados y en el PATH.

> **Modelo mental:** Tu laboratorio es como un taller de electrónica con tapete antiestático: antes de tocar circuitos, montas la mesa, pruebas el multímetro y te aseguras de que ningún cable toque fuera del banco.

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

> **En 60 segundos:** Sin herramientas verificadas no hay práctica real. Instala con el gestor oficial de tu SO, valida `--version` y trabaja siempre en `~/labs/ciberseguridad/aurora-cyber`.

> **Sí vs No:**
> - **Sí:** Usar `winget`, `brew` o `apt` y validar cada binario con `--version` antes de pasar al siguiente tema.
> - **No:** Descargar instaladores de sitios no oficiales ni ejecutar comandos sin comprobar que tu terminal reconoce el binario en el `PATH`.

> **Predice antes de ejecutar:** Si instalas Python o Nmap en Windows y al escribir `nmap --version` sale *"no se reconoce como comando"*, ¿qué falló exactamente?
>
> **Respuesta:** Falló la variable de entorno **`PATH`** (o hace falta abrir una terminal nueva para recargarla). El programa está en disco, pero la terminal no sabe en qué carpeta buscarlo.

> **Trampa común:** Olvidar reiniciar la terminal tras instalar con `winget` o `brew`, o no añadir tu usuario al grupo `docker` en Linux (`sudo usermod -aG docker $USER`).

#### Glosario del tema
- **PATH:** Lista de carpetas donde la terminal busca programas cuando escribes un comando.
- **Laboratorio aislado:** Entorno local (contenedores o VMs en red privada) donde practicar ataques y defensas sin afectar a terceros.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `scripts/check_env.py` · Comando de verificación: `python3 scripts/check_env.py`.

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

> **Problema real:** Cuando ves `0x7f`, `chmod 600` o un volcado hexadecimal en un analizador de tráfico o forense, si no dominas bytes y permisos todo parece jeroglífico.

> **Modelo mental:** Un bit es un interruptor (0/1). Ocho interruptores forman un byte (0–255). El hexadecimal agrupa 4 bits en un solo símbolo (0–F) para que los humanos podamos leer memoria y paquetes sin ahogarnos en unos y ceros.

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

> **En 60 segundos:** 1 byte = 8 bits = 2 dígitos hex. Los permisos Linux suman `r=4`, `w=2`, `x=1` por trío (dueño, grupo, otros).

> **Sí vs No:**
> - **Sí:** Proteger claves privadas con `chmod 600` y secretos de configuración con `chmod 640`.
> - **No:** Usar `chmod 777` para "arreglar rápido" un error de permiso: abres escritura y ejecución a cualquier usuario del sistema.

> **Predice antes de ejecutar:** Si un archivo `/etc/app/secret.key` tiene permisos `644` (`-rw-r--r--`), ¿puede leerlo un usuario no privilegiado del servidor?
>
> **Respuesta:** Sí: el tercer dígito es `4` (`r--`), lo que permite **lectura a todos los demás usuarios**. Debe cambiarse a `600` (`-rw-------`).

> **Trampa común:** Confundir permisos de lectura de una carpeta (`r`, listar nombres) con ejecución (`x`, poder entrar con `cd` y acceder a los archivos).

#### Glosario del tema
- **Byte:** Unidad básica de 8 bits capaz de representar valores de 0 a 255 (`0x00` a `0xFF`).
- **Proceso (PID):** Instancia de un programa en ejecución en memoria con su propio identificador y usuario efectivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `src/bytes_y_permisos.py` · Comando de verificación: `python3 src/bytes_y_permisos.py`.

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

> **Problema real:** La misma herramienta (`nmap`, `curl`, Python) sirve para auditar tus propios servidores o para cometer un delito penal si la apuntas contra un tercero sin permiso.

> **Modelo mental:** Un cerrajero profesional tiene ganzúas idénticas a las de un ladrón; la diferencia legal y ética absoluta es la **autorización escrita del dueño** y el **alcance pactado**.

#### Cómo funciona

En Colombia, la **Ley 1273 de 2009** tipifica delitos informáticos como acceso abusivo a un sistema informático (Art. 269A), obstaculización ilegítima (Art. 269B) e interceptación de datos (Art. 269C), con leyes equivalentes en EE. UU. (CFAA) y Europa (Directiva 2013/40/UE). Por eso toda práctica ofensiva se realiza estrictamente sobre tus contenedores locales, máquinas virtuales propias o plataformas legales de entrenamiento (`scanme.nmap.org`, TryHackMe, Hack The Box).

```mermaid
flowchart TD
  Q{"¿Tienes permiso escrito o es tu propio lab local?"} -->|Sí| Scope["Verificar alcance exacto (IP/dominio/horario)"]
  Scope --> OK["Práctica ética y legal"]
  Q -->|No| Stop["DETENERSE: posible delito informático (Ley 1273)"]
```

> **En 60 segundos:** Sin permiso escrito explícito, no escanees ni pruebes sistemas de terceros. Toda práctica del curso vive en `127.0.0.1` o redes privadas de laboratorio.

> **Sí vs No:**
> - **Sí:** Documentar alcance, fecha, objetivo autorizado y guardar cada prueba en tu bitácora.
> - **No:** Probar comandos "por curiosidad" contra páginas de empresas, universidades o redes Wi-Fi ajenas.

> **Predice antes de ejecutar:** Un amigo te dice por chat "mira si mi tienda web tiene fallos", pero el hosting pertenece a un tercero compartido. ¿Puedes lanzar un escaneo agresivo sin más?
>
> **Respuesta:** No. Necesitas autorización formal del propietario del activo y revisar las políticas de pruebas del proveedor de hosting para no afectar a otros clientes.

> **Trampa común:** Creer que "no dañé nada, solo miré" exime de responsabilidad legal: el acceso no autorizado ya constituye infracción.

#### Glosario del tema
- **Alcance (Scope):** Lista exacta de IPs, dominios, fechas y técnicas expresamente permitidas en una auditoría.
- **Divulgación responsable:** Protocolo ético para reportar un fallo descubierto al fabricante antes de hacerlo público.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Cyber Lab (aurora-cyber)** · Carpeta única `~/labs/ciberseguridad/aurora-cyber` · Archivo que creas ahora: `docs/reglas-de-combate.md` · Comando de verificación: `cat docs/reglas-de-combate.md`.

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

> **Hacia dónde vamos:** Con tu entorno listo y verificado en tu sistema operativo, en el [Módulo 1: Redes para ciberseguridad](/curso/ciberseguridad/1) descubrirás cómo viajan los paquetes, qué son IP, MAC, DNS, puertos y TCP/UDP.
