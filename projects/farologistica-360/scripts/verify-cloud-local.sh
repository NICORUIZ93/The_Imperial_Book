#!/usr/bin/env bash
set -euo pipefail

for command in aws curl docker jq python3; do
  if ! command -v "$command" >/dev/null 2>&1; then
    echo "Se requiere $command para verificar el flujo local." >&2
    exit 1
  fi
done

endpoint='http://localhost:4566'
bucket='farologistica-evidencias'
response_file=$(mktemp)
image_file=$(mktemp)
trap 'rm -f "$response_file" "$image_file"' EXIT

unset AWS_PROFILE AWS_DEFAULT_PROFILE
export AWS_ACCESS_KEY_ID=test
export AWS_SECRET_ACCESS_KEY=test
export AWS_DEFAULT_REGION=us-east-1
export AWS_EC2_METADATA_DISABLED=true

run_id=$(python3 -c 'import uuid; print(uuid.uuid4())')
token_response=$(curl -fsS -X POST \
  'http://localhost:8180/realms/reparto/protocol/openid-connect/token' \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  --data-urlencode 'grant_type=password' \
  --data-urlencode 'client_id=reparto-cli' \
  --data-urlencode 'username=ana' \
  --data-urlencode 'password=ana-local-only' \
  --data-urlencode 'scope=openid pedidos:read pedidos:write')
token=$(printf '%s' "$token_response" | jq -er '.access_token')
driver_response=$(curl -fsS -X POST \
  'http://localhost:8180/realms/reparto/protocol/openid-connect/token' \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  --data-urlencode 'grant_type=password' \
  --data-urlencode 'client_id=reparto-cli' \
  --data-urlencode 'username=bruno' \
  --data-urlencode 'password=bruno-local-only' \
  --data-urlencode 'scope=openid pedidos:read pedidos:write')
driver_token=$(printf '%s' "$driver_response" | jq -er '.access_token')

status=$(curl -sS --max-time 10 -o "$response_file" -w '%{http_code}' \
  -X POST http://localhost:8081/pedidos \
  -H "Authorization: Bearer $token" \
  -H 'Content-Type: application/json' \
  -d "{\"cliente\":\"Prueba local $run_id\",\"direccion\":\"Calle 1\",\"valor\":10000}")
if [[ "$status" != 201 ]]; then
  echo "No se pudo crear el pedido de prueba (HTTP $status)." >&2
  cat "$response_file" >&2
  exit 1
fi
pedido_id=$(jq -er '.id' "$response_file")
echo "OK: pedido local creado -> $pedido_id"

status=$(curl -sS --max-time 10 -o "$response_file" -w '%{http_code}' \
  -X PUT "http://localhost:8081/pedidos/$pedido_id/conductor/1" \
  -H "Authorization: Bearer $token")
if [[ "$status" != 200 ]]; then
  echo "No se pudo asignar el conductor (HTTP $status)." >&2
  cat "$response_file" >&2
  exit 1
fi
assigned=$(curl -fsS --max-time 10 \
  -H "Authorization: Bearer $driver_token" \
  http://localhost:8081/pedidos/asignados)
if ! printf '%s' "$assigned" | jq -e --argjson id "$pedido_id" 'any(.[]; .id == $id)' >/dev/null; then
  echo "El pedido asignado no aparece en la ruta del conductor." >&2
  exit 1
fi

status=$(curl -sS --max-time 10 -o "$response_file" -w '%{http_code}' \
  -X PATCH "http://localhost:8081/pedidos/$pedido_id/estado" \
  -H "Authorization: Bearer $driver_token" \
  -H "Idempotency-Key: farologistica-$run_id-state" \
  -H 'Content-Type: application/json' \
  -d '{"estado":"EN_RUTA"}')
if [[ "$status" != 200 ]]; then
  echo "No se pudo iniciar la ruta (HTTP $status)." >&2
  cat "$response_file" >&2
  exit 1
fi
echo 'OK: conductor asignado y pedido en ruta'

python3 - "$image_file" <<'PY'
import struct
import sys
import zlib

def chunk(name, data):
    payload = name + data
    return struct.pack(">I", len(data)) + payload + struct.pack(">I", zlib.crc32(payload) & 0xFFFFFFFF)

png = b"\x89PNG\r\n\x1a\n"
png += chunk(b"IHDR", struct.pack(">2I5B", 1, 1, 8, 6, 0, 0, 0))
png += chunk(b"IDAT", zlib.compress(b"\x00\x20\x80\x40\xff"))
png += chunk(b"IEND", b"")
with open(sys.argv[1], "wb") as image:
    image.write(png)
PY

evidence_key="farologistica-$run_id-evidence"
status=$(curl -sS --max-time 15 -o "$response_file" -w '%{http_code}' \
  -X POST "http://localhost:8081/pedidos/$pedido_id/evidencias" \
  -H "Authorization: Bearer $driver_token" \
  -H "Idempotency-Key: $evidence_key" \
  -F "file=@$image_file;type=image/png")
if [[ "$status" != 202 ]]; then
  echo "No se pudo cargar la evidencia (HTTP $status)." >&2
  cat "$response_file" >&2
  exit 1
fi
evidencia_id=$(jq -er '.id' "$response_file")
echo "OK: evidencia aceptada por la API -> $evidencia_id"

status=$(curl -sS --max-time 15 -o "$response_file" -w '%{http_code}' \
  -X POST "http://localhost:8081/pedidos/$pedido_id/evidencias" \
  -H "Authorization: Bearer $driver_token" \
  -H "Idempotency-Key: $evidence_key" \
  -F "file=@$image_file;type=image/png")
if [[ "$status" != 202 || "$(jq -er '.id' "$response_file")" != "$evidencia_id" ]]; then
  echo "El reintento de evidencia no fue idempotente (HTTP $status)." >&2
  cat "$response_file" >&2
  exit 1
fi
echo 'OK: reintento con la misma clave no duplicó la evidencia'

evidence_state=''
for attempt in $(seq 1 60); do
  evidence_state=$(docker compose exec -T postgres \
    psql -U pedidos -d pedidos -Atc \
    "SELECT estado FROM pedido_evidencias WHERE id = $evidencia_id")
  if [[ "$evidence_state" == 'PROCESADA' ]]; then
    break
  fi
  sleep 1
done
if [[ "$evidence_state" != 'PROCESADA' ]]; then
  echo "El worker no procesó la evidencia a tiempo (estado: $evidence_state)." >&2
  docker compose --profile app --profile cloud logs --no-color --tail=80 evidence-worker >&2
  exit 1
fi

object_key=$(docker compose exec -T postgres \
  psql -U pedidos -d pedidos -Atc \
  "SELECT object_key FROM pedido_evidencias WHERE id = $evidencia_id")
aws --endpoint-url "$endpoint" s3api head-object \
  --bucket "$bucket" --key "$object_key" >/dev/null
echo "OK: objeto S3 existe y worker marcó evidencia PROCESADA -> $object_key"
