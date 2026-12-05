# Módulo 17: Empaquetado, contenedores y arranque en producción

Llevar un servicio Spring Boot a producción exige decisiones de empaquetado y tiempo de ejecución con impacto directo en coste de nube, velocidad de despliegue, seguridad y estabilidad en Kubernetes: optimizar capas OCI con `layertools` o Buildpacks, evaluar el trade-off real entre JVM estándar, AOT Cache (Project Leyden / JDK 25), CRaC y GraalVM Native Image, y configurar sondas separadas de `liveness`, `readiness` y `startup`.

## Objetivos del módulo

- Acelerar despliegues Docker aprovechando capas de Spring Boot (`layertools`) o Cloud Native Buildpacks (`spring-boot:build-image`).
- Decidir con métricas objetivas (arranque, RSS, p95 y compatibilidad) entre JVM tradicional, AOT Cache, CRaC y GraalVM Native Image.
- Configurar probes `liveness`, `readiness` y `startup` en Actuator y Kubernetes sin provocar cascadas de reinicios.

## Aprende construyendo

### Tema 1: Fat JAR vs imágenes Docker por capas · Intermedio · 45 min

> **Problema real:** Cambias una sola línea en un controlador, y tu pipeline CI tarda 5 minutos subiendo 90 MB enteros de imagen Docker en cada deploy porque copió un JAR monolítico en una sola capa.

> **Modelo mental:** Un fat JAR lo mete todo en una sola maleta pesada que debes facturar entera aunque cambies un calcetín. Extraer capas con `layertools` ordena tus artefactos en cajones separados de menor a mayor frecuencia de cambio: las dependencias apenas cambian y Docker las reutiliza desde caché.

<details>
<summary>Capa 1: Versión esencial — Extracción de capas en Dockerfile multi-stage</summary>

`spring-boot-maven-plugin` incluye metadatos de capas (`dependencies`, `spring-boot-loader`, `snapshot-dependencies`, `application`). Un `Dockerfile` profesional las extrae y copia en ese exacto orden:

```dockerfile
FROM eclipse-temurin:25-jre AS builder
WORKDIR /app
COPY target/app.jar app.jar
RUN java -Djarmode=tools -jar app.jar extract --layers --destination extracted

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=builder /app/extracted/dependencies/ ./
COPY --from=builder /app/extracted/spring-boot-loader/ ./
COPY --from=builder /app/extracted/snapshot-dependencies/ ./
COPY --from=builder /app/extracted/application/ ./
ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]
```

</details>

<details>
<summary>Capa 2: Profundización profesional — Seguridad no-root, CDS y caché de capas</summary>

1. **Usuario sin privilegios**: corre el proceso final con `USER 1001` no-root para limitar impacto si existiera vulnerabilidad RCE.
2. **En Spring Boot 3.3+ / 4.x**, `JarLauncher` cambió su paquete histórico a `org.springframework.boot.loader.launch.JarLauncher` (antes `...loader.JarLauncher`), un fallo habitual al copiar Dockerfiles antiguos.
3. **Class Data Sharing (CDS / AOT)**: puedes pre-generar archivos de entrenamiento con `-XX:ArchiveClassesAtExit` o AOT cache en la fase builder para ahorrar cientos de milisegundos en cada arranque.

</details>

> **Trampa común:** Usar `COPY target/*.jar /app.jar` por comodidad; cualquier cambio de una coma en Java invalida la capa de dependencias de 80 MB en cada build y multiplica tráfico en el registro OCI.

#### Glosario del tema

- **Fat / Uber JAR**: artefacto ejecutable autocontenido que agrupa clases de aplicación, dependencias Maven y el cargador de Spring Boot.
- **`layertools`**: utilidad integrada en el JAR de Spring Boot (`-Djarmode=tools`) para inspeccionar y extraer capas ordenadas por estabilidad.

#### Ejercicio verificable

Compila este mini script Java para validar el orden lógico de capas y qué comando extrae el JAR empaquetado de tu proyecto.

```java
public class LayerPlan {
  public static void main(String[] args) {
    String[] orderedLayers = {"dependencies", "spring-boot-loader", "snapshot-dependencies", "application"};
    System.out.println(String.join(" -> ", orderedLayers));
  }
}
```

<details>
<summary>Ver solución comentada</summary>

El orden `dependencies -> spring-boot-loader -> snapshot-dependencies -> application` coloca lo más estable arriba (caché duradera) y el código propio al final (cambia en cada commit). En tu proyecto real ejecutas `./mvnw -q -DskipTests package` seguido de `java -Djarmode=tools -jar target/app.jar extract --layers`.

</details>

---

### Tema 2: GraalVM Native Image · Avanzado · 60 min

> **Problema real:** Un servicio serverless o función escalada desde cero tarda 4 segundos en responder bajo JVM estándar y consume 380 MB RSS por réplica, disparando costes y timeouts en picos repentinos.

> **Modelo mental:** GraalVM Native Image reemplaza al intérprete y JIT en ejecución por una compilación **ahead-of-time (AOT)** a binario nativo de máquina: arrancas en milisegundos con mucha menos RAM inicial, a cambio de compilaciones largas y una lista cerrada de lo que usa reflexión.

<details>
<summary>Capa 1: Versión esencial — Cómo funciona Spring Boot AOT + Native</summary>

- **En build time**: `spring-boot-maven-plugin` ejecuta procesamiento AOT (`process-aot`) para reemplazar escaneo de classpath y proxys dinámicos por código Java estático explícito, y GraalVM `native-image` compila el universo alcanzable a ejecutable nativo (`./mvnw -Pnative native:compile`).
- **Ganancia típica**: arranque en decenas de milisegundos (`~50–150 ms`) y consumo inicial RSS drásticamente menor.

</details>

<details>
<summary>Capa 2: Profundización profesional — Trade-offs reales y `RuntimeHints`</summary>

1. **Throughput pico vs arranque**: la JVM con JIT perfilando código caliente (C2 compiler) suele alcanzar mayor throughput sostenido y menor latencia p99 en cargas estables largas que un binario nativo sin Profile-Guided Optimization (PGO).
2. **Reflexión y recursos**: librerías externas que cargan clases con `Class.forName` o leen ficheros de classpath sin registrar fallarán en nativo salvo que registres `RuntimeHints` (`RuntimeHintsRegistrar`) o uses el tracing agent de GraalVM en tests.
3. **Pruebas obligatorias**: añade pruebas sobre el binario nativo compilado en CI (`./mvnw -Pnative test`), nunca asumas que pasar tests en JVM garantiza que el binario nativo funcione.

</details>

> **Trampa común:** Migrar un monolito pesado a Native Image sin medir primero: aumentas el tiempo de CI de 2 a 15 minutos, sufres errores de reflexión no registrada y pierdes optimizaciones JIT si el servicio corre 24/7 con tráfico alto estable.

#### Glosario del tema

- **AOT (Ahead-Of-Time)**: análisis y generación de artefactos estáticos en tiempo de compilación antes de arrancar en producción.
- **`RuntimeHints`**: contrato de Spring Framework 6+/7 para declarar reflexión, proxies JDK y recursos requeridos por ejecutables nativos.

#### Ejercicio verificable

¿Cuándo justifica GraalVM Native Image su coste de build frente a una JVM tradicional?

<details>
<summary>Ver solución comentada</summary>

Se justifica principalmente en escalado a cero (scale-to-zero / serverless), CLIs, workers efímeros o entornos muy restringidos en RAM por pod. Para servicios backend 24/7 con alto tráfico sostenido, JVM + AOT Cache suele rendir mejor y con menor fricción operativa.

</details>

---

### Tema 3: AOT Cache (Project Leyden / JDK 25) y CRaC · Avanzado · 60 min

> **Problema real:** Necesitas reducir el tiempo de arranque a la mitad para mejorar el autoescalado, pero tus librerías heredadas usan reflexión dinámica incompatible con GraalVM Native Image.

> **Modelo mental:** Mientras Native Image congela y recorta toda la JVM, **Project Leyden (AOT Cache en JDK 24/25)** y **CRaC** conservan toda la potencia del JIT estándar: Leyden precalcula clases y perfiles de métodos entre arranques (`JEP 483/514/515`), y CRaC toma una "foto congelada" del proceso ya calentado para restaurarlo al instante.

<details>
<summary>Capa 1: Versión esencial — AOT Cache en JDK 25 sin cambiar tu código</summary>

Java 25 (JEP 514 y JEP 515) integra la caché AOT directamente con bandera CLI ergonómica:

```bash
# Paso 1: Entrenamiento breve en CI para generar app.aot (carga y warmup inicial)
java -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh -jar target/app.jar

# Paso 2: Producción arranca leyendo el caché AOT con la misma JVM estándar
java -XX:AOTCache=app.aot -jar target/app.jar
```

Conservas compatibilidad total con reflexión, agentes de observabilidad y optimización JIT C2 completa.

</details>

<details>
<summary>Capa 2: Profundización profesional — CRaC (Coordinated Restore at Checkpoint)</summary>

- **CRaC** congela la memoria del proceso tras arrancar e inicializar caches/pools, restaurando desde checkpoint en decenas de milisegundos.
- Exige gestionar el ciclo de vida de recursos abiertos mediante `SmartLifecycle` / `org.crac.Resource` (`beforeCheckpoint` cierra sockets y pools Hikari; `afterRestore` los reabre con credenciales vigentes), además de soporte del kernel en Linux (`CAP_CHECKPOINT_RESTORE`).

</details>

> **Trampa común:** Guardar un checkpoint CRaC con conexiones JDBC activas, secretos efímeros o generadores aleatorios ya sembrados sin implementar hooks de cierre y reapertura: las réplicas restauradas compartirán tokens o sockets rotos.

#### Glosario del tema

- **Project Leyden / AOT Cache**: caché estática de clases cargadas y perfiles JIT generada en entrenamiento para acelerar arranque y warmup sobre JVM estándar.
- **CRaC**: mecanismo coordinado de checkpoint/restore de memoria de JVM que exige cerrar y reabrir descriptores de red y BD.

#### Ejercicio verificable

Ejecuta `StartupCheck.java` localmente para practicar la medición explícita de latencia en nanosegundos antes de comparar arranque real con y sin `-XX:AOTCache`.

```java
public class StartupCheck {
  public static void main(String[] args) {
    long t0 = System.nanoTime();
    int sum = 0;
    for (int i = 0; i < 1000; i++) sum += i;
    long ms = (System.nanoTime() - t0) / 1_000_000;
    System.out.println("sum=" + sum + " ms>=0=" + (ms >= 0));
  }
}
```

<details>
<summary>Ver solución comentada</summary>

Para evaluar mejoras reales de arranque no midas suposiciones: compara tiempos reales `Started ... in X seconds`, memoria RSS y p95 de las primeras 100 peticiones bajo el mismo tráfico sintético con y sin `app.aot` en tu JVM JDK 25.

</details>

---

### Tema 4: Health checks separados para Kubernetes (`liveness`, `readiness`, `startup`) · Intermedio · 45 min

> **Problema real:** La base de datos sufre un microcorte de 8 segundos; Kubernetes detecta que tu `/actuator/health` devuelve `503`, asume que el pod está roto y reinicia los 20 pods a la vez, colapsando todo el clúster cuando la DB vuelve.

> **Modelo mental:** **`liveness`** pregunta "¿estoy vivo o me quedé bloqueado en deadlock y hace falta reiniciarme?". **`readiness`** pregunta "¿estoy en condiciones de recibir tráfico ahora mismo (o debo salir temporalmente del balanceador hasta que vuelva la DB)?". Mezclarlas convierte un hipo externo en un apocalipsis de reinicios.

<details>
<summary>Capa 1: Versión esencial — Actuator probes habilitadas correctamente</summary>

```yaml
management:
  endpoint:
    health:
      probes:
        enabled: true
  endpoints:
    web:
      exposure:
        include: health,info,prometheus
```

Esto expone dos endpoints separados listos para Kubernetes:
- `/actuator/health/liveness` (`livenessState`: solo estado interno del proceso, **sin** PostgreSQL ni Redis).
- `/actuator/health/readiness` (`readinessState`: puede incluir dependencias críticas o flags de drenado en `graceful shutdown`).

</details>

<details>
<summary>Capa 2: Profundización profesional — `startupProbe` y Graceful Shutdown</summary>

- Si tu servicio tarda 35 segundos en migrar esquema o calentar caché al iniciar, usa **`startupProbe`** en Kubernetes para que `livenessProbe` no lo mate a los 15 segundos durante un despliegue lento.
- Combina `server.shutdown: graceful` con `spring.lifecycle.timeout-per-shutdown-phase: 25s` y un `preStop` breve (`sleep 5`) si el balanceador tarda un par de segundos en propagar la retirada del pod de `Endpoints`.

</details>

> **Trampa común:** Incluir el `DataSourceHealthIndicator` dentro del grupo `liveness`. Si PostgreSQL hace un failover de 10 segundos, Kubernetes reiniciará todos tus pods de Spring Boot en bucle (`CrashLoopBackOff`).

#### Glosario del tema

- **`livenessProbe`**: sonda que decide si Kubernetes reinicia el contenedor.
- **`readinessProbe`**: sonda que decide si Kubernetes enruta o retira tráfico hacia el pod sin matarlo.
- **`startupProbe`**: sonda inicial exclusiva para aplicaciones con arranque lento que protege al pod antes de activar liveness.

#### Ejercicio verificable

Ejecuta `ProbeState.java` para distinguir qué código debe emitirse cuando cae la base de datos frente a cuando falla el proceso interno.

```java
public class ProbeState {
  static String health(boolean dbUp, boolean appUp) {
    if (!appUp) return "LIVENESS_DOWN";
    if (!dbUp) return "READINESS_DOWN";
    return "UP";
  }

  public static void main(String[] args) {
    System.out.println(health(true, true));
    System.out.println(health(false, true));
    System.out.println(health(true, false));
  }
}
```

<details>
<summary>Ver solución comentada</summary>

Imprime `UP`, `READINESS_DOWN`, `LIVENESS_DOWN`. Cuando `dbUp == false` pero la aplicación está sana, solo cae `readiness` para cortar tráfico entrante sin reiniciar el pod ni disparar el tráfico de arranque contra la DB convaleciente.

</details>

---

### Tema 5: Imágenes OCI con Buildpacks (`spring-boot:build-image`) · Intermedio · 45 min

> **Problema real:** Cada microservicio de la empresa mantiene su propio `Dockerfile` artesanal: unos usan Alpine viejo con bugs DNS, otros corren como `root` y otros olvidan actualizar certificados JDK.

> **Modelo mental:** Cloud Native Buildpacks son una línea de montaje estandarizada: entregas tu código y Maven (`./mvnw spring-boot:build-image`) ensambla una imagen OCI segura, sin root, con capas exactas y calculador automático de memoria JVM según los límites del contenedor.

<details>
<summary>Capa 1: Versión esencial — Generar imagen OCI sin Dockerfile</summary>

```bash
./mvnw -DskipTests spring-boot:build-image \
  -Dspring-boot.build-image.imageName=ghcr.io/aurora/envios:1.4.0
```

Paketo Buildpacks detecta Java, descarga la JRE configurada, inyecta la capa `application` en orden óptimo e instala `memory-calculator` para ajustar `-Xmx` / metaspace automáticamente al `limits.memory` de Kubernetes.

</details>

<details>
<summary>Capa 2: Profundización profesional — Personalización en `pom.xml` y Trade-offs</summary>

```xml
<plugin>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-maven-plugin</artifactId>
  <configuration>
    <image>
      <builder>paketobuildpacks/builder-jammy-base:latest</builder>
      <env>
        <BP_JVM_VERSION>25</BP_JVM_VERSION>
      </env>
    </image>
  </configuration>
</plugin>
```

**Cuándo usar Dockerfile en vez de Buildpacks**: cuando necesitas paquetes nativos custom del sistema operativo (`ffmpeg`, `wkhtmltopdf`) o políticas corporativas específicas no cubiertas por buildpacks aprobados.

</details>

> **Trampa común:** Asumir que la JVM en contenedor ajustará todo mágicamente sin límites cgroups o mezclando `Dockerfile` manual con porcentajes hardcoded de `-Xmx4g` en pods con límite de 1 GB (OOMKilled).

#### Glosario del tema

- **OCI Image (Open Container Initiative)**: formato abierto estándar de imágenes de contenedores compatible con Docker, containerd y Podman.
- **Buildpacks (Paketo)**: conjunto modular de scripts que inspeccionan fuente/JAR y producen imágenes reproducibles y auditables (incluyendo SBOM).

#### Ejercicio verificable

¿Por qué la generación con `spring-boot:build-image` aporta valor en equipos con decenas de microservicios frente a copiar un `Dockerfile` por repo?

<details>
<summary>Ver solución comentada</summary>

Centraliza actualizaciones de base OS/JRE, configuración automática de memoria según cgroups, usuario no-root, capas óptimas y emisión de SBOM en el builder corporativo sin tener que editar manualmente 50 Dockerfiles cuando sale un parche CVE del sistema operativo o del JDK.

</details>

---

## Cierre del módulo

Un empaquetado de nivel profesional combina imágenes OCI por capas o Buildpacks reproducibles, elección medida entre JVM + AOT Cache, CRaC o Native Image según carga real, y sondas `liveness`/`readiness`/`startup` separadas junto con graceful shutdown.
