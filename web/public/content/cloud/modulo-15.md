# Módulo 15: Caché en memoria con ElastiCache

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Caché en memoria con ElastiCache**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Qué resuelve un caché en memoria — y cuándo no ayuda**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Caché en memoria con ElastiCache**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Caché en memoria con ElastiCache**.

**Ficha conceptual (las 5 preguntas clave para Caché en memoria con ElastiCache):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Caché en memoria con ElastiCache** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Caché en memoria con ElastiCache** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Caché en memoria con ElastiCache** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Caché en memoria con ElastiCache**. |


### Tema 1: Qué resuelve un caché en memoria — y cuándo no ayuda · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Evaluar cuándo un caché en memoria reduce latencia y carga en base de datos frente a escenarios donde introduce datos obsoletos o complejidad innecesaria.
- Implementar el patrón *cache-aside* (`GET` → miss → `SET` con expiración `EX`) usando `redis-cli` contra el endpoint de ElastiCache.
- Elegir TTLs cortos coherentes con la frescura requerida por el dominio (por ejemplo, 10 s para posición GPS de repartidores frente a 60 s para perfiles).

Prerrequisitos: Módulo 17 completo.

**Problema real:** Un equipo cachea las tarifas y el estado de entrega sin TTL (`EX`) ni invalidación al actualizar la base de datos; cuando un pedido se cancela o cambia de tarifa, el panel sigue mostrando el estado antiguo durante horas y dispara reclamos de clientes.

**Modelo mental:** Un caché en memoria es una copia rápida, volátil y temporal delante de la fuente de verdad: solo rinde beneficio cuando un dato se lee muchas más veces de las que cambia y puedes tolerar un desfase acotado por su TTL.

#### Conceptos clave
- **Cache-aside (Lazy Loading):** Patrón donde la aplicación consulta primero el caché; ante un *miss*, lee de la fuente autoritativa y escribe el resultado en caché con un TTL.
- **TTL (`EX`):** Tiempo de vida en segundos tras el cual una clave expira automáticamente en memoria, acotando la obsolescencia de los datos.
- **Cache hit vs cache miss:** Acierto cuando la clave existe vigente en memoria (respuesta en submilisegundos) frente a fallo que obliga a consultar la base de datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-23/tema-1-cache-aside.sh — ejecutar con: bash tema-1-cache-aside.sh
PUERTO=$(aws elasticache describe-replication-groups --replication-group-id demo-cache \
  --query 'ReplicationGroups[0].NodeGroups[0].PrimaryEndpoint.Port' --output text)
redis-cli -h localhost -p "$PUERTO" get usuario:1 || \
  redis-cli -h localhost -p "$PUERTO" set usuario:1 '{"nombre":"Ana"}' EX 60
redis-cli -h localhost -p "$PUERTO" get usuario:1
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
PUERTO=$(aws elasticache describe-replication-groups --replication-group-id demo-cache \
  --query 'ReplicationGroups[0].NodeGroups[0].PrimaryEndpoint.Port' --output text)
redis-cli -h localhost -p "$PUERTO" get posicion:c-891 || \
  redis-cli -h localhost -p "$PUERTO" set posicion:c-891 '{"lat":4.6097,"lon":-74.0817}' EX 10
redis-cli -h localhost -p "$PUERTO" get posicion:c-891
```

> **Trampa común:** Guardar claves en Redis/Valkey sin especificar `EX` (TTL) asumiendo que se limpiarán solas, o tratar el caché como almacenamiento principal de datos que no pueden perderse si el nodo se reinicia.

#### Ejercicio verificable 1

En el panel de seguimiento de RutaFlow, ¿por qué `posicion:c-891` usa `EX 10` mientras `usuario:1` usa `EX 60`, y qué pasaría si omitieras el `EX` al cachear posiciones GPS?

**Respuesta esperada:** La posición de un repartidor cambia constantemente y tolera pocos segundos de desfase (`EX 10`), mientras que el perfil de un usuario cambia muy rara vez (`EX 60`). Sin `EX`, la memoria acumularía claves obsoletas indefinidamente y el mapa podría mostrar ubicaciones desactualizadas de repartidores que ya terminaron turno.

</details>

### Tema 2: Arquitectura de ElastiCache en Floci — contenedores reales, no simulación · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear el grupo de replicación `demo-cache` con `aws elasticache create-replication-group`.
- Confirmar mediante `docker ps` que Floci lanza un contenedor real `valkey/valkey:8` accesible por protocolo RESP nativo.
- Distinguir qué comportamientos de Redis/Valkey se validan con fidelidad total en local frente a latencia de red multi-AZ en AWS real.

Prerrequisitos: Tema 1 de este módulo.

**Problema real:** Un equipo desarrolla contra un mock en memoria de Redis que no implementa correctamente expiraciones ni comandos atómicos como `SET NX EX`; las pruebas unitarias pasan, pero en producción los locks distribuidos fallan y procesan pedidos duplicados.

**Modelo mental:** En Floci, ElastiCache no imita el protocolo Redis en código: aprovisiona un contenedor Docker real de Valkey (`valkey/valkey:8`) y abre un proxy TCP hacia él, de modo que `redis-cli` y cualquier SDK hablan RESP genuino contra el mismo motor de producción.

#### LA ANALOGÍA
Valkey es un almacén en memoria real; el proxy TCP de Floci conecta tu cliente Redis normal con ese mismo servidor, sin ninguna traducción intermedia.

**Conceptos clave:** contenedor Valkey/Redis real, proxy TCP, `CreateReplicationGroup`.

A diferencia de servicios donde Floci simula el comportamiento en proceso, ElastiCache gestiona contenedores Docker reales de Valkey (el fork open-source de Redis) y expone conexiones proxy TCP hacia ellos: cuando llamas a `CreateReplicationGroup`, Floci realmente lanza un contenedor `valkey/valkey:8` y lo conecta a un puerto del host dentro del rango configurado (por defecto 6379–6399, el mismo rango de puertos que usa Redis por convención). El resultado es que cualquier cliente Redis estándar —`redis-cli`, la librería de Redis en tu lenguaje favorito— funciona sin ninguna adaptación especial, porque estás hablando el protocolo RESP real contra un servidor Redis/Valkey real.

Esto tiene una implicación práctica directa: todo lo que sabes sobre comandos de Redis (`SET`, `GET`, `EXPIRE`, `INCR`, estructuras de datos como listas o hashes) funciona exactamente igual aquí que contra un ElastiCache real en AWS, porque el motor subyacente es el mismo software, solo que corriendo en tu máquina en vez de en la infraestructura de AWS.

**Analogía:** ElastiCache en Floci es como practicar con el mismo modelo de instrumento musical que usarás en el concierto real, solo que ensayando en tu casa en vez de en la sala de conciertos: la técnica que desarrollas se transfiere directamente.

**¿Por qué es importante?** Que el motor sea real —no una reimplementación aproximada del protocolo Redis— es lo que garantiza que comandos avanzados, estructuras de datos complejas y comportamientos de expiración se comporten exactamente igual que en producción, sin sorpresas al migrar.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-23/tema-2-contenedor-real.sh — ejecutar con: bash tema-2-contenedor-real.sh
aws elasticache create-replication-group \
  --replication-group-id demo-cache --replication-group-description "Cache del proyecto"
docker ps | grep valkey
```

`--replication-group-description` es la bandera que agrega solo una etiqueta legible para identificar el propósito de este grupo (no afecta su comportamiento).

**Resultado esperado:** `docker ps` muestra un contenedor real `valkey/valkey:8` corriendo — la prueba de que `CreateReplicationGroup` no es un registro simulado, sino un servidor Redis/Valkey real que puedes inspeccionar con las mismas herramientas de Docker que usaste en el Módulo 21.

**Modifica esto:** conéctate con `docker exec -it <container-id> valkey-cli info server` y busca el campo `redis_version` — confirma que es el motor real, no una reimplementación del protocolo.

**Cuándo no usarlo:** no asumas que el rendimiento medido aquí (un solo contenedor en tu laptop) predice la latencia de un ElastiCache real con réplicas distribuidas geográficamente; para eso necesitas medir contra AWS real.

**Cómo crece tu proyecto:** `demo-cache` es el clúster que usará el resto del track para cachear consultas repetidas del panel de seguimiento.

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Conecta el cliente de caché del proyecto al servicio local y verifica escritura, lectura y expiración. Reinicia el contenedor y registra qué persiste realmente en la configuración usada.

#### Conceptos clave
- **Valkey:** Motor de almacenamiento en memoria open-source compatible con el protocolo Redis (RESP) que Floci ejecuta en contenedores `valkey/valkey:8`.
- **Protocolo RESP (REdis Serialization Protocol):** Protocolo binario/texto sobre TCP que utilizan `redis-cli` y los clientes estándar para comunicarse con Redis y Valkey.
- **Replication Group:** Recurso de ElastiCache que agrupa uno o más nodos de caché bajo un endpoint primario gestionado por la API de AWS.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-23/tema-2-contenedor-real.sh — ejecutar con: bash tema-2-contenedor-real.sh
aws elasticache create-replication-group \
  --replication-group-id demo-cache --replication-group-description "Cache del proyecto"
docker ps | grep valkey
```

```bash
aws elasticache create-replication-group --replication-group-id demo-cache --replication-group-description "Cache del proyecto"
docker ps | grep valkey
```

> **Trampa común:** Asumir que los tiempos de respuesta medidos contra un contenedor Valkey local (sin saltos de red ni replicación multi-AZ) representan la latencia de producción, o olvidar que sin persistencia configurada un reinicio del contenedor vacía las claves en memoria.

#### Ejercicio verificable 2

¿Cómo compruebas de forma inequívoca que `demo-cache` en Floci corre un servidor Valkey real y no una emulación parcial del protocolo?

**Respuesta esperada:** Verificando con `docker ps | grep valkey` que existe un contenedor `valkey/valkey:8` activo y ejecutando `docker exec -it <container-id> valkey-cli info server` para inspeccionar `redis_version` y los metadatos del motor real.

</details>

### Tema 3: Creación de clústeres y conexión con clientes estándar · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Consultar dinámicamente el puerto asignado a `demo-cache` con `describe-replication-groups` (`PrimaryEndpoint.Port`).
- Verificar conectividad real extremo a extremo usando `redis-cli -h localhost -p "$PUERTO" ping`.
- Explicar el ciclo de vida de puertos y datos en memoria al crear y eliminar clústeres con `DeleteReplicationGroup`.

Prerrequisitos: Tema 2 de este módulo.

**Problema real:** Un microservicio hardcodea `localhost:6379` en su configuración de pruebas; cuando el pipeline levanta dos clústeres de caché en paralelo, el segundo recibe el puerto `6380` y las pruebas escriben silenciosamente contra el clúster del primer servicio contaminando sus datos.

**Modelo mental:** Cada clúster recibe un endpoint dinámico asignado por el plano de control; tu aplicación nunca debe adivinar el puerto `6379`, sino descubrir `PrimaryEndpoint.Address` y `PrimaryEndpoint.Port` desde `DescribeReplicationGroups` o inyectarlos por configuración.

#### LA ANALOGÍA
Crear el clúster instala la flota; `describe-replication-groups` es preguntarle a recepción "¿en qué habitación me hospedé?" en vez de asumir que siempre es la misma.

**Conceptos clave:** `CreateReplicationGroup`, `DescribeReplicationGroups`, puerto de conexión dinámico.

Crear un clúster es una sola llamada: `CreateReplicationGroup` con un identificador y una descripción arranca el contenedor Valkey correspondiente. El puerto real de conexión no lo eliges tú directamente: se lo pides a Floci con `DescribeReplicationGroups`, que devuelve el `PrimaryEndpoint.Port` asignado dentro del rango configurado — el mismo patrón de "no asumas el puerto, pregúntalo" que ya viste con otros servicios de Floci respaldados por contenedores reales, como Neptune o RDS. Una vez que tienes el puerto, te conectas con cualquier cliente Redis estándar apuntando a `localhost:<puerto>`.

Eliminar el clúster (`DeleteReplicationGroup`) detiene y elimina el contenedor Docker subyacente, liberando el puerto para futuros clústeres. Como con cualquier caché, recuerda que los datos en modo memoria desaparecen al eliminar el clúster — si necesitas persistencia entre reinicios, ese es un caso de uso distinto (bases de datos) más que de caché.

**Analogía:** pedir el puerto de conexión con `DescribeReplicationGroups` es como preguntar en recepción "¿en qué habitación me hospedé?" en vez de asumir que siempre es la misma: cada clúster nuevo puede terminar en un número de puerto distinto dentro del rango disponible.

**¿Por qué es importante?** Este patrón de "no hardcodees el puerto, consúltalo" es exactamente el que necesitas para escribir código de aplicación robusto que no se rompa si en algún momento cambia la configuración de rango de puertos de tu entorno de Floci.

**Cuándo no usarlo:** no hardcodees `6379` en tu aplicación pensando que siempre será ese puerto; en Floci, con varios clústeres activos, ya viste que no lo es.

#### Conceptos clave
- **`PrimaryEndpoint.Port`:** Puerto TCP asignado dinámicamente al nodo primario de un grupo de replicación (en Floci dentro del rango `6379–6399`).
- **Descubrimiento de endpoints:** Práctica de consultar el host y puerto desde la API del servicio (`DescribeReplicationGroups`) en lugar de fijarlos en el código fuente.
- **`DeleteReplicationGroup`:** Operación que detiene y elimina el contenedor Valkey subyacente, descartando los datos en memoria y liberando el puerto asignado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
PUERTO=$(aws elasticache describe-replication-groups --replication-group-id demo-cache \
  --query 'ReplicationGroups[0].NodeGroups[0].PrimaryEndpoint.Port' --output text)
redis-cli -h localhost -p "$PUERTO" ping
```

```bash
# archivo: src/labs/modulo-23/tema-3-puerto-dinamico.sh — ejecutar con: bash tema-3-puerto-dinamico.sh
PUERTO=$(aws elasticache describe-replication-groups --replication-group-id demo-cache \
  --query 'ReplicationGroups[0].NodeGroups[0].PrimaryEndpoint.Port' --output text)
redis-cli -h localhost -p "$PUERTO" ping
```

**Trampa común:** Dejar la variable `PUERTO` vacía cuando `demo-cache` aún no fue creado (o tiene otro nombre), haciendo que `redis-cli -p ""` falle con un error de argumento poco evidente en vez de validar que `PUERTO` sea un número válido.

#### Ejercicio verificable 3

¿Qué salida esperas de `redis-cli -h localhost -p "$PUERTO" ping` cuando `demo-cache` está sano, y qué ocurre con las claves almacenadas y con ese puerto si ejecutas `delete-replication-group`?

**Respuesta esperada:** `redis-cli ... ping` responde `PONG`, confirmando conectividad RESP real. Al ejecutar `delete-replication-group`, el contenedor Valkey se detiene y elimina, todos los datos en memoria desaparecen y el puerto queda libre para futuros clústeres.

</details>

### Tema 4: Autenticación IAM para el plano de datos de ElastiCache · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear usuarios de ElastiCache con autenticación habilitada (`--no-no-password-required`) y cadenas RBAC (`--access-string`) de mínimo privilegio.
- Limitar el alcance de un usuario como `lector-posiciones` únicamente a lecturas (`+get`) sobre el prefijo `~posicion:*`.
- Distinguir entre permisos del plano de control IAM (crear o describir clústeres) y autorización del plano de datos con tokens temporales IAM.

Prerrequisitos: Tema 3 de este módulo, Módulo 7.

**Problema real:** Un servicio de solo lectura comparte la contraseña maestra global de Redis (`AUTH`) con todo el clúster; un bug en un script de limpieza ejecuta `FLUSHALL` usando esa misma credencial y vacía la caché de sesiones y tarifas de toda la plataforma.

**Modelo mental:** En ElastiCache con RBAC e IAM, la identidad temporal reemplaza la contraseña fija y la `access-string` actúa como una política granular en el motor: define con precisión qué prefijos de claves (`~posicion:*`) y qué comandos (`+get`) puede ejecutar cada servicio.

#### LA ANALOGÍA
La cadena de acceso (access string) es un pase firmado con permisos y vencimiento: dice exactamente qué claves y comandos puede usar quien lo porta, nada más.

**Conceptos clave:** usuario ElastiCache, cadena de acceso (access string), `ValidateIamAuthToken`.

`--user-id` es el identificador interno del usuario; `--user-name` es el nombre con el que se conecta (pueden diferir, pero acá coinciden); `--access-string` es esa cadena RBAC de Redis que define qué claves y comandos puede tocar; `--no-no-password-required` es la bandera que, con la doble negación de su propio nombre, hace que este usuario SÍ necesite autenticarse — la bandera contraria, `--no-password-required`, crearía un usuario sin ninguna verificación.

ElastiCache moderno soporta autenticación basada en IAM, no solo contraseñas estáticas: creas un usuario con `CreateUser`, especificando una cadena de acceso al estilo RBAC de Redis (por ejemplo, `"on ~* +@all"` para acceso total a todas las claves y comandos), y luego los clientes generan un token de autenticación IAM temporal en vez de usar una contraseña fija almacenada en configuración. Floci implementa `ValidateIamAuthToken` para verificar esos tokens exactamente con la misma lógica que el ElastiCache real, lo que te permite practicar este patrón de autenticación más seguro —sin secretos de larga duración— sin necesidad de una cuenta AWS real.

Este es el mismo principio de seguridad que ya viste con roles IAM para Lambda o EC2: preferir credenciales temporales derivadas de identidad sobre contraseñas estáticas que alguien podría filtrar accidentalmente en un repositorio de código.

**Analogía:** un usuario ElastiCache con auth IAM es como un guardia de seguridad que en vez de pedirte una llave física que podrías perder o prestar, verifica tu identificación institucional vigente en el momento — mucho más difícil de robar o reutilizar indebidamente.

**¿Por qué es importante?** Adoptar autenticación IAM en vez de contraseñas de Redis hardcodeadas es una de las mejoras de seguridad más directas que puedes aplicar a una arquitectura de caché en producción real.

**Practícalo tú:**

```bash

# archivo: src/labs/modulo-23/tema-4-usuario-iam.sh — ejecutar con: bash tema-4-usuario-iam.sh
aws elasticache create-user --user-id alice --user-name alice --engine redis \
  --access-string "on ~* +@all" --no-no-password-required
aws elasticache describe-users --query "Users[?UserId=='alice']"
```

**Resultado esperado:** `describe-users` muestra a `alice` con `AccessString: "on ~* +@all"` y autenticación IAM habilitada, sin ninguna contraseña estática almacenada.

**Modifica esto:** crea un segundo usuario con una cadena de acceso restringida (`"on ~pedidos:* +get +set"`) y compárala con la de `alice`: ese es el patrón RBAC de Redis limitando qué claves y comandos puede usar cada identidad.

**Cuándo no usarlo:** no mezcles usuarios con contraseña fija y usuarios IAM en el mismo clúster sin una razón clara; complica la auditoría de quién accedió con qué mecanismo.

**Cómo crece tu proyecto:** `alice` representa el servicio que lee y escribe posiciones en caché sin guardar ningún secreto de Redis en su configuración.

---

**Transferencia al proyecto integrador «Cloud local multi-nube»:** Documenta la obtención y renovación de credenciales del cliente de caché. Prueba expiración en un entorno compatible y evita confundir permisos para crear el clúster con autorización para leer sus datos.

#### Conceptos clave
- **Access String (RBAC de Redis):** Regla compacta (como `"on ~posicion:* +get"`) que activa el usuario, restringe los patrones de claves accesibles (`~...`) y lista los comandos permitidos (`+...`).
- **Autenticación IAM en ElastiCache:** Mecanismo que sustituye contraseñas estáticas por tokens firmados temporales vinculados a identidades IAM, validados con `ValidateIamAuthToken`.
- **`--no-no-password-required`:** Bandera de AWS CLI que exige autenticación obligatoria al usuario creado, evitando cuentas abiertas sin credencial.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
# archivo: src/labs/modulo-23/tema-4-usuario-iam.sh — ejecutar con: bash tema-4-usuario-iam.sh
aws elasticache create-user --user-id alice --user-name alice --engine redis \
  --access-string "on ~* +@all" --no-no-password-required
aws elasticache describe-users --query "Users[?UserId=='alice']"
```

```bash
aws elasticache create-user --user-id lector-posiciones --user-name lector-posiciones --engine redis \
  --access-string "on ~posicion:* +get" --no-no-password-required
aws elasticache describe-users --query "Users[?UserId=='lector-posiciones']"
```

**Trampa común:** Confundir `--no-password-required` con `--no-no-password-required` y crear accidentalmente un usuario sin autenticación, o conceder `"on ~* +@all"` a microservicios que solo necesitan leer un prefijo de claves.

#### Ejercicio verificable 4

Compara las cadenas `"on ~* +@all"` (`alice`) y `"on ~posicion:* +get"` (`lector-posiciones`): ¿qué operación puede hacer `alice` que `lector-posiciones` tiene prohibida, y qué ventaja aporta usar tokens IAM en lugar de una contraseña fija en `.env`?

**Respuesta esperada:** `lector-posiciones` solo puede ejecutar `GET` sobre claves que empiecen por `posicion:*`, por lo que no puede escribir (`SET`), borrar (`DEL`) ni leer claves de otros prefijos como `usuario:*`; `alice` tiene acceso total. Usar tokens IAM elimina secretos estáticos de larga duración que podrían filtrarse en repositorios o archivos `.env`.

</details>

#### Laboratorio 23.1 y 23.2 — Cache-aside con Redis/Valkey y acceso IAM sin contraseñas estáticas

Implementa el patrón *cache-aside* (`get` -> miss -> leer DB -> `set` con TTL) y genera un token temporal IAM para autenticarte contra la base de datos o caché en lugar de guardar una contraseña fija en `.env`:

```bash
# 1. Simular cache-aside con Redis CLI
redis-cli SET "tarifa:zona-norte" '{"base":12500}' EX 300
redis-cli TTL "tarifa:zona-norte"

# 2. Solicitar token temporal IAM para RDS / conexión
aws rds generate-db-auth-token --hostname db.rutaflow.internal --port 5432 --username app_rutaflow
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Qué resuelve un caché en memoria — y cuándo no ayuda**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Caché en memoria con ElastiCache** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucket de almacenamiento o base de datos se crea con acceso público (`0.0.0.0/0`) durante pruebas y nunca se restringe a la subred privada.

#### Procedimiento recomendado antes de programar (Caché en memoria con ElastiCache)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Caché en memoria con ElastiCache** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Caché en memoria con ElastiCache** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Caché en memoria con ElastiCache** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Caché en memoria con ElastiCache** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Caché en memoria con ElastiCache** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Caché en memoria con ElastiCache** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 14](/curso/cloud/14) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 16](/curso/cloud/16).
