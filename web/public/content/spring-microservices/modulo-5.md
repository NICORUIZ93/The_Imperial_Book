# Módulo 5: Service Discovery y configuración centralizada

> **De dónde venimos:** En el [Módulo 4: Comunicación](/curso/spring-microservices/4) dejaste listo en `~/labs/spring-microservices/aurora-spring-ms`: *Llamada pedidos -> catalogo vía RestClient con timeouts, contrato .proto y evento PedidoCreado en Kafka*. Seguimos trabajando dentro de **la misma carpeta `~/labs/spring-microservices/aurora-spring-ms`** de **Tienda Aurora Microservicios (aurora-ms)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ruta Spring · Service Discovery y configuración centralizada**.

## Aprende construyendo

### Tema 1: Service Discovery: por qué nunca hardcodear IPs (Eureka vs Kubernetes DNS) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender por qué las IPs de contenedores cambian en cada reinicio o autoescalado
- comparar descubrimiento en el cliente (Spring Cloud Eureka) frente a descubrimiento en la plataforma (Kubernetes Service DNS)
- llamar a servicios por nombre lógico (`http://catalogo-service`) sin cambiar código entre entornos

> **Antes de empezar:** En tu portátil `catalogo-service` está en `localhost:8081`, pero en producción hay 5 réplicas cuyas IPs cambian cada vez que Kubernetes reemplaza un pod.

> **Problema real:** Un equipo escribe `http://10.0.1.24:8081` en `application.yml`; a la semana el contenedor se recrea con IP `10.0.1.89` y `pedidos-service` queda incomunicado.

> **Modelo mental:** Service Discovery es la guía telefónica viva: `pedidos-service` marca el nombre lógico `catalogo-service` y el directorio (Eureka o CoreDNS de Kubernetes) lo conecta automáticamente a una réplica sana.

#### Cómo funciona

```mermaid
flowchart LR
  Ped["pedidos-service"] -->|"http://catalogo-service"| Disc{"Discovery (K8s DNS o Eureka)"}
  Disc --> I1["catalogo #1 (10.0.1.12:8081)"]
  Disc --> I2["catalogo #2 (10.0.1.19:8081)"]
```

1. **Usar nombre lógico en configuración:** `aurora.catalogo.base-url: http://catalogo-service:8081` funciona nativamente en Docker Compose y Kubernetes.
2. **Conocer cuándo usar Eureka:** Útil en entornos sin Kubernetes (VMs/EC2 clásicas); si ya despliegas en Kubernetes, el DNS nativo de `Service` evita operar otro servidor extra.
3. **Combinar con `/actuator/health/readiness`:** Solo las réplicas con `readiness=UP` reciben tráfico del balanceador.

#### Glosario del tema
- **Service Discovery:** Mecanismo automático que registra direcciones de instancias vivas y permite a otros servicios localizarlas por nombre lógico.
- **Client-side vs Server-side Discovery:** En Eureka el cliente consulta el registro y balancea (`LoadBalancer`); en Kubernetes el `Service`/DNS balancea de forma transparente al código.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `compose.yaml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `docker compose config`.

Asegúrate de estar dentro de `~/labs/spring-microservices/aurora-spring-ms` y En `~/labs/spring-microservices/aurora-spring-ms`, declara `compose.yaml` resolviendo `catalogo-service` por nombre DNS lógico sin IPs fijas:

```yaml
services:
  catalogo-service:
    image: aurora-catalogo:1.0
    ports: ["8081:8081"]
  pedidos-service:
    image: aurora-pedidos:1.0
    ports: ["8082:8082"]
    environment:
      AURORA_CATALOGO_BASE_URL: http://catalogo-service:8081
    depends_on:
      - catalogo-service
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
docker compose config
```

`pedidos-service` apunta a `http://catalogo-service:8081` por nombre lógico — idéntico en Docker Compose y en un clúster Kubernetes — sin tocar una sola línea Java.

> **Salida esperada:**
> ```text
> Configuración compose.yaml válida con resolución DNS interna
> ```

> **Trampa común:** Instalar Eureka dentro de Kubernetes sin necesidad real: duplicas el registro que Kubernetes `Service` + CoreDNS ya mantienen nativamente con menos latencia y operación.

> **Si algo falla:**
> - **`UnknownHostException: catalogo-service` al correr fuera de Docker:** En local fuera de contenedor usa el valor por defecto `http://localhost:8081`.

> **Dudas frecuentes:**
> - *¿Qué pasa si quiero balancear varias réplicas en local con Spring Cloud LoadBalancer?* Anota tu `@Bean RestClient.Builder` con `@LoadBalanced` cuando uses Eureka o Spring Cloud Discovery.

#### Ejercicio verificable 1
Si tu sistema ya corre en Kubernetes, ¿por qué normalmente no hace falta desplegar un servidor Eureka adicional?

**Respuesta esperada:** Porque Kubernetes ya provee Service Discovery y balanceo de carga nativo mediante objetos Service y CoreDNS

</details>

### Tema 2: Configuración centralizada con Spring Cloud Config Server y Git · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- separar la configuración compartida de 10 servicios en un repositorio Git auditado servido por Config Server
- consumir propiedades al arrancar mediante `spring.config.import: optional:configserver:...`
- diferenciar configuración no sensible (timeouts, URLs en Git) de secretos (Vault / Secrets Manager)

> **Antes de empezar:** Cambiar un timeout o el nivel de logs en 12 microservicios editando y recompilando 12 repositorios es lento y propenso a olvidos.

> **Problema real:** Un incidente requiere subir un timeout de `2s` a `4s` en `pedidos-service`; sin configuración externalizada tienes que esperar un build y despliegue completo.

> **Modelo mental:** Spring Cloud Config Server es un tablero central respaldado por Git: cada servicio al arrancar pide sus valores (`pedidos-service-prod.yml`), dejando historial completo de quién cambió qué y cuándo.

#### Cómo funciona

```mermaid
flowchart LR
  Git["Repo Git aurora-config (pedidos-prod.yml)"] --> Cfg["Spring Cloud Config Server :8888"]
  Cfg -->|"spring.config.import"| Ped["pedidos-service"]
  Cfg -->|"spring.config.import"| Cat["catalogo-service"]
```

1. **Configurar `spring.config.import` en cada servicio:** `spring.config.import: "optional:configserver:http://config-server:8888"` (forma moderna de Spring Boot 3, sin `bootstrap.yml`).
2. **Separar secretos de Git:** Nunca guardes contraseñas en texto plano en el repo de Config Server; usa Vault o K8s Secrets.
3. **Preferir configuración inmutable en K8s si aplica:** En Kubernetes, `ConfigMap` + rolling restart ofrece trazabilidad exacta por despliegue.

#### Glosario del tema
- **Spring Cloud Config Server:** Servicio central que entrega propiedades externas desde Git o Vault por aplicación y perfil.
- **`spring.config.import`:** Propiedad de Spring Boot 2.4+/3+ que importa fuentes de configuración externas sin requerir `bootstrap.yml`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/resources/application-cloud.yml` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `cat pedidos-service/src/main/resources/application-cloud.yml`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/resources
```

**Paso 2 — Escribe `pedidos-service/src/main/resources/application-cloud.yml`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```yaml
spring:
  application:
    name: pedidos-service
  config:
    import: "optional:configserver:${CONFIG_SERVER_URL:http://localhost:8888}"
  cloud:
    config:
      fail-fast: true
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
cat pedidos-service/src/main/resources/application-cloud.yml
```

`fail-fast: true` en producción garantiza que el servicio no arranque con valores por defecto erróneos si el servidor de configuración no está alcanzable.

> **Salida esperada:**
> ```text
> Configuración spring.config.import válida para Spring Boot 3
> ```

> **Trampa común:** Hacer que Config Server sea un punto único de fallo sin réplicas ni caché local: si cae justo durante un autoescalado, ningún pod nuevo podrá arrancar.

> **Si algo falla:**
> - **Config Server no encuentra el archivo del servicio:** El nombre del archivo en Git debe coincidir exactamente con `spring.application.name` (`pedidos-service.yml` o `pedidos-service-prod.yml`).

> **Dudas frecuentes:**
> - *¿Necesito todavía `bootstrap.yml`?* No: en Spring Boot 3 fue reemplazado por `spring.config.import`.

#### Ejercicio verificable 2
¿Qué propiedad de Spring Boot 3 reemplaza al antiguo `bootstrap.yml` para importar propiedades desde Spring Cloud Config Server?

**Respuesta esperada:** spring.config.import

</details>

### Tema 3: Refresco controlado de configuración (@RefreshScope vs reinicio inmutable) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender cómo funciona `@RefreshScope` y `POST /actuator/refresh`
- evaluar los riesgos de mutar configuración en caliente frente a despliegues inmutables (*rolling restart*)
- aplicar feature flags dinámicos donde sí necesitas cambio inmediato sin reiniciar

> **Antes de empezar:** Cambiar un valor en caliente con `@RefreshScope` suena atractivo, pero en arquitecturas en contenedores puede dejar réplicas con estados distintos si no se coordina.

> **Problema real:** Se refresca una propiedad solo en la réplica 1 pero no en la réplica 2; la mitad de los clientes ven un comportamiento distinto.

> **Modelo mental:** En contenedores modernos la regla es: **infraestructura y configuración base** -> cambio inmutable + rolling restart; **interruptores de negocio (*feature flags*)** -> refresco en caliente centralizado.

#### Cómo funciona

```mermaid
flowchart LR
  Chg["¿Qué cambia?"] -->|"URL BD / Pool / Seguridad"| Imm["ConfigMap + Rolling Restart (100% consistente)"]
  Chg -->|"Feature flag / Límite negocio"| Dyn["Feature Flag / @RefreshScope controlado"]
```

1. **Proteger `/actuator/refresh`:** Nunca expongas endpoints `POST /actuator/*` a internet público.
2. **Usar `@ConfigurationProperties` para valores refrescables:** Spring Boot reenlaza automáticamente propiedades al refrescar si está en alcance adecuado.
3. **Registrar auditoría de cambios:** Todo cambio de configuración en producción debe quedar en Git con Pull Request revisado.

#### Glosario del tema
- **`@RefreshScope`:** Alcance de Spring Cloud que recrea un bean con las nuevas propiedades al dispararse un evento `RefreshScopeRefreshedEvent`.
- **Despliegue inmutable:** Práctica donde cada cambio de código o configuración genera un despliegue rodante predecible sin mutar servidores en vivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Microservicios (aurora-ms)** · Carpeta única `~/labs/spring-microservices/aurora-spring-ms` · Archivo que creas o editas ahora: `pedidos-service/src/main/java/com/aurora/pedidos/PoliticaPedidosProps.java` · Qué tienes listo antes de este paso: construidos paso a paso en `~/labs/spring-microservices/aurora-spring-ms`: `catalogo-service/build.gradle.kts` · Comando para probarlo: `./gradlew compileJava`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p pedidos-service/src/main/java/com/aurora/pedidos
```

**Paso 2 — Escribe `pedidos-service/src/main/java/com/aurora/pedidos/PoliticaPedidosProps.java`** dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```java
package com.aurora.pedidos;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "aurora.pedidos")
public record PoliticaPedidosProps(
    @Min(1) @Max(100) int maxUnidadesPorLinea,
    boolean permitirEnvioExpress
) {}
```

Ejecuta en tu terminal dentro de `~/labs/spring-microservices/aurora-spring-ms`:

```bash
./gradlew compileJava
```

Centralizar `maxUnidadesPorLinea` y `permitirEnvioExpress` en un `record` validado permite gobernarlos desde Config Server o Kubernetes ConfigMap sin recompilar.

> **Salida esperada:**
> ```text
> BUILD SUCCESSFUL
> ```

> **Trampa común:** Poner `@RefreshScope` sobre beans con conexiones abiertas (como `DataSource`): recrearlos en caliente provoca cortes y fugas de sockets.

> **Si algo falla:**
> - **Un valor cambiado en Git no se refleja en el servicio:** Recuerda que sin Spring Cloud Bus o rolling restart debes notificar o reiniciar las réplicas.

> **Dudas frecuentes:**
> - *¿Cuál es la alternativa moderna en Kubernetes?* Actualizar el `ConfigMap` con hash en el `Deployment` (Kustomize/Helm), disparando un rolling update sin caída.

#### Ejercicio verificable 3
¿Por qué es peligroso aplicar `@RefreshScope` sobre un `DataSource` o pool de conexiones en caliente?

**Respuesta esperada:** Porque recrear el bean mientras hay transacciones activas puede cortar conexiones en vuelo y provocar fugas de sockets

</details>

> **Hacia dónde vamos:** Ya tienes listo *Configuración externalizada centralizada por perfil y resolución lógica de catalogo-service sin IPs fijas* dentro de `~/labs/spring-microservices/aurora-spring-ms`. En el [Módulo 6: Resiliencia](/curso/spring-microservices/6) continuaremos sobre estos mismos archivos para avanzar a **Ruta Spring · Resiliencia con Resilience4j: timeouts, retries y Circuit Breaker**.
