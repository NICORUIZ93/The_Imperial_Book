# Módulo 1: Inversión de Control (IoC), beans y configuración con perfiles

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Inversión de Control (IoC), beans y configuración con perfiles**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Contenedor IoC e inyección de dependencias por constructor**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Inversión de Control (IoC), beans y configuración con perfiles**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Spring Boot construye un **Contenedor de Inversión de Control (IoC)** que instancia y conecta tus *beans* mediante inyección de dependencias, envueltos por proxies dinámicos (AOP) para manejar transacciones (`@Transactional`), seguridad y persistencia JPA. Entender el ciclo de vida del bean, la frontera transaccional y la separación Controlador → Servicio → Repositorio evita fugas y acoplamiento. En este módulo aplicas exactamente ese principio al trabajar con **Inversión de Control (IoC), beans y configuración con perfiles**.

**Ficha conceptual (las 5 preguntas clave para Inversión de Control (IoC), beans y configuración con perfiles):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Inversión de Control (IoC), beans y configuración con perfiles** dentro de `spring-boot`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Inversión de Control (IoC), beans y configuración con perfiles** en proyectos de spring boot. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `spring-boot`. |
| **Por qué se aplica aquí** | Porque dominar **Inversión de Control (IoC), beans y configuración con perfiles** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Inversión de Control (IoC), beans y configuración con perfiles**. |


### Tema 1: Contenedor IoC e inyección de dependencias por constructor · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- explicar qué hace el contenedor IoC (`ApplicationContext`) al instanciar y conectar tus clases
- aplicar inyección por constructor con campos `private final` en lugar de `@Autowired` sobre campos
- probar un `@Service` con JUnit puro sin levantar Spring

**Problema real:** Inyectar con `@Autowired` directo en campos privados (`@Autowired private CatalogoRepo repo;`) oculta dependencias obligatorias, impide usar `final` y te impide instanciar la clase fácilmente en pruebas unitarias.

#### Cómo funciona

```mermaid
flowchart LR
  Ctx["ApplicationContext (Spring)"] -->|"crea bean"| Repo["@Repository CatalogoMemoria"]
  Repo -->|"inyecta en constructor"| Svc["@Service CatalogoService"]
  Svc -->|"inyecta en constructor"| Ctrl["@RestController CatalogoController"]
```

1. **Marcar estereotipos semánticos:** `@RestController` (borde HTTP), `@Service` (reglas de negocio), `@Repository` (acceso a datos).
2. **Declarar campos `private final`:** Garantiza inmutabilidad y dependencias obligatorias desde el nacimiento del bean.
3. **Omitir `@Autowired` con constructor único:** Spring inyecta automáticamente el único constructor público de la clase.

#### Conceptos clave
- **IoC (Inversión de Control):** Principio donde el contenedor de Spring crea y enlaza las dependencias en lugar de que cada clase haga `new` manualmente.
- **Bean singleton:** Alcance por defecto en Spring: existe una única instancia compartida del bean por `ApplicationContext`, por lo que los servicios deben ser sin estado mutable (*stateless*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/catalogo
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/catalogo/CatalogoService.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.catalogo;

import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Repository;
import org.springframework.stereotype.Service;

@Repository
class CatalogoRepositorio {
    private final Map<String, Long> precios = Map.of("CAF-001", 1490L, "TAZ-002", 2990L);
    Optional<Long> precioPorSku(String sku) { return Optional.ofNullable(precios.get(sku)); }
}

@Service
public class CatalogoService {
    private final CatalogoRepositorio repo;

    public CatalogoService(CatalogoRepositorio repo) {
        this.repo = repo;
    }

    public long obtenerPrecioCentavos(String sku) {
        return repo.precioPorSku(sku.trim().toUpperCase())
            .orElseThrow(() -> new IllegalArgumentException("SKU no encontrado: " + sku));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Al usar constructor único con `private final CatalogoRepositorio repo`, puedes probar `new CatalogoService(repo)` en JUnit sin arrancar Spring, y en ejecución Spring inyecta el bean automáticamente.

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Guardar estado mutable de un usuario (como `private String clienteActual;`) como campo en un `@Service`: como el bean es *singleton*, dos peticiones HTTP simultáneas se sobrescribirían los datos entre sí.

**Si algo falla:**
- **`Parameter 0 of constructor required a bean of type ... that could not be found`:** Olvidaste anotar la clase colaboradora con `@Service`/`@Repository` o está fuera del paquete escaneado.

#### Ejercicio verificable 1
¿Por qué un `@Service` en Spring Boot no debe guardar datos de una petición HTTP concreta en un campo mutable de instancia?

**Respuesta esperada:** Porque por defecto es un singleton compartido por todos los hilos/peticiones concurrentes

</details>

### Tema 2: Múltiples implementaciones (@Primary, @Qualifier) y @Bean explícitos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- resolver el error `expected single matching bean but found 2` con `@Primary` o `@Qualifier`
- registrar clases externas (como `Clock` o `HttpClient`) usando `@Configuration` + `@Bean`
- inyectar listas o mapas de estrategias (`Map<String, PoliticaEnvio>`) directamente desde el contenedor

**Problema real:** Añades una segunda implementación de una interfaz para pruebas o otro país y al arrancar Spring detiene el arranque con `NoUniqueBeanDefinitionException`.

#### Cómo funciona

```mermaid
flowchart LR
  Int["interface Notificador"] --> B1["@Primary ConsolaNotificador"]
  Int --> B2["@Qualifier('smtp') SmtpNotificador"]
  Cfg["@Configuration"] -->|"@Bean"| Clk["Clock.systemUTC()"]
```

1. **Usar `@Configuration` + `@Bean` para librerías externas:** Por ejemplo `@Bean Clock clock() { return Clock.systemUTC(); }` facilita sustituir el reloj en pruebas.
2. **Desambiguar con `@Primary` o `@Qualifier`:** Evita ambigüedades explícitamente sin condicionales ocultos.
3. **Inyectar `Map<String, Interfaz>` para Strategy:** Spring llena el mapa automáticamente con nombre del bean -> instancia.

#### Conceptos clave
- **`@Bean`:** Método dentro de una clase `@Configuration` cuyo valor retornado se registra como bean en el contenedor.
- **`NoUniqueBeanDefinitionException`:** Excepción lanzada cuando Spring encuentra más de un bean candidato para un punto de inyección sin `@Primary` ni `@Qualifier`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/java/com/aurora/api/config
```

**Paso 2 — Escribe `src/main/java/com/aurora/api/config/TiempoConfig.java`** dentro de `~/labs/spring-boot/aurora-api`:

```java
package com.aurora.api.config;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class TiempoConfig {
    @Bean
    public Clock relojSistema() {
        return Clock.systemUTC();
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
./gradlew compileJava
```

Ahora cualquier servicio puede recibir `Clock` en su constructor (usando UTC real en producción y `Clock.fixed(...)` en pruebas unitarias).

**Salida esperada:**
```text
BUILD SUCCESSFUL
```

> **Trampa común:** Anotar `@Bean` dentro de una clase normal sin `@Configuration` o intentar inyectar el mismo tipo dos veces sin `@Qualifier`.

**Si algo falla:**
- **`required a single bean, but 2 were found`:** Marca uno como `@Primary` o indica `@Qualifier("nombreBean")` en el parámetro del constructor.

#### Ejercicio verificable 2
¿Qué anotación usas dentro de `@Configuration` para registrar como bean una clase de librería externa como `java.time.Clock`?

**Respuesta esperada:** @Bean

</details>

### Tema 3: Configuración limpia con application.yml y perfiles (dev, test, prod) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- organizar la configuración jerárquica en `src/main/resources/application.yml`
- separar ajustes locales (`dev`) de producción (`prod`) usando perfiles de Spring
- inyectar secretos desde variables de entorno (`${DB_PASSWORD}`) sin escribir contraseñas en Git

**Problema real:** Alguien deja la contraseña de producción en `application.properties`, hace `git push` y expone las credenciales de toda la empresa.

#### Cómo funciona

```mermaid
flowchart LR
  Base["application.yml (común)"] --> Merge["Entorno Spring"]
  Prof["SPRING_PROFILES_ACTIVE=prod -> application-prod.yml"] --> Merge
  Env["Variables de entorno (DB_PASS)"] --> Merge
```

1. **Usar YAML por claridad jerárquica:** Evita repetir prefijos largos como `spring.datasource...` en cada línea.
2. **Activar perfil externamente:** Arranca con `SPRING_PROFILES_ACTIVE=dev ./gradlew bootRun` sin editar archivos al cambiar de entorno.
3. **Nunca committear secretos:** Usa `${AURORA_API_KEY:clave-local-dev}` solo con fallback inofensivo en `dev`, y exige `${DB_PASSWORD}` sin fallback en `prod`.

#### Conceptos clave
- **Configuración externalizada:** Práctica *12-Factor* de separar código inmutable de parámetros de entorno y secretos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/main/resources
```

**Paso 2 — Escribe `src/main/resources/application.yml`** dentro de `~/labs/spring-boot/aurora-api`:

```yaml
server:
  port: 8080
  shutdown: graceful

spring:
  application:
    name: aurora-api

aurora:
  iva-porcentaje: 19

---
spring:
  config:
    activate:
      on-profile: dev
logging:
  level:
    com.aurora.api: DEBUG
```

Ejecuta en tu terminal dentro de `~/labs/spring-boot/aurora-api`:

```bash
SPRING_PROFILES_ACTIVE=dev ./gradlew bootRun --args="--server.port=8080"
```

El separador `---` permite definir el bloque `dev` en el mismo archivo o en `application-dev.yml`. `server.shutdown: graceful` ya prepara el apagado limpio de peticiones en vuelo.

**Salida esperada:**
```text
The following 1 profile is active: "dev"
Started AuroraApiApplication ...
```

**Trampa común:** Mezclar tabuladores y espacios en YAML: YAML solo permite espacios (normalmente 2 por nivel) y falla al arrancar con `ScannerException` si pegas tabs.

**Si algo falla:**
- **`No active profile set, falling back to 1 default profile`:** Pasa `SPRING_PROFILES_ACTIVE=dev` o `--spring.profiles.active=dev`.

#### Ejercicio verificable 3
¿Qué variable de entorno estándar activa el perfil `prod` al ejecutar una aplicación Spring Boot?

**Respuesta esperada:** SPRING_PROFILES_ACTIVE=prod

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Contenedor IoC e inyección de dependencias por constructor**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Inversión de Control (IoC), beans y configuración con perfiles** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `@Service` declara `private String usuarioActual;` como campo de instancia y lo modifica en cada petición HTTP; bajo concurrencia, un cliente empieza a ver el nombre de otro cliente. ¿Por qué ocurre y cómo se corrige?

#### Procedimiento recomendado antes de programar (Inversión de Control (IoC), beans y configuración con perfiles)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Inversión de Control (IoC), beans y configuración con perfiles** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Inversión de Control (IoC), beans y configuración con perfiles** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Inversión de Control (IoC), beans y configuración con perfiles** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Inversión de Control (IoC), beans y configuración con perfiles** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Inversión de Control (IoC), beans y configuración con perfiles** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Inversión de Control (IoC), beans y configuración con perfiles** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/spring-boot/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/spring-boot/2).
