# Módulo 1: Servidor propio: VPS endurecido, TLS y recuperación

## Aprende construyendo

Cada Tema parte de una carpeta vacía y se verifica con comandos reales. El servidor de práctica es un VPS desechable con Ubuntu 24.04 LTS (o una VM local con red puente) en `203.0.113.10`, y el dominio de los Temas 2 a 4 es `app.tudominio.com`; sustituye ambos valores por los tuyos.


### Tema 1: Aprovisionar y endurecer: usuario, SSH, firewall y parches · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Provisionar un usuario operativo sin privilegios con `sudo` y migrarle las claves SSH existentes.
- Endurecer `sshd` mediante un drop-in para bloquear acceso de `root` y autenticación por contraseña.
- Configurar `ufw`, `fail2ban` y actualizaciones automáticas de seguridad verificando la configuración efectiva con `sshd -T` y `ufw status verbose`.

> **Problema real:** Un VPS recién creado queda expuesto con `PermitRootLogin yes` y contraseñas habilitadas; en menos de 24 horas recibe miles de intentos automáticos de fuerza bruta sobre el puerto 22 y termina comprometido antes del primer despliegue.

> **Modelo mental:** El endurecimiento inicial aplica defensa en profundidad por capas: primero reduces la superficie de acceso en el servicio (`sshd` solo acepta clave `ed25519` y usuario no root), luego filtras paquetes en el kernel (`ufw` cierra todo salvo 22/80/443), después bloqueas atacantes reincidentes (`fail2ban`) y finalmente cierras CVEs conocidas (`unattended-upgrades`).

#### Glosario del tema
- **Drop-in de `sshd`:** Archivo en `/etc/ssh/sshd_config.d/*.conf` que sobrescribe directivas del archivo principal sin ensuciar la configuración distribuida por el paquete.
- **`sshd -T`:** Comando que imprime la configuración final efectiva del demonio SSH tras resolver todos los archivos incluidos y reglas condicionales.
- **`fail2ban`:** Servicio que analiza eventos de autenticación (por ejemplo desde `systemd` journal) y banea temporalmente en el firewall las IPs que superan el umbral de fallos.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    C["Consola del proveedor"] --> V["VPS Ubuntu 24.04"]
    K["Clave ed25519"] --> S["sshd con drop-in"]
    S --> U["ufw: deny salvo 22/80/443"]
    U --> F["fail2ban sobre el journal"]
    U --> P["unattended-upgrades"]
```

1. En el VPS Ubuntu 24.04 se crea el usuario `deploy` con `sudo`, se migra la clave `ed25519` y un drop-in en `/etc/ssh/sshd_config.d/99-endurecer.conf` desactiva `root` y contraseñas (verificable con `sshd -T`).
2. Luego `ufw` aplica `default deny incoming` dejando abiertos solo `22/tcp`, `80/tcp` y `443/tcp` para no bloquearte fuera del host.
3. Como capas adicionales, `fail2ban` vigila el journal de `systemd` para banear IPs por fuerza bruta y `unattended-upgrades` instala parches de seguridad automáticos, cerrando los vectores de intrusión más comunes tras crear el servidor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir -p academia-devops/src/modulo18/tema-1-endurecer
cd academia-devops/src/modulo18/tema-1-endurecer
```

Crea el archivo `tema-1.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
USUARIO=deploy

# 1. Usuario sin privilegios, con la misma clave que ya usas
id -u "$USUARIO" >/dev/null 2>&1 || adduser --disabled-password --gecos "" "$USUARIO"
usermod -aG sudo "$USUARIO"
[ -f /root/.ssh/authorized_keys ] || {
  echo "no existe /root/.ssh/authorized_keys: añade tu clave pública al usuario $USUARIO a mano"; exit 1; }
install -d -m 700 -o "$USUARIO" -g "$USUARIO" "/home/$USUARIO/.ssh"
install -m 600 -o "$USUARIO" -g "$USUARIO" /root/.ssh/authorized_keys "/home/$USUARIO/.ssh/authorized_keys"
echo "$USUARIO ALL=(ALL) NOPASSWD:ALL" > "/etc/sudoers.d/90-$USUARIO"
chmod 440 "/etc/sudoers.d/90-$USUARIO"
visudo -c

# 2. sshd: drop-in que gana sobre el archivo principal
# Crea /etc/ssh/sshd_config.d/99-endurecer.conf con este contenido:
# PermitRootLogin no
# PasswordAuthentication no
# KbdInteractiveAuthentication no
# PubkeyAuthentication yes
# MaxAuthTries 3
install -d -m 755 /etc/ssh/sshd_config.d
cat > /tmp/99-endurecer.conf <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
MaxAuthTries 3
EOF
install -m 644 /tmp/99-endurecer.conf /etc/ssh/sshd_config.d/99-endurecer.conf
sshd -t

# 3. Firewall: permitir primero, habilitar después
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --dry-run enable
ufw --force enable

# 4. fail2ban y parches de seguridad
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq fail2ban unattended-upgrades
cat > /etc/fail2ban/jail.local <<'EOF'
[sshd]
enabled = true
backend = systemd
maxretry = 4
findtime = 10m
bantime = 1h
EOF
systemctl enable --now fail2ban
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF
systemctl restart unattended-upgrades
```

```bash
scp tema-1.sh root@203.0.113.10:/root/tema-1.sh
ssh root@203.0.113.10 'bash /root/tema-1.sh'
```

```bash
ssh deploy@203.0.113.10 'sudo sshd -T | grep -E "^(permitrootlogin|passwordauthentication|maxauthtries) " | sort'
ssh deploy@203.0.113.10 'sudo ufw status verbose'
```

```
maxauthtries 3
passwordauthentication no
permitrootlogin no
Status: active
Logging: on (low)
Default: deny (incoming), allow (outgoing), disabled (routed)
New profiles: skip

To                         Action      From
--                         ------      ----
22/tcp                     ALLOW IN    Anywhere
80/tcp                     ALLOW IN    Anywhere
443/tcp                    ALLOW IN    Anywhere
```

> **Trampa común:** Habilitar `ufw default deny incoming` y `ufw --force enable` antes de ejecutar `ufw allow 22/tcp`, o reiniciar `sshd` antes de probar en una segunda terminal que el usuario `deploy` realmente puede autenticarse con clave y usar `sudo`. Te quedas bloqueado fuera del VPS.

#### Ejercicio verificable 1
En `tema-1.sh`, ¿por qué se coloca la configuración SSH en `/etc/ssh/sshd_config.d/99-endurecer.conf` en vez de editar directamente `/etc/ssh/sshd_config`, y cómo compruebas qué valor prevaleció?

**Respuesta esperada:** Porque `sshd` evalúa el directorio `sshd_config.d/` al inicio del archivo principal (primera coincidencia gana en OpenSSH) o de forma modular evitando conflictos al actualizar paquetes; la configuración efectiva se comprueba con `sudo sshd -T`.

</details>

### Tema 2: Dominio, TLS y borde: DNS, Let's Encrypt y Cloudflare · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Validar la propagación DNS de un registro `A` antes de solicitar un certificado TLS.
- Emitir certificados Let's Encrypt con validación HTTP-01 integrando NGINX, redirección 301 y cabecera HSTS.
- Verificar fechas de expiración con `openssl` y simular renovaciones automáticas con `certbot renew --dry-run`.

> **Problema real:** Un equipo lanza `certbot` antes de que el registro DNS apunte a la IP del servidor o con el puerto 80 bloqueado por el firewall; tras varios reintentos fallidos agota el límite de peticiones de Let's Encrypt y queda sin HTTPS hasta la semana siguiente.

> **Modelo mental:** Let's Encrypt emite certificados gratuitos de 90 días demostrando control del dominio mediante un desafío HTTP-01 en el puerto 80. NGINX responde ese token temporal y luego termina TLS en el puerto 443, mientras un timer de `systemd` renueva el certificado automáticamente antes de que falten 30 días para caducar.

#### Glosario del tema
- **Desafío HTTP-01:** Método de validación ACME donde la autoridad certificadora consulta un token específico por HTTP (`/.well-known/acme-challenge/`) en el puerto 80 del dominio.
- **HSTS (`Strict-Transport-Security`):** Cabecera HTTP que instruye al navegador para comunicarse únicamente por HTTPS durante el tiempo indicado, evitando ataques de degradación a HTTP.
- **SNI (*Server Name Indication*):** Extensión TLS que permite al servidor presentar el certificado correcto cuando aloja múltiples dominios en la misma IP.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant D as DNS
    participant L as Let's Encrypt
    participant N as nginx
    D->>L: app.tudominio.com resuelve a la IP
    L->>N: validación HTTP-01 en el puerto 80
    N-->>L: token del desafío
    L-->>N: certificado (90 días)
    N->>N: certbot.timer renueva antes de los 30 días restantes
```

1. Primero se comprueba con `dig +short A` que `app.tudominio.com` apunta a la IP del VPS para que **Let's Encrypt** ubique el servidor correcto.
2. Al ejecutar `certbot --nginx --redirect`, la autoridad lanza un desafío **HTTP-01** contra el puerto `80` (`/.well-known/acme-challenge/`), `nginx` responde con el token temporal y recibe un certificado TLS de `90` días con redirección `301` y cabecera HSTS.
3. `certbot.timer` en `systemd` renueva antes de los últimos `30` días (comprobable con `certbot renew --dry-run`), evitando expiraciones silenciosas o fallos por cerrar el puerto `80`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir -p academia-devops/src/modulo18/tema-2-tls
cd academia-devops/src/modulo18/tema-2-tls
```

Crea el archivo `tema-2.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
DOMINIO=app.tudominio.com
IP=203.0.113.10
CORREO=ops@tudominio.com

dig +short A "$DOMINIO"
[ "$(dig +short A "$DOMINIO" | tail -1)" = "$IP" ] || { echo "el registro A no apunta a $IP"; exit 1; }

export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq nginx dnsutils certbot python3-certbot-nginx

install -d -m 755 /var/www/rutaflow
cat > /var/www/rutaflow/index.html <<'EOF'
<!doctype html><html lang="es"><title>RutaFlow</title><h1>RutaFlow en produccion</h1></html>
EOF
cat > /etc/nginx/sites-available/rutaflow <<'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name app.tudominio.com;
    root /var/www/rutaflow;
    index index.html;
}
EOF
ln -sfn /etc/nginx/sites-available/rutaflow /etc/nginx/sites-enabled/rutaflow
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

certbot --nginx -d "$DOMINIO" --redirect --agree-tos -m "$CORREO" --non-interactive
```

```bash
scp tema-2.sh root@203.0.113.10:/root/tema-2.sh
ssh root@203.0.113.10 'bash /root/tema-2.sh'
```

```bash
curl -sI http://app.tudominio.com | head -1
curl -sI https://app.tudominio.com | grep -iE '^(HTTP|strict-transport-security)'
echo | openssl s_client -connect app.tudominio.com:443 -servername app.tudominio.com 2>/dev/null | openssl x509 -noout -dates
systemctl list-timers | grep certbot
certbot renew --dry-run
```

```
HTTP/1.1 301 Moved Permanently
HTTP/1.1 200 OK
Strict-Transport-Security: max-age=31536000; includeSubDomains
notBefore=Oct 30 12:04:11 2026 GMT
notAfter=Jan 28 12:04:10 2027 GMT
```

```bash
curl -sI https://app.tudominio.com | grep -i cf-ray
curl -sI --resolve app.tudominio.com:443:203.0.113.10 https://app.tudominio.com | head -1
```

> **Trampa común:** Cerrar completamente el puerto 80 en el firewall pensando que "solo queremos HTTPS": sin puerto 80 abierto, la validación HTTP-01 y las renovaciones automáticas posteriores de Certbot fallarán silenciosamente hasta que el certificado expire a los 90 días.

#### Ejercicio verificable 2
En el bloque de verificación de este tema, ¿qué valida exactamente el comando `curl -sI --resolve app.tudominio.com:443:203.0.113.10 https://app.tudominio.com` si estás usando un proxy CDN como Cloudflare delante del servidor?

**Respuesta esperada:** Fuerza a `curl` a conectar directamente contra la IP real del origen (`203.0.113.10`) enviando el SNI y la cabecera `Host` de `app.tudominio.com`, verificando que el certificado y la respuesta en tu VPS funcionan aunque el tráfico público pase por el proxy de Cloudflare.

</details>

### Tema 3: Despliegue y rollback: systemd, nginx y artefactos versionados · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Estructurar despliegues inmutables por directorio versionado en `/srv/rutaflow/releases` enlazados mediante un symlink `current`.
- Ejecutar un cambio atómico de versión y rollback automático ante fallo del endpoint `/health`.
- Configurar una unidad `systemd` sin privilegios detrás de NGINX como proxy inverso local.

> **Problema real:** Un script de despliegue copia archivos directamente sobre `/var/www/app` mientras el proceso Node sigue arrancando o sirviendo peticiones: durante unos segundos mezcla código viejo con código nuevo y, si la nueva versión falla al arrancar, no existe forma instantánea de volver atrás.

> **Modelo mental:** Desplegar mediante releases inmutables y symlink atómico (`ln -sfn` + `mv -Tf`) separa la preparación del artefacto del cambio de puntero en el sistema de archivos. Si el healthcheck tras reiniciar `systemd` falla, basta apuntar `current` al directorio anterior y reiniciar para restaurar el servicio en segundos.

#### Glosario del tema
- **Cambio atómico de symlink (`mv -Tf`):** Técnica POSIX que reemplaza el enlace simbólico `current` en una sola operación de renombrado sin que exista un instante intermedio donde la ruta no exista.
- **Proxy inverso en loopback (`127.0.0.1:3000`):** Patrón donde la aplicación solo escucha en localhost y NGINX gestiona TLS, cabeceras de proxy y exposición pública.
- **Rollback automático:** Reversión inmediata al release previo (`ANTERIOR`) cuando la verificación posterior al despliegue (`/health`) falla dentro del número de intentos definido.

#### LA IDEA EN UNA FRASE
**Al finalizar vas a publicar releases versionados en /srv/rutaflow/releases, apuntar current al que está en servicio con un cambio atómico de symlink, ejecutar la app como servicio systemd que se reinicia si falla, servirla con nginx en 127.0.0.1:3000 y volver a la release anterior en segundos.**

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    R1["releases/20261030-1200"] --> C["current (symlink)"]
    C --> S["systemd: rutaflow.service"]
    S --> N["nginx :443"]
    N --> H["/health"]
    R2["releases/20261031-0900"] -.->|rollback| C
```

Publicar cada versión en un directorio inmutable bajo `/srv/rutaflow/releases/<timestamp>` separa la copia de archivos del cambio en vivo, que ocurre al reemplazar el enlace simbólico `current` de forma atómica con `ln -sfn` y `mv -Tf`. Tras reiniciar `rutaflow.service` (que corre en `WorkingDirectory=/srv/rutaflow/current` sobre `127.0.0.1:3000` detrás de `nginx :443`), el script prueba `curl --fail` contra `/health`; si falla, repunta `current` al release previo y reinicia en segundos, evitando mezclar código viejo y nuevo o quedarse sin rollback.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir -p academia-devops/src/modulo18/tema-3-despliegue/app
cd academia-devops/src/modulo18/tema-3-despliegue
```

Crea el archivo `app/server.js`:

```js
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const version = fs.readFileSync(path.join(__dirname, 'VERSION'), 'utf8').trim();

http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', version }));
    return;
  }
  res.writeHead(404);
  res.end();
}).listen(Number(process.env.PORT || 3000), '127.0.0.1',
  () => console.log(`rutaflow ${version} escuchando en 127.0.0.1:${process.env.PORT || 3000}`));
```

```bash
echo v1 > app/VERSION
scp -r app root@203.0.113.10:/root/
```

Crea el archivo `tema-3-servidor.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
id -u rutaflow >/dev/null 2>&1 || useradd --system --home-dir /srv/rutaflow --shell /usr/sbin/nologin rutaflow
install -d -o rutaflow -g rutaflow -m 755 /srv/rutaflow /srv/rutaflow/releases
RELEASE="/srv/rutaflow/releases/$(date +%Y%m%d-%H%M%S)"
install -d -o rutaflow -g rutaflow -m 755 "$RELEASE"
install -o rutaflow -g rutaflow -m 644 /root/app/server.js /root/app/VERSION "$RELEASE"/
ln -sfn "$RELEASE" /srv/rutaflow/current
cat > /etc/systemd/system/rutaflow.service <<'EOF'
[Unit]
Description=RutaFlow (servidor propio)
After=network.target

[Service]
Type=simple
User=rutaflow
Group=rutaflow
WorkingDirectory=/srv/rutaflow/current
Environment=PORT=3000
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=2
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
EOF
cat > /etc/nginx/sites-available/rutaflow <<'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name app.tudominio.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF
nginx -t
systemctl daemon-reload
systemd-analyze verify /etc/systemd/system/rutaflow.service
systemctl enable --now rutaflow
systemctl reload nginx
certbot --nginx -d app.tudominio.com --redirect --reinstall --non-interactive
```

```bash
scp tema-3-servidor.sh root@203.0.113.10:/root/tema-3-servidor.sh
ssh root@203.0.113.10 'bash /root/tema-3-servidor.sh'
```

Crea el archivo `/usr/local/bin/desplegar-rutaflow`:

```text
#!/usr/bin/env bash
set -euo pipefail
ORIGEN=${1:?uso: desplegar-rutaflow <carpeta-del-release>}
RELEASE="/srv/rutaflow/releases/$(date +%Y%m%d-%H%M%S)"
ANTERIOR=$(readlink -f /srv/rutaflow/current)

install -d -o rutaflow -g rutaflow -m 755 "$RELEASE"
install -o rutaflow -g rutaflow -m 644 "$ORIGEN/server.js" "$ORIGEN/VERSION" "$RELEASE"/
ln -sfn "$RELEASE" /srv/rutaflow/current.nuevo
mv -Tf /srv/rutaflow/current.nuevo /srv/rutaflow/current
systemctl restart rutaflow

for intento in 1 2 3 4 5; do
  if curl --fail --silent --max-time 2 http://127.0.0.1:3000/health >/dev/null; then
    echo "desplegado $RELEASE"
    exit 0
  fi
  sleep 1
done

echo "healthcheck fallo; revirtiendo a $ANTERIOR"
ln -sfn "$ANTERIOR" /srv/rutaflow/current.nuevo
mv -Tf /srv/rutaflow/current.nuevo /srv/rutaflow/current
systemctl restart rutaflow
exit 1
```

```bash
chmod 755 /usr/local/bin/desplegar-rutaflow
```

```bash
sed -i 's/^v1$/v2/' app/VERSION
scp -r app root@203.0.113.10:/root/
ssh root@203.0.113.10 'desplegar-rutaflow /root/app && curl -s http://127.0.0.1:3000/health'
```

> **Trampa común:** En `tema-3-servidor.sh`, usar `ln -sfn "$RELEASE" /srv/rutaflow/current` directo o copiar sobre la misma carpeta en lugar de crear un symlink temporal y reemplazarlo con `mv -Tf`, o olvidar capturar `ANTERIOR=$(readlink -f /srv/rutaflow/current)` antes de mover el enlace: sin la ruta resuelta del release anterior no puedes revertir automáticamente.

#### Ejercicio verificable 3
Observa el script `/usr/local/bin/desplegar-rutaflow`. Si la versión `v2` arranca el proceso pero responde HTTP `500` en `/health` durante los 5 intentos, ¿qué hace el script a continuación y por qué usa `readlink -f` al principio?

**Respuesta esperada:** Sale del bucle `for` sin éxito, vuelve a apuntar `/srv/rutaflow/current` hacia `$ANTERIOR` mediante `mv -Tf`, reinicia `rutaflow` con `systemctl restart` y termina con `exit 1`; usa `readlink -f` al inicio para guardar la ruta real absoluta del release previo antes de que `current` apunte al nuevo.

</details>

#### Alternativa: Coolify, un PaaS sobre tu propio VPS

Lo que montaste a mano en este tema (servicio, proxy inverso, TLS, versiones y rollback) es lo que automatiza [Coolify](https://github.com/coollabsio/coolify): una plataforma open source (Apache-2.0) para desplegar apps, bases de datos y servicios en tus servidores, al estilo de Heroku o Vercel.

**Qué hace por ti.** Despliega desde GitHub, GitLab o imágenes Docker; pone un proxy inverso con HTTPS automático; guarda variables y secretos; programa backups; y permite volver a una versión anterior.

**Requisitos.** Linux (Debian, Ubuntu, RHEL y derivados, entre otros) con mínimo 2 núcleos, 2 GB de RAM y 10 GB libres, en amd64 o arm64, y acceso SSH como root o con sudo. La instalación oficial:

```bash
curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
```

Luego abres `http://<ip-del-servidor>:8000` y creas la cuenta de administrador en los primeros 10 minutos.

**Cuidado.** Ese comando ejecuta un script remoto como root: córrelo solo en un servidor dedicado y recién endurecido (Tema 1), nunca en tu equipo personal. Respalda `/data/coolify/source/.env`, que guarda secretos como `APP_KEY`.

**Cuándo elegirlo.** Coolify ahorra trabajo cuando tienes varias apps en uno o pocos servidores. Hacerlo a mano, como en este tema, te enseña qué pasa debajo y te deja depurar cuando la plataforma falla.

**Ejercicio.** Haz una tabla con cada paso de este tema (systemd, nginx, certificados, releases, rollback) y escribe qué componente de Coolify lo reemplaza.

Fuente: [instalación de Coolify](https://coolify.io/docs/get-started/installation).

### Tema 4: Respaldos que se restauran: restic, RPO/RTO y simulacro · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Inicializar y operar un repositorio `restic` cifrado para respaldar releases y archivos de configuración del sistema.
- Verificar la integridad criptográfica de los snapshots mediante `restic check`.
- Ejecutar un simulacro completo de restauración en ruta aislada levantando el servicio para medir RPO y RTO reales.

> **Problema real:** Una empresa ejecuta backups nocturnos durante un año y confía en el mensaje "backup completed"; cuando el disco del VPS muere, descubren al restaurar que el archivo estaba corrupto o faltaba la unidad de `systemd`, alargando el tiempo de caída de 10 minutos a 6 horas.

> **Modelo mental:** Un backup que no se ha restaurado y probado en un entorno limpio es solo una hipótesis. `restic` divide los archivos en bloques deduplicados y cifrados antes de almacenarlos, pero el criterio operativo de éxito no es `restic backup`, sino arrancar el proceso desde lo restaurado y responder `/health`.

#### Glosario del tema
- **RPO (*Recovery Point Objective*):** Pérdida máxima de datos aceptable medida en tiempo entre el último respaldo válido y el momento del fallo.
- **RTO (*Recovery Time Objective*):** Tiempo máximo tolerable desde que ocurre el incidente hasta que el servicio vuelve a estar operativo.
- **Snapshot deduplicado y cifrado:** Instantánea inmutable en `restic` donde solo se almacenan bloques nuevos y todo el contenido y metadatos quedan cifrados en reposo.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["/srv/rutaflow/releases"] --> B["restic backup"]
    B --> R[("Repositorio cifrado")]
    R --> C["restic check"]
    R --> D["restore a /tmp/simulacro"]
    D --> E["node server.js en :3001"]
    E --> F["curl /health"]
```

1. `restic backup` lee `/srv/rutaflow/releases` junto con las configs de `nginx` y `systemd`, deduplica los bloques y los cifra con `RESTIC_PASSWORD_FILE` antes de guardar el snapshot en el repositorio.
2. `restic check` valida la integridad criptográfica de packs y blobs, mientras `restic restore latest --target /tmp/simulacro` extrae la copia en una ruta limpia.
3. Arrancar `node server.js` en `:3001` y comprobar `curl /health` demuestra que la recuperación realmente funciona y mide tus **RPO/RTO**, evitando descubrir backups corruptos o symlinks rotos en pleno incidente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
```bash
mkdir -p academia-devops/src/modulo18/tema-4-restic
cd academia-devops/src/modulo18/tema-4-restic
```

Crea el archivo `tema-4.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
export RESTIC_REPOSITORY=/srv/backups/restic-repo
export RESTIC_PASSWORD_FILE=/etc/restic/password

install -d -m 700 /etc/restic
[ -f "$RESTIC_PASSWORD_FILE" ] || openssl rand -base64 32 > "$RESTIC_PASSWORD_FILE"
chmod 600 "$RESTIC_PASSWORD_FILE"
[ -d "$RESTIC_REPOSITORY" ] || restic init

restic backup --tag nightly \
  /srv/rutaflow/releases \
  /etc/nginx/sites-available/rutaflow \
  /etc/systemd/system/rutaflow.service
restic check
restic snapshots
```

```bash
scp tema-4.sh root@203.0.113.10:/root/tema-4.sh
ssh root@203.0.113.10 'bash /root/tema-4.sh'
```

```bash
rm -rf /tmp/simulacro && install -d -m 755 /tmp/simulacro
time restic restore latest --target /tmp/simulacro
RELEASE=$(ls -d /tmp/simulacro/srv/rutaflow/releases/* | tail -1)
sudo -u rutaflow env PORT=3001 node "$RELEASE/server.js" &
sleep 1
curl --fail --silent http://127.0.0.1:3001/health
kill %1
sudo grep -ra 'RutaFlow (servidor propio)' /srv/backups/restic-repo || echo "sin coincidencias en claro: repositorio cifrado"
```

```
repository 5b1e9a3c opened (version 2, compression level auto)
snapshot 9a1c4e7d saved
check all packs
check snapshots, trees and blobs
no errors were found
{"status":"ok","version":"v2"}
```

```bash
RESTIC_REPOSITORY=/srv/backups/restic-repo RESTIC_PASSWORD_FILE=/etc/restic/password \
  restic backup --tag release /srv/rutaflow/current
sudo mv /srv/rutaflow /srv/rutaflow.perdido
rm -rf /tmp/simulacro && install -d -m 755 /tmp/simulacro
RESTIC_REPOSITORY=/srv/backups/restic-repo RESTIC_PASSWORD_FILE=/etc/restic/password \
  restic restore latest --target /tmp/simulacro
ls -l /tmp/simulacro/srv/rutaflow/
ls /tmp/simulacro/srv/rutaflow/current/
```

> **Trampa común:** Respaldar `/srv/rutaflow/current` (un enlace simbólico) sin incluir `/srv/rutaflow/releases`, o guardar `RESTIC_PASSWORD_FILE` y `RESTIC_REPOSITORY` en el mismo disco que los datos de producción: al fallar el servidor pierdes tanto la app como el respaldo o la clave para descifrarlo.

#### Ejercicio verificable 4
En el último bloque de código del tema se respalda `/srv/rutaflow/current` en lugar de `/srv/rutaflow/releases` y luego se restaura en `/tmp/simulacro`. ¿Qué contiene `/tmp/simulacro/srv/rutaflow/current` al hacer `ls` y por qué debes respaldar siempre `releases` además del enlace?

**Respuesta esperada:** `current` se restaura como un symlink que apunta a `/srv/rutaflow/releases/<timestamp>`; si no respaldaste la carpeta `releases` (y restauras en otro servidor o después de borrar `/srv/rutaflow`), el enlace simbólico queda roto apuntando a archivos inexistentes.

</details>
