# Módulo 10 · Infraestructura distribuida en Tienda Aurora

A medida que Tienda Aurora crece en microservicios con múltiples réplicas dinámicas, aparecen retos de plataforma que van más allá de una app aislada: descubrir direcciones cambiantes sin IPs fijas (**Service Discovery / DNS de clúster**), enrutar y aplicar políticas transversales en un único punto de entrada (**Spring Cloud Gateway**), versionar configuración compartida y balancear tráfico con adaptadores por canal (**Load Balancer y BFF**). Este módulo te enseña cuándo usar cada pieza sin añadir complejidad innecesaria.

## Objetivos del módulo

- Reemplazar URLs hardcodeadas por descubrimiento dinámico (Kubernetes DNS / Nacos / Consul / Eureka) respaldado por health checks.
- Implementar un **API Gateway** delgado (`Spring Cloud Gateway`) que gestione rutas, CORS, rate limit y correlación **sin absorber lógica de dominio**.
- Centralizar configuración versionada por entorno evitando desincronización durante hot-reloads y separando secretos hacia secret managers.
- Combinar load balancing del lado del servicio/plataforma y adaptadores BFF limpios por experiencia de usuario.

## Proyecto base: `tienda-aurora-infra`

```text
tienda-aurora-infra/
├── settings.gradle.kts        # include("catalog-service", "orders-service", "gateway")
├── build.gradle.kts           # Java 25, Spring Boot 3.5.0
├── docker-compose.yml         # Registro/Infra local opcional (Nacos/Consul)
├── catalog-service/
├── orders-service/
└── gateway/
```

## Aprende construyendo

### Tema 1: Service Discovery y registro de instancias · Intermedio · 150 min

> **Problema real:** `orders-service` apunta a `http://10.0.0.2:8082` configurado a mano; cuando Kubernetes escala o reinicia un pod con una nueva IP efímera, las compras empiezan a estrellarse con `Connection refused`.

> **Modelo mental:** Service Discovery es la centralita de directorio de la plataforma: cada instancia registra su nombre lógico (`inventory-service`) y su estado de salud (`/actuator/health/readiness`), y los clientes resuelven nombres lógicos en lugar de IPs volátiles.

<details>
<summary>Capa 1: Versión esencial — Simulación de registro y consulta dinámica</summary>

```java
import java.util.*;

public class DiscoveryExample {
  static final Map<String, List<String>> registry = new HashMap<>();

  static void register(String name, String addr) {
    registry.computeIfAbsent(name, k -> new ArrayList<>()).add(addr);
  }

  static List<String> discover(String name) {
    return registry.getOrDefault(name, List.of());
  }

  public static void main(String[] args) {
    register("inventory", "10.0.0.2:8080");
    register("inventory", "10.0.0.3:8080");
    System.out.println("instances=" + discover("inventory").size());
    System.out.println("missing=" + discover("missing").size());
  }
}
```

```bash
javac DiscoveryExample.java && java DiscoveryExample
```

En Spring Cloud clásico se resuelve `lb://inventory-service` vía Eureka/Consul/Nacos; en plataformas Kubernetes modernas el propio `Service` DNS (`http://inventory-service.aurora.svc.cluster.local`) ya actúa como registro nativo integrado.

</details>

<details>
<summary>Capa 2: Profundización profesional — Caché stale y deregistro ordenado</summary>

1. **Evita cachés DNS eternas**: la JVM tradicionalmente cacheaba resoluciones DNS durante demasiado tiempo o las apps retenían pools hacia IPs muertas. Con `graceful shutdown` + `readinessProbe`, el servidor sale de los endpoints antes de cerrarse para drenar tráfico sin `502 Bad Gateway`.
2. Si corres sobre Kubernetes sin requisitos especiales de registro custom, no añadas un servidor Eureka adicional solo por costumbre: evita mantener infraestructura redundante.

</details>

> **Trampa común:** Mantener servidores Eureka/Consul manuales dentro de Kubernetes sin aprovechar el descubrimiento nativo por Services/Endpoints ni sincronizar sus health checks.

#### Glosario del tema

- **Service Discovery**: resolución dinámica de un nombre lógico de servicio hacia las direcciones IP activas y sanas en ese instante.
- **Deregistro ordenado (Graceful Deregistration)**: retirada previa de un pod del directorio/balanceador antes de cerrar su puerto HTTP durante un deploy.

#### Ejercicio verificable

¿Por qué un pod que acaba de arrancar pero aún no pasa su `readinessProbe` jamás debería figurar como candidato en Service Discovery?

<details>
<summary>Ver solución comentada</summary>

Porque su pool de conexiones o caché inicial todavía no está listo; dirigir peticiones hacia un pod no preparado devuelve errores HTTP `503`/`500` intermitentes durante cada despliegue rolling update.

</details>

---

### Tema 2: Spring Cloud Gateway, configuración centralizada y BFF · Intermedio · 150 min

> **Problema real:** El cliente móvil consume cinco URLs internas distintas con políticas inconsistentes, alguien mete reglas de descuentos dentro del gateway para "ahorrar un despliegue", y un timeout se actualiza en 10 instancias dejando 2 olvidadas con el valor antiguo.

> **Modelo mental:** Mantén claras tres piezas de plataforma: el **API Gateway** aplica enrutamiento, autenticación JWT, CORS, rate limit e ID de traza **sin reglas de negocio**; la **Configuración Centralizada** entrega manuales versionados e inmutables (dejando secretos en Secret Managers); y un **Load Balancer / BFF** reparte tráfico y moldea respuestas por canal sin duplicar invariantes.

<details>
<summary>Capa 1: Versión esencial — Routing de Gateway, Lookup de Config y Round-Robin</summary>

```java
import java.util.*;

public class GatewayAndLbExample {
  static final Map<String, String> routes = Map.of(
      "/orders", "orders-svc",
      "/catalog", "catalog-svc"
  );
  static final List<String> instances = List.of("i1", "i2");

  static String route(String path) { return routes.getOrDefault(path, "404"); }
  static String pickInstance(int requestIndex) { return instances.get(requestIndex % instances.size()); }

  public static void main(String[] args) {
    System.out.println("route(/orders)=" + route("/orders"));
    System.out.println("route(/unknown)=" + route("/unknown"));
    System.out.println("lb-0=" + pickInstance(0) + ", lb-1=" + pickInstance(1));
  }
}
```

Configuración declarativa típica de **Spring Cloud Gateway**:

```yaml
spring:
  cloud:
    gateway:
      routes:
        - id: orders_route
          uri: lb://orders-service
          predicates:
            - Path=/api/v1/orders/**
          filters:
            - StripPrefix=2
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Config inmutable, secretos y fronteras del BFF</summary>

1. **Configuración inmutable**: en despliegues con contenedores, preferir nuevos rollouts con `ConfigMap`/variables inmutables da trazabilidad atómica frente a hacer hot-refresh en vivo sobre la mitad de las réplicas (`SPRING_CLOUD_REFRESH` desincronizado).
2. **Secretos jamás en Git**: credenciales de BD y API keys deben venir de Secret Managers (Vault, AWS Secrets Manager, Sealed Secrets / External Secrets), nunca en archivos YAML en el repositorio de configuración.
3. **BFF sin duplicar dominio**: el BFF móvil recorta campos y agrega llamadas paralelas con timeouts parciales; las reglas fiscales, precios y permisos autoritativos siempre residen en los microservicios dueños de cada dominio.

</details>

> **Trampa común:** Convertir el API Gateway o el BFF en un monolito acoplado agregando validaciones de dominio o llamadas secuenciales pesadas en la capa de entrada, volviéndolo un cuello de botella único de despliegue.

#### Glosario del tema

- **Spring Cloud Gateway**: router reactivo no bloqueante sobre Netty/WebFlux para aplicar predicados y filtros transversales en el borde de microservicios Java.
- **Trust Boundary en borde**: frontera de seguridad donde el Gateway valida tokens externos (OAuth2/JWT) antes de propagar identidades verificadas al interior del clúster.

#### Ejercicio verificable

¿Por qué un cambio en las reglas de cálculo de descuentos jamás debería obligar a redesplegar tu API Gateway?

<details>
<summary>Ver solución comentada</summary>

Porque el Gateway es infraestructura transversal de borde (rutas, autenticación, rate limit, TLS, trazas). Mezclar reglas de negocio allí rompe el principio de responsabilidad única y acopla despliegues de todos los equipos al repositorio central de infraestructura.

</details>

---

## Cierre del módulo

La plataforma de Tienda Aurora solo incorpora componentes distribuidos cuando eliminan fricción real: discovery nativo basado en salud, API Gateway delgado y observable, configuración versionada con secretos aislados y adaptadores BFF que moldean sin duplicar lógica de negocio.
