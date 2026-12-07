# Módulo 3: Configuración validada por entorno, secretos y discovery

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Configuración validada por entorno, secretos y discovery**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Configuración fail-fast al arrancar (nunca fallar media hora después)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Configuración validada por entorno, secretos y discovery**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En microservicios con Node.js, la ligereza del proceso facilita escalar horizontalmente, pero exige disciplina estricta en **contratos de API**, correlación distribuida (`trace_id`), propagación de *timeouts* con `AbortController` y manejo elegante de apagado (*graceful shutdown*) para no cortar peticiones en vuelo. En este módulo aplicas exactamente ese principio al trabajar con **Configuración validada por entorno, secretos y discovery**.

**Ficha conceptual (las 5 preguntas clave para Configuración validada por entorno, secretos y discovery):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Configuración validada por entorno, secretos y discovery** dentro de `node-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Configuración validada por entorno, secretos y discovery** en proyectos de node microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Configuración validada por entorno, secretos y discovery** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Configuración validada por entorno, secretos y discovery**. |


### Tema 1: Configuración fail-fast al arrancar (nunca fallar media hora después) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- centralizar toda lectura de `process.env` en `config.mjs`: Ningún otro archivo debe leer `process.env` disperso
- congelar el objeto con `object.freeze(...)`: Impide mutaciones accidentales en ejecución
- proveer `.env.example` sin valores secretos reales: Documenta exactamente qué necesita el servicio para correr

**Problema real:** Un despliegue pasa el arranque y 2 horas después falla en el primer checkout porque `JWT_SECRET` era `undefined`.

**Modelo mental:** Validar la configuración al arrancar es revisar el combustible y las llantas antes de salir a carretera.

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

#### Conceptos clave
- **Fail-fast:** Práctica de fallar inmediatamente al arrancar cuando falta una configuración obligatoria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en config.mjs
```

> **Trampa común:** Subir el archivo `.env` real con contraseñas al repositorio Git.

**Si algo falla:**
- **Variable leída como string `"false"`:** Recuerda que en `process.env` todo valor es `string`; convierte explícitamente `env.DEBUG === "true"`.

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

**Problema real:** Un servicio apunta a `http://172.18.0.5:3001` y se rompe en cuanto Docker recrea el contenedor con otra IP.

**Modelo mental:** Service Discovery es la agenda telefónica automática: llamas por nombre («node-catalogo») y la red resuelve la IP actual.

#### Cómo funciona

```mermaid
flowchart LR
  NP["node-pedidos"] -->|"http://node-catalogo:3001"| DNS["DNS interno Docker / K8s"]
  DNS --> NC["node-catalogo (IP dinámica)"]
```

1. **Usar nombres lógicos en `CATALOGO_URL`:** Local: `http://localhost:3001`; Docker/K8s: `http://node-catalogo:3001`.
2. **Evitar DNS cacheado eterno si usas pools HTTP antiguos:** Respeta TTLs cortos en entornos elásticos.
3. **Conocer cuándo usar Consul:** Solo si operas fuera de Kubernetes en VMs heterogéneas.

#### Conceptos clave
- **Service Discovery:** Mecanismo para localizar dinámicamente instancias activas de un servicio por nombre lógico.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Plantilla .env.example lista
```

> **Trampa común:** Hardcodear `http://localhost:3001` dentro del código: al meterlo en Docker, `localhost` apunta al propio contenedor y falla.

**Si algo falla:**
- **`ECONNREFUSED 127.0.0.1:3001` dentro de Docker:** Cambia `localhost` por el nombre del servicio definido en `compose.yaml` (`node-catalogo`).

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

**Problema real:** Alguien filtra un token de base de datos en un commit antiguo de Git y compromete el entorno.

**Modelo mental:** Los secretos son llaves maestras que se entregan al contenedor solo al arrancar desde una bóveda segura (Vault / AWS Secrets Manager / Kubernetes Secrets cifrados) y se rotan periódicamente.

#### Cómo funciona

```mermaid
flowchart LR
  Vault["Secret Manager / Vault"] -->|"Inyecta al arranque"| Pod["Contenedor node-pedidos"]
```

1. **Mantener `.env` en `.gitignore` siempre:** Solo `.env.example` entra al repositorio.
2. **Nunca imprimir `config` completo en logs:** Enmascara contraseñas y tokens antes de loguear.
3. **Diseñar rotación sin cortes:** Acepta temporalmente la clave anterior y la nueva (JWKS) durante la ventana de rotación.

#### Conceptos clave
- **Rotación de secretos:** Renovación periódica de credenciales sin tiempo de inactividad.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Sintaxis válida en log-seguro.mjs
```

**Trampa común:** Loguear `console.log(process.env)` para depurar en producción: expone todas las llaves en tu agregador de logs.

**Si algo falla:**
- **Si filtraste un secreto en Git:** Rótalo inmediatamente en el proveedor; borrar el commit no basta porque pudo copiarse.

#### Ejercicio verificable 3
¿Qué es lo primero que debes hacer si una contraseña real se sube accidentalmente a un repositorio Git?

**Respuesta esperada:** Rotar y revocar inmediatamente esa credencial en el servicio correspondiente

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Configuración fail-fast al arrancar (nunca fallar media hora después)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Configuración validada por entorno, secretos y discovery** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un microservicio Node hace llamadas HTTP encadenadas sin `AbortController` / timeout, acumulando sockets abiertos hasta agotar descriptores.

#### Procedimiento recomendado antes de programar (Configuración validada por entorno, secretos y discovery)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Configuración validada por entorno, secretos y discovery** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Configuración validada por entorno, secretos y discovery** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Configuración validada por entorno, secretos y discovery** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Configuración validada por entorno, secretos y discovery** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Configuración validada por entorno, secretos y discovery** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Configuración validada por entorno, secretos y discovery** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/node-microservices/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/node-microservices/4).
