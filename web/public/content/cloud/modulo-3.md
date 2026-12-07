# Módulo 3: Secretos y configuración: Secrets Manager, Key Vault y Secret Manager

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Secrets Manager y por qué no usar variables de entorno hardcodeadas**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager**.

**Ficha conceptual (las 5 preguntas clave para Secretos y configuración: Secrets Manager, Key Vault y Secret Manager):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager**. |


### Tema 1: Secrets Manager y por qué no usar variables de entorno hardcodeadas · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás mover una credencial real desde un archivo `.env` accidentalmente versionado hacia Secrets Manager y comprobar por qué borrar el archivo del último commit no limpia el historial de Git. Prerrequisitos: Módulos 0 a 8 (IAM, Lambda y API Gateway).

**Problema real:** un desarrollador sube `.env` por error en un commit y cinco minutos después lo borra con `git rm .env`; el repositorio parece limpio, pero cualquier clon sigue viendo el secreto íntegro en `git show HEAD~1:.env`.

**Modelo mental:** poner secretos en Git o en variables de entorno planas es como escribir el PIN de la bóveda en un post-it pegado a la puerta: aunque lo rompas después, quien sacó foto ya lo tiene. Un gestor de secretos entrega la credencial bajo demanda solo a identidades autorizadas y registra cada acceso.

#### Conceptos clave
- **Secreto en runtime:** credencial inyectada dinámicamente desde un gestor cifrado al iniciar o ejecutar la aplicación, nunca commiteada al repositorio.
- **Historial inmutable de Git:** cadena de commits que conserva blobs eliminados hasta reescribir historia y rotar las credenciales expuestas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** necesitas cifrar archivos grandes de respaldo o adjuntos en la nube, pero las APIs simétricas de KMS solo aceptan payloads pequeños de hasta 4 KB directamente por red.

**Modelo mental:** KMS resguarda una llave maestra (`KEK`) dentro de módulos hardware; para archivos pesados pides una clave temporal de datos (`DEK`), cifras el archivo localmente con AES-GCM y guardas esa clave de datos encriptada al lado del respaldo.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    A["Clave maestra (KMS, nunca sale del servicio)"] -->|cifra| B["Clave de datos (efímera, cifra los datos reales localmente)"]
    B -->|cifra| C["Datos reales (volumen grande, cifrado localmente con la clave de datos)"]
```

1. **Jerarquía de dos llaves (*envelope encryption*):** La clave maestra vive custodiada dentro de KMS y jamás abandona el servicio; su trabajo es generar y cifrar una clave de datos efímera mucho más pequeña.
2. **Cifrado local de gran volumen:** Tu aplicación usa la clave de datos en texto plano para cifrar localmente archivos o registros pesados a máxima velocidad y luego borra esa clave de la memoria.
3. **Almacenamiento seguro y descifrado:** Guardas juntos los datos cifrados y la clave de datos cifrada por KMS; para leer después, pides a KMS descifrar únicamente la pequeña clave de datos sin enviar nunca gigabytes por red.

#### Conceptos clave
- **Envelope encryption (KMS):** cifrar datos pesados con una clave efímera local y proteger únicamente esa clave de datos bajo una clave KMS maestra.
- **KMS Alias:** puntero legible (`alias/rutaflow-backup`) que permite rotar o cambiar la clave subyacente sin modificar scripts ni código.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Problema real:** el equipo guarda URLs de entorno, timeouts y claves sensibles mezclados en un solo gestor sin rotación ni mínimo privilegio, disparando costos de Secrets Manager y bloqueando despliegues ante cambios de configuración simple.

**Modelo mental:** SSM Parameter Store es una alacena jerárquica para parámetros de configuración (con opción cifrada KMS para secretos sin rotación automática); Secrets Manager es una caja fuerte con rotación programada automática para credenciales críticas de bases de datos y APIs.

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

#### Conceptos clave
- **Secrets Manager:** almacén cifrado con rotación automática programada y auditoría por secreto.
- **SSM Parameter Store (`SecureString` / `String`):** jerarquía de configuración por ruta (`/entorno/servicio/clave`) sin rotación integrada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Trampa común:** olvidar añadir la cláusula `kms:Decrypt` cuando el rol solo lee `SecureString` cifrado con CMK o cuando un secreto de Secrets Manager utiliza una llave personalizada.

#### Ejercicio verificable 3
Crea un parámetro no sensible (`/rutaflow/timeout-ms = 2500`) en SSM Parameter Store y un secreto cifrado (`/rutaflow/webhook-signing-key`) en Secrets Manager; verifica que ambos comandos de lectura devuelven el valor esperado y explica qué permisos IAM requiere el rol de ejecución.

**Respuesta esperada:** ssm:GetParameter, secretsmanager:GetSecretValue y kms:Decrypt

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Secrets Manager y por qué no usar variables de entorno hardcodeadas**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucket de almacenamiento o base de datos se crea con acceso público (`0.0.0.0/0`) durante pruebas y nunca se restringe a la subred privada.

#### Procedimiento recomendado antes de programar (Secretos y configuración: Secrets Manager, Key Vault y Secret Manager)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Secretos y configuración: Secrets Manager, Key Vault y Secret Manager** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/cloud/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/cloud/4).
