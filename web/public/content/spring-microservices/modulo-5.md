# Módulo 5: Service Discovery y configuración centralizada

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Service Discovery y configuración centralizada**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Service Discovery: por qué nunca hardcodear IPs (Eureka vs Kubernetes DNS)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Service Discovery y configuración centralizada**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Pasar de un monolito a microservicios intercambia llamadas en memoria por **llamadas de red no confiables** con latencia variable y fallos parciales. Por ello cada servicio debe ser dueño exclusivo de sus datos, protegerse con *timeouts*, *circuit breakers* y consistencia eventual (Sagas/Outbox) en lugar de transacciones distribuidas bloqueantes. En este módulo aplicas exactamente ese principio al trabajar con **Service Discovery y configuración centralizada**.

**Ficha conceptual (las 5 preguntas clave para Service Discovery y configuración centralizada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Service Discovery y configuración centralizada** dentro de `spring-microservices`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Service Discovery y configuración centralizada** en proyectos de spring microservices. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-microservices`. |
| **Por qué se aplica aquí** | Porque dominar **Service Discovery y configuración centralizada** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Service Discovery y configuración centralizada**. |


### Tema 1: Service Discovery: por qué nunca hardcodear IPs (Eureka vs Kubernetes DNS) · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender por qué las IPs de contenedores cambian en cada reinicio o autoescalado
- comparar descubrimiento en el cliente (Spring Cloud Eureka) frente a descubrimiento en la plataforma (Kubernetes Service DNS)
- llamar a servicios por nombre lógico (`http://catalogo-service`) sin cambiar código entre entornos

**Problema real:** Un equipo escribe `http://10.0.1.24:8081` en `application.yml`; a la semana el contenedor se recrea con IP `10.0.1.89` y `pedidos-service` queda incomunicado.

**Modelo mental:** Service Discovery es la guía telefónica viva: `pedidos-service` marca el nombre lógico `catalogo-service` y el directorio (Eureka o CoreDNS de Kubernetes) lo conecta automáticamente a una réplica sana.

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

#### Conceptos clave
- **Service Discovery:** Mecanismo automático que registra direcciones de instancias vivas y permite a otros servicios localizarlas por nombre lógico.
- **Client-side vs Server-side Discovery:** En Eureka el cliente consulta el registro y balancea (`LoadBalancer`); en Kubernetes el `Service`/DNS balancea de forma transparente al código.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Configuración compose.yaml válida con resolución DNS interna
```

> **Trampa común:** Instalar Eureka dentro de Kubernetes sin necesidad real: duplicas el registro que Kubernetes `Service` + CoreDNS ya mantienen nativamente con menos latencia y operación.

**Si algo falla:**
- **`UnknownHostException: catalogo-service` al correr fuera de Docker:** En local fuera de contenedor usa el valor por defecto `http://localhost:8081`.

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

**Problema real:** Un incidente requiere subir un timeout de `2s` a `4s` en `pedidos-service`; sin configuración externalizada tienes que esperar un build y despliegue completo.

**Modelo mental:** Spring Cloud Config Server es un tablero central respaldado por Git: cada servicio al arrancar pide sus valores (`pedidos-service-prod.yml`), dejando historial completo de quién cambió qué y cuándo.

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

#### Conceptos clave
- **Spring Cloud Config Server:** Servicio central que entrega propiedades externas desde Git o Vault por aplicación y perfil.
- **`spring.config.import`:** Propiedad de Spring Boot 2.4+/3+ que importa fuentes de configuración externas sin requerir `bootstrap.yml`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Configuración spring.config.import válida para Spring Boot 3
```

> **Trampa común:** Hacer que Config Server sea un punto único de fallo sin réplicas ni caché local: si cae justo durante un autoescalado, ningún pod nuevo podrá arrancar.

**Si algo falla:**
- **Config Server no encuentra el archivo del servicio:** El nombre del archivo en Git debe coincidir exactamente con `spring.application.name` (`pedidos-service.yml` o `pedidos-service-prod.yml`).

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

**Problema real:** Se refresca una propiedad solo en la réplica 1 pero no en la réplica 2; la mitad de los clientes ven un comportamiento distinto.

**Modelo mental:** En contenedores modernos la regla es: **infraestructura y configuración base** -> cambio inmutable + rolling restart; **interruptores de negocio (*feature flags*)** -> refresco en caliente centralizado.

#### Cómo funciona

```mermaid
flowchart LR
  Chg["¿Qué cambia?"] -->|"URL BD / Pool / Seguridad"| Imm["ConfigMap + Rolling Restart (100% consistente)"]
  Chg -->|"Feature flag / Límite negocio"| Dyn["Feature Flag / @RefreshScope controlado"]
```

1. **Proteger `/actuator/refresh`:** Nunca expongas endpoints `POST /actuator/*` a internet público.
2. **Usar `@ConfigurationProperties` para valores refrescables:** Spring Boot reenlaza automáticamente propiedades al refrescar si está en alcance adecuado.
3. **Registrar auditoría de cambios:** Todo cambio de configuración en producción debe quedar en Git con Pull Request revisado.

#### Conceptos clave
- **`@RefreshScope`:** Alcance de Spring Cloud que recrea un bean con las nuevas propiedades al dispararse un evento `RefreshScopeRefreshedEvent`.
- **Despliegue inmutable:** Práctica donde cada cambio de código o configuración genera un despliegue rodante predecible sin mutar servidores en vivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

**Trampa común:** Poner `@RefreshScope` sobre beans con conexiones abiertas (como `DataSource`): recrearlos en caliente provoca cortes y fugas de sockets.

**Si algo falla:**
- **Un valor cambiado en Git no se refleja en el servicio:** Recuerda que sin Spring Cloud Bus o rolling restart debes notificar o reiniciar las réplicas.

#### Ejercicio verificable 3
¿Por qué es peligroso aplicar `@RefreshScope` sobre un `DataSource` o pool de conexiones en caliente?

**Respuesta esperada:** Porque recrear el bean mientras hay transacciones activas puede cortar conexiones en vuelo y provocar fugas de sockets

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Service Discovery: por qué nunca hardcodear IPs (Eureka vs Kubernetes DNS)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Service Discovery y configuración centralizada** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un evento de dominio se publica en Kafka fuera de la transacción de base de datos sin patrón *Outbox*, quedando inconsistente si falla el broker.

#### Procedimiento recomendado antes de programar (Service Discovery y configuración centralizada)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Service Discovery y configuración centralizada** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Service Discovery y configuración centralizada** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Service Discovery y configuración centralizada** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Service Discovery y configuración centralizada** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Service Discovery y configuración centralizada** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Service Discovery y configuración centralizada** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/spring-microservices/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/spring-microservices/6).
