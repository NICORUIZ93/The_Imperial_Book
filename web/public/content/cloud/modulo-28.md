# Módulo 28: Transferencia de archivos gestionada con Transfer Family

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Transferencia de archivos gestionada con Transfer Family**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué resuelve Transfer Family**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Transferencia de archivos gestionada con Transfer Family**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Transferencia de archivos gestionada con Transfer Family**.

**Ficha conceptual (las 5 preguntas clave para Transferencia de archivos gestionada con Transfer Family):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Transferencia de archivos gestionada con Transfer Family** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Transferencia de archivos gestionada con Transfer Family** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Transferencia de archivos gestionada con Transfer Family** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Transferencia de archivos gestionada con Transfer Family**. |


### Tema 1: Qué resuelve Transfer Family · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: crear un servidor SFTP gestionado en AWS Transfer Family para que un socio logístico externo deposite manifiestos hacia S3 sin operar servidores SSH propios ni exponer credenciales de bucket. Prerrequisitos: Módulo 2 completo.

**Problema real:** Socios logísticos, bancos y ERPs legacy suelen intercambiar archivos exclusivamente por SFTP y no soportan APIs REST de S3 ni firma SigV4; operar instancias EC2 con OpenSSH, sincronización `s3fs`, parches de seguridad y alta disponibilidad genera un punto único de fallo y deuda operativa constante.

**Modelo mental:** AWS Transfer Family actúa como una **puerta de protocolo gestionada** (SFTP, FTPS, FTP, AS2) sobre almacenamiento nativo en S3 o EFS: el socio usa un cliente SFTP estándar, mientras el servicio autentica su identidad y traduce lecturas/escrituras de archivos a operaciones S3 usando un rol IAM dedicado.

#### Conceptos clave
- **`ServerId`:** Identificador único generado por Transfer Family (formato `s-...`) al aprovisionar un servidor gestionado.
- **Protocolo SFTP gestionado:** Servidor SSH File Transfer Protocol administrado por AWS sin máquinas EC2 visibles ni mantenimiento de sistema operativo.
- **`EndpointType` (`PUBLIC` / `VPC`):** Define si el servidor expone un endpoint público en Internet o queda restringido dentro de subredes de una VPC.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Dejar servidores de Transfer Family en estado `ONLINE` tras terminar pruebas en AWS real (AWS factura por hora cada protocolo habilitado aunque no transfiera archivos), o buscar un parámetro `--server-name` en `create-server` que la API no posee.
```bash
# archivo: src/labs/modulo-30/tema-1-por-que-transfer-family.sh — ejecutar con: bash tema-1-por-que-transfer-family.sh
aws s3 mb s3://demo-intercambio-socios
aws transfer create-server --protocols SFTP --endpoint-type PUBLIC \
  --query 'ServerId' --output text
```

```bash
aws s3 mb s3://demo-intercambio-socios
aws transfer create-server --protocols SFTP --endpoint-type PUBLIC --query 'ServerId' --output text
```

#### Ejercicio verificable 1
Lista los servidores Transfer Family creados y consulta sus metadatos completos con `describe-server` para comprobar el `ServerId`, `State`, `Protocols` y `EndpointType`.

```bash
SERVER_ID=$(aws transfer list-servers --query 'Servers[0].ServerId' --output text)
aws transfer describe-server --server-id "$SERVER_ID" \
  --query 'Server.{Id:ServerId,Estado:State,Protocolos:Protocols,Endpoint:EndpointType}'
```

**Respuesta esperada:** `describe-server` devuelve un objeto JSON con `Id` (prefijo `s-...`), `Estado: "ONLINE"`, `Protocolos: ["SFTP"]` y `Endpoint: "PUBLIC"`.

</details>

### Tema 2: Ciclo de vida del servidor y modelo de usuarios · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: administrar el ciclo de vida de un servidor etiquetado (`demo-transfer`), dar de alta al usuario `socio-logistico` con su directorio S3 restringido y comprobar las transiciones de estado al detener el servidor. Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Compartir una sola cuenta SFTP entre distintos socios impide auditar qué tercero subió cada manifiesto o aislar sus carpetas en S3; además, intentar destruir infraestructura mientras un servidor sigue `ONLINE` provoca errores en despliegues y scripts de limpieza.

**Modelo mental:** Cada servidor Transfer Family se localiza por `ServerId` o etiqueta `Name`, sigue un ciclo de vida explícito (`ONLINE ↔ OFFLINE`), y cada usuario creado en él asocia un `UserName`, un `HomeDirectory` en S3 y un rol IAM (`--role`) que acota los permisos efectivos de ese socio.

#### Conceptos clave
- **`HomeDirectory`:** Ruta base dentro de S3 (`/bucket/carpeta`) en la que queda enjaulado el usuario al conectarse por SFTP.
- **Ciclo de vida (`ONLINE` / `OFFLINE`):** Estados operativos controlados con `start-server` y `stop-server` que gobiernan disponibilidad y operaciones permitidas como el borrado.
- **Rol IAM de usuario Transfer:** Rol asumido por el servicio cuando ese usuario específico lee o escribe objetos en el bucket S3 destino.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Intentar ejecutar `delete-server` sobre un servidor en estado `ONLINE` o antes de detenerlo (o dejar usuarios huérfanos en flujos estrictos), u olvidar etiquetar el servidor con `--tags Key=Name,Value=demo-transfer` y luego no poder distinguir múltiples `ServerId` generados en pruebas sucesivas.
```bash
# archivo: src/labs/modulo-30/tema-2-ciclo-de-vida.sh — ejecutar con: bash tema-2-ciclo-de-vida.sh
# Etiqueta el servidor: Transfer Family no tiene un campo "nombre", así que
# la etiqueta Name es lo que te permite volver a encontrarlo en otro tema.
SERVER_ID=$(aws transfer create-server --protocols SFTP --endpoint-type PUBLIC \
  --tags Key=Name,Value=demo-transfer --query 'ServerId' --output text)
aws transfer create-user --server-id "$SERVER_ID" --user-name socio-logistico \
  --role arn:aws:iam::000000000000:role/transfer-role --home-directory /uploads
aws transfer stop-server --server-id "$SERVER_ID"
aws transfer describe-server --server-id "$SERVER_ID" --query 'Server.State'
```

```bash
SERVER_ID=$(aws transfer create-server --protocols SFTP --endpoint-type PUBLIC \
  --tags Key=Name,Value=demo-transfer --query 'ServerId' --output text)
aws transfer create-user --server-id "$SERVER_ID" --user-name socio-logistico \
  --role arn:aws:iam::000000000000:role/transfer-role --home-directory /uploads
aws transfer stop-server --server-id "$SERVER_ID"
aws transfer describe-server --server-id "$SERVER_ID" --query 'Server.State'
```

#### Ejercicio verificable 2
Lista los usuarios registrados en el servidor `SERVER_ID`, comprueba que su estado pasó a `OFFLINE` tras `stop-server`, y reactívalo con `start-server` verificando nuevamente su estado.

```bash
aws transfer list-users --server-id "$SERVER_ID" --query 'Users[].{Usuario:UserName,Directorio:HomeDirectory}'
aws transfer start-server --server-id "$SERVER_ID"
aws transfer describe-server --server-id "$SERVER_ID" --query 'Server.State' --output text
```

**Respuesta esperada:** `list-users` muestra `Usuario: "socio-logistico"` con `Directorio: "/uploads"`, y tras `start-server` la consulta `describe-server` vuelve a reportar `ONLINE` (o estado de arranque activo).

</details>

### Tema 3: Claves públicas SSH y autenticación de usuarios · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: generar un par de claves SSH, importar la clave pública real al usuario `socio-logistico` (Tema 2) y verificar su registro para habilitar autenticación sin contraseñas. Prerrequisitos: Tema 2 de este módulo.

**Problema real:** Entregar contraseñas SFTP estáticas por correo a proveedores externos facilita filtraciones, reutilización de credenciales y rotación traumática cada vez que cambia el equipo técnico del socio.

**Modelo mental:** Transfer Family implementa autenticación asimétrica por clave pública SSH gestionada por usuario: el socio conserva su **clave privada** de forma exclusiva y entrega únicamente la **clave pública (`.pub`)**, que se registra con `import-ssh-public-key` generando un `SshPublicKeyId` para permitir múltiples claves simultáneas y rotación sin corte de servicio.

#### Conceptos clave
- **Clave pública SSH (`.pub`):** Mitad pública no secreta de un par criptográfico RSA o Ed25519 registrada en el servidor para verificar la firma del cliente.
- **`import-ssh-public-key`:** Operación de Transfer Family que asocia una clave pública a un usuario concreto y devuelve un `SshPublicKeyId`.
- **Rotación sin tiempo muerto:** Capacidad de mantener dos claves públicas activas en un mismo usuario mientras el socio migra de la antigua a la nueva antes de revocar la primera.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Pasar el archivo de clave **privada** (`/tmp/clave-socio`) en lugar de la clave **pública** (`/tmp/clave-socio.pub`) en `--ssh-public-key-body` (exponiendo el secreto y fallando la validación de formato OpenSSH), o incluir saltos de línea extra que rompan el parsing de la clave pública.

```bash
# archivo: src/labs/modulo-30/tema-3-clave-ssh.sh — ejecutar con: bash tema-3-clave-ssh.sh
# Si tienes varios servidores, filtra por la etiqueta Name=demo-transfer
# con `list-tags-for-resource`; aquí asumimos uno solo para simplificar.
SERVER_ID=$(aws transfer list-servers --query 'Servers[0].ServerId' --output text)
ssh-keygen -t rsa -f /tmp/clave-socio -N "" -q
aws transfer import-ssh-public-key --server-id "$SERVER_ID" --user-name socio-logistico \
  --ssh-public-key-body "$(cat /tmp/clave-socio.pub)"
aws transfer describe-user --server-id "$SERVER_ID" --user-name socio-logistico --query 'User.SshPublicKeys'
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
SERVER_ID=$(aws transfer list-servers --query 'Servers[0].ServerId' --output text)
ssh-keygen -t rsa -f /tmp/clave-socio -N "" -q
aws transfer import-ssh-public-key --server-id "$SERVER_ID" --user-name socio-logistico \
  --ssh-public-key-body "$(cat /tmp/clave-socio.pub)"
aws transfer describe-user --server-id "$SERVER_ID" --user-name socio-logistico --query 'User.SshPublicKeys'
```

#### Ejercicio verificable 3
Inspecciona el usuario `socio-logistico` filtrando su nombre, directorio base y la cantidad y prefijo de sus claves públicas SSH registradas.

```bash
SERVER_ID=$(aws transfer list-servers --query 'Servers[0].ServerId' --output text)
aws transfer describe-user --server-id "$SERVER_ID" --user-name socio-logistico \
  --query 'User.{Usuario:UserName,Directorio:HomeDirectory,TotalClaves:length(SshPublicKeys),Ids:SshPublicKeys[].SshPublicKeyId}'
```

**Respuesta esperada:** La respuesta JSON confirma `Usuario: "socio-logistico"`, `Directorio: "/uploads"`, `TotalClaves: 1` (o mayor si repetiste la importación) y un arreglo `Ids` con al menos un identificador `key-...`.

</details>

### Tema 4: Los límites de la Fase 1 — plano de gestión completo, plano de datos pendiente · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: comprobar en vivo, mediante un intento de conexión SFTP contra `demo-transfer`, dónde termina el plano de gestión implementado en Floci y qué parte corresponde al plano de datos pendiente. Prerrequisitos: Temas 1-3 de este módulo.

**Problema real:** Dar por sentado que la respuesta exitosa de las APIs de aprovisionamiento en un emulador garantiza también la existencia del socket de red real (como el puerto 22 SFTP) lleva a diseñar pruebas de integración end-to-end que fallan por suposiciones no verificadas de paridad.

**Modelo mental:** Todo servicio gestionado separa dos planos: el **plano de control/gestión** (APIs REST/CLI para definir servidores, usuarios, roles y claves SSH) y el **plano de datos** (el daemon de red SFTP que acepta conexiones TCP/22 y escribe bytes en S3); la Fase 1 de Transfer Family en Floci cubre el plano de control completo mientras el plano de datos permanece pendiente.

#### Conceptos clave
- **Límite documentado de paridad:** Frontera explícita entre capacidades ya emuladas en Floci y funciones aún no implementadas que deben validarse en AWS real o contenedores auxiliares.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Configurar pipelines automatizados esperando que `sftp -i /tmp/clave-socio socio-logistico@localhost` complete una transferencia de archivos contra Floci Fase 1, en lugar de usar Floci para validar IaC/gestión de usuarios y probar la transferencia SFTP real contra un servidor OpenSSH de pruebas o AWS Transfer Family.

```bash
# archivo: src/labs/modulo-30/tema-4-limites-fase-1.sh — ejecutar con: bash tema-4-limites-fase-1.sh
SERVER_ID=$(aws transfer list-servers --query 'Servers[0].ServerId' --output text)
aws transfer describe-server --server-id "$SERVER_ID" --query 'Server.{Estado:State,Protocolos:Protocols}'
sftp -i /tmp/clave-socio socio-logistico@localhost 2>&1 | head -3 || true
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
SERVER_ID=$(aws transfer list-servers --query 'Servers[0].ServerId' --output text)
aws transfer describe-server --server-id "$SERVER_ID" --query 'Server.{Estado:State,Protocolos:Protocols}'
```

#### Ejercicio verificable 4
Ejecuta una comprobación combinada que consulte el estado del servidor en el plano de gestión y pruebe una conexión SSH/SFTP con timeout de 2 segundos hacia `localhost` para evidenciar la frontera entre ambos planos.

```bash
SERVER_ID=$(aws transfer list-servers --query 'Servers[0].ServerId' --output text)
aws transfer describe-server --server-id "$SERVER_ID" --query 'Server.{Id:ServerId,Estado:State,Protocolos:Protocols}'
sftp -o ConnectTimeout=2 -o BatchMode=yes -i /tmp/clave-socio socio-logistico@localhost 2>&1 || echo "Plano de datos SFTP no expuesto en Fase 1"
```

**Respuesta esperada:** `describe-server` responde correctamente desde el plano de gestión con `"Estado": "ONLINE"` y `"Protocolos": ["SFTP"]`, mientras que el cliente `sftp` falla al conectar al puerto 22 local y dispara el mensaje de confirmación del límite de Fase 1.

</details>

#### Laboratorio 30.1 — Alta de usuario SFTP con clave pública SSH y carpeta restringida

Crea el usuario en AWS Transfer Family restringido a su directorio S3 (`HomeDirectory`) y adjunta únicamente la clave pública SSH (nunca la privada):

```bash
aws transfer create-user --server-id "$SERVER_ID" \
  --user-name socio-logistica \
  --role arn:aws:iam::000000000000:role/transfer-s3-socio \
  --home-directory /rutaflow-intercambio/socio-logistica \
  --ssh-public-key-body "$(cat ~/.ssh/id_ed25519.pub)"
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué resuelve Transfer Family**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Transferencia de archivos gestionada con Transfer Family** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se otorga permiso `AdministratorAccess` (`*:*`) a una función o instancia cuando solo necesitaba leer un bucket concreto (violando mínimo privilegio).

#### Procedimiento recomendado antes de programar (Transferencia de archivos gestionada con Transfer Family)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Transferencia de archivos gestionada con Transfer Family** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Transferencia de archivos gestionada con Transfer Family** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Transferencia de archivos gestionada con Transfer Family** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Transferencia de archivos gestionada con Transfer Family** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Transferencia de archivos gestionada con Transfer Family** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Transferencia de archivos gestionada con Transfer Family** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 27](/curso/cloud/27) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 29](/curso/cloud/29).
