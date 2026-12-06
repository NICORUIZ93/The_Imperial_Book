# Módulo 3: Configuración validada por entorno, secretos y discovery

> **De dónde venimos:** En el [Módulo 2: Persistencia Node](/curso/node-microservices/2) dejaste listo en `~/labs/node-microservices/aurora-node-ms`: *Esquema SQL propio de node-pedidos y repositorio con pool limitado y transacciones atómicas*. Seguimos trabajando dentro de **la misma carpeta `~/labs/node-microservices/aurora-node-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Node · Configuración validada por entorno, secretos y discovery**.

## Aprende construyendo

### Tema 1: Configuración fail-fast al arrancar (nunca fallar media hora después) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- centralizar toda lectura de `process.env` en `config.mjs`: Ningún otro archivo debe leer `process.env` disperso
- congelar el objeto con `object.freeze(...)`: Impide mutaciones accidentales en ejecución
- proveer `.env.example` sin valores secretos reales: Documenta exactamente qué necesita el servicio para correr

> **Antes de empezar:** Si falta `DATABASE_URL` o `CATALOGO_URL`, tu servicio debe fallar al segundo 0 al arrancar con un mensaje claro, no cuando llegue el primer cliente real.

> **Problema real:** Un despliegue pasa el arranque y 2 horas después falla en el primer checkout porque `JWT_SECRET` era `undefined`.

> **Modelo mental:** Validar la configuración al arrancar es revisar el combustible y las llantas antes de salir a carretera.

#### Cómo funciona

```mermaid
flowchart LR
  Env["process.env"] --> Val["cargarConfig() al arrancar"]
  Val -->|"Falta variable"| Exit["Fallo inmediato con mensaje claro"]
  Val -->|"Todo OK"| Start["Arranca servidor"]
```

1. **Centralizar toda lectura de `process.env` en `config.mjs`:** Ningún otro archivo debe leer `process.env` disperso.
2. **Congelar el objeto con `Object.freeze(...)`:** Impide mutaciones accidentales en ejecución.
3. **Proveer `.env.example` sin valores secretos reales:** Documenta exactamente qué necesita el servicio para correr.

#### Glosario del tema
- **Fail-fast:** Práctica de fallar inmediatamente al arrancar cuando falta una configuración obligatoria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/config.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/package.json` · Comando para probarlo: `node --check node-pedidos/config.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/config.mjs`:

```js
export function cargarConfig(env = process.env) {
  const faltantes = ['DATABASE_URL', 'CATALOGO_URL'].filter((k) => !env[k]);
  if (faltantes.length) {
    throw new Error('Variables de entorno obligatorias faltantes: ' + faltantes.join(', '));
  }
  return Object.freeze({
    port: Number(env.PORT ?? 3002),
    databaseUrl: env.DATABASE_URL,
    catalogoUrl: env.CATALOGO_URL,
  });
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/config.mjs
```

Al inyectar `env = process.env` como parámetro puedes probar `cargarConfig({})` en tests unitarios sin ensuciar el entorno global.

> **Salida esperada:**
> ```text
> Sintaxis válida en config.mjs
> ```

> **Trampa común:** Subir el archivo `.env` real con contraseñas al repositorio Git.

> **Si algo falla:**
> - **Variable leída como string `"false"`:** Recuerda que en `process.env` todo valor es `string`; convierte explícitamente `env.DEBUG === "true"`.

> **Dudas frecuentes:**
> - *¿Node 22 necesita el paquete `dotenv`?* Node 20.6+/22 soporta `node --env-file=.env server.mjs` de forma nativa.

#### Ejercicio verificable 1
¿Qué ventaja tiene validar todas las variables de entorno en `config.mjs` al arrancar el microservicio?

**Respuesta esperada:** Detectar configuraciones faltantes de inmediato (fail-fast) antes de recibir tráfico real de usuarios

</details>

### Tema 2: Service Discovery sin IPs fijas: DNS de Docker/Kubernetes vs Consul · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar nombres lógicos en `catalogo_url`: Local: `http://localhost:3001`; Docker/K8s: `http://node-catalogo:3001`
- evitar dns cacheado eterno si usas pools http antiguos: Respeta TTLs cortos en entornos elásticos
- conocer cuándo usar consul: Solo si operas fuera de Kubernetes en VMs heterogéneas

> **Antes de empezar:** Las direcciones IP de los contenedores cambian en cada despliegue. `node-pedidos` debe hablar con `http://node-catalogo:3001` por nombre lógico.

> **Problema real:** Un servicio apunta a `http://172.18.0.5:3001` y se rompe en cuanto Docker recrea el contenedor con otra IP.

> **Modelo mental:** Service Discovery es la agenda telefónica automática: llamas por nombre («node-catalogo») y la red resuelve la IP actual.

#### Cómo funciona

```mermaid
flowchart LR
  NP["node-pedidos"] -->|"http://node-catalogo:3001"| DNS["DNS interno Docker / K8s"]
  DNS --> NC["node-catalogo (IP dinámica)"]
```

1. **Usar nombres lógicos en `CATALOGO_URL`:** Local: `http://localhost:3001`; Docker/K8s: `http://node-catalogo:3001`.
2. **Evitar DNS cacheado eterno si usas pools HTTP antiguos:** Respeta TTLs cortos en entornos elásticos.
3. **Conocer cuándo usar Consul:** Solo si operas fuera de Kubernetes en VMs heterogéneas.

#### Glosario del tema
- **Service Discovery:** Mecanismo para localizar dinámicamente instancias activas de un servicio por nombre lógico.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/.env.example` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/config.mjs` · Comando para probarlo: `test -f node-pedidos/.env.example && echo "Plantilla .env.example lista"`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/.env.example`:

```dotenv
PORT=3002
DATABASE_URL=postgres://aurora:aurora@localhost:5432/node_pedidos
CATALOGO_URL=http://localhost:3001
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
test -f node-pedidos/.env.example && echo "Plantilla .env.example lista"
```

Cualquier desarrollador nuevo sabe en 5 segundos qué variables necesita `node-pedidos` sin adivinar.

> **Salida esperada:**
> ```text
> Plantilla .env.example lista
> ```

> **Trampa común:** Hardcodear `http://localhost:3001` dentro del código: al meterlo en Docker, `localhost` apunta al propio contenedor y falla.

> **Si algo falla:**
> - **`ECONNREFUSED 127.0.0.1:3001` dentro de Docker:** Cambia `localhost` por el nombre del servicio definido en `compose.yaml` (`node-catalogo`).

> **Dudas frecuentes:**
> - *¿Puedo conectar `node-pedidos` con el `catalogo-service` de Spring?* ¡Sí! Al hablar HTTP/JSON estándar, basta apuntar `CATALOGO_URL=http://localhost:8081`.

#### Ejercicio verificable 2
¿Por qué `http://localhost:3001` falla cuando `node-pedidos` intenta llamar a `node-catalogo` desde dentro de un contenedor Docker?

**Respuesta esperada:** Porque dentro de un contenedor localhost apunta al propio contenedor y no al contenedor vecino

</details>

### Tema 3: Gestión segura de secretos en producción (Vault, Secrets Manager y rotación) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener `.env` en `.gitignore` siempre: Solo `.env.example` entra al repositorio
- nunca imprimir `config` completo en logs: Enmascara contraseñas y tokens antes de loguear
- diseñar rotación sin cortes: Acepta temporalmente la clave anterior y la nueva (JWKS) durante la ventana de rotación

> **Antes de empezar:** Las contraseñas de BD y llaves JWT nunca viven en el código ni en imágenes Docker.

> **Problema real:** Alguien filtra un token de base de datos en un commit antiguo de Git y compromete el entorno.

> **Modelo mental:** Los secretos son llaves maestras que se entregan al contenedor solo al arrancar desde una bóveda segura (Vault / AWS Secrets Manager / Kubernetes Secrets cifrados) y se rotan periódicamente.

#### Cómo funciona

```mermaid
flowchart LR
  Vault["Secret Manager / Vault"] -->|"Inyecta al arranque"| Pod["Contenedor node-pedidos"]
```

1. **Mantener `.env` en `.gitignore` siempre:** Solo `.env.example` entra al repositorio.
2. **Nunca imprimir `config` completo en logs:** Enmascara contraseñas y tokens antes de loguear.
3. **Diseñar rotación sin cortes:** Acepta temporalmente la clave anterior y la nueva (JWKS) durante la ventana de rotación.

#### Glosario del tema
- **Rotación de secretos:** Renovación periódica de credenciales sin tiempo de inactividad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/node-microservices/aurora-node-ms` · Archivo que creas o editas ahora: `node-pedidos/log-seguro.mjs` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/node-microservices/aurora-node-ms`: `node-pedidos/config.mjs` · Comando para probarlo: `node --check node-pedidos/log-seguro.mjs`.

Asegúrate de estar dentro de `~/labs/node-microservices/aurora-node-ms` y crea o actualiza `node-pedidos/log-seguro.mjs`:

```js
export function ocultarSecretos(obj) {
  const sensibles = new Set(['password', 'token', 'databaseUrl', 'secret', 'authorization']);
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, sensibles.has(k) ? '***' : v])
  );
}
```

Ejecuta en tu terminal dentro de `~/labs/node-microservices/aurora-node-ms`:

```bash
node --check node-pedidos/log-seguro.mjs
```

Pasar cualquier objeto de diagnóstico por `ocultarSecretos` impide fugas accidentales de credenciales en logs.

> **Salida esperada:**
> ```text
> Sintaxis válida en log-seguro.mjs
> ```

> **Trampa común:** Loguear `console.log(process.env)` para depurar en producción: expone todas las llaves en tu agregador de logs.

> **Si algo falla:**
> - **Si filtraste un secreto en Git:** Rótalo inmediatamente en el proveedor; borrar el commit no basta porque pudo copiarse.

> **Dudas frecuentes:**
> - *¿Se pueden montar secretos como archivos?* Sí, muchos orquestadores montan `/run/secrets/db_pass` para evitar exponerlos en variables de entorno.

#### Ejercicio verificable 3
¿Qué es lo primero que debes hacer si una contraseña real se sube accidentalmente a un repositorio Git?

**Respuesta esperada:** Rotar y revocar inmediatamente esa credencial en el servicio correspondiente

</details>

> **Hacia dónde vamos:** Ya tienes listo *Módulo de configuración fail-fast validada al arranque para node-pedidos* dentro de `~/labs/node-microservices/aurora-node-ms`. En el [Módulo 4: Testing Node](/curso/node-microservices/4) continuaremos sobre estos mismos archivos para avanzar a **Ruta Node · Testing en Node.js: pruebas unitarias, HTTP y contratos**.
