#!/usr/bin/env bash
set -euo pipefail

response_file=$(mktemp)
trap 'rm -f "$response_file"' EXIT

get_token() {
  local username=$1
  local password=$2
  local scopes=$3
  local response
  response=$(curl -sS -X POST 'http://localhost:8180/realms/reparto/protocol/openid-connect/token' \
    -H 'Content-Type: application/x-www-form-urlencoded' \
    --data-urlencode 'grant_type=password' \
    --data-urlencode 'client_id=reparto-cli' \
    --data-urlencode "username=$username" \
    --data-urlencode "password=$password" \
    --data-urlencode "scope=openid $scopes")
  printf '%s' "$response" | jq -er '.access_token // empty' || {
    printf '%s\n' "$response" >&2
    return 1
  }
}

assert_status() {
  local expected=$1
  local description=$2
  shift 2
  local actual
  actual=$(curl -sS --max-time 10 -o "$response_file" -w '%{http_code}' "$@") || actual=000
  if [[ "$actual" != "$expected" ]]; then
    printf 'FALLÓ: %s; esperado=%s, recibido=%s\n' "$description" "$expected" "$actual" >&2
    cat "$response_file" >&2
    return 1
  fi
  printf 'OK: %s -> %s\n' "$description" "$actual"
}

ana_read=$(get_token ana ana-local-only 'pedidos:read')
ana_all=$(get_token ana ana-local-only 'pedidos:read pedidos:write')
bruno_all=$(get_token bruno bruno-local-only 'pedidos:read pedidos:write')

assert_status 401 'GET /pedidos sin JWT' http://localhost:8081/pedidos
assert_status 403 'POST /pedidos con solo scope de lectura' \
  -X POST http://localhost:8081/pedidos \
  -H "Authorization: Bearer $ana_read" \
  -H 'Content-Type: application/json' \
  -d '{"cliente":"Ana","direccion":"Calle 1","valor":10000}'
assert_status 201 'crear pedido con scope de escritura' \
  -X POST http://localhost:8081/pedidos \
  -H "Authorization: Bearer $ana_all" \
  -H 'Content-Type: application/json' \
  -d '{"cliente":"Ana","direccion":"Calle 1","valor":10000}'

pedido_id=$(jq -er '.id' "$response_file")
assert_status 404 'otro usuario no puede leer el pedido' \
  -H "Authorization: Bearer $bruno_all" \
  "http://localhost:8081/pedidos/$pedido_id"
assert_status 200 'el propietario sí puede leer su pedido' \
  -H "Authorization: Bearer $ana_all" \
  "http://localhost:8081/pedidos/$pedido_id"
assert_status 200 'asignar conductor con relay JWT y mTLS' \
  -X PUT \
  -H "Authorization: Bearer $ana_all" \
  "http://localhost:8081/pedidos/$pedido_id/conductor/1"
assert_status 200 'conductor consulta su ruta asignada' \
  -H "Authorization: Bearer $bruno_all" \
  http://localhost:8081/pedidos/asignados
if ! jq -e --argjson id "$pedido_id" 'any(.[]; .id == $id)' "$response_file" >/dev/null; then
  echo "FALLÓ: el pedido asignado no aparece en la ruta del conductor." >&2
  exit 1
fi
echo 'OK: el conductor solo recibe pedidos asociados a su identidad'
assert_status 200 'conductor inicia la ruta del pedido asignado' \
  -X PATCH \
  -H "Authorization: Bearer $bruno_all" \
  -H 'Idempotency-Key: verify-live-ruta' \
  -H 'Content-Type: application/json' \
  -d '{"estado":"EN_RUTA"}' \
  "http://localhost:8081/pedidos/$pedido_id/estado"

if curl -sS --max-time 5 -o "$response_file" --cacert certs/ca.crt \
  -H "Authorization: Bearer $ana_all" https://localhost:8082/conductores/1 >/dev/null 2>&1; then
  echo "FALLÓ: conductores-service aceptó una conexión sin certificado cliente." >&2
  exit 1
fi
echo 'OK: conductores-service rechaza conexiones sin certificado cliente'

assert_status 200 'acceso mTLS directo con certificado cliente' \
  --cacert certs/ca.crt \
  --cert certs/pedidos.crt \
  --key certs/pedidos.key \
  -H "Authorization: Bearer $ana_all" \
  https://localhost:8082/conductores/1

printf 'Pedido probado: %s\n' "$pedido_id"
