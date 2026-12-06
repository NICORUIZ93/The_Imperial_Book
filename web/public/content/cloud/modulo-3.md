# Módulo 3: Secretos y configuración: Secrets Manager, Key Vault y Secret Manager

> **De dónde venimos:** En el [Módulo 2: Floci oficial](/curso/cloud/2) cerraste *Práctica verificable de Floci oficial*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/cloud/aurora-cloud` (proyecto **Cloud local multi-nube con Floci (aurora-cloud)**) para dar el siguiente paso lógico: **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/cloud/aurora-cloud`.

## Aprende construyendo

### Tema 1: Secrets Manager y por qué no usar variables de entorno hardcodeadas · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás mover una credencial real desde un archivo `.env` accidentalmente versionado hacia Secrets Manager y comprobar por qué borrar el archivo del último commit no limpia el historial de Git. Prerrequisitos: Módulos 0 a 8 (IAM, Lambda y API Gateway).

> **Problema real:** un desarrollador sube `.env` por error en un commit y cinco minutos después lo borra con `git rm .env`; el repositorio parece limpio, pero cualquier clon sigue viendo el secreto íntegro en `git show HEAD~1:.env`.

> **Modelo mental:** poner secretos en Git o en variables de entorno planas es como escribir el PIN de la bóveda en un post-it pegado a la puerta: aunque lo rompas después, quien sacó foto ya lo tiene. Un gestor de secretos entrega la credencial bajo demanda solo a identidades autorizadas y registra cada acceso.

#### Glosario del tema
- **Secreto en runtime:** credencial inyectada dinámicamente desde un gestor cifrado al iniciar o ejecutar la aplicación, nunca commiteada al repositorio.
- **Historial inmutable de Git:** cadena de commits que conserva blobs eliminados hasta reescribir historia y rotar las credenciales expuestas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube con Floci (aurora-cloud)** · Carpeta viva `~/labs/cloud/aurora-cloud` · Estado previo: continúas sobre tu carpeta viva `~/labs/cloud/aurora-cloud` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

#### Ejercicio verificable 1
Si subiste un archivo `.env` en un commit anterior y lo borraste después con `git rm .env`, ¿qué comando permite recuperar igualmente su contenido desde el commit previo?

**Respuesta esperada:** git show HEAD~1:.env
</details>

### Tema 2: KMS y envelope encryption · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás cifrar un respaldo local de la clave del Tema 1 con KMS mediante envelope encryption y comprobar qué ocurre cuando un rol sin permiso `kms:Decrypt` intenta leerlo. Prerrequisitos: Tema 1 de este módulo.

> **Problema real:** necesitas cifrar archivos grandes de respaldo o adjuntos en la nube, pero las APIs simétricas de KMS solo aceptan payloads pequeños de hasta 4 KB directamente por red.

> **Modelo mental:** KMS resguarda una llave maestra (`KEK`) dentro de módulos hardware; para archivos pesados pides una clave temporal de datos (`DEK`), cifras el archivo localmente con AES-GCM y guardas esa clave de datos encriptada al lado del respaldo.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    A["Clave maestra (KMS, nunca sale del servicio)"] -->|cifra| B["Clave de datos (efímera, cifra los datos reales localmente)"]
    B -->|cifra| C["Datos reales (volumen grande, cifrado localmente con la clave de datos)"]
```

1. **Jerarquía de dos llaves (*envelope encryption*):** La clave maestra vive custodiada dentro de KMS y jamás abandona el servicio; su trabajo es generar y cifrar una clave de datos efímera mucho más pequeña.
2. **Cifrado local de gran volumen:** Tu aplicación usa la clave de datos en texto plano para cifrar localmente archivos o registros pesados a máxima velocidad y luego borra esa clave de la memoria.
3. **Almacenamiento seguro y descifrado:** Guardas juntos los datos cifrados y la clave de datos cifrada por KMS; para leer después, pides a KMS descifrar únicamente la pequeña clave de datos sin enviar nunca gigabytes por red.

#### Glosario del tema
- **Envelope encryption (KMS):** cifrar datos pesados con una clave efímera local y proteger únicamente esa clave de datos bajo una clave KMS maestra.
- **KMS Alias:** puntero legible (`alias/rutaflow-backup`) que permite rotar o cambiar la clave subyacente sin modificar scripts ni código.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube con Floci (aurora-cloud)** · Carpeta viva `~/labs/cloud/aurora-cloud` · Estado previo: continúas sobre tu carpeta viva `~/labs/cloud/aurora-cloud` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** otorgar `kms:*` sobre `Resource: "*"` en roles de aplicación o olvidar incluir el permiso `kms:Decrypt` además de `secretsmanager:GetSecretValue` cuando el secreto usa una clave KMS administrada por el cliente.

#### Ejercicio verificable 2
En envelope encryption, ¿qué tamaño máximo aproximado cifra directamente `aws kms encrypt` antes de requerir una clave de datos efímera (`generate-data-key`)?

**Respuesta esperada:** 4 KB
</details>

### Tema 3: SSM Parameter Store vs Secrets Manager · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás separar, para RutaFlow, qué configuraciones van en SSM Parameter Store y qué secretos van en Secrets Manager, y comprobar con `simulate-principal-policy` por qué un rol sin permiso específico no puede leer ninguno de los dos. Prerrequisitos: Temas 1-2 de este módulo.

> **Problema real:** el equipo guarda URLs de entorno, timeouts y claves sensibles mezclados en un solo gestor sin rotación ni mínimo privilegio, disparando costos de Secrets Manager y bloqueando despliegues ante cambios de configuración simple.

> **Modelo mental:** SSM Parameter Store es una alacena jerárquica para parámetros de configuración (con opción cifrada KMS para secretos sin rotación automática); Secrets Manager es una caja fuerte con rotación programada automática para credenciales críticas de bases de datos y APIs.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["SSM Parameter Store"] --> A1["configuración general, económico, rotación manual"]
    B["Secrets Manager"] --> B1["secretos sensibles, rotación automática programada, auditoría completa"]
```

1. **SSM Parameter Store para configuración general:** Centraliza parámetros no críticos o secretos sencillos (URLs, feature flags, límites) con bajo costo o capa gratuita, asumiendo que cualquier rotación corre por tu cuenta.
2. **Secrets Manager para credenciales sensibles:** Está diseñado para contraseñas de bases de datos y claves de API que requieren rotación automática programada (integrada con Lambda/RDS) y trazabilidad de auditoría exhaustiva.
3. **Criterio de decisión:** Usa Parameter Store cuando buscas orden y economía en configuración, y elige Secrets Manager cuando el riesgo de una credencial filtrada exige rotación periódica sin intervención humana.

#### REGLA PRÁCTICA
Si rotar manualmente es aceptable y el dato no es sensible, usa Parameter Store por costo; si el dato requiere rotación automática programada y auditoría, usa Secrets Manager aunque cueste más.

#### Glosario del tema
- **Secrets Manager:** almacén cifrado con rotación automática programada y auditoría por secreto.
- **SSM Parameter Store (`SecureString` / `String`):** jerarquía de configuración por ruta (`/entorno/servicio/clave`) sin rotación integrada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube con Floci (aurora-cloud)** · Carpeta viva `~/labs/cloud/aurora-cloud` · Estado previo: continúas sobre tu carpeta viva `~/labs/cloud/aurora-cloud` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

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

> **Trampa común:** olvidar añadir la cláusula `kms:Decrypt` cuando el rol solo lee `SecureString` cifrado con CMK o cuando un secreto de Secrets Manager utiliza una llave personalizada.

#### Ejercicio verificable 3
Crea un parámetro no sensible (`/rutaflow/timeout-ms = 2500`) en SSM Parameter Store y un secreto cifrado (`/rutaflow/webhook-signing-key`) en Secrets Manager; verifica que ambos comandos de lectura devuelven el valor esperado y explica qué permisos IAM requiere el rol de ejecución.

**Respuesta esperada:** ssm:GetParameter, secretsmanager:GetSecretValue y kms:Decrypt
</details>

> **Hacia dónde vamos:** En el [Módulo 4: IAM](/curso/cloud/4) continuarás dentro de tu misma carpeta viva `~/labs/cloud/aurora-cloud` (sin empezar en carpetas desconectadas) para avanzar hacia **Identidad y acceso con IAM**.
