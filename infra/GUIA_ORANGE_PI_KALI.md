# Despliegue e Infraestructura Completa en Orange Pi (Kali Linux)

Esta guía convierte tu **Orange Pi con Kali Linux** en un servidor *homelab* real donde practicas el flujo completo de **Linux → Redes → Seguridad → Docker → Proxy Inverso → CI/CD → Observabilidad**, ejecutando **The Imperial Book** en producción local.

## Arquitectura del Stack (`infra/docker-compose.yml`)

```text
Navegador LAN (http://IP-ORANGE-PI)
        │
        ▼  Puerto 80/443
  [ Caddy 2.8 ]  ──► Logs JSON, compresión zstd/gzip, cabeceras seguras, métricas en :2020 (interno)
        │
        ▼  Red interna bridge (imperial-net)
  [ Nginx 1.27 ] ──► Usuario no-root, SPA Angular 21 (web/Dockerfile), /healthz
        ▲
        │
  [ Prometheus 127.0.0.1:9090 ] ◄── scrapea cada 15s:
        ├── node-exporter (:9100)  CPU, RAM, disco y temperatura de la Orange Pi
        ├── cadvisor (:8080)       Consumo por contenedor
        └── caddy (:2020)          Tráfico HTTP y latencias
        │
        ▼
  [ Grafana :3000 ] ──► Dashboards en tiempo real (datasource Prometheus preconfigurado)
```

---

## Paso 1 · Linux, Redes y Hardening Inicial (Cursos: `linux`, `redes`, `seguridad`)

Conéctate desde tu Mac por SSH a la Orange Pi (reemplaza `kali` e `IP_ORANGE_PI` por los tuyos):

```bash
ssh kali@IP_ORANGE_PI
```

Descarga y ejecuta el script de aprovisionamiento (`infra/scripts/bootstrap-orangepi.sh`), que instala Docker, crea el usuario no-root `deploy`, activa `ufw` y habilita `fail2ban`:

```bash
curl -fsSL https://raw.githubusercontent.com/NICORUIZ93/The_Imperial_Book/main/infra/scripts/bootstrap-orangepi.sh -o bootstrap.sh
sudo bash bootstrap.sh
```

> **Qué estás practicando aquí:** principio de mínimo privilegio (`deploy` sin root), firewall por defecto *deny incoming* (`sudo ufw status verbose`), y protección contra fuerza bruta SSH (`sudo fail2ban-client status sshd`).

---

## Paso 2 · Clonar el Repo y Levantar el Stack Docker (Cursos: `git`, `docker`)

Cambia al usuario `deploy`, clona el repositorio y configura tus credenciales de Grafana:

```bash
sudo su - deploy
git clone https://github.com/NICORUIZ93/The_Imperial_Book.git /opt/imperial-book
cd /opt/imperial-book
mkdir -p ~/.config/imperial-book
printf 'GRAFANA_ADMIN_USER=admin\nGRAFANA_ADMIN_PASSWORD=%s\n' "$(openssl rand -base64 24 | tr -d '/+=')" > ~/.config/imperial-book/.env
chmod 600 ~/.config/imperial-book/.env
cat ~/.config/imperial-book/.env   # anota la clave de Grafana
```

Descarga la imagen publicada por GitHub y levanta todos los servicios (si aún no hay imagen publicada, añade `--build` para compilarla en la placa):

```bash
docker compose --env-file ~/.config/imperial-book/.env -f infra/docker-compose.yml up -d
```

Verifica que todos los contenedores estén `healthy` / `running` y prueba el *healthcheck*:

```bash
docker compose -f infra/docker-compose.yml ps
curl -i http://127.0.0.1:8888/healthz
```

Desde tu Mac ya podrás abrir:
- **La plataforma web:** `http://IP_ORANGE_PI:8888/`
- **Grafana:** `http://IP_ORANGE_PI:3001/` (usuario `admin`, clave de `~/.config/imperial-book/.env`; tablero «Orange Pi · The Imperial Book»)
- **Prometheus:** solo desde la placa. Desde el Mac abre un túnel: `ssh -L 9090:127.0.0.1:9090 deploy@IP_ORANGE_PI` y entra a `http://localhost:9090/`

---

## Paso 3 · Conectar GitHub Actions Self-Hosted Runner (Curso: `cicd`)

Para que cada `git push` a `main` despliegue automáticamente en tu Orange Pi:

1. En GitHub ve a tu repositorio: **Settings → Actions → Runners → New self-hosted runner**.
2. Selecciona **Linux** y arquitectura **ARM64** (o ARM si tu Kali es 32-bit).
3. Ejecuta los comandos de descarga y `./config.sh` como usuario `deploy` en `/opt/actions-runner`.
   - Cuando pregunte por etiquetas adicionales (*labels*), agrega: `orangepi`
   - Así coincidirá con `runs-on: [self-hosted, linux, arm64, orangepi]` en `.github/workflows/cd-orangepi.yml`.
4. Instálalo como servicio `systemd` para que arranque solo si reinicias la placa:

```bash
sudo ./svc.sh install deploy
sudo ./svc.sh start
sudo ./svc.sh status
```

---

## Paso 4 · Observabilidad y Diagnóstico (Curso: `observabilidad`)

1. Entra a Grafana (`http://IP_ORANGE_PI:3001/`). El datasource **Prometheus** y el tablero **«Orange Pi · The Imperial Book»** (carpeta *The Imperial Book*) ya vienen aprovisionados: temperatura, CPU, RAM, disco, red, consumo por contenedor y tráfico/latencia de la página.
2. Las alertas (temperatura > 80 °C, disco > 85 %, memoria < 10 %, servicios caídos, errores 5xx) están en `infra/prometheus/reglas.yml`; míralas en Prometheus → *Alerts* (por el túnel SSH). Si quieres más detalle, en **Dashboards → Import** puedes añadir el ID **`1860`** (*Node Exporter Full*).
3. Prueba generar tráfico contra la web y revisa los logs JSON estructurados de Caddy:

```bash
docker compose -f /opt/imperial-book/infra/docker-compose.yml logs -f caddy
```
