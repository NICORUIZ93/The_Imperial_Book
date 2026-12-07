#!/usr/bin/env bash
# Aprovisionamiento idempotente y endurecimiento base de la Orange Pi (Kali Linux / Debian, ARM64).
# Se puede ejecutar varias veces sin romper nada.
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  echo "Ejecuta este script con sudo: sudo bash $0"
  exit 1
fi

DEPLOY_USER="${DEPLOY_USER:-deploy}"
APP_DIR="/opt/imperial-book"

echo "==> [1/5] Actualizando paquetes base y herramientas de red/seguridad..."
apt-get update -y
apt-get install -y curl git ca-certificates gnupg ufw fail2ban jq openssl iproute2

echo "==> [2/5] Instalando Docker Engine y Docker Compose v2 (paquetes de la distribución)..."
if ! command -v docker >/dev/null 2>&1; then
  apt-get install -y docker.io
fi
if ! docker compose version >/dev/null 2>&1; then
  # En Kali el plugin v2 se llama «docker-compose»; en Debian/Ubuntu, «docker-compose-plugin».
  apt-get install -y docker-compose || apt-get install -y docker-compose-plugin
fi
systemctl enable --now docker

echo "==> [3/5] Creando usuario no-root '${DEPLOY_USER}' para CI/CD y contenedores..."
if ! id -u "${DEPLOY_USER}" >/dev/null 2>&1; then
  useradd -m -s /bin/bash "${DEPLOY_USER}"
fi
# Ojo: pertenecer al grupo docker equivale a tener privilegios de root en la placa.
usermod -aG docker "${DEPLOY_USER}"

echo "==> [4/5] Configurando firewall UFW y Fail2Ban..."
# IMPORTANTE: los puertos que publica Docker (8888, 3001...) NO pasan por UFW: Docker crea sus
# propias reglas de iptables. UFW protege los servicios instalados directamente en la placa.
# Por eso, ANTES de cerrar todo, se permiten los puertos que ya están escuchando (Pi-hole,
# Nextcloud, Immich, OpenWebUI, Samba...), para no dejar sin servicio a la red de la casa.
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp comment "SSH"

while read -r proto puerto; do
  [[ -z "${puerto}" ]] && continue
  ufw allow "${puerto}/${proto}" comment "Servicio existente detectado por bootstrap" >/dev/null
  echo "    permitido ${puerto}/${proto} (ya estaba escuchando)"
done < <(ss -H -tuln | awk '$5 !~ /^(127\.|\[::1\])/ {n=split($5,a,":"); print ($1=="udp"?"udp":"tcp"), a[n]}' | sort -u)

ufw allow 8888/tcp comment "The Imperial Book (Caddy)"
ufw allow 3001/tcp comment "Grafana LAN"
# node-exporter usa la red del host: solo la red interna de Docker (Prometheus) puede leerlo.
ufw allow from 172.16.0.0/12 to any port 9100 proto tcp comment "node-exporter solo para Docker"
# Prometheus (9090) NO se abre: está publicado solo en 127.0.0.1 (usa un túnel SSH para verlo).
ufw --force enable

systemctl enable --now fail2ban

echo "==> [5/5] Preparando directorio ${APP_DIR}..."
mkdir -p "${APP_DIR}"
chown -R "${DEPLOY_USER}:${DEPLOY_USER}" "${APP_DIR}"

echo ""
echo "Listo. Revisa las reglas con: sudo ufw status numbered"
echo "Siguiente paso:"
echo "  1. Cambia a tu usuario: sudo su - ${DEPLOY_USER}"
echo "  2. Clona el repo en ${APP_DIR}: git clone https://github.com/NICORUIZ93/The_Imperial_Book.git ${APP_DIR}"
echo "  3. Crea ~/.config/imperial-book/.env con GRAFANA_ADMIN_PASSWORD=<una clave tuya> (o deja que el CD la genere)"
echo "  4. Levanta la pila: docker compose --env-file ~/.config/imperial-book/.env -f ${APP_DIR}/infra/docker-compose.yml up -d"
