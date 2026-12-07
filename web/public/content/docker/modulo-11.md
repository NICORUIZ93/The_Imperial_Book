# Módulo 11: Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué colocar un Reverse Proxy (Nginx / Caddy / Traefik) delante de tu API**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Un contenedor no es una máquina virtual completa: es un proceso aislado del kernel Linux mediante **namespaces** (visibilidad de procesos, red, archivos) y **cgroups** (límites de CPU y memoria), construido desde un sistema de archivos por **capas inmutables en caché**. Ordenar capas de menor a mayor frecuencia de cambio y usar imágenes mínimas define calidad y seguridad. En este módulo aplicas exactamente ese principio al trabajar con **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores**.

**Ficha conceptual (las 5 preguntas clave para Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores** dentro de `docker`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores** en proyectos de docker. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `docker`. |
| **Por qué se aplica aquí** | Porque dominar **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores**. |


### Tema 1: Por qué colocar un Reverse Proxy (Nginx / Caddy / Traefik) delante de tu API · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `nginx/default.conf` con `proxy_pass http://api:3000;`: Reenvía cabeceras `Host` y `X-Forwarded-For`
- quitar `ports:` del servicio `api`: Solo `proxy` queda expuesto al exterior
- añadir cabeceras de seguridad y timeouts de proxy: Protección de borde inmediata

**Problema real:** Un cliente lento deja conexiones abiertas directamente contra tu API agotando sus hilos.

**Modelo mental:** Nginx es el portero blindado frente a tu tienda: termina HTTPS/TLS, comprime respuestas (`gzip`), reparte tráfico entre réplicas y pasa solo peticiones limpias a `http://api:3000`.

#### Cómo funciona

```mermaid
flowchart LR
  User["Cliente :8080"] --> Nginx["Nginx Proxy (red pública + interna)"] --> API["aurora-api :3000 (sin puerto público)"]
```

1. **Crear `nginx/default.conf` con `proxy_pass http://api:3000;`:** Reenvía cabeceras `Host` y `X-Forwarded-For`.
2. **Quitar `ports:` del servicio `api`:** Solo `proxy` queda expuesto al exterior.
3. **Añadir cabeceras de seguridad y timeouts de proxy:** Protección de borde inmediata.

#### Conceptos clave
- **Reverse Proxy:** Servidor frontal que recibe peticiones de clientes, aplica TLS/seguridad/balanceo y las reenvía a servicios internos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p nginx
```

**Paso 2 — Escribe `nginx/default.conf`** dentro de `~/labs/docker/aurora-ops`:

```nginx
server {
  listen 80;
  location / {
    proxy_pass http://api:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_connect_timeout 3s;
    proxy_read_timeout 15s;
  }
}
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
test -f nginx/default.conf && echo "Config Nginx lista"
```

Nota que `proxy_pass http://api:3000;` resuelve el nombre `api` gracias al DNS interno de Docker Compose.

**Salida esperada:**
```text
Config Nginx lista
```

> **Trampa común:** Olvidar `proxy_set_header X-Forwarded-For`: tu API verá siempre la IP interna de Nginx en lugar de la IP real del cliente.

**Si algo falla:**
- **Nginx devuelve `502 Bad Gateway`:** El contenedor `api` aún no arrancó o no está en la misma red que `nginx`.

#### Ejercicio verificable 1
¿Qué ventaja de seguridad tiene quitar `ports:` del contenedor `api` cuando colocas un proxy inverso Nginx delante?

**Respuesta esperada:** La API deja de ser accesible directamente desde fuera y todo el tráfico debe pasar obligatoriamente por las reglas del proxy

</details>

### Tema 2: Balanceo entre múltiples réplicas con Docker Compose (--scale) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- declarar `compose.proxy.yaml` uniendo `proxy` y `api`: Monta `nginx/default.conf` en modo solo lectura (`:ro`)
- verificar la validez del stack: Listo para escalar con `--scale api=2`
- recordar que las réplicas deben ser stateless: Sin estado en disco local

**Problema real:** Al intentar escalar un servicio con `ports: ["3000:3000"]`, Docker falla porque dos contenedores no pueden ocupar el mismo puerto `3000` del host.

**Modelo mental:** Al dejar el puerto solo en el proxy, el DNS interno de Docker devuelve las IPs de todas las réplicas de `api` en *round-robin* automáticamente.

#### Cómo funciona

```mermaid
flowchart LR
  Px["proxy :8080"] -->|"DNS round-robin"| A1["api #1"]
  Px --> A2["api #2"]
```

1. **Declarar `compose.proxy.yaml` uniendo `proxy` y `api`:** Monta `nginx/default.conf` en modo solo lectura (`:ro`).
2. **Verificar la validez del stack:** Listo para escalar con `--scale api=2`.
3. **Recordar que las réplicas deben ser stateless:** Sin estado en disco local.

#### Conceptos clave
- **DNS Round-Robin:** Reparto automático de peticiones entre múltiples contenedores que comparten el mismo nombre de servicio en Docker.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `compose.proxy.yaml`:

```yaml
services:
  proxy:
    image: nginx:1.27-alpine
    ports: ["127.0.0.1:8080:80"]
    volumes: ["./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro"]
    depends_on: [api]
  api:
    image: aurora/api:2.1
    read_only: true
    cap_drop: ["ALL"]
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
docker compose -f compose.proxy.yaml config --quiet && echo "Stack proxy listo"
```

Ahora puedes escalar `api` a 2 o 3 copias sin tocar una línea de puertos ni de configuración.

**Salida esperada:**
```text
Stack proxy listo
```

> **Trampa común:** Dejar `container_name: aurora-api` en un servicio que planeas escalar con `--scale`: impide crear más de 1 réplica.

**Si algo falla:**
- **Nota en Nginx con réplicas dinámicas:** En producción añade `resolver 127.0.0.11 valid=10s;` para que Nginx refresque el DNS de Docker al escalar.

#### Ejercicio verificable 2
¿Por qué falla `docker compose up --scale api=3` si el servicio `api` tiene fijo `ports: ["3000:3000"]` o `container_name:`?

**Respuesta esperada:** Porque dos contenedores no pueden ocupar a la vez el mismo puerto del host ni el mismo container_name único

</details>

### Tema 3: Certificados TLS en contenedores y cabeceras HTTPS modernas · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar renovación automática (acme): Cero certificados expirados por olvido humano
- montar certificados siempre como `:ro` o secretos: Nunca los hornees dentro de una imagen Docker
- enviar `strict-transport-security` (hsts) en producción: Fuerza a los navegadores a usar siempre HTTPS

**Problema real:** Un certificado SSL renovado manualmente caduca un domingo y todos los navegadores bloquean el acceso a la tienda.

**Modelo mental:** Terminar TLS en el proxy (Nginx + Certbot, Caddy o Ingress en Kubernetes) centraliza el cifrado y la renovación automática sin tocar tus contenedores de aplicación.

#### Cómo funciona

```mermaid
flowchart LR
  Nav["Navegador HTTPS :443"] -->|"TLS 1.3"| Edge["Caddy / Nginx + Let's Encrypt"] -->|"Red privada"| API["api :3000"]
```

1. **Usar renovación automática (ACME):** Cero certificados expirados por olvido humano.
2. **Montar certificados siempre como `:ro` o secretos:** Nunca los hornees dentro de una imagen Docker.
3. **Enviar `Strict-Transport-Security` (HSTS) en producción:** Fuerza a los navegadores a usar siempre HTTPS.

#### Conceptos clave
- **Terminación TLS:** Descifrado de tráfico HTTPS en el proxy de borde para descargar a los contenedores internos y centralizar certificados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/docker/aurora-ops` y crea o actualiza `22_tls_checklist.md`:

```markdown
# Checklist TLS en Docker
- Certificados montados fuera de la imagen (volumen `:ro` o renovación automática con Caddy/Traefik).
- Redirección permanente `HTTP 80 -> HTTPS 443`.
- Cabeceras `Strict-Transport-Security` y `X-Content-Type-Options: nosniff`.
```

Ejecuta en tu terminal dentro de `~/labs/docker/aurora-ops`:

```bash
test -f 22_tls_checklist.md && echo "Checklist TLS listo"
```

Mantener certificados fuera de las imágenes te permite rotarlos sin reconstruir ni redesplegar tu código.

**Salida esperada:**
```text
Checklist TLS listo
```

**Trampa común:** Copiar la llave privada `privkey.pem` dentro del `Dockerfile`: si la imagen se comparte, tu certificado queda comprometido.

**Si algo falla:**
- **TLS local de pruebas:** Usa `mkcert` para generar certificados locales confiados por tu navegador en 10 segundos.

#### Ejercicio verificable 3
¿Por qué nunca debes copiar tu llave privada TLS (`privkey.pem`) dentro de un `Dockerfile`?

**Respuesta esperada:** Porque quedaría incrustada en la imagen impidiendo rotarla sin reconstruir y exponiéndola a cualquiera con acceso al registro

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué colocar un Reverse Proxy (Nginx / Caddy / Traefik) delante de tu API**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El contenedor arranca como `root` por defecto; si un atacante explota la app dentro del contenedor, tiene privilegios elevados. ¿Qué instrucción (`USER`) mitiga este riesgo?

#### Procedimiento recomendado antes de programar (Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/docker/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/docker/12).
