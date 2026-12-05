# Módulo 28: Transferencia de archivos gestionada con Transfer Family

> **De dónde venimos:** En el [Módulo 27: Config, AppConfig y Backup](/curso/cloud/27) cerraste *Una configuración desplegada y leída dinámicamente con AppConfig, y un plan de respaldo funcionando con un punto de recuperación real para una tabla DynamoDB*. Ahora abres `~/labs/cloud/m28` dentro del proyecto **Cloud local multi-nube** para dar el siguiente paso lógico: **Transferencia de archivos gestionada con Transfer Family**.

## Aprende construyendo

### Tema 1: Qué resuelve Transfer Family · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: crear un servidor SFTP gestionado en AWS Transfer Family para que un socio logístico externo deposite manifiestos hacia S3 sin operar servidores SSH propios ni exponer credenciales de bucket. Prerrequisitos: Módulo 2 completo.

> **Problema real:** Socios logísticos, bancos y ERPs legacy suelen intercambiar archivos exclusivamente por SFTP y no soportan APIs REST de S3 ni firma SigV4; operar instancias EC2 con OpenSSH, sincronización `s3fs`, parches de seguridad y alta disponibilidad genera un punto único de fallo y deuda operativa constante.

> **Modelo mental:** AWS Transfer Family actúa como una **puerta de protocolo gestionada** (SFTP, FTPS, FTP, AS2) sobre almacenamiento nativo en S3 o EFS: el socio usa un cliente SFTP estándar, mientras el servicio autentica su identidad y traduce lecturas/escrituras de archivos a operaciones S3 usando un rol IAM dedicado.

#### Glosario del tema
- **`ServerId`:** Identificador único generado por Transfer Family (formato `s-...`) al aprovisionar un servidor gestionado.
- **Protocolo SFTP gestionado:** Servidor SSH File Transfer Protocol administrado por AWS sin máquinas EC2 visibles ni mantenimiento de sistema operativo.
- **`EndpointType` (`PUBLIC` / `VPC`):** Define si el servidor expone un endpoint público en Internet o queda restringido dentro de subredes de una VPC.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube** · Carpeta `~/labs/cloud/m28` · Archivo/entorno `src/labs/modulo-30/tema-1-por-que-transfer-family.sh` · Estado previo: arrancas limpio en `~/labs/cloud/m28` tras completar la preparación inicial del capítulo · Ejecución: `aws s3 mb s3://demo-intercambio-socios`.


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

> **Problema real:** Compartir una sola cuenta SFTP entre distintos socios impide auditar qué tercero subió cada manifiesto o aislar sus carpetas en S3; además, intentar destruir infraestructura mientras un servidor sigue `ONLINE` provoca errores en despliegues y scripts de limpieza.

> **Modelo mental:** Cada servidor Transfer Family se localiza por `ServerId` o etiqueta `Name`, sigue un ciclo de vida explícito (`ONLINE ↔ OFFLINE`), y cada usuario creado en él asocia un `UserName`, un `HomeDirectory` en S3 y un rol IAM (`--role`) que acota los permisos efectivos de ese socio.

#### Glosario del tema
- **`HomeDirectory`:** Ruta base dentro de S3 (`/bucket/carpeta`) en la que queda enjaulado el usuario al conectarse por SFTP.
- **Ciclo de vida (`ONLINE` / `OFFLINE`):** Estados operativos controlados con `start-server` y `stop-server` que gobiernan disponibilidad y operaciones permitidas como el borrado.
- **Rol IAM de usuario Transfer:** Rol asumido por el servicio cuando ese usuario específico lee o escribe objetos en el bucket S3 destino.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube** · Carpeta `~/labs/cloud/m28` · Archivo/entorno `src/labs/modulo-30/tema-2-ciclo-de-vida.sh` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/cloud/m28` · Ejecución: `SERVER_ID=$(aws transfer create-server --protocols SFTP --endpoint-type PUBLIC \`.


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

> **Problema real:** Entregar contraseñas SFTP estáticas por correo a proveedores externos facilita filtraciones, reutilización de credenciales y rotación traumática cada vez que cambia el equipo técnico del socio.

> **Modelo mental:** Transfer Family implementa autenticación asimétrica por clave pública SSH gestionada por usuario: el socio conserva su **clave privada** de forma exclusiva y entrega únicamente la **clave pública (`.pub`)**, que se registra con `import-ssh-public-key` generando un `SshPublicKeyId` para permitir múltiples claves simultáneas y rotación sin corte de servicio.

#### Glosario del tema
- **Clave pública SSH (`.pub`):** Mitad pública no secreta de un par criptográfico RSA o Ed25519 registrada en el servidor para verificar la firma del cliente.
- **`import-ssh-public-key`:** Operación de Transfer Family que asocia una clave pública a un usuario concreto y devuelve un `SshPublicKeyId`.
- **Rotación sin tiempo muerto:** Capacidad de mantener dos claves públicas activas en un mismo usuario mientras el socio migra de la antigua a la nueva antes de revocar la primera.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube** · Carpeta `~/labs/cloud/m28` · Archivo/entorno `src/labs/modulo-30/tema-3-clave-ssh.sh` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/cloud/m28` · Ejecución: `SERVER_ID=$(aws transfer list-servers --query 'Servers[0].ServerId' --output text)`.


> **Trampa común:** Pasar el archivo de clave **privada** (`/tmp/clave-socio`) en lugar de la clave **pública** (`/tmp/clave-socio.pub`) en `--ssh-public-key-body` (exponiendo el secreto y fallando la validación de formato OpenSSH), o incluir saltos de línea extra que rompan el parsing de la clave pública.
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

> **Problema real:** Dar por sentado que la respuesta exitosa de las APIs de aprovisionamiento en un emulador garantiza también la existencia del socket de red real (como el puerto 22 SFTP) lleva a diseñar pruebas de integración end-to-end que fallan por suposiciones no verificadas de paridad.

> **Modelo mental:** Todo servicio gestionado separa dos planos: el **plano de control/gestión** (APIs REST/CLI para definir servidores, usuarios, roles y claves SSH) y el **plano de datos** (el daemon de red SFTP que acepta conexiones TCP/22 y escribe bytes en S3); la Fase 1 de Transfer Family en Floci cubre el plano de control completo mientras el plano de datos permanece pendiente.

#### Glosario del tema
- **Plano de gestión (*Control Plane*):** Conjunto de APIs administrativas (`create-server`, `create-user`, `import-ssh-public-key`) que modelan configuración y estado del servicio.
- **Plano de datos (*Data Plane*):** Capa de ejecución y red que recibe conexiones reales de clientes (sesiones SFTP sobre TCP/22) y transfiere archivos hacia el almacenamiento.
- **Límite documentado de paridad:** Frontera explícita entre capacidades ya emuladas en Floci y funciones aún no implementadas que deben validarse en AWS real o contenedores auxiliares.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cloud local multi-nube** · Carpeta `~/labs/cloud/m28` · Archivo/entorno `src/labs/modulo-30/tema-4-limites-fase-1.sh` · Estado previo: continúas sobre el trabajo verificado en el **Tema 3** dentro de `~/labs/cloud/m28` · Ejecución: `SERVER_ID=$(aws transfer list-servers --query 'Servers[0].ServerId' --output text)`.


> **Trampa común:** Configurar pipelines automatizados esperando que `sftp -i /tmp/clave-socio socio-logistico@localhost` complete una transferencia de archivos contra Floci Fase 1, en lugar de usar Floci para validar IaC/gestión de usuarios y probar la transferencia SFTP real contra un servidor OpenSSH de pruebas o AWS Transfer Family.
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

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Un servidor Transfer Family con un usuario, una clave SSH importada, y el ciclo de vida ONLINE/OFFLINE verificado* en `~/labs/cloud/m28`. En el [Módulo 29: Azure y GCP](/curso/cloud/29) tomarás exactamente esta base para construir **Azure y GCP con Floci**.
