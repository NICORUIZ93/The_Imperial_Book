#!/usr/bin/env bash
# Aprovisionamiento idempotente y hardening base para Orange Pi con Kali Linux (ARM64)
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  echo "Ejecuta este script con sudo: sudo bash $0"
  exit 1
fi

DEPLOY_USER="${DEPLOY_USER:-deploy}"
APP_DIR="/opt/imperial-book"

echo "==> [1/5] Actualizando paquetes base y herramientas de red/seguridad..."
apt-get update -y
apt-get install -y curl git ca-certificates gnupg ufw fail2ban jq

echo "==> [2/5] Instalando Docker Engine y Docker Compose v2..."
if ! command -v docker >/dev/null 2>&1; then
  apt-get install -y docker.io docker-compose-plugin || {
    curl -fsSL https://get.docker.com | sh
  }
fi
systemctl enable --now docker

echo "==> [3/5] Creando usuario no-root '${DEPLOY_USER}' para CI/CD y contenedores..."
if ! id -u "${DEPLOY_USER}" >/dev/null 2>&1; then
  useradd -m -s /bin/bash "${DEPLOY_USER}"
fi
usermod -aG docker "${DEPLOY_USER}"

echo "==> [4/5] Configurando firewall UFW y Fail2Ban..."
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp comment "SSH"
ufw allow 80/tcp comment "HTTP Caddy"
ufw allow 443/tcp comment "HTTPS Caddy"
ufw allow 3000/tcp comment "Grafana LAN"
ufw allow 9090/tcp comment "Prometheus LAN"
ufw --force enable

systemctl enable --now fail2ban

echo "==> [5/5] Preparando directorio ${APP_DIR}..."
mkdir -p "${APP_DIR}"
chown -R "${DEPLOY_USER}:${DEPLOY_USER}" "${APP_DIR}"

echo ""
echo "Listo. Siguiente paso:"
echo "  1. Cambia a tu usuario: sudo su - ${DEPLOY_USER}"
echo "  2. Clona el repo en ${APP_DIR}: git clone https://github.com/NICORUIZ93/The_Imperial_Book.git ${APP_DIR}"
echo "  3. Crea infra/.env desde infra/.env.example y levanta el stack con:"
echo "     docker compose --env-file ${APP_DIR}/infra/.env -f ${APP_DIR}/infra/docker-compose.yml up -d --build"
