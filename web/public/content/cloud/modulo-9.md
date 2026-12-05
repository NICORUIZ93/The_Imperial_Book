# Módulo 9: Secretos y configuración: Secrets Manager, Key Vault y Secret Manager


## Aprende construyendo


### Tema 1: Secrets Manager y por qué no usar variables de entorno hardcodeadas · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### ► DE QUÉ TRATA
Al finalizar vas a mover una credencial real de RutaFlow desde un archivo `.env` accidentalmente versionado hacia Secrets Manager, y comprobarás por qué borrar el archivo del último commit no elimina el secreto del historial de Git. Prerrequisitos: Módulos 0 a 8 (IAM, Lambda y API Gateway).

> **Problema real:** un desarrollador sube `.env` por error en un commit y cinco minutos después lo borra con `git rm .env`; el repositorio parece limpio, pero cualquier clon sigue viendo el secreto íntegro en `git show HEAD~1:.env`.

> **Modelo mental:** poner secretos en Git o en variables de entorno planas es como escribir el PIN de la bóveda en un post-it pegado a la puerta: aunque lo rompas después, quien sacó foto ya lo tiene. Un gestor de secretos entrega la credencial bajo demanda solo a identidades autorizadas y registra cada acceso.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación
```bash
# 1. Reproducir el riesgo real: borrar .env no limpia el historial de Git
echo "SMS_GATEWAY_API_KEY=demo_rutaflow_12345" > .env
git init -q && git add .env && git commit -qm "config: agrega .env por error"
git rm -q .env && git commit -qm "config: elimina .env"
git show HEAD~1:.env

# 2. Guardar el secreto fuera del código en Secrets Manager y leerlo en runtime
aws secretsmanager create-secret --name /rutaflow/sms-gateway-api-key --secret-string "demo_rutaflow_12345"
aws secretsmanager get-secret-value --secret-id /rutaflow/sms-gateway-api-key --query SecretString --output text
```

> **Trampa común:** cambiar el secreto dentro de `.env` o borrarlo con `git rm` sin rotar la credencial filtrada deja la llave válida en el historial y en los logs de CI. Siempre rota la credencial primero y muévela a Secrets Manager.

</details>

### Tema 2: KMS y envelope encryption · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### ► DE QUÉ TRATA
Al finalizar vas a cifrar un respaldo local de la clave del Tema 1 con KMS, y a comprobar qué pasa si alguien sin permiso intenta descifrarlo. Prerrequisitos: Tema 1 de este módulo.

#### ► CÓMO FUNCIONA
```mermaid
flowchart TD
    A["Clave maestra (KMS, nunca sale del servicio)"] -->|cifra| B["Clave de datos (efímera, cifra los datos reales localmente)"]
    B -->|cifra| C["Datos reales (volumen grande, cifrado localmente con la clave de datos)"]
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación
```bash
aws kms create-key --description "Clave de la app"
aws kms encrypt --key-id alias/mi-clave --plaintext fileb://secreto.txt --query CiphertextBlob --output text | base64 -d > secreto.enc
aws kms decrypt --ciphertext-blob fileb://secreto.enc --query Plaintext --output text | base64 -d
```

```bash
aws kms create-key --description "Clave de respaldo RutaFlow" --query KeyMetadata.KeyId --output text
aws kms create-alias --alias-name alias/rutaflow-backup --target-key-id "$(aws kms list-keys --query 'Keys[-1].KeyId' --output text)"
echo "demo_rutaflow_12345" > respaldo-secreto.txt
aws kms encrypt --key-id alias/rutaflow-backup --plaintext fileb://respaldo-secreto.txt --query CiphertextBlob --output text | base64 -d > respaldo-secreto.enc
aws kms decrypt --ciphertext-blob fileb://respaldo-secreto.enc --query Plaintext --output text | base64 -d
```

</details>

### Tema 3: SSM Parameter Store vs Secrets Manager · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### ► DE QUÉ TRATA
Al finalizar vas a separar, para RutaFlow, qué va en SSM Parameter Store y qué va en Secrets Manager, y a comprobar por qué un rol sin permiso específico no puede leer ninguno de los dos. Prerrequisitos: Temas 1-2 de este módulo.

#### ► CÓMO FUNCIONA
```mermaid
flowchart LR
    A["SSM Parameter Store"] --> A1["configuración general, económico, rotación manual"]
    B["Secrets Manager"] --> B1["secretos sensibles, rotación automática programada, auditoría completa"]
```

#### ► REGLA PRÁCTICA
Si rotar manualmente es aceptable y el dato no es sensible, usa Parameter Store por costo; si el dato requiere rotación automática programada y auditoría, usa Secrets Manager aunque cueste más.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación
```bash
# Parámetro de configuración general en SSM Parameter Store
aws ssm put-parameter --name /rutaflow/sms-gateway-url --value "https://sms-provider.example.com/v1" --type String
aws ssm get-parameter --name /rutaflow/sms-gateway-url --query Parameter.Value --output text

# Simular política mínima: solo permitir lectura del parámetro /rutaflow/*
aws iam simulate-principal-policy \
  --policy-source-arn arn:aws:iam::000000000000:role/rutaflow-api-role \
  --action-names ssm:GetParameter secretsmanager:GetSecretValue \
  --resource-arns arn:aws:ssm:us-east-1:000000000000:parameter/rutaflow/sms-gateway-url
```

#### Glosario del tema
- **Secrets Manager:** almacén cifrado con rotación automática programada y auditoría por secreto.
- **SSM Parameter Store (`SecureString` / `String`):** jerarquía de configuración por ruta (`/entorno/servicio/clave`) sin rotación integrada.
- **Envelope encryption (KMS):** cifrar datos pesados con una clave efímera local y proteger únicamente esa clave de datos bajo una clave KMS maestra.

#### Ejercicio verificable 1
Crea un parámetro no sensible (`/rutaflow/timeout-ms = 2500`) en SSM Parameter Store y un secreto cifrado (`/rutaflow/webhook-signing-key`) en Secrets Manager; verifica que ambos comandos de lectura devuelven el valor esperado y explica qué permisos IAM requiere el rol de ejecución (`ssm:GetParameter`, `secretsmanager:GetSecretValue` y `kms:Decrypt`).

</details>
