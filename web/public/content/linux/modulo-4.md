# Módulo 4: Automatización reproducible, Bash profesional e infraestructura inicial

> Transforma scripts frágiles en herramientas de línea de comandos seguras con `trap`, bloqueos `flock` y parseo de argumentos, y aprovisiona servidores limpios desde el primer arranque con `cloud-init` y playbooks idempotentes de Ansible.

## Aprende construyendo

### Tema 1: Bash de nivel producción: `getopts`, `trap`, `mktemp` y `flock` · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- limpiar archivos temporales automáticamente incluso ante errores o `Ctrl+C` usando `trap ... EXIT`;
- evitar ejecuciones simultáneas de cron o deploys usando candados exclusivos con `flock`;
- parsear opciones CLI de manera predecible con `getopts` y funciones de logging con marcas de tiempo.

> **Problema real:** un script nocturno de respaldo tarda 6 minutos cuando hay mucha carga y el `cron` vuelve a lanzarlo al minuto 5; ambos scripts escriben en el mismo directorio temporal `/tmp/backup_work`, uno borra lo que el otro está comprimiendo y el archivo resultante queda corrupto.

> **Modelo mental:** un script serio se comporta como una transacción: adquiere un lock exclusivo (`flock`), crea su propio directorio aislado (`mktemp -d`), registra la limpieza garantizada al salir (`trap cleanup EXIT`) y valida cada bandera antes de modificar estado alguno.

#### Cómo funciona

```mermaid
flowchart LR
  Cron["Cron / CLI"] --> Lock["flock -n (¿ya está corriendo?)"]
  Lock -->|"libre"| Temp["mktemp -d + trap cleanup EXIT"]
  Temp --> Work["Lógica principal idempotente"]
  Work --> Cleanup["Cleanup automático incluso si falla"]
```

1. Invocado desde `cron` o la CLI tras parsear banderas con `getopts`, el script intenta adquirir un candado exclusivo no bloqueante con `flock -n` sobre un descriptor; si otra instancia sigue corriendo, sale al instante sin solapar trabajo.
2. Con el bloqueo asegurado, crea un directorio aislado mediante `mktemp -d` y registra `trap cleanup EXIT` antes de ejecutar la lógica idempotente.
3. Termine con éxito, error o `Ctrl+C`, el manejador limpia el temporal y el kernel libera el `flock` incluso ante `SIGKILL`, evitando backups corruptos y basura acumulada en `/tmp`.

#### Glosario del tema
- **`trap ... EXIT`:** manejador de señal que garantiza ejecutar una función de limpieza justo cuando el script finaliza por éxito, error o interrupción.
- **`flock`:** bloqueo consultivo a nivel de descriptor de archivo manejado por el kernel; si el proceso muere, el kernel libera el candado automáticamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Escribe una plantilla reutilizable de automatización robusta y verifícala con `bash -n`:

```bash
#!/usr/bin/env bash
set -euo pipefail

DRY_RUN=false
while getopts ":n" opt; do
  case "$opt" in
    n) DRY_RUN=true ;;
    *) echo "Uso: $0 [-n]" >&2; exit 2 ;;
  esac
done

exec 9>/tmp/mi-tarea.lock
flock -n 9 || { echo "Otra instancia sigue activa; abortando." >&2; exit 0; }

WORKDIR="$(mktemp -d)"
cleanup() { rm -rf "$WORKDIR"; }
trap cleanup EXIT

log() { printf '[%s] %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }

log "Directorio aislado listo en $WORKDIR (dry_run=$DRY_RUN)"
```

> **Trampa común:** crear rutas temporales fijas como `/tmp/mi-app.tmp` y asumir que nadie más comparte la máquina ni corre el script en paralelo. Usa siempre `mktemp -d` acompañado de `trap`.

#### Ejercicio verificable 1
Si un script adquiere un candado con `flock` sobre un descriptor de archivo y muere inesperadamente por `SIGKILL`, ¿quién libera el bloqueo?

**Respuesta esperada:** El kernel|kernel
</details>

### Tema 2: Aprovisionamiento inicial con `cloud-init` · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- describir cómo `cloud-init` personaliza una imagen genérica Ubuntu/Debian en su primer arranque;
- escribir un archivo `#cloud-config` válido para crear usuarios, llaves SSH, paquetes y firewall;
- diagnosticar errores de arranque leyendo `/var/log/cloud-init-output.log` y `cloud-init status`.

> **Problema real:** cada vez que creas un nuevo VPS pasas 45 minutos copiando comandos a mano desde un bloc de notas; inevitablemente en el tercer servidor olvidas deshabilitar el login de `root` por contraseña y queda expuesto a fuerza bruta desde el minuto cero.

> **Modelo mental:** la imagen del proveedor cloud es masa base neutra; `#cloud-config` es la receta declarativa inyectada en metadatos (`user-data`) que el sistema ejecuta exactamente en el primer boot antes de que nadie necesite entrar por SSH.

#### Cómo funciona

```mermaid
flowchart LR
  Img["Imagen Base Cloud"] --> Meta["user-data (#cloud-config)"]
  Meta --> Init["cloud-init (1er arranque)"]
  Init --> Host["Usuario deploy + SSH key + ufw + paquetes"]
```

Provisionar una máquina virtual desde una imagen base cloud inyecta el bloque `user-data` encabezado obligatoriamente por `#cloud-config` (validable antes con `cloud-init schema --config-file`). Durante el primer arranque, `cloud-init` interpreta ese YAML declarativo para aplicar `packages`, `users` y `runcmd`, dejando trazabilidad en `/var/log/cloud-init-output.log`. El host nace listo desde el minuto cero con usuario `deploy`, clave `ssh-ed25519`, paquetes base y firewall `ufw` activo, eliminando configuraciones manuales propensas a olvidos de seguridad.

#### Glosario del tema
- **`user-data`:** bloque de configuración pasado a una máquina virtual al momento de crearla (AWS EC2, DigitalOcean, Hetzner, QEMU/KVM).
- **`#cloud-config`:** cabecera YAML obligatoria en la primera línea para que `cloud-init` interprete el archivo como instrucciones declarativas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Define una receta `user-data.yaml` reproducible y valídala sintácticamente antes de crear el servidor:

```yaml
#cloud-config
package_update: true
package_upgrade: true
packages:
  - ufw
  - fail2ban
  - curl

users:
  - name: deploy
    groups: sudo
    shell: /bin/bash
    sudo: ALL=(ALL) NOPASSWD:ALL
    ssh_authorized_keys:
      - ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIEjemploLlavePublica deploy@equipo

runcmd:
  - ufw default deny incoming
  - ufw default allow outgoing
  - ufw allow OpenSSH
  - ufw --force enable
```

Para validar sintaxis localmente en cualquier host Linux con `cloud-init` instalado:

```bash
cloud-init schema --config-file user-data.yaml
```

> **Trampa común:** olvidar la línea literal `#cloud-config` exactamente en la línea 1 del archivo; sin esa cabecera exacta, `cloud-init` ignora la estructura YAML silenciosamente o intenta correrlo como script shell.

#### Ejercicio verificable 2
¿Qué comando oficial valida que un archivo `#cloud-config` cumple el esquema YAML esperado antes de aprovisionar la máquina virtual?

**Respuesta esperada:** cloud-init schema
</details>

### Tema 3: Gestión de configuración idempotente con Ansible · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- organizar inventario, variables, tareas y *handlers* en un playbook de Ansible;
- diseñar tareas **idempotentes** que convergen al estado deseado sin efectos duplicados;
- verificar cambios antes de aplicar nada usando `--check --diff`.

> **Problema real:** tienes doce servidores web ya en marcha y necesitas desplegar una actualización de seguridad de `nginx` y su cabecera TLS; un script Bash con `echo "..." >> /etc/nginx/nginx.conf` duplicaría líneas en cada ejecución y rompería la sintaxis en la segunda corrida.

> **Modelo mental:** mientras Bash ordena *qué pasos imperativos ejecutar*, Ansible describe *en qué estado debe quedar el sistema*. Ejecutar el mismo playbook una vez o veinte veces produce exactamente el mismo estado final (`changed=0` a partir de la segunda ejecución).

#### Cómo funciona

```mermaid
flowchart LR
  Ctrl["Nodo de control (Ansible + SSH)"] -->|"Inventario YAML"| Web1["web-01"]
  Ctrl -->|"sin agentes extra"| Web2["web-02"]
  Task["Tarea (template / apt / systemd)"] -->|"solo si cambia"| Handler["Handler: reload nginx"]
```

Desde un único nodo de control, **Ansible** lee el inventario YAML y se conecta por `SSH` a `web-01` y `web-02` sin instalar agentes en los destinos. Cada tarea declarativa (`ansible.builtin.apt`, `copy`, `template`, `systemd`) compara el estado actual contra el deseado y aplica cambios solo si existe divergencia (verificables antes con `--check --diff`), disparando el *handler* `reload nginx` vía `notify` únicamente cuando cambia la configuración. Reejecutar el playbook devuelve `changed=0`, evitando líneas duplicadas y reinicios innecesarios.

#### Glosario del tema
- **Idempotencia:** propiedad de una operación por la cual aplicarla múltiples veces deja el sistema exactamente igual que aplicarla una sola vez cuando ya cumple el estado objetivo.
- **Handler:** tarea especial de Ansible que se dispara únicamente al final de la ejecución si alguna tarea notificó un cambio real (`notify`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Escribe un playbook mínimo que configura NGINX y recarga el daemon solamente cuando cambia el archivo:

```yaml
- name: Configurar servidor web endurecido
  hosts: webservers
  become: true

  tasks:
    - name: Asegurar nginx instalado
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: Publicar configuración virtual host
      ansible.builtin.copy:
        src: files/app.conf
        dest: /etc/nginx/sites-available/app.conf
        owner: root
        group: root
        mode: '0644'
      notify: Recargar nginx

  handlers:
    - name: Recargar nginx
      ansible.builtin.systemd:
        name: nginx
        state: reloaded
```

Simula impacto sin modificar servidores reales:

```bash
ansible-playbook -i inventory.ini site.yml --check --diff
```

> **Trampa común:** abusar de `ansible.builtin.shell` o `command` dentro de playbooks sin declarar `creates` ni `changed_when`. Eso convierte el playbook en un script Bash disfrazado que pierde idempotencia y reporta `changed` en cada corrida.

#### Ejercicio verificable 3
¿Qué par de banderas de `ansible-playbook` permiten simular la ejecución sin modificar el servidor destino mientras muestran qué líneas exactas cambiarían en los archivos?

**Respuesta esperada:** --check --diff
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Construye tu kit reproducible de infraestructura base:
- Escribe un script de respaldo con `set -euo pipefail`, `getopts`, `mktemp -d`, `trap` y `flock` verificado sin warnings con `shellcheck`;
- Escribe un `user-data.yaml` válido para crear usuario sin root;
- Prepara un playbook Ansible que deje `ufw` + `nginx` configurados con idempotencia verificada (`changed=0` en la segunda ejecución).
