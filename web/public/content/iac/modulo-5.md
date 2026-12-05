# Módulo 5: Packer para imágenes inmutables y Ansible para configuración

> **Tu punto de partida real:** Terraform aprovisiona redes, buckets y servidores, pero **no** sustituye bien la construcción de imágenes de máquina ni la configuración fina de software dentro de un sistema operativo. Aquí completas la tríada profesional de IaC: **Packer** para hornear imágenes doradas inmutables, **Ansible** para configuración idempotente con playbooks y secretos en **Ansible Vault**, y la integración limpia entre Terraform y Ansible.

> **De dónde venimos:** En el [Módulo 4: Workspaces y testing](/curso/iac/4) cerraste *Refactorización segura con moved/import y suite de pruebas .tftest.hcl ejecutada en limpio*. Ahora abres `~/labs/iac/m5` dentro del proyecto **Infraestructura de Tienda Aurora en código** para dar el siguiente paso lógico: **Packer para imágenes inmutables y Ansible para configuración**.

## Aprende construyendo

### Tema 1: Infraestructura inmutable con Packer y plantillas HCL · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar el patrón de **infraestructura inmutable** frente al parcheo manual de servidores vivos;
- leer y escribir una plantilla **Packer HCL2** (`source`, `build`, `provisioner`);
- construir imágenes reproducibles (Docker o AMI) sin pasos manuales posteriores al arranque.

> **Antes de seguir:** Cuando una máquina virtual o contenedor tarda 8 minutos en arrancar porque al encenderse descarga paquetes con `apt-get`, corre el riesgo de fallar justo cuando el autoescalado intenta levantar capacidad urgente bajo tráfico pico.

> **Problema real:** En un pico de tráfico, el grupo de autoescalado lanza cuatro servidores nuevos usando un script *user-data* que descarga paquetes de internet al encender. Un repositorio externo falla temporalmente o actualiza una librería menor incompatible: dos servidores arrancan rotos y los otros dos quedan con versiones distintas a los del mes pasado.

> **Modelo mental:** **Packer** es la **panadería previa** de tu infraestructura: antes del despliegue, levanta un entorno temporal limpio, instala todas tus dependencias, aplica endurecimiento de seguridad, guarda la fotografía congelada (**Golden Image** como AMI o imagen OCI) y apaga el horno temporal. Cuando Terraform despliega servidores después, solo clona esa imagen ya horneada en segundos y **nunca** parchea máquinas viejas en vivo: si hay actualización, horneas imagen v2 y reemplazas instancias.

#### Cómo funciona

```mermaid
flowchart LR
  Base["Imagen base (Ubuntu / Alpine)"] --> Packer["Packer HCL2 (source + provisioner)"]
  Packer -->|"Instala y endurece"| Golden["Imagen Dorada inmutable v1.2"]
  Golden -->|"Referenciada por Terraform"| Fleet["Instancias idénticas en segundos"]
```

1. **Bloque `source`:** Define qué constructor usa Packer (`docker`, `amazon-ebs`, `qemu`) y desde qué imagen base parte.
2. **Bloque `build` y `provisioner`:** Lista qué imagen construir y qué pasos ejecutar dentro (`shell`, `file` o incluso `ansible`).
3. **Inmutabilidad real:** Cero configuración manual tras desplegar; si algo cambia, se genera una nueva versión etiquetada de la imagen y se reemplazan las instancias.

#### Glosario del tema
- **Golden Image (imagen dorada):** Imagen de sistema operativo o contenedor preconfigurada, endurecida y versionada por Packer lista para arrancar en producción sin instalaciones en caliente.
- **Packer HCL2:** Formato declarativo moderno (`.pkr.hcl`) de HashiCorp Packer que comparte sintaxis de bloques y variables con Terraform.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m5` · Archivo/entorno `.pkr.hcl` · Estado previo: arrancas limpio en `~/labs/iac/m5` tras completar la preparación inicial del capítulo · Ejecución: `mkdir -p ~/iac-lab-m5/packer-demo && cd ~/iac-lab-m5/packer-demo`.

Escribe una plantilla `imagen.pkr.hcl` usando el constructor `docker` (que funciona 100 % local sin cuenta cloud), valida su sintaxis con `packer validate` e inspecciona el flujo de compilación:

```bash
mkdir -p ~/iac-lab-m5/packer-demo && cd ~/iac-lab-m5/packer-demo
cat <<'EOF' > imagen.pkr.hcl
packer {
  required_plugins {
    docker = {
      version = ">= 1.0.8"
      source  = "github.com/hashicorp/docker"
    }
  }
}

variable "app_version" {
  type    = string
  default = "1.0.0"
}

source "docker" "base_alpine" {
  image  = "alpine:3.20"
  commit = true
}

build {
  name    = "golden-tools"
  sources = ["source.docker.base_alpine"]

  provisioner "shell" {
    inline = [
      "apk add --no-cache curl jq ca-certificates",
      "echo version=${var.app_version} > /etc/golden-release"
    ]
  }

  post-processor "docker-tag" {
    repository = "academia/golden-tools"
    tags       = [var.app_version]
  }
}
EOF

packer init imagen.pkr.hcl
packer validate imagen.pkr.hcl
packer build imagen.pkr.hcl
```

> **Salida esperada:** `packer init` descarga el plugin Docker, `validate` responde `The configuration is valid.` y `build` genera la imagen local `academia/golden-tools:1.0.0` con `curl`, `jq` y `/etc/golden-release` prehorneados.

> **Trampa común:** Dejar caches de gestores de paquetes (`/var/cache/apk/*`, `/var/lib/apt/lists/*`) o claves SSH temporales dentro de la imagen tras el `provisioner`: inflan la imagen y filtran credenciales en producción.

> **Si algo falla:**
> - **`packer: command not found`:** Puedes instalar Packer vía `brew install packer` o ejecutar la validación con la imagen oficial `docker run --rm -v "$PWD":/work -w /work hashicorp/packer:1.11 validate imagen.pkr.hcl`.

> **Dudas frecuentes:**
> - *¿Packer reemplaza a `Dockerfile`?* Para contenedores puros suele bastar `Dockerfile` + `buildx`; Packer brilla especialmente para **imágenes de máquinas virtuales** (AMI en AWS, GCP Images, VMware, QEMU) y para reutilizar un mismo playbook de Ansible entre VM y contenedor.

#### Ejercicio verificable 1
¿Qué bloque de una plantilla Packer HCL2 define los pasos de instalación (`shell`, `file`, `ansible`) que se ejecutan temporalmente antes de sellar la imagen final?

**Respuesta esperada:** provisioner
</details>

### Tema 2: Ansible desde cero: inventario, playbooks idempotentes y módulos · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el enfoque **agentless** (sin agente previo, sobre SSH o local) de **Ansible** frente a herramientas basadas en agente;
- escribir un **inventario** (`inventory.ini` / `.yml`) y un **playbook** YAML usando módulos idempotentes (`copy`, `template`, `package`, `service`);
- verificar cambios antes de tocar el host usando `--check --diff`.

> **Antes de seguir:** A diferencia de Terraform (que gestiona el ciclo de vida de recursos cloud y mantiene un archivo `.tfstate`), Ansible se conecta directamente a sistemas ya encendidos (vía SSH o conexión local), comprueba el estado de cada archivo o servicio y aplica únicamente lo que falta.

> **Problema real:** Tienes diez servidores Linux ya desplegados y necesitas actualizar la configuración de `nginx`, crear un usuario operativo y reiniciar el servicio solo si el archivo cambió. Correr un bucle SSH con `scp` y `systemctl restart` a mano reinicia el servicio incluso cuando no hubo cambios y si un servidor falla a mitad deja la flota inconsistente.

> **Modelo mental:** Un **playbook de Ansible** es una lista de deseos idempotentes por tareas (*tasks*). En lugar de escribir `echo "hola" >> archivo` (que añade otra línea cada vez que lo corres), usas el módulo `ansible.builtin.copy` o `lineinfile`: Ansible lee primero si el archivo ya tiene exactamente ese contenido; si coincide marca **`ok`** (verde, sin tocar nada); si difiere lo actualiza y marca **`changed`** (amarillo), disparando opcionalmente un **`handler`** para recargar el servicio una sola vez al final.

#### Cómo funciona

```mermaid
flowchart LR
  Ctrl["Nodo de control (Ansible CLI)"] -->|"Lee inventory.ini + playbook.yml"| SSH["SSH / Conexión local (sin agente)"]
  SSH -->|"Chequea estado actual"| Mod["Módulo idempotente (copy / lineinfile)"]
  Mod -->|"Si difiere"| Chg["changed -> notifica handler"]
  Mod -->|"Si ya coincide"| Ok["ok (no toca nada)"]
```

1. **Sin agente (`agentless`):** No necesitas instalar ningún demonio en los nodos destino; basta acceso SSH y Python básico.
2. **Idempotencia por módulos:** Prefiere módulos declarativos (`copy`, `file`, `template`, `user`) antes que `command` o `shell`; si usas `command`, añade `creates:` o `changed_when:` para no romper la idempotencia.
3. **Modo ensayo (`--check --diff`):** Ejecuta cualquier playbook en simulación previa para ver qué líneas exactas cambiarían antes de aplicarlo.

#### Glosario del tema
- **Inventario (Ansible):** Archivo (INI o YAML) o script dinámico que lista los hosts destino agrupados por rol (`[web]`, `[db]`) junto a sus variables de conexión.
- **Playbook y Handler:** Archivo YAML con jugadas (*plays*) y tareas (*tasks*); un *handler* es una tarea especial (como reiniciar un demonio) que solo se ejecuta si otra tarea reportó `changed` y la notificó con `notify:`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m5` · Archivo/entorno terminal en `~/labs/iac/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/iac/m5` · Ejecución: `mkdir -p ~/iac-lab-m5/ansible-demo && cd ~/iac-lab-m5/ansible-demo`.

Ejecuta un playbook Ansible 100 % local (usando `ansible_connection=local`) para observar el paso de `changed` en la primera ejecución a `ok` idempotente en la segunda:

```bash
mkdir -p ~/iac-lab-m5/ansible-demo && cd ~/iac-lab-m5/ansible-demo
cat <<'EOF' > inventory.ini
[locales]
localhost ansible_connection=local
EOF

cat <<'EOF' > setup.yml
---
- name: Configurar directorio de aplicacion de forma idempotente
  hosts: locales
  vars:
    entorno: staging
  tasks:
    - name: Asegurar carpeta destino
      ansible.builtin.file:
        path: ./app-conf
        state: directory
        mode: "0755"

    - name: Escribir configuracion controlada
      ansible.builtin.copy:
        dest: ./app-conf/service.env
        mode: "0644"
        content: |
          ENV={{ entorno }}
          LOG_FORMAT=json
      notify: registrar_cambio

  handlers:
    - name: registrar_cambio
      ansible.builtin.debug:
        msg: "Handler disparado: la configuracion cambio y se recargaria el servicio."
EOF

ansible-playbook -i inventory.ini setup.yml --check --diff
ansible-playbook -i inventory.ini setup.yml
ansible-playbook -i inventory.ini setup.yml
```

> **Salida esperada:** La primera ejecución real marca `changed=2` y dispara el handler; la **segunda ejecución inmediata** muestra `ok=3 changed=0` y **no** dispara el handler, demostrando idempotencia real.

> **Trampa común:** Abusar de `ansible.builtin.shell` para editar archivos o crear carpetas: cada corrida aparece como `changed` aunque nada haya variado, dispara handlers innecesarios y rompe la fiabilidad del reporte.

> **Si algo falla:**
> - **`ansible-playbook: command not found`:** Instala Ansible en un entorno virtual limpio (`python3 -m pip install --user ansible-core`) o con `brew install ansible`.

> **Dudas frecuentes:**
> - *¿Qué hace `--limit web-01` al correr un playbook?* Restringe la ejecución únicamente al host o grupo indicado sin modificar el inventario principal.

#### Ejercicio verificable 2
Si ejecutas dos veces seguidas un playbook bien escrito usando módulos nativos (`file`, `copy`, `template`) sin cambiar variables, ¿qué contador debería aparecer en `0` en la segunda corrida?

**Respuesta esperada:** changed
</details>

### Tema 3: Roles reutilizables, Ansible Vault y puente Terraform + Ansible · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- organizar playbooks largos en **Roles** estándar (`tasks/`, `handlers/`, `templates/`, `defaults/`);
- cifrar credenciales o variables sensibles en Git mediante **`ansible-vault`**;
- conectar las salidas (`outputs`) de Terraform con el inventario de Ansible sin inventar IPs a mano.

> **Antes de seguir:** Un archivo `setup.yml` de 600 líneas es tan difícil de leer como un `main.tf` gigante; además, guardar contraseñas en claro dentro de `vars/` compromete todo tu repositorio Git.

> **Problema real:** Necesitas pasar contraseñas de base de datos en un repositorio compartido de Ansible, y cada vez que Terraform recrea servidores con nuevas IPs tienes que editar a mano `inventory.ini` antes de correr el playbook.

> **Modelo mental:**
> - Un **Rol de Ansible** es el equivalente exacto a un módulo de Terraform: empaqueta tareas (`tasks/main.yml`), plantillas Jinja2 (`templates/`), valores por defecto (`defaults/main.yml`) y handlers en una carpeta reutilizable.
> - **Ansible Vault** guarda esos archivos de secretos cifrados con AES-256 directamente en Git (seguro para compartir), descifrándolos solo en memoria durante la ejecución.
> - El **puente Terraform -> Ansible** consiste en que Terraform exporte la topología creada (IPs o nombres de buckets/endpoints vía `local_file` o `terraform output -json`) y Ansible la consuma como inventario sin duplicar fuentes de verdad.

#### Cómo funciona

```mermaid
flowchart LR
  TF["Terraform apply"] -->|"Genera inventory.json / outputs"| Inv["Inventario generado"]
  Vault["secrets.vault.yml (cifrado AES-256)"] -->|"--vault-password-file"| Play["Playbook + Roles"]
  Inv --> Play
  Play -->|"Configura software y servicios"| Nodes["Servidores / Contenedores"]
```

1. **Roles limpios (`ansible-galaxy role init`):** Separa la lógica de Nginx, Postgres o hardening en roles reutilizables invocados desde un playbook ligero (`roles: [hardening, app]`).
2. **Secretos cifrados (`ansible-vault`):** Cifra archivos completos (`vars/prod.vault.yml`) o cadenas puntuales (`encrypt_string`) para poder revisar diffs del resto del YAML sin exponer claves.
3. **Frontera clara de responsabilidades:** **Terraform** crea y destruye la infraestructura; **Packer** prepara imágenes base; **Ansible** configura software interno si no basta con contenedores inmutables.

#### Glosario del tema
- **Ansible Role:** Estructura estándar de directorios (`tasks`, `handlers`, `templates`, `defaults`, `vars`) diseñada para compartir y reutilizar automatización entre playbooks.
- **Ansible Vault:** Utilidad integrada que cifra con AES-256 archivos YAML o variables sensibles para versionarlos con seguridad en Git.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Infraestructura de Tienda Aurora en código** · Carpeta `~/labs/iac/m5` · Archivo/entorno `setup.yml` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/iac/m5` · Ejecución: `cd ~/iac-lab-m5/ansible-demo`.

Crea un archivo cifrado con `ansible-vault` usando una contraseña temporal de laboratorio y lee cómo Terraform puede generar dinámicamente el inventario para Ansible:

```bash
cd ~/iac-lab-m5/ansible-demo
echo "clave-laboratorio-segura" > .vault_pass
chmod 600 .vault_pass

cat <<'EOF' > secretos.yml
api_token_interno: "tok_demo_987654"
EOF
ansible-vault encrypt secretos.yml --vault-password-file .vault_pass
head -n 3 secretos.yml
```

Ahora verifica que Ansible descifra y utiliza ese secreto en vuelo, y genera un ejemplo de plantilla `inventory.tpl` que Terraform rellenaría tras `apply`:

```bash
cat <<'EOF' > playbook-vault.yml
---
- name: Consumir secreto cifrado
  hosts: locales
  vars_files:
    - secretos.yml
  tasks:
    - name: Confirmar longitud del secreto sin imprimirlo
      ansible.builtin.assert:
        that:
          - api_token_interno | length > 10
        success_msg: "Secreto descifrado correctamente en memoria."
EOF

ansible-playbook -i inventory.ini playbook-vault.yml --vault-password-file .vault_pass
rm -f .vault_pass
```

> **Salida esperada:** `head -n 3 secretos.yml` muestra la cabecera `$ANSIBLE_VAULT;1.1;AES256` (seguro para subir a Git), y `ansible-playbook` valida el secreto descifrado en memoria sin exponer su valor en consola.

> **Trampa común:** Subir el archivo `.vault_pass` con la contraseña maestra al mismo repositorio Git que contiene `secretos.yml`: si guardas la llave pegada al candado, el cifrado no sirve de nada. Ignora siempre `.vault_pass` en `.gitignore`.

> **Si algo falla:**
> - **Error `Attempting to decrypt but no vault secrets found`:** Olvidaste pasar `--ask-vault-pass` o `--vault-password-file` al lanzar `ansible-playbook`.

> **Dudas frecuentes:**
> - *¿Cómo evito que Ansible imprima una contraseña accidentalmente cuando corre con `-v`?* Añade `no_log: true` a cualquier tarea que manipule tokens, contraseñas o claves privadas.

#### Ejercicio verificable 3
En un archivo cifrado con `ansible-vault`, ¿qué atributo booleano debes añadir en una tarea de Ansible para impedir que los logs de ejecución revelen valores sensibles incluso en modo verbose?

**Respuesta esperada:** no_log: true
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo verificando la separación de herramientas:
1. Valida tu plantilla `imagen.pkr.hcl` con `packer validate` comprobando que incluye el `provisioner` limpio.
2. Verifica que tu playbook de Ansible reporta `changed=0` en la segunda ejecución sucesiva.
3. Confirma con `head -n 1 secretos.yml` que tu archivo de secretos comienza por `$ANSIBLE_VAULT;` y que `.vault_pass` nunca queda en el directorio versionado.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Plantilla Packer HCL y playbook Ansible con roles e inventario conectado a salidas de Terraform* en `~/labs/iac/m5`. En el [Módulo 6: OpenTofu y seguridad](/curso/iac/6) tomarás exactamente esta base para construir **OpenTofu, cifrado de estado, variables ephemeral y secretos**.
