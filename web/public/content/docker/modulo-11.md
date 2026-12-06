# Módulo 11: Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores

> **De dónde venimos:** En el [Módulo 10: Docker en CI/CD](/curso/docker/10) dejaste listo en `~/labs/docker/aurora-ops`: *Pipeline CI completo .github/workflows/docker-ci.yml verificando imagen y smoke test*. Seguimos trabajando dentro de **la misma carpeta `~/labs/docker/aurora-ops`** de **Tienda Aurora Ops (aurora-ops)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Proxy inverso, TLS local y alta disponibilidad con Nginx en contenedores**.

## Aprende construyendo

### Tema 1: Por qué colocar un Reverse Proxy (Nginx / Caddy / Traefik) delante de tu API · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `nginx/default.conf` con `proxy_pass http://api:3000;`: Reenvía cabeceras `Host` y `X-Forwarded-For`
- quitar `ports:` del servicio `api`: Solo `proxy` queda expuesto al exterior
- añadir cabeceras de seguridad y timeouts de proxy: Protección de borde inmediata

> **Antes de empezar:** En producción nunca expones tu proceso Node/Java directo al tráfico hostil de internet: colocas un proxy inverso delante.

> **Problema real:** Un cliente lento deja conexiones abiertas directamente contra tu API agotando sus hilos.

> **Modelo mental:** Nginx es el portero blindado frente a tu tienda: termina HTTPS/TLS, comprime respuestas (`gzip`), reparte tráfico entre réplicas y pasa solo peticiones limpias a `http://api:3000`.

#### Cómo funciona

```mermaid
flowchart LR
  User["Cliente :8080"] --> Nginx["Nginx Proxy (red pública + interna)"] --> API["aurora-api :3000 (sin puerto público)"]
```

1. **Crear `nginx/default.conf` con `proxy_pass http://api:3000;`:** Reenvía cabeceras `Host` y `X-Forwarded-For`.
2. **Quitar `ports:` del servicio `api`:** Solo `proxy` queda expuesto al exterior.
3. **Añadir cabeceras de seguridad y timeouts de proxy:** Protección de borde inmediata.

#### Glosario del tema
- **Reverse Proxy:** Servidor frontal que recibe peticiones de clientes, aplica TLS/seguridad/balanceo y las reenvía a servicios internos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `nginx/default.conf` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `app/Dockerfile.buildkit` · Comando para probarlo: `test -f nginx/default.conf && echo "Config Nginx lista"`.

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

> **Salida esperada:**
> ```text
> Config Nginx lista
> ```

> **Trampa común:** Olvidar `proxy_set_header X-Forwarded-For`: tu API verá siempre la IP interna de Nginx en lugar de la IP real del cliente.

> **Si algo falla:**
> - **Nginx devuelve `502 Bad Gateway`:** El contenedor `api` aún no arrancó o no está en la misma red que `nginx`.

> **Dudas frecuentes:**
> - *¿Caddy o Traefik frente a Nginx?* Caddy/Traefik obtienen certificados HTTPS Let's Encrypt automáticamente con casi cero configuración.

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

> **Antes de empezar:** Con el proxy en frente, puedes levantar 2 o 3 réplicas de `api` sin conflictos de puertos porque ninguna publica puerto al host.

> **Problema real:** Al intentar escalar un servicio con `ports: ["3000:3000"]`, Docker falla porque dos contenedores no pueden ocupar el mismo puerto `3000` del host.

> **Modelo mental:** Al dejar el puerto solo en el proxy, el DNS interno de Docker devuelve las IPs de todas las réplicas de `api` en *round-robin* automáticamente.

#### Cómo funciona

```mermaid
flowchart LR
  Px["proxy :8080"] -->|"DNS round-robin"| A1["api #1"]
  Px --> A2["api #2"]
```

1. **Declarar `compose.proxy.yaml` uniendo `proxy` y `api`:** Monta `nginx/default.conf` en modo solo lectura (`:ro`).
2. **Verificar la validez del stack:** Listo para escalar con `--scale api=2`.
3. **Recordar que las réplicas deben ser stateless:** Sin estado en disco local.

#### Glosario del tema
- **DNS Round-Robin:** Reparto automático de peticiones entre múltiples contenedores que comparten el mismo nombre de servicio en Docker.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `compose.proxy.yaml` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `nginx/default.conf`, `app/Dockerfile.buildkit` · Comando para probarlo: `docker compose -f compose.proxy.yaml config --quiet && echo "Stack proxy listo"`.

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

> **Salida esperada:**
> ```text
> Stack proxy listo
> ```

> **Trampa común:** Dejar `container_name: aurora-api` en un servicio que planeas escalar con `--scale`: impide crear más de 1 réplica.

> **Si algo falla:**
> - **Nota en Nginx con réplicas dinámicas:** En producción añade `resolver 127.0.0.11 valid=10s;` para que Nginx refresque el DNS de Docker al escalar.

> **Dudas frecuentes:**
> - *¿Cuándo saltar de Docker Compose a Kubernetes?* Cuando necesitas múltiples servidores físicos, auto-sanación distribuida, rollouts Canary y HPA.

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

> **Antes de empezar:** En producción todo tráfico externo viaja cifrado con HTTPS (TLS 1.3), renovando certificados automáticamente con ACME/Let's Encrypt.

> **Problema real:** Un certificado SSL renovado manualmente caduca un domingo y todos los navegadores bloquean el acceso a la tienda.

> **Modelo mental:** Terminar TLS en el proxy (Nginx + Certbot, Caddy o Ingress en Kubernetes) centraliza el cifrado y la renovación automática sin tocar tus contenedores de aplicación.

#### Cómo funciona

```mermaid
flowchart LR
  Nav["Navegador HTTPS :443"] -->|"TLS 1.3"| Edge["Caddy / Nginx + Let's Encrypt"] -->|"Red privada"| API["api :3000"]
```

1. **Usar renovación automática (ACME):** Cero certificados expirados por olvido humano.
2. **Montar certificados siempre como `:ro` o secretos:** Nunca los hornees dentro de una imagen Docker.
3. **Enviar `Strict-Transport-Security` (HSTS) en producción:** Fuerza a los navegadores a usar siempre HTTPS.

#### Glosario del tema
- **Terminación TLS:** Descifrado de tráfico HTTPS en el proxy de borde para descargar a los contenedores internos y centralizar certificados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Ops (aurora-ops)** · Carpeta única `~/labs/docker/aurora-ops` · Archivo que creas o editas ahora: `22_tls_checklist.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/docker/aurora-ops`: `compose.proxy.yaml` · Comando para probarlo: `test -f 22_tls_checklist.md && echo "Checklist TLS listo"`.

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

> **Salida esperada:**
> ```text
> Checklist TLS listo
> ```

> **Trampa común:** Copiar la llave privada `privkey.pem` dentro del `Dockerfile`: si la imagen se comparte, tu certificado queda comprometido.

> **Si algo falla:**
> - **TLS local de pruebas:** Usa `mkcert` para generar certificados locales confiados por tu navegador en 10 segundos.

> **Dudas frecuentes:**
> - *¿Caddy realmente gestiona HTTPS en 3 líneas?* Sí: `tienda.aurora.com { reverse_proxy api:3000 }` solicita y renueva el certificado automáticamente.

#### Ejercicio verificable 3
¿Por qué nunca debes copiar tu llave privada TLS (`privkey.pem`) dentro de un `Dockerfile`?

**Respuesta esperada:** Porque quedaría incrustada en la imagen impidiendo rotarla sin reconstruir y exponiéndola a cualquiera con acceso al registro

</details>

> **Hacia dónde vamos:** Ya tienes listo *Configuración nginx/default.conf y stack compose.proxy.yaml enrutando hacia aurora-api sin exponerla directamente* dentro de `~/labs/docker/aurora-ops`. En el [Módulo 12: Operación y limpieza](/curso/docker/12) continuaremos sobre estos mismos archivos para avanzar a **Mantenimiento, limpieza de disco y monitoreo operativo de contenedores**.
