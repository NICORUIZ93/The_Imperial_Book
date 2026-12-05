# Módulo 0: Fundamentos de Spring: IoC, DI y AOP

**Entorno comprobado para esta edición (2026-11-25):** Linux x86_64 (Ubuntu 24.04, 2 núcleos y 7 GB de memoria
compartidos con otros procesos), OpenJDK 25.0.5.1, Gradle 9.9.2 con el *wrapper* (Gradle corre sobre el JDK 21 del
sistema y compila con la *toolchain* 25), Spring Boot 4.2.0, Spring Framework 7.1.0, Tomcat 11.0.27, AspectJ
1.9.27 y Jackson 3.1.8. Todo se ejecutó en `~/labs/spring/sb0`: 16 programas de demostración, 7 pruebas JUnit, la
aplicación del proyecto con `curl`, un apagado real con `SIGTERM`, una prueba de carga con 100 peticiones simultáneas
y cuatro mediciones de arranque. Límite honesto: la máquina estaba cargada (promedio de carga entre 7 y 10 con 2
núcleos), así que los segundos y milisegundos de tu equipo serán otros; lo que se repite son las proporciones.

Spring es, antes que nada, un programa que **crea tus objetos por ti** y los conecta entre sí. Todo lo demás del
curso —controladores REST, transacciones, seguridad, repositorios— se apoya en ese mecanismo. Si no lo entiendes,
cada anotación parece magia y cada error de arranque parece un muro. Si lo entiendes, un mensaje como «required a
single bean, but 2 were found» se lee en cinco segundos.

Este módulo construye una pequeña API de envíos (guías `EN-4471`, tarifas por ciudad, repartidores) y, en el camino,
abre el contenedor por dentro: cómo registra definiciones, en qué orden crea los objetos, cuándo los envuelve en
proxies y cómo se apaga sin cortar una entrega a la mitad.

**Al terminar este módulo podrás:**
- explicar qué hace el contenedor de Spring en cada fase (definiciones, creación, inyección, inicialización, cierre);
- escribir servicios con inyección por constructor y probarlos sin arrancar Spring;
- leer el informe de autoconfiguración y escribir una autoconfiguración propia con `@ConditionalOnMissingBean`;
- predecir el orden de los ganchos del ciclo de vida y comprobar un apagado ordenado con `SIGTERM`;
- crear un aspecto `@Around` y diagnosticar por qué un método no pasa por el proxy;
- resolver la ambigüedad entre varias implementaciones con `@Primary`, `@Qualifier`, `List` y `Map`, y evaluar SpEL;
- activar hilos virtuales, propagar contexto con `ScopedValue` y medir el arranque con la caché AOT de la JVM.

**Esquema del módulo:**
1. Inversión de control y el contenedor de Spring.
2. Inyección por constructor frente a inyección por campo.
3. Estereotipos, autoconfiguración y *scopes*.
4. Ciclo de vida de los beans y apagado ordenado.
5. Proxies y AOP: `@Aspect`, `@Around` y `BeanPostProcessor`.
6. Varias implementaciones (`@Primary`, `@Qualifier`) y expresiones SpEL.
7. Java moderno para Spring Boot: hilos virtuales, *scoped values*, *pattern matching* y AOT/arranque.
8. Proyecto 00: la API de envíos con todo lo anterior.

**Qué necesitas saber antes:** interfaces (Java, Módulo 1, Tema 3); `record` (Java, Módulo 1, Tema 5);
excepciones comprobadas y no comprobadas (Java, Módulo 3, Tema 1); lambdas y streams (Java, Módulo 4, Tema 1);
hilos virtuales (Java, Módulo 5, Tema 3); `ScopedValue` (Java, Módulo 5, Tema 6); `sealed` y *pattern matching*
(Java, Módulo 7, Temas 1 y 2); `build.gradle.kts` (Java, Módulo 8, Tema 1); JUnit (Java, Módulo 9, Tema 1);
reflexión y anotaciones (Java, Módulo 19, Tema 1); proxies dinámicos (Java, Módulo 19, Tema 7); CDS y AOT de la JVM
(Java, Módulo 14, Tema 5). También necesitas una terminal con `curl`.

**Qué no se repite:** cómo funciona HTTP ni cómo se escribe un controlador REST completo (Módulo 2), la
configuración con `application.yml` y los perfiles (Módulo 1), y las transacciones, que son el uso más importante de
los proxies (Módulo 3). Aquí los controladores son mínimos: solo sirven para observar el contenedor.

**Prepara el proyecto:** crea el proyecto con Spring Initializr desde la terminal. La orden pide un proyecto Gradle
con Kotlin DSL, Java 25, Spring Boot 4.2.0 y tres dependencias: Spring Web, Validation y Actuator.

```text
$ mkdir -p ~/labs/spring && cd ~/labs/spring
$ curl -s https://start.spring.io/starter.zip -d type=gradle-project-kotlin -d language=java -d bootVersion=4.2.0 -d javaVersion=25 -d groupId=com.academia -d artifactId=sb0 -d name=sb0 -d packageName=com.academia.envios -d dependencies=web,validation,actuator -o sb0.zip && unzip -q -o sb0.zip -d sb0 && rm sb0.zip && find sb0 -type f | sort
sb0/.gitattributes
sb0/.gitignore
sb0/HELP.md
sb0/build.gradle.kts
sb0/gradle/wrapper/gradle-wrapper.jar
sb0/gradle/wrapper/gradle-wrapper.properties
sb0/gradlew
sb0/gradlew.bat
sb0/settings.gradle.kts
sb0/src/main/java/com/academia/envios/Sb0Application.java
sb0/src/main/resources/application.properties
sb0/src/test/java/com/academia/envios/Sb0ApplicationTests.java
```

Initializr ya no ofrece la dependencia «AOP» para Spring Boot 4: el *starter* cambió de nombre a
`spring-boot-starter-aspectj`, y se agrega a mano. Este es el `build.gradle.kts` completo del laboratorio. Además del
*starter* de AspectJ, trae una tarea `demo` que ejecuta cualquier clase con `main` usando el *classpath* de la
aplicación, y declara la clase principal del jar (el Tema 7 explica por qué hace falta).

```kotlin
plugins {
	java
	id("org.springframework.boot") version "4.2.0"
	id("io.spring.dependency-management") version "1.1.7"
}

group = "com.academia"
version = "0.0.1-SNAPSHOT"

java {
	toolchain {
		languageVersion = JavaLanguageVersion.of(25)
	}
}

repositories {
	mavenCentral()
}

dependencies {
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	// AOP con AspectJ (Tema 5); en Spring Boot 4 el starter se llama «aspectj»
	implementation("org.springframework.boot:spring-boot-starter-aspectj")
	testImplementation("org.springframework.boot:spring-boot-starter-actuator-test")
	testImplementation("org.springframework.boot:spring-boot-starter-validation-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.withType<Test> {
	useJUnitPlatform()
	testLogging { events("passed", "failed"); showStandardStreams = false }
}

// ./gradlew -q demo -Pclase=com.academia.demos.t1.ContenedorDemo
// ejecuta cualquier clase con main usando el classpath de la aplicación
tasks.register<JavaExec>("demo") {
	group = "aplicación"
	description = "Ejecuta una clase de demostración: -Pclase=<nombre completo>"
	classpath = sourceSets["main"].runtimeClasspath
	mainClass = providers.gradleProperty("clase")
	args = providers.gradleProperty("argumentos").map { it.split(" ") }.getOrElse(emptyList())
}

// Hay varias clases @SpringBootApplication (las demostraciones): se declara cuál arranca el jar
springBoot {
	mainClass = "com.academia.envios.Sb0Application"
}
```

Para no agotar la memoria, limita el *daemon* de Gradle:

```properties
# memoria acotada para el daemon de Gradle (la máquina del curso tiene 2 CPU y 7 GB)
org.gradle.jvmargs=-Xmx1g
org.gradle.daemon.idletimeout=120000
```

Comprueba que las cuatro dependencias directas quedaron en la versión 4.2.0:

```text
$ ./gradlew --no-daemon -q dependencies --configuration runtimeClasspath | grep -E '^[+\\]---' 
+--- org.springframework.boot:spring-boot-starter-actuator -> 4.2.0
+--- org.springframework.boot:spring-boot-starter-validation -> 4.2.0
+--- org.springframework.boot:spring-boot-starter-webmvc -> 4.2.0
\--- org.springframework.boot:spring-boot-starter-aspectj -> 4.2.0
```

La estructura del laboratorio separa las demostraciones de cada tema (`com.academia.demos.tN`, fuera del paquete
que escanea la aplicación) del proyecto final (`com.academia.envios`):

```text
sb0/
├── build.gradle.kts, settings.gradle.kts, gradle.properties
├── scripts/            apagado.sh, carga.sh, arranque.sh (Temas 4 y 7)
├── errores/            dos archivos que NO compilan a propósito (Tema 7)
└── src/main/java/com/academia/
    ├── demos/t1 … t7   un paquete por tema
    ├── ejercicios/     soluciones de los ejercicios verificables
    └── envios/         Proyecto 00: dominio, tarifas, servicio, aop, web
```

## Aprende construyendo

### Tema 1: Inversión de control y el contenedor de Spring · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar qué significa inversión de control con un ejemplo de envíos;
- registrar beans con `@Configuration` y `@Bean` y arrancar un `AnnotationConfigApplicationContext`;
- distinguir la fase de definiciones de la fase de creación, y `BeanFactory` de `ApplicationContext`;
- leer `NoSuchBeanDefinitionException` y saber qué le falta al contenedor.

**Conceptos clave:** inversión de control, contenedor, bean, definición de bean, BeanFactory, ApplicationContext

#### El problema
La API de envíos necesita tres objetos: `TarifaService` cotiza según la ciudad, `RepositorioGuias` guarda las guías
y `RegistroEnvios` usa los dos. Hoy el `main` los crea con `new` y los conecta a mano. Funciona con tres clases.
Con cuarenta, alguien crea un segundo repositorio «por si acaso» y las guías quedan repartidas en dos copias que no
se ven entre sí. ¿Quién debería crear los objetos y garantizar que todos compartan el mismo repositorio?

#### Glosario del tema

**inversión de control**
- **Definición técnica:** principio de diseño en el que un objeto no crea ni busca sus colaboradores; un componente externo se los entrega y además controla cuándo se ejecuta su código.
- **En palabras sencillas:** tú no contratas a tus compañeros de trabajo; la empresa te los asigna el primer día.
- **Dónde se rompe la comparación:** en una empresa puedes pedir otro compañero; en Spring el objeto solo declara qué necesita y no elige la instancia concreta.
- **Ejemplo:** `RegistroEnvios` recibe `TarifaService` en su constructor en vez de escribir `new TarifaService()`.
- **Error típico:** declarar la dependencia en el constructor y, además, crearla con `new` dentro de la clase: hay dos objetos y Spring solo controla uno.

**contenedor**
- **Definición técnica:** el componente de Spring que lee las definiciones de beans, crea las instancias, resuelve sus dependencias, las inicializa y las destruye al cerrar.
- **En palabras sencillas:** la central que fabrica las piezas del programa y las conecta con los cables correctos.
- **Dónde se rompe la comparación:** el contenedor no solo fabrica; también puede envolver tus objetos en otros (proxies, Tema 5).
- **Ejemplo:** `new AnnotationConfigApplicationContext(ConfigEnvios.class)` crea un contenedor con las recetas de `ConfigEnvios`.
- **Error típico:** crear dos contenedores en la misma aplicación y esperar que compartan los objetos.

**bean**
- **Definición técnica:** objeto creado, configurado y gestionado por el contenedor de Spring, identificado por un nombre y un tipo.
- **En palabras sencillas:** un objeto con «registro oficial»: Spring sabe que existe, cómo se llama y quién lo usa.
- **Dónde se rompe la comparación:** cualquier clase puede ser bean; no necesita heredar de nada ni implementar interfaces de Spring.
- **Ejemplo:** el método `@Bean TarifaService tarifaService()` produce un bean llamado `tarifaService`.
- **Error típico:** crear el objeto con `new` y esperar que Spring le inyecte algo: ese objeto no es un bean.

**definición de bean**
- **Definición técnica:** objeto `BeanDefinition` con los metadatos de un bean: clase o método fábrica, *scope*, dependencias, si es perezoso y sus métodos de inicio y fin.
- **En palabras sencillas:** la receta, no el plato: dice cómo preparar el objeto, pero todavía no existe.
- **Dónde se rompe la comparación:** una receta de cocina se usa muchas veces; una definición *singleton* produce un solo objeto.
- **Ejemplo:** la definición de `registroEnvios` tiene `factoryMethodName=registroEnvios` y *scope* vacío (que significa *singleton*).
- **Error típico:** contar definiciones y creer que son objetos creados: antes de `refresh()` hay 6 definiciones y ningún objeto tuyo.

**BeanFactory**
- **Definición técnica:** la interfaz raíz del contenedor (`org.springframework.beans.factory.BeanFactory`); entrega beans por nombre o tipo y los crea cuando se piden.
- **En palabras sencillas:** el almacén básico: guarda recetas y prepara el objeto cuando alguien lo pide.
- **Dónde se rompe la comparación:** un almacén guarda cosas ya hechas; la `BeanFactory` básica las fabrica al primer pedido.
- **Ejemplo:** con `DefaultListableBeanFactory`, `containsSingleton("tarifaService")` es `false` hasta el primer `getBean`.
- **Error típico:** usar una `BeanFactory` sola y esperar que procese `@Autowired` o `@PostConstruct`: eso lo añaden los procesadores que registra el `ApplicationContext`.

**ApplicationContext**
- **Definición técnica:** subinterfaz de `BeanFactory` que añade eventos, recursos, mensajes, perfiles y la creación anticipada de todos los *singletons* al llamar `refresh()`.
- **En palabras sencillas:** el almacén con gerente: al abrir el negocio prepara todo de una vez y avisa cuando está listo.
- **Dónde se rompe la comparación:** «todo de una vez» excluye a los beans perezosos (`@Lazy`) y a los *prototype*.
- **Ejemplo:** Spring Boot crea un `ApplicationContext`; con `spring-boot-starter-webmvc` es uno web con Tomcat embebido.
- **Error típico:** llamar `getBean` antes de `refresh()`: el contexto lanza `IllegalStateException` porque todavía no está activo.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Piensa en una bodega de envíos en Fontibón. El primer día nadie trae su propia báscula de casa. La bodega compra una
báscula, la calibra y la pone en la mesa donde todos pesan. Si cada operario llevara la suya, cada paquete tendría
un peso distinto según quién lo atendiera.

En un programa pasa lo mismo con los objetos. Cuando cada clase crea sus colaboradores con `new`, cada una tiene su
propia «báscula». Eso es lo que muestra `SinSpring.java`: el segundo `RegistroEnvios` creó otro repositorio, y la
guía `EN-4472` quedó en un almacén que nadie más consulta.

La **inversión de control** cambia quién decide. Tu clase ya no crea lo que necesita: lo declara en su constructor.
Otro componente, el **contenedor**, crea una sola báscula y se la entrega a todos. Por eso se llama «inversión»: el
control de la creación pasa de tu código al marco de trabajo.

Spring es ese contenedor. Le das recetas (las **definiciones de bean**) y él produce y conecta los objetos (los
**beans**). En la API de envíos, eso garantiza que `RegistroEnvios` y cualquier otro servicio compartan el mismo
`RepositorioGuias`.

##### 2. Definición formal y vocabulario

La documentación de Spring Framework define el contenedor IoC como el responsable de instanciar, configurar y
ensamblar beans. La interfaz raíz es **BeanFactory**. Su subinterfaz **ApplicationContext** es la que usan las
aplicaciones reales, y la que crea Spring Boot.

Un **bean** es cualquier objeto que el contenedor gestiona. Se identifica por un nombre (`tarifaService`) y por un
tipo (`TarifaService`). Puedes pedirlo de las dos formas: `getBean("tarifaService")` o `getBean(TarifaService.class)`.

Cada bean nace de una **definición de bean** (`BeanDefinition`). La definición guarda la clase o el método fábrica,
el *scope*, si es perezoso y qué métodos llamar al iniciar y al destruir. Con `@Configuration` y `@Bean`, cada
método anotado es un método fábrica: Spring lo llama y guarda lo que devuelve.

La inyección de dependencias (DI) es la forma concreta de la inversión de control en Spring. Los parámetros del
método `registroEnvios(TarifaService tarifas, RepositorioGuias repositorio)` son las dependencias. Spring busca en el
contenedor un bean de cada tipo y los pasa como argumentos.

##### 3. Cómo funciona por dentro, paso a paso

Sigue el recorrido de `ContenedorDemo.java`. Lo importante es que el contenedor trabaja en dos fases separadas.

```java
var ctx = new AnnotationConfigApplicationContext();
ctx.register(ConfigEnvios.class);   // fase 1: solo definiciones
ctx.refresh();                      // fase 2: crear e inyectar los singletons
```

1. El constructor vacío crea un `DefaultListableBeanFactory` interno y registra cinco procesadores de Spring. Entre
   ellos están `ConfigurationClassPostProcessor`, que entiende `@Configuration`, y
   `AutowiredAnnotationBeanPostProcessor`, que entiende `@Autowired`.
2. `register(ConfigEnvios.class)` añade una definición más: la de la propia clase de configuración. Por eso la
   salida dice `definiciones antes de refresh: 6`. Todavía no se ha creado ninguno de tus objetos.
3. `refresh()` ejecuta primero los `BeanFactoryPostProcessor`. `ConfigurationClassPostProcessor` lee `ConfigEnvios`,
   encuentra cuatro métodos `@Bean` y registra cuatro definiciones nuevas. El total pasa a 10.
4. Luego registra los `BeanPostProcessor`, los objetos que podrán modificar cada bean recién creado (Tema 4).
5. Al final, `preInstantiateSingletons()` recorre las definiciones y crea cada *singleton* no perezoso. Para crear
   `registroEnvios` necesita sus dos parámetros: los crea primero, por eso aparecen antes en la salida.
6. Cada instancia queda guardada en un mapa de *singletons*. Los siguientes `getBean` devuelven esa misma instancia:
   por eso `misma instancia: true`.

```mermaid
flowchart LR
  A["register ConfigEnvios"] --> B["6 definiciones: 5 de Spring y configEnvios"]
  B --> C["refresh: ConfigurationClassPostProcessor lee los @Bean"]
  C --> D["10 definiciones"]
  D --> E["registrar BeanPostProcessors"]
  E --> F["crear singletons no perezosos"]
  F --> G["tarifaService y repositorioGuias"]
  G --> H["registroEnvios recibe ambos"]
  F -.->|"@Lazy: espera"| I["bitacora se crea en el primer getBean"]
```

El bean `bitacora` tiene `@Lazy`. Su definición existe desde el paso 3, pero el objeto se crea cuando alguien lo pide.
La línea `creando bitacora` aparece después de `pidiendo bitacora...`, no al arrancar.

La `BeanFactory` sola se comporta distinto. En `FabricaBasicaDemo.java` registras una definición en una
`DefaultListableBeanFactory` y preguntas si la instancia existe: la respuesta es `false`. Solo el primer `getBean`
la crea. El `ApplicationContext` es quien añade la creación anticipada en `refresh()`.

Esa diferencia importa en producción. Con creación anticipada, un error de configuración aparece al arrancar, no a
las tres de la mañana con la primera petición que usa el bean.

##### 4. Reglas, variantes y casos límite

El nombre de un bean declarado con `@Bean` es el nombre del método. Puedes cambiarlo con `@Bean("otroNombre")`. Si
dos definiciones tienen el mismo nombre, Spring Boot detiene el arranque: la sobrescritura de definiciones está
prohibida por defecto (`spring.main.allow-bean-definition-overriding=false`).

El *scope* por defecto es *singleton*: una instancia por contenedor, no por JVM. En la definición aparece como cadena
vacía, que el contenedor interpreta como *singleton*. Por eso la salida muestra `scope=''` y `singleton=true`.

Pedir un bean que no existe lanza `NoSuchBeanDefinitionException`. Por nombre el mensaje es `No bean named
'cotizador' available`. Por tipo es `No qualifying bean of type '...' available`. Ambos significan lo mismo: ninguna
definición coincide.

`@Configuration` tiene un detalle interno. Spring genera una subclase CGLIB de `ConfigEnvios` para que, si un
método `@Bean` llama a otro, reciba el *singleton* ya creado y no una instancia nueva. Con
`@Configuration(proxyBeanMethods = false)` se desactiva esa subclase y se arranca algo más rápido.

`@Lazy` en un bean no basta si otro bean no perezoso lo necesita. El contenedor debe crearlo para inyectarlo. El
Ejercicio verificable 1 lo comprueba.

##### 5. Relación con lo que ya sabes y lo que viene

En Java, Módulo 1, Tema 3 usaste interfaces para separar el qué del cómo. La inversión de control lleva esa idea un
paso más allá: además de depender de una abstracción, tu clase no decide qué objeto concreto recibe.

En Java, Módulo 19, Tema 1 viste reflexión y anotaciones en tiempo de ejecución. El contenedor usa exactamente eso:
lee `@Configuration` y `@Bean` por reflexión y llama a los métodos fábrica con `Method.invoke`.

El Tema 2 explica las formas de inyectar (constructor y campo) y por qué el constructor gana. El Tema 3 cambia las
recetas escritas a mano por el escaneo de `@Component` y por la autoconfiguración de Spring Boot. El Tema 4 abre la
fase de creación y muestra cada gancho del ciclo de vida.

#### Problema resuelto 1.1
Conecta `TarifaService`, `RepositorioGuias` y `RegistroEnvios` con un contenedor de Spring, registra la guía
`EN-4471` (Bogotá, 2,5 kg) y demuestra que todos comparten el mismo repositorio.

**Razonamiento:**
1. Primero ejecuta la versión sin contenedor para ver el defecto: dos repositorios.
2. Las clases del dominio no cambian. Solo dejan de crear sus dependencias y las reciben en el constructor.
3. Una clase `@Configuration` declara las tres recetas con `@Bean`; los parámetros del método son las dependencias.
4. Para ver las dos fases, registra la configuración y llama `refresh()` por separado, contando definiciones.
5. Pide un bean que no existe para conocer el error antes de encontrarlo en un proyecto real.

```java
package com.academia.demos.t1;

// Una guía de envío: número, ciudad de destino y peso en kilos
public record Guia(String numero, String ciudadDestino, double pesoKg) {
}
```

```java
package com.academia.demos.t1;

import java.util.Map;

// Calcula el valor de un envío según la ciudad de destino
public class TarifaService {

    private final Map<String, Long> pesosPorKilo = Map.of(
            "Bogotá", 4200L, "Medellín", 4800L, "Cali", 5100L);

    public TarifaService() {
        System.out.println("[contenedor] creando TarifaService");
    }

    public long cotizar(Guia guia) {
        Long porKilo = pesosPorKilo.get(guia.ciudadDestino());
        if (porKilo == null) {
            throw new IllegalArgumentException("Sin tarifa para " + guia.ciudadDestino());
        }
        return Math.round(porKilo * guia.pesoKg());
    }
}
```

```java
package com.academia.demos.t1;

import java.util.LinkedHashMap;
import java.util.Map;

// Guarda las guías en memoria (en el Módulo 3 esto será una tabla de PostgreSQL)
public class RepositorioGuias {

    private final Map<String, Long> valores = new LinkedHashMap<>();

    public RepositorioGuias() {
        System.out.println("[contenedor] creando RepositorioGuias");
    }

    public void guardar(String numero, long valor) {
        valores.put(numero, valor);
    }

    public int total() {
        return valores.size();
    }
}
```

```java
package com.academia.demos.t1;

// Caso de uso: registrar una guía cotizada. No crea sus dependencias: las recibe.
public class RegistroEnvios {

    private final TarifaService tarifas;
    private final RepositorioGuias repositorio;

    public RegistroEnvios(TarifaService tarifas, RepositorioGuias repositorio) {
        System.out.println("[contenedor] creando RegistroEnvios con " + tarifas.getClass().getSimpleName()
                + " y " + repositorio.getClass().getSimpleName());
        this.tarifas = tarifas;
        this.repositorio = repositorio;
    }

    public long registrar(Guia guia) {
        long valor = tarifas.cotizar(guia);
        repositorio.guardar(guia.numero(), valor);
        return valor;
    }
}
```

```java
package com.academia.demos.t1;

// Versión sin contenedor: el main crea y conecta todo a mano
public class SinSpring {

    public static void main(String[] args) {
        TarifaService tarifas = new TarifaService();
        RepositorioGuias repositorio = new RepositorioGuias();
        RegistroEnvios registro = new RegistroEnvios(tarifas, repositorio);

        System.out.println("EN-4471 -> $" + registro.registrar(new Guia("EN-4471", "Bogotá", 2.5)));
        // Otro programador crea su propio repositorio «por si acaso»: ahora hay dos copias de los datos
        RegistroEnvios otro = new RegistroEnvios(new TarifaService(), new RepositorioGuias());
        otro.registrar(new Guia("EN-4472", "Cali", 1.0));
        System.out.println("guías en el repositorio original: " + repositorio.total());
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t1.SinSpring
[contenedor] creando TarifaService
[contenedor] creando RepositorioGuias
[contenedor] creando RegistroEnvios con TarifaService y RepositorioGuias
EN-4471 -> $10500
[contenedor] creando TarifaService
[contenedor] creando RepositorioGuias
[contenedor] creando RegistroEnvios con TarifaService y RepositorioGuias
guías en el repositorio original: 1
```

```java
package com.academia.demos.t1;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Lazy;

// Las «recetas» de los beans: Spring llama a estos métodos y guarda lo que devuelven
@Configuration
public class ConfigEnvios {

    @Bean
    TarifaService tarifaService() {
        return new TarifaService();
    }

    @Bean
    RepositorioGuias repositorioGuias() {
        return new RepositorioGuias();
    }

    @Bean
    RegistroEnvios registroEnvios(TarifaService tarifas, RepositorioGuias repositorio) {
        return new RegistroEnvios(tarifas, repositorio);
    }

    @Bean
    @Lazy // no se crea al arrancar, sino la primera vez que alguien la pide
    StringBuilder bitacora() {
        System.out.println("[contenedor] creando bitacora (bean perezoso)");
        return new StringBuilder();
    }
}
```

```java
package com.academia.demos.t1;

import java.util.Arrays;

import org.springframework.beans.factory.NoSuchBeanDefinitionException;
import org.springframework.beans.factory.config.BeanDefinition;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

// El contenedor de Spring crea y conecta los objetos a partir de ConfigEnvios
public class ContenedorDemo {

    public static void main(String[] args) {
        var ctx = new AnnotationConfigApplicationContext();
        ctx.register(ConfigEnvios.class);                  // fase 1: solo definiciones
        System.out.println("definiciones antes de refresh: " + ctx.getBeanDefinitionCount());

        ctx.refresh();                                     // fase 2: crear e inyectar los singletons
        System.out.println("definiciones después de refresh: " + ctx.getBeanDefinitionCount());
        System.out.println("beans propios: " + Arrays.stream(ctx.getBeanDefinitionNames())
                .filter(n -> !n.startsWith("org.springframework")).toList());

        BeanDefinition def = ctx.getBeanFactory().getBeanDefinition("registroEnvios");
        System.out.println("registroEnvios -> fábrica=" + def.getFactoryMethodName()
                + ", scope='" + def.getScope() + "', singleton=" + def.isSingleton());

        RegistroEnvios registro = ctx.getBean(RegistroEnvios.class);
        System.out.println("EN-4471 -> $" + registro.registrar(new Guia("EN-4471", "Bogotá", 2.5)));
        System.out.println("misma instancia: " + (registro == ctx.getBean(RegistroEnvios.class)));
        System.out.println("repositorio compartido: " + ctx.getBean(RepositorioGuias.class).total() + " guía(s)");

        System.out.println("pidiendo bitacora...");
        ctx.getBean("bitacora");

        try {
            ctx.getBean("cotizador");
        } catch (NoSuchBeanDefinitionException e) {
            System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage());
        }
        ctx.close();
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t1.ContenedorDemo
definiciones antes de refresh: 6
[contenedor] creando TarifaService
[contenedor] creando RepositorioGuias
[contenedor] creando RegistroEnvios con TarifaService y RepositorioGuias
definiciones después de refresh: 10
beans propios: [configEnvios, tarifaService, repositorioGuias, registroEnvios, bitacora]
registroEnvios -> fábrica=registroEnvios, scope='', singleton=true
EN-4471 -> $10500
misma instancia: true
repositorio compartido: 1 guía(s)
pidiendo bitacora...
[contenedor] creando bitacora (bean perezoso)
NoSuchBeanDefinitionException: No bean named 'cotizador' available
```

**Explicación por partes.**
- **`SinSpring`:** el repositorio original tiene 1 guía, no 2. La guía `EN-4472` quedó en el repositorio que creó
  «otro programador». Nada falló: los datos simplemente se partieron.
- **`definiciones antes de refresh: 6`:** cinco procesadores internos más `configEnvios`. Ninguna línea
  `[contenedor] creando` aparece todavía.
- **Orden de creación:** `TarifaService` y `RepositorioGuias` se crean antes que `RegistroEnvios`, porque son sus
  argumentos. Tú no escribiste ese orden: el contenedor lo dedujo de los parámetros.
- **`definiciones después de refresh: 10`:** las cuatro de los métodos `@Bean` se registraron dentro de `refresh()`.
- **`misma instancia: true` y `repositorio compartido: 1 guía(s)`:** el contenedor entregó el mismo
  `RepositorioGuias` a todos. Ese era el problema que había que resolver.
- **`bitacora`:** se crea después de `pidiendo bitacora...`, porque es `@Lazy`.
- **Última línea:** el contenedor no tiene ninguna definición llamada `cotizador`.

Para comparar con la fábrica básica:

```java
package com.academia.demos.t1;

import org.springframework.beans.factory.support.DefaultListableBeanFactory;
import org.springframework.beans.factory.support.RootBeanDefinition;

// BeanFactory «a pelo»: sin ApplicationContext no hay creación anticipada
public class FabricaBasicaDemo {

    public static void main(String[] args) {
        var fabrica = new DefaultListableBeanFactory();
        fabrica.registerBeanDefinition("tarifaService", new RootBeanDefinition(TarifaService.class));
        System.out.println("definición registrada; ¿instancia creada? " + fabrica.containsSingleton("tarifaService"));
        TarifaService t = fabrica.getBean(TarifaService.class);
        System.out.println("después de getBean; ¿instancia creada? " + fabrica.containsSingleton("tarifaService"));
        System.out.println("Cali 1 kg -> $" + t.cotizar(new Guia("EN-4473", "Cali", 1.0)));
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t1.FabricaBasicaDemo
definición registrada; ¿instancia creada? false
[contenedor] creando TarifaService
después de getBean; ¿instancia creada? true
Cali 1 kg -> $5100
```

La `DefaultListableBeanFactory` sola no creó nada al registrar la definición; esperó al primer `getBean`.

> **Error común.** Pedir un bean con un nombre o tipo que nadie registró. El contenedor responde
> `NoSuchBeanDefinitionException: No bean named 'cotizador' available`. Léelo como «no hay receta con ese nombre».
> Revisa el nombre del método `@Bean` (el nombre del bean es el del método) o que la clase esté registrada.

> **Error común.** Crear un objeto con `new` dentro de un bean «porque es más rápido». En `SinSpring` eso dejó la guía
> `EN-4472` en un repositorio aislado y el total del original en 1. No hay excepción que te avise: solo datos que
> «desaparecen».

> **Buena práctica.** Declara en el constructor todo lo que una clase necesita y deja que el contenedor lo entregue.
> Así el grafo de objetos queda escrito en un solo lugar y cualquier dependencia faltante aparece al arrancar.

> **Prevenir errores.** Deja la creación anticipada activada (`spring.main.lazy-initialization=false`, el valor por
> defecto). Un bean mal configurado falla en el arranque, delante de ti, y no con la primera petición de un cliente.

> **Ingeniería de software.** El contenedor centraliza una decisión que antes estaba repartida en cada `new`. Cambiar
> el repositorio en memoria por uno con PostgreSQL (Módulo 3) será tocar una receta, no cuarenta clases.

#### Checkpoint 1.1
Si en `ContenedorDemo` llamas `ctx.getBean(TarifaService.class)` justo después de `ctx.register(...)` y antes de
`refresh()`, ¿qué crees que pasa?

Respuesta: el contexto todavía no está activo, así que lanza `IllegalStateException` con el mensaje
`org.springframework.context.annotation.AnnotationConfigApplicationContext@4678c730 has not been refreshed yet` (el
número cambia en cada ejecución). En un `ApplicationContext` los beans solo se piden después de `refresh()`.
Comprobado con `ejercicios/t1/Checkpoint1.java`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Crea el paquete del tema
Dentro de `src/main/java/com/academia/demos/` crea el paquete `t1` y copia `Guia`, `TarifaService`,
`RepositorioGuias` y `RegistroEnvios`. Ninguna de esas clases importa nada de Spring: compruébalo con
`grep -l springframework src/main/java/com/academia/demos/t1/*.java`, que solo debe listar `ConfigEnvios`,
`ContenedorDemo` y `FabricaBasicaDemo`.

#### Paso 2 · Ejecuta la versión sin contenedor
Ejecuta `./gradlew -q demo -Pclase=com.academia.demos.t1.SinSpring`. Confirma que el repositorio original termina
con 1 guía aunque registraste 2.

#### Paso 3 · Escribe las recetas
Crea `ConfigEnvios` con los cuatro métodos `@Bean`. Ejecuta `ContenedorDemo` y compara tu salida con la del problema
resuelto: deben coincidir los conteos 6 y 10 y el orden de creación.

#### Paso 4 · Compara con la fábrica básica
Ejecuta `FabricaBasicaDemo`. Luego cambia `ContenedorDemo` para pedir `ctx.getBean("cotizador")` dentro de un
`try` y lee el mensaje.

#### Resumen
- La **inversión de control** quita a tus clases la tarea de crear sus colaboradores; las recibe del **contenedor**.
- Un **bean** es un objeto gestionado por Spring; nace de una **definición de bean** con su receta y su *scope*.
- `refresh()` primero completa las definiciones (de 6 a 10 en el ejemplo) y después crea los *singletons*.
- La **BeanFactory** básica crea cada bean al primer pedido; el **ApplicationContext** los crea todos al arrancar.
- `@Lazy` retrasa la creación hasta el primer `getBean`, salvo que otro bean lo necesite antes.
- Pedir beans antes de `refresh()` lanza `IllegalStateException` («has not been refreshed yet»).
- `NoSuchBeanDefinitionException` significa que no existe ninguna definición con ese nombre o tipo.

#### Ejercicio verificable 1
En una copia de `ConfigEnvios`, marca `repositorioGuias()` con `@Lazy` y arranca el contexto. ¿Se crea el
repositorio al arrancar o al primer `getBean`?

Respuesta esperada: se crea al arrancar. La salida sigue mostrando `[contenedor] creando RepositorioGuias` antes de
cualquier `getBean`, porque `registroEnvios` (que no es perezoso) lo necesita como argumento. Comprobado con
`ejercicios/t1/Ej1.java`.

#### Ejercicio verificable 2
A la misma configuración agrégale un quinto método `@Bean String bodega()`. ¿Cuántas definiciones informa
`getBeanDefinitionCount()` después de arrancar?

Respuesta esperada: `definiciones: 11` (5 de Spring, 1 de la configuración y 5 métodos `@Bean`).

#### Ejercicio verificable 3
Pide `ctx.getBean(Guia.class)`. ¿Qué excepción y qué mensaje obtienes, y por qué `Guia` no es un bean aunque exista
la clase?

Respuesta esperada: `NoSuchBeanDefinitionException` con el mensaje `No qualifying bean of type
'com.academia.demos.t1.Guia' available`. La clase existe, pero ninguna receta la registra: el contenedor solo conoce
lo que tiene definición.

#### En el trabajo
En una empresa de mensajería real, el contenedor de una API de Spring Boot gestiona cientos de beans: tus servicios
más los de Tomcat, Jackson, Actuator, el pool de conexiones y la seguridad. La pequeña API del Proyecto 00, con
solo diez clases propias, ya arranca con 276 definiciones. Cuando un despliegue falla con «No
qualifying bean», el primer diagnóstico es siempre el mismo: ¿qué receta falta y por qué no se registró? Este tema es
la base para responderlo.

</details>

### Tema 2: Inyección por constructor frente a inyección por campo · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- escribir un servicio con inyección por constructor y campos `final`, sin `@Autowired`;
- explicar por qué la inyección por campo produce `NullPointerException` en una prueba unitaria;
- leer el informe «form a cycle» de Spring Boot y romper una dependencia circular;
- decidir cuándo usar inyección por *setter*.

**Conceptos clave:** inyección de dependencias, inyección por constructor, inyección por campo, inyección por setter, dependencia circular

#### El problema
El equipo de tarifas añadió un `CotizadorCampo` con `@Autowired` sobre un campo privado. En la aplicación funciona.
En la prueba unitaria, donde nadie arranca Spring, el mismo cotizador revienta con `NullPointerException` en la
primera línea. Días después, dos servicios de rutas que se llaman entre sí impiden que la aplicación arranque. ¿Qué
forma de inyección evita los dos problemas, y qué hace Spring cuando dos beans se necesitan mutuamente?

#### Glosario del tema

**inyección de dependencias**
- **Definición técnica:** técnica por la que el contenedor entrega a un objeto las instancias de las que depende, a través del constructor, de un método o de un campo.
- **En palabras sencillas:** te entregan las herramientas en la mano en vez de que vayas a buscarlas.
- **Dónde se rompe la comparación:** la entrega puede ocurrir en distintos momentos: al nacer el objeto (constructor) o después (campo, *setter*).
- **Ejemplo:** Spring llama `new CotizadorConstructor(tarifaService)` con el bean `tarifaService` que ya tiene.
- **Error típico:** confundirla con el patrón *Service Locator*: llamar `ctx.getBean(...)` dentro de la clase no es inyección, es buscar.

**inyección por constructor**
- **Definición técnica:** las dependencias son parámetros del constructor; el contenedor resuelve cada parámetro por tipo y llama al constructor una vez.
- **En palabras sencillas:** no te dejan entrar a trabajar sin tu carné y tu uniforme.
- **Dónde se rompe la comparación:** si la clase tiene un solo constructor, Spring lo usa sin necesidad de `@Autowired`.
- **Ejemplo:** `public CotizadorConstructor(TarifaService tarifas)` con `private final TarifaService tarifas`.
- **Error típico:** dejar dos constructores públicos sin marcar ninguno con `@Autowired`: Spring no sabe cuál usar.

**inyección por campo**
- **Definición técnica:** el contenedor crea el objeto con su constructor sin argumentos y después asigna por reflexión los campos anotados con `@Autowired`.
- **En palabras sencillas:** te dejan entrar a trabajar y te llevan las herramientas más tarde, a tu puesto.
- **Dónde se rompe la comparación:** fuera de Spring nadie «lleva las herramientas»: el campo queda en `null` para siempre.
- **Ejemplo:** `@Autowired private TarifaService tarifas;` en `CotizadorCampo`.
- **Error típico:** escribir `new CotizadorCampo()` en una prueba: compila y falla al usarse con `NullPointerException`.

**inyección por setter**
- **Definición técnica:** el contenedor llama a un método `set...` anotado con `@Autowired` después de construir el objeto.
- **En palabras sencillas:** una herramienta opcional que te pueden cambiar durante el turno.
- **Dónde se rompe la comparación:** no se cambia sola: solo cuando alguien vuelve a llamar al *setter*.
- **Ejemplo:** `@Autowired public void setBodega(String bodegaPrincipal)` en el Tema 4.
- **Error típico:** usarla para dependencias obligatorias: el objeto puede existir a medio configurar.

**dependencia circular**
- **Definición técnica:** situación en la que el bean A necesita al bean B para crearse y B necesita a A, directa o indirectamente.
- **En palabras sencillas:** dos personas que solo entran a la oficina si la otra ya está adentro.
- **Dónde se rompe la comparación:** con inyección por campo Spring puede «abrir la puerta» a medias, pero Spring Boot lo prohíbe por defecto.
- **Ejemplo:** `AsignadorRutas` necesita `ServicioRepartidores`, y este necesita `AsignadorRutas`.
- **Error típico:** activar `spring.main.allow-circular-references=true` para callar el error en vez de rediseñar.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Imagina dos formas de contratar a un repartidor. En la primera, el primer día recibe la moto, el casco y el
datáfono en la portería; sin eso no puede empezar. En la segunda, empieza a trabajar y alguien le lleva la moto
«después». Si ese alguien no aparece, el repartidor descubre el problema en su primera entrega.

La **inyección por constructor** es la primera forma. El objeto no puede existir sin sus dependencias, y el
compilador te obliga a pasarlas. La **inyección por campo** es la segunda: el objeto existe primero y Spring rellena
los campos después, por reflexión.

Dentro de la aplicación las dos funcionan, porque Spring siempre «lleva la moto». La diferencia aparece cuando
nadie la lleva: en una prueba unitaria, en una herramienta de línea de comandos o en un desarrollador nuevo que
escribe `new`. Por eso el equipo de Spring recomienda el constructor para todo lo obligatorio.

La **dependencia circular** es otra historia: dos servicios que se necesitan mutuamente. Con constructor no hay
forma de crear ninguno primero. Spring Boot prefiere detener el arranque y mostrarte el ciclo.

##### 2. Definición formal y vocabulario

La **inyección de dependencias** es el mecanismo con el que el contenedor entrega los colaboradores. Spring
Framework reconoce tres puntos de inyección: constructores, métodos (normalmente *setters*) y campos.

En la **inyección por constructor**, cada parámetro es una dependencia. Si la clase tiene un único constructor,
Spring lo usa aunque no lleve `@Autowired`. Si tiene varios, debe haber uno marcado o uno sin parámetros.

En la **inyección por campo**, Spring usa el constructor sin argumentos y luego asigna cada campo `@Autowired`. El
procesador que hace ese trabajo es `AutowiredAnnotationBeanPostProcessor`, registrado por el `ApplicationContext`.

La **inyección por setter** también la hace ese procesador, llamando métodos anotados después de construir. Es útil
para dependencias opcionales o reconfigurables.

Una **dependencia circular** aparece cuando el grafo de dependencias tiene un ciclo. Spring Boot la prohíbe por
defecto con la propiedad `spring.main.allow-circular-references`, cuyo valor por defecto es `false`.

##### 3. Cómo funciona por dentro, paso a paso

Cuando el contenedor crea `CotizadorConstructor`, ocurre esto, en orden:

1. Lee la definición y busca el constructor. Hay uno solo, con un parámetro `TarifaService`.
2. Resuelve el parámetro: busca beans de tipo `TarifaService`. Si no hay ninguno, el arranque falla ahí mismo.
3. Llama al constructor con el bean encontrado. `Objects.requireNonNull` y el campo `final` garantizan que la
   referencia nunca será `null`.
4. El objeto queda completo desde su primera línea de vida. No existe un instante en que esté a medias.

Con `CotizadorCampo` el orden es otro:

1. Llama al constructor sin argumentos. En ese momento `tarifas` vale `null`.
2. Después, `AutowiredAnnotationBeanPostProcessor` encuentra el campo `@Autowired`, resuelve el bean y lo asigna con
   `Field.set` por reflexión.
3. Si el objeto no lo creó Spring, el paso 2 nunca ocurre.

Eso es exactamente lo que muestra `SinContenedorDemo.java`. La JVM incluso te dice qué era `null`:

```java
var porCampo = new CotizadorCampo(); // compila sin problema...
porCampo.cotizarConSeguro(guia);     // ...y falla al usarse
```

El ciclo se ve mejor con un diagrama. Spring marca cada bean como «en creación» antes de resolver sus parámetros.

```mermaid
flowchart TD
  A["crear asignadorRutas: marcado en creación"] --> B["necesita ServicioRepartidores"]
  B --> C["crear servicioRepartidores: marcado en creación"]
  C --> D["necesita AsignadorRutas"]
  D --> E{"¿asignadorRutas ya existe?"}
  E -->|"no: sigue en creación"| F["BeanCurrentlyInCreationException"]
  F --> G["FailureAnalyzer de Boot: form a cycle"]
```

Al volver a pedir `asignadorRutas`, el contenedor ve que ya está en el conjunto «en creación». No puede devolverlo
porque su constructor todavía no terminó. Lanza `BeanCurrentlyInCreationException`, y un `FailureAnalyzer` de
Spring Boot la convierte en el diagrama con flechas `↑ ↓` que verás en la salida.

Con inyección por campo, Spring podría romper el ciclo. Crearía `asignadorRutas` con su constructor vacío, lo
publicaría «a medio hacer» en una caché de referencias tempranas y se lo daría a `servicioRepartidores`. Spring Boot
desactiva ese truco desde la versión 2.6, porque esconde un problema de diseño.

##### 4. Reglas, variantes y casos límite

Con un solo constructor, `@Autowired` sobra; con varios, marca exactamente uno. Los campos inyectados por
constructor pueden ser `final`, y eso los hace seguros para publicar entre hilos según el Modelo de Memoria de Java.

Activar `spring.main.allow-circular-references=true` **no** arregla un ciclo entre constructores. Lo comprobarás en
la salida: el arranque falla igual, porque no existe un objeto a medio hacer que publicar. Esa propiedad solo
permite ciclos entre campos o *setters*.

Hay tres formas legítimas de romper un ciclo. La mejor es extraer la parte compartida a un tercer bean: en el
ejemplo, `ContadorRutas`. La segunda es invertir la dirección con un evento. La tercera, de emergencia, es pedir la
dependencia de forma diferida con `ObjectProvider<T>` o `@Lazy` en el parámetro, que inyecta un proxy.

Si una dependencia es realmente opcional, tienes dos opciones con constructor. Declara el parámetro como
`ObjectProvider<T>` y usa `getIfAvailable()`. O declara `Optional<T>`, que Spring también sabe resolver.

Spring resuelve los parámetros por tipo, y desempata por nombre del parámetro. Para leer esos nombres necesita que
el compilador los guarde con `-parameters`. El *plugin* de Spring Boot para Gradle lo configura solo: `javap -v`
muestra el atributo `MethodParameters` en tus clases compiladas.

##### 5. Relación con lo que ya sabes y lo que viene

En el Tema 1 los parámetros de los métodos `@Bean` eran las dependencias. La inyección por constructor es la misma
idea aplicada a las clases que Spring encuentra solo, con `@Component` (Tema 3).

En Java, Módulo 9, Tema 2 usaste Mockito para aislar dependencias. Con constructor pasas el doble de prueba como
argumento; con campo necesitas reflexión o `@InjectMocks`. La prueba unitaria del Proyecto 00 no usa Mockito ni
Spring: crea `RegistroEnvios` con `new` y objetos reales.

El Tema 4 muestra el momento exacto en que el contenedor hace la inyección por *setter*, entre el constructor y
`@PostConstruct`. El Tema 6 resuelve el caso en que hay dos beans del mismo tipo para un parámetro.

#### Problema resuelto 2.1
Escribe el cotizador con seguro de dos formas, demuestra en una «prueba sin Spring» cuál falla y provoca el ciclo
entre los dos servicios de rutas para leer el informe de Spring Boot.

**Razonamiento:**
1. Las dos versiones calculan lo mismo: tarifa más $1.500 de seguro. Solo cambia cómo reciben `TarifaService`.
2. Un `main` sin contenedor imita una prueba unitaria: crea cada cotizador con `new`.
3. Para el ciclo, dos `@Service` con inyección por constructor, uno apuntando al otro, en una aplicación Spring
   Boot mínima.
4. Luego se prueba si `allow-circular-references=true` lo resuelve, para no creer en el atajo.

```java
package com.academia.demos.t2;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.academia.demos.t1.Guia;
import com.academia.demos.t1.TarifaService;

// Inyección por campo: Spring escribe el campo por reflexión DESPUÉS de crear el objeto
@Component
public class CotizadorCampo {

    @Autowired
    private TarifaService tarifas;

    public long cotizarConSeguro(Guia guia) {
        return tarifas.cotizar(guia) + 1500; // seguro fijo de $1.500
    }
}
```

```java
package com.academia.demos.t2;

import java.util.Objects;

import org.springframework.stereotype.Component;

import com.academia.demos.t1.Guia;
import com.academia.demos.t1.TarifaService;

// Inyección por constructor: sin la dependencia, el objeto no puede existir
@Component
public class CotizadorConstructor {

    private final TarifaService tarifas;

    // con un solo constructor no hace falta @Autowired
    public CotizadorConstructor(TarifaService tarifas) {
        this.tarifas = Objects.requireNonNull(tarifas, "tarifas");
    }

    public long cotizarConSeguro(Guia guia) {
        return tarifas.cotizar(guia) + 1500;
    }
}
```

```java
package com.academia.demos.t2;

import com.academia.demos.t1.Guia;
import com.academia.demos.t1.TarifaService;

// Lo que pasa en una prueba unitaria: tú creas los objetos con new, sin Spring
public class SinContenedorDemo {

    public static void main(String[] args) {
        Guia guia = new Guia("EN-4471", "Medellín", 2.0);

        var porConstructor = new CotizadorConstructor(new TarifaService());
        System.out.println("constructor: $" + porConstructor.cotizarConSeguro(guia));

        var porCampo = new CotizadorCampo(); // compila sin problema...
        try {
            porCampo.cotizarConSeguro(guia);   // ...y falla al usarse
        } catch (NullPointerException e) {
            System.out.println("campo: " + e);
        }
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t2.SinContenedorDemo
[contenedor] creando TarifaService
constructor: $11100
campo: java.lang.NullPointerException: Cannot invoke "com.academia.demos.t1.TarifaService.cotizar(com.academia.demos.t1.Guia)" because "this.tarifas" is null
```

Ahora el ciclo:

```java
package com.academia.demos.t2ciclo;

import org.springframework.stereotype.Service;

// Asigna una guía a un repartidor... y para eso necesita ServicioRepartidores
@Service
public class AsignadorRutas {

    private final ServicioRepartidores repartidores;

    public AsignadorRutas(ServicioRepartidores repartidores) {
        this.repartidores = repartidores;
    }

    public String asignar(String guia) {
        return guia + " -> " + repartidores.disponible();
    }

    public int rutasAbiertas() {
        return 3;
    }
}
```

```java
package com.academia.demos.t2ciclo;

import org.springframework.stereotype.Service;

// ...y ServicioRepartidores necesita a AsignadorRutas: el ciclo está cerrado
@Service
public class ServicioRepartidores {

    private final AsignadorRutas asignador;

    public ServicioRepartidores(AsignadorRutas asignador) {
        this.asignador = asignador;
    }

    public String disponible() {
        return asignador.rutasAbiertas() < 5 ? "Camila Rojas" : "nadie";
    }
}
```

```java
package com.academia.demos.t2ciclo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// Aplicación mínima con dos servicios que se necesitan mutuamente
@SpringBootApplication
public class CicloApp {

    public static void main(String[] args) {
        var ctx = SpringApplication.run(CicloApp.class, args);
        System.out.println("arrancó: " + ctx.getBean(AsignadorRutas.class).asignar("EN-4471"));
        ctx.close();
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t2ciclo.CicloApp -Pargumentos=--spring.main.web-application-type=none
…
***************************
APPLICATION FAILED TO START
***************************

Description:

The dependencies of some of the beans in the application context form a cycle:

┌─────┐
|  asignadorRutas defined in file [~/labs/spring/sb0/build/classes/java/main/com/academia/demos/t2ciclo/AsignadorRutas.class]
↑     ↓
|  servicioRepartidores defined in file [~/labs/spring/sb0/build/classes/java/main/com/academia/demos/t2ciclo/ServicioRepartidores.class]
└─────┘


Action:

Relying upon circular references is discouraged and they are prohibited by default. Update your application to remove the dependency cycle between beans. As a last resort, it may be possible to break the cycle automatically by setting spring.main.allow-circular-references to true.
```

Y con el atajo que sugiere el propio mensaje:

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t2ciclo.CicloApp '-Pargumentos=--spring.main.web-application-type=none --spring.main.allow-circular-references=true' 2>&1 | grep -E 'APPLICATION FAILED|form a cycle|currently in creation|arrancó' | cut -c1-400
2026-11-25T21:03:48.618-05:00  WARN 29239 --- [sb0] [           main] s.c.a.AnnotationConfigApplicationContext : Exception encountered during context initialization - cancelling refresh attempt: org.springframework.beans.factory.UnsatisfiedDependencyException: Error creating bean with name 'asignadorRutas' defined in file [~/labs/spring/sb0/build/classes/java/main/com/academia/demos
APPLICATION FAILED TO START
The dependencies of some of the beans in the application context form a cycle:
```

**Explicación por partes.**
- **`constructor: $11100`:** Medellín cobra $4.800 por kilo; 2 kg son $9.600, más $1.500 de seguro.
- **`campo: java.lang.NullPointerException`:** el mensaje útil de la JVM nombra el culpable: `"this.tarifas" is
  null`. El objeto se creó, pero nadie le asignó el campo.
- **El recuadro `┌─────┐`:** Spring Boot dibuja el ciclo. Cada línea es un bean y las flechas `↑ ↓` indican que se
  necesitan mutuamente.
- **`Action:`:** recomienda eliminar el ciclo y, como último recurso, la propiedad.
- **Con `allow-circular-references=true`:** el arranque falla igual. Con constructores no hay objeto parcial que
  prestar, así que la propiedad no sirve.

> **Error común.** Crear en una prueba un objeto con inyección por campo. El resultado es
> `NullPointerException: Cannot invoke "...TarifaService.cotizar(...)" because "this.tarifas" is null`. La JVM
> te dice qué campo era `null`; la solución es pasar a inyección por constructor, no «arrancar Spring en la prueba».

> **Error común.** Leer «As a last resort, it may be possible to break the cycle automatically by setting
> spring.main.allow-circular-references to true» y activarla. Con constructores el arranque sigue fallando con
> `APPLICATION FAILED TO START`, como muestra la salida.

> **Buena práctica.** Campos `private final` más un único constructor público, sin `@Autowired`. Es la forma que usa
> la documentación de Spring Framework para las dependencias obligatorias.

> **Prevenir errores.** Valida cada argumento del constructor con `Objects.requireNonNull(x, "nombre")`. Si alguien
> pasa `null`, el fallo ocurre al construir y con el nombre del parámetro, no tres llamadas después.

> **Ingeniería de software.** Un constructor con siete parámetros es una señal, no un problema de Spring. La clase
> hace demasiado. La inyección por campo esconde esa señal; el constructor la hace visible.

#### Checkpoint 2.1
`CotizadorCampo` tiene un constructor sin argumentos implícito y `CotizadorConstructor` uno con un parámetro.
¿Cuál de los dos puede tener su campo `tarifas` declarado `final`, y por qué el otro no?

Respuesta: solo `CotizadorConstructor`. Un campo `final` debe asignarse en el constructor. En `CotizadorCampo`, Spring
asigna el campo **después** de construir el objeto, así que no puede ser `final`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Las dos versiones del cotizador
Crea el paquete `demos/t2` con `CotizadorCampo` y `CotizadorConstructor`. Ejecuta `SinContenedorDemo` con
`./gradlew -q demo -Pclase=com.academia.demos.t2.SinContenedorDemo` y confirma el `NullPointerException`.

#### Paso 2 · Provoca el ciclo
Crea el paquete `demos/t2ciclo` con `AsignadorRutas`, `ServicioRepartidores` y `CicloApp`. Ejecuta con
`-Pargumentos=--spring.main.web-application-type=none` (no hace falta un servidor web para ver el ciclo).

#### Paso 3 · Prueba el atajo
Repite el paso 2 agregando `--spring.main.allow-circular-references=true` a los argumentos. Confirma que falla igual.

#### Paso 4 · Rompe el ciclo
Extrae a un tercer servicio `ContadorRutas` el método `rutasAbiertas()`. `ServicioRepartidores` depende de
`ContadorRutas`, no de `AsignadorRutas`. Arranca de nuevo.

#### Resumen
- La **inyección de dependencias** entrega colaboradores por constructor, por *setter* o por campo.
- La **inyección por constructor** crea objetos completos, permite campos `final` y se prueba con `new`.
- La **inyección por campo** asigna por reflexión después de construir; fuera de Spring el campo queda `null`.
- La **inyección por setter** sirve para dependencias opcionales o reconfigurables.
- Una **dependencia circular** entre constructores no se puede resolver; Spring Boot la informa con «form a cycle».
- `allow-circular-references=true` no rompe ciclos de constructor; la solución es rediseñar.

#### Ejercicio verificable 1
Rompe el ciclo del Paso 4 y ejecuta la aplicación. ¿Qué imprime la línea `arrancó:`?

Respuesta esperada: `arrancó: EN-4471 -> Camila Rojas`. Comprobado con `ejercicios/t2/Ej2.java`.

#### Ejercicio verificable 2
Ejecuta `new CotizadorConstructor(null)`. ¿Qué excepción obtienes y qué texto trae?

Respuesta esperada: `java.lang.NullPointerException: tarifas`. Es el mensaje que pasaste a `Objects.requireNonNull`.

#### Ejercicio verificable 3
Escribe el mismo ciclo con inyección por campo (`@Autowired` sobre los dos campos). Arranca sin propiedades y luego
con `--spring.main.allow-circular-references=true`. ¿Qué pasa en cada caso?

Respuesta esperada: sin la propiedad, `APPLICATION FAILED TO START` con el mismo informe de ciclo. Con la propiedad,
arranca e imprime `arrancó: EN-4471 -> Camila Rojas`, porque con campos Spring sí puede prestar un objeto a medio
crear. Que arranque no significa que el diseño esté bien. Comprobado con `ejercicios/t2campo/Ej2Campo.java`.

#### En el trabajo
En las revisiones de código de equipos con Spring, `@Autowired` sobre un campo privado suele pedirse cambiar a
constructor. IntelliJ IDEA marca ese uso con la advertencia «Field injection is not recommended». Los ciclos
aparecen con frecuencia al migrar aplicaciones antiguas a Spring Boot 2.6 o superior, que los prohibió por defecto:
el informe `form a cycle` es el punto de partida para rediseñar.

</details>

### Tema 3: Estereotipos, autoconfiguración y scopes · Intermedio · 55 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- registrar beans con `@Component`, `@Service`, `@Repository` y `@Controller` y explicar en qué se diferencian;
- escribir una autoconfiguración propia que se retire si la aplicación aporta su propio bean;
- leer el informe de condiciones de Spring Boot (`--debug`) para saber por qué un bean está o no está;
- elegir entre los *scopes* `singleton`, `prototype` y `request`, y evitar el error del *prototype* congelado.

**Conceptos clave:** estereotipo, escaneo de componentes, autoconfiguración, condición, scope, proxy de scope

#### El problema
Escribir un método `@Bean` por cada clase no escala: la API de envíos tendrá decenas de servicios. Además, Spring
Boot crea por su cuenta Tomcat, Jackson y un generador de tareas, y nadie escribió esas recetas en tu proyecto.
¿De dónde salen? Y cuando necesitas una etiqueta nueva por cada paquete impreso, o un objeto distinto por cada
petición HTTP, ¿cómo se lo pides al contenedor si por defecto todo es una sola instancia?

#### Glosario del tema

**estereotipo**
- **Definición técnica:** anotación de Spring meta-anotada con `@Component` que marca una clase como candidata a bean e indica su papel: `@Service`, `@Repository`, `@Controller`, `@RestController`, `@Configuration`.
- **En palabras sencillas:** el uniforme que dice en qué área trabaja cada empleado; todos son empleados.
- **Dónde se rompe la comparación:** algunos uniformes dan funciones extra: `@Repository` traduce excepciones de persistencia y `@Controller` recibe peticiones.
- **Ejemplo:** `@Service public static class CotizacionServicio` es, para el contenedor, un `@Component`.
- **Error típico:** creer que `@Service` añade transacciones o seguridad por sí solo: no añade nada más que el registro.

**escaneo de componentes**
- **Definición técnica:** proceso con el que Spring recorre un paquete y sus subpaquetes en el *classpath*, encuentra clases con `@Component` (o un estereotipo) y registra una definición por cada una.
- **En palabras sencillas:** pasar lista en un salón: quien levanta la mano con el uniforme queda inscrito.
- **Dónde se rompe la comparación:** solo se pasa lista en el salón indicado; una clase en otro paquete no se ve aunque tenga uniforme.
- **Ejemplo:** `new AnnotationConfigApplicationContext("com.academia.demos.t3.estereotipos")` encuentra 4 componentes.
- **Error típico:** poner la clase `@SpringBootApplication` en un subpaquete: los servicios de los paquetes hermanos no se escanean.

**autoconfiguración**
- **Definición técnica:** clases `@AutoConfiguration` listadas en `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` que Spring Boot evalúa al arrancar y que registran beans si se cumplen sus condiciones.
- **En palabras sencillas:** el equipo de instalación que trae los muebles básicos, salvo los que tú ya compraste.
- **Dónde se rompe la comparación:** el equipo no mira solo tus muebles: también mira qué hay en el *classpath* y en las propiedades.
- **Ejemplo:** `GeneradorGuiasAutoConfiguration` aporta un `GeneradorGuias` solo si la aplicación no definió uno.
- **Error típico:** marcar una autoconfiguración con `@Component` o dejarla en un paquete escaneado: deja de ser autoconfiguración y sus condiciones se evalúan mal.

**condición**
- **Definición técnica:** implementación de `Condition` asociada a una anotación `@Conditional...` que decide si una definición se registra: `@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`, entre otras.
- **En palabras sencillas:** un «si…, entonces» pegado a una receta.
- **Dónde se rompe la comparación:** se evalúa al registrar definiciones, no cada vez que pides el bean.
- **Ejemplo:** `@ConditionalOnProperty(name = "envios.generador", havingValue = "propio")`.
- **Error típico:** usar `@ConditionalOnMissingBean` en una clase de tu aplicación: el resultado depende del orden en que se registren las definiciones.

**scope**
- **Definición técnica:** la regla que decide cuántas instancias produce una definición y cuánto vive cada una: `singleton` (una por contenedor), `prototype` (una por pedido), `request` y `session` (una por petición o sesión HTTP).
- **En palabras sencillas:** si el objeto es la báscula común de la bodega, la etiqueta de cada paquete o la planilla de un solo turno.
- **Dónde se rompe la comparación:** un *prototype* inyectado en un *singleton* se pide una sola vez, así que deja de ser «uno por uso».
- **Ejemplo:** `@Scope("prototype")` en `Etiqueta`.
- **Error típico:** inyectar un *prototype* directamente en un *singleton* y esperar uno nuevo en cada llamada.

**proxy de scope**
- **Definición técnica:** objeto CGLIB que el contenedor inyecta en lugar del bean real de *scope* corto; en cada llamada busca la instancia que corresponde al *scope* activo (la petición actual).
- **En palabras sencillas:** un recepcionista que, cada vez que preguntas, llama al encargado del turno de ese momento.
- **Dónde se rompe la comparación:** si no hay turno activo (no hay petición), el recepcionista no tiene a quién llamar y lanza un error.
- **Ejemplo:** la clase inyectada es `ContextoPeticion$$SpringCGLIB$$0`.
- **Error típico:** usar el bean `request` al arrancar la aplicación: `Scope 'request' is not active for the current thread`.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Una bodega grande no hace una lista a mano de cada empleado. Cada persona llega con un uniforme, y el supervisor
pasa lista: quien tiene uniforme queda registrado. Eso es el **escaneo de componentes**, y los uniformes son los
**estereotipos**.

Luego llega el equipo de instalación de la casa matriz. Trae escritorios, sillas y una impresora, pero antes revisa:
«¿ya tienen impresora? Entonces no dejo la mía». Esa es la **autoconfiguración** de Spring Boot. Cada mueble viene
con una **condición** escrita.

Por último, no todo debe existir una sola vez. La báscula es una para toda la bodega. Cada paquete necesita su
propia etiqueta. Cada turno usa su planilla y la entrega al final. El **scope** de un bean dice cuál de esos casos
aplica.

En la API de envíos, los servicios son *singleton*. Una etiqueta de paquete es *prototype*. El contexto de una
petición HTTP (quién consulta, cuántas veces) es *request*.

##### 2. Definición formal y vocabulario

`@Component` es la anotación base. Los **estereotipos** `@Service`, `@Repository`, `@Controller` y
`@RestController` están meta-anotados con `@Component`. Spring busca anotaciones dentro de anotaciones, así que los
trata igual al escanear.

El **escaneo de componentes** lo activa `@ComponentScan`. `@SpringBootApplication` lo incluye, junto con
`@SpringBootConfiguration` y `@EnableAutoConfiguration`. El paquete base es el de la clase anotada.

La **autoconfiguración** es una clase `@AutoConfiguration` registrada en el archivo
`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` de algún jar. Spring Boot no la
escanea: la importa después de procesar tus propias configuraciones. Ese orden permite que tus beans ganen.

Cada **condición** se expresa con una anotación `@Conditional...`. Las más usadas son `@ConditionalOnClass` (una
clase existe en el *classpath*), `@ConditionalOnMissingBean` (no hay un bean de ese tipo) y
`@ConditionalOnProperty` (una propiedad tiene cierto valor).

El **scope** se declara con `@Scope`. Para la web hay atajos: `@RequestScope` y `@SessionScope`. Estos dos crean un
**proxy de scope** por defecto (`ScopedProxyMode.TARGET_CLASS`).

##### 3. Cómo funciona por dentro, paso a paso

Al arrancar `AutoconfigApp`, Spring Boot sigue este orden:

1. `ConfigurationClassPostProcessor` procesa `AutoconfigApp`. `@ComponentScan` recorre su paquete y registra los
   componentes que encuentra.
2. Procesa los métodos `@Bean` de tus configuraciones. `generadorPropio` tiene `@ConditionalOnProperty`: se registra
   solo si `envios.generador=propio`.
3. `@EnableAutoConfiguration` lee los archivos `AutoConfiguration.imports` de todos los jars del *classpath*. En
   este laboratorio uno de ellos es tuyo, en `src/main/resources/META-INF/spring/`.
4. Evalúa las condiciones de cada autoconfiguración. Para `generadorSecuencial`, `@ConditionalOnMissingBean`
   pregunta si ya hay un `GeneradorGuias` registrado.
5. Guarda cada decisión, positiva o negativa, en un `ConditionEvaluationReport`. Con `--debug` ese informe se
   imprime completo.

```mermaid
flowchart TD
  A["@SpringBootApplication"] --> B["@ComponentScan: tus @Component"]
  A --> C["tus métodos @Bean con sus condiciones"]
  B --> D["definiciones de la aplicación"]
  C --> D
  D --> E["AutoConfiguration.imports de cada jar"]
  E --> F{"@ConditionalOnMissingBean GeneradorGuias"}
  F -->|"no hay ninguno"| G["registra generadorSecuencial EN-4471"]
  F -->|"ya existe generadorPropio"| H["se retira: Did not match"]
  G --> I["ConditionEvaluationReport"]
  H --> I
```

El archivo de importación es una línea por clase:

```text
com.academia.demos.t3.auto.GeneradorGuiasAutoConfiguration
```

Los *scopes* actúan después, al crear instancias. Para un *singleton*, el contenedor guarda la instancia en su mapa
y la devuelve siempre. Para un *prototype*, crea una nueva en cada `getBean` y no la guarda.

El matiz está en la inyección. `ImpresoraEtiquetas` es *singleton* y se crea una vez. En ese momento pide una
`Etiqueta`, y queda con esa misma para siempre. Por eso `imprimirDirecta()` repite el número.

Con `ObjectProvider<Etiqueta>`, la impresora guarda un proveedor, no una etiqueta. Cada `getObject()` hace un
`getBean` nuevo y obtiene un *prototype* recién creado.

El *scope* `request` usa el proxy de scope. Spring inyecta en `ScopesWebApp` una subclase CGLIB de
`ContextoPeticion`. Cada llamada a un método del proxy busca en `RequestContextHolder` la petición del hilo actual y
pide allí la instancia real. Al terminar la petición, la instancia se descarta.

##### 4. Reglas, variantes y casos límite

El nombre de un componente escaneado es el nombre simple de la clase con la primera letra en minúscula. En clases
anidadas se usa el nombre que devuelve el sistema de tipos sin el paquete, como `Estereotipos.CotizacionServicio`.
Por eso la salida muestra `estereotipos.CotizacionServicio`.

`@Repository` tiene una función extra cuando hay acceso a datos: un `PersistenceExceptionTranslationPostProcessor`
traduce las excepciones del proveedor a la jerarquía `DataAccessException` de Spring. Lo verás en el Módulo 3.

En Spring Boot 4 cada tecnología trae su autoconfiguración en su propio módulo (`spring-boot-webmvc`,
`spring-boot-jdbc`…). Si el módulo no está en el *classpath*, su autoconfiguración ni siquiera aparece en el informe.
En este proyecto no hay ninguna línea sobre `DataSourceAutoConfiguration`, porque no hay dependencia JDBC.

`@ConditionalOnMissingBean` es confiable solo en autoconfiguraciones. Ellas se procesan después de todas tus
definiciones. En tus propias clases, el resultado dependería del orden de registro.

Puedes excluir una autoconfiguración con `spring.autoconfigure.exclude=<clase>` o con
`@SpringBootApplication(exclude = ...)`. El Ejercicio verificable 3 muestra lo que pasa si nadie aporta el bean.

El contenedor no llama a `@PreDestroy` de los *prototype*: entrega la instancia y se olvida de ella. Los *scopes*
`request` y `session` solo existen en un contexto web, y su proxy falla fuera de una petición.

##### 5. Relación con lo que ya sabes y lo que viene

En el Tema 1 escribiste cada receta con `@Bean`. El escaneo crea esas definiciones a partir de las clases. Ambas
formas conviven: `@Bean` sigue siendo la opción para objetos de librerías que no puedes anotar.

En el Tema 2 viste que el contenedor resuelve los parámetros por tipo. Aquí aparece el caso en que el tipo viene de
una autoconfiguración que tú no escribiste: el informe de condiciones te dice de dónde salió.

El proxy de scope es tu primer proxy. El Tema 5 explica el mecanismo general, que también usan `@Transactional`
(Módulo 3) y la seguridad por método (Módulo 5). En el Módulo 1 escribirás condiciones con perfiles.

#### Problema resuelto 3.1
Demuestra que los cuatro estereotipos son `@Component`, crea una autoconfiguración de generador de guías que ceda el
paso a la de la aplicación, y compara los *scopes* `singleton`, `prototype` y `request`.

**Razonamiento:**
1. `AnnotatedElementUtils.hasAnnotation` busca anotaciones también dentro de otras anotaciones: sirve para probar
   la meta-anotación.
2. La autoconfiguración vive en un paquete que la aplicación no escanea, y se registra en el archivo `imports`.
3. La aplicación aporta su propio generador solo con una propiedad, para poder probar los dos caminos.
4. El informe `--debug` confirma por qué se retiró la autoconfiguración.
5. Para los *scopes*, un contador estático numera cada instancia creada.

```java
package com.academia.demos.t3.estereotipos;

import org.springframework.stereotype.Controller;
import org.springframework.stereotype.Repository;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RestController;

// Un ejemplo de cada estereotipo: todos son @Component con un nombre que dice su capa
public final class Estereotipos {

    private Estereotipos() {
    }

    @Repository
    public static class GuiaRepositorio { }

    @Service
    public static class CotizacionServicio { }

    @Controller
    public static class PaginaGuias { }

    @RestController
    public static class GuiaApi { }
}
```

```java
package com.academia.demos.t3.estereotipos;

import java.util.Arrays;
import java.util.List;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.stereotype.Component;

// Escanea el paquete y muestra que cada estereotipo es, en el fondo, un @Component
public class EstereotiposDemo {

    public static void main(String[] args) {
        List<Class<?>> clases = List.of(Estereotipos.GuiaRepositorio.class, Estereotipos.CotizacionServicio.class,
                Estereotipos.PaginaGuias.class, Estereotipos.GuiaApi.class);
        for (Class<?> c : clases) {
            System.out.printf("%-18s @Component=%s  anotación directa=%s%n", c.getSimpleName(),
                    AnnotatedElementUtils.hasAnnotation(c, Component.class),
                    c.getDeclaredAnnotations()[0].annotationType().getSimpleName());
        }
        try (var ctx = new AnnotationConfigApplicationContext("com.academia.demos.t3.estereotipos")) {
            System.out.println("encontrados por el escaneo: " + Arrays.stream(ctx.getBeanDefinitionNames())
                    .filter(n -> n.startsWith("estereotipos")).toList());
        }
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t3.estereotipos.EstereotiposDemo
GuiaRepositorio    @Component=true  anotación directa=Repository
CotizacionServicio @Component=true  anotación directa=Service
PaginaGuias        @Component=true  anotación directa=Controller
GuiaApi            @Component=true  anotación directa=RestController
encontrados por el escaneo: [estereotipos.CotizacionServicio, estereotipos.GuiaApi, estereotipos.GuiaRepositorio, estereotipos.PaginaGuias]
```

La autoconfiguración y la aplicación que la usa:

```java
package com.academia.demos.t3.auto;

// Contrato: entregar el siguiente número de guía
public interface GeneradorGuias {
    String siguiente();
}
```

```java
package com.academia.demos.t3.auto;

import java.util.concurrent.atomic.AtomicInteger;

// Implementación por defecto: EN-4471, EN-4472, ...
public class GeneradorSecuencial implements GeneradorGuias {

    private final AtomicInteger contador;
    private final String prefijo;

    public GeneradorSecuencial(String prefijo, int inicio) {
        this.prefijo = prefijo;
        this.contador = new AtomicInteger(inicio);
    }

    @Override
    public String siguiente() {
        return prefijo + "-" + contador.getAndIncrement();
    }
}
```

```java
package com.academia.demos.t3.auto;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;

// Autoconfiguración propia: aporta un GeneradorGuias SOLO si la aplicación no definió uno
@AutoConfiguration
public class GeneradorGuiasAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean(GeneradorGuias.class)
    GeneradorGuias generadorSecuencial() {
        return new GeneradorSecuencial("EN", 4471);
    }
}
```

```java
package com.academia.demos.t3.app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;

import com.academia.demos.t3.auto.GeneradorGuias;
import com.academia.demos.t3.auto.GeneradorSecuencial;

// La aplicación no sabe de dónde sale su GeneradorGuias: lo decide la autoconfiguración
@SpringBootApplication
public class AutoconfigApp {

    // Solo si arrancas con --envios.generador=propio la aplicación aporta su propio bean
    @Bean
    @ConditionalOnProperty(name = "envios.generador", havingValue = "propio")
    GeneradorGuias generadorPropio() {
        return new GeneradorSecuencial("MED", 1);
    }

    public static void main(String[] args) {
        var ctx = SpringApplication.run(AutoconfigApp.class, args);
        var generador = ctx.getBean(GeneradorGuias.class);
        System.out.println("beans GeneradorGuias: " + String.join(", ", ctx.getBeanNamesForType(GeneradorGuias.class)));
        System.out.println("guías: " + generador.siguiente() + ", " + generador.siguiente());
        System.out.println("beans en el contexto: " + ctx.getBeanDefinitionCount());
        ctx.close();
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t3.app.AutoconfigApp '-Pargumentos=--spring.main.web-application-type=none --spring.main.banner-mode=off --logging.level.root=warn'
beans GeneradorGuias: generadorSecuencial
guías: EN-4471, EN-4472
beans en el contexto: 159
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t3.app.AutoconfigApp '-Pargumentos=--spring.main.web-application-type=none --spring.main.banner-mode=off --logging.level.root=warn --envios.generador=propio'
beans GeneradorGuias: generadorPropio
guías: MED-1, MED-2
beans en el contexto: 159
```

El informe de condiciones (fragmento) con `--debug`:

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t3.app.AutoconfigApp '-Pargumentos=--spring.main.web-application-type=none --debug --envios.generador=propio' | grep -A4 -E '^   GeneradorGuiasAutoConfiguration#|^   DataSourceAutoConfiguration:|^Positive matches:|^Negative matches:|^   TaskExecutionAutoConfiguration matched'
Positive matches:
-----------------

   AopAutoConfiguration matched:
      - @ConditionalOnBooleanProperty (spring.aop.auto=true) matched (OnPropertyCondition)
--
   TaskExecutionAutoConfiguration matched:
      - @ConditionalOnClass found required class 'org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor' (OnClassCondition)

   TaskExecutorConfigurations.AsyncConfigurerConfiguration matched:
      - @ConditionalOnMissingBean (types: org.springframework.scheduling.annotation.AsyncConfigurer; SearchStrategy: all) did not find any beans (OnBeanCondition)
--
Negative matches:
-----------------

   AopAutoConfiguration.AspectJAutoProxyingConfiguration.JdkDynamicAutoProxyConfiguration:
      Did not match:
--
   GeneradorGuiasAutoConfiguration#generadorSecuencial:
      Did not match:
         - @ConditionalOnMissingBean (types: com.academia.demos.t3.auto.GeneradorGuias; SearchStrategy: all) found beans of type 'com.academia.demos.t3.auto.GeneradorGuias' generadorPropio (OnBeanCondition)

   GraphiteMetricsExportAutoConfiguration:
```

Los *scopes* `singleton` y `prototype`:

```java
package com.academia.demos.t3.scopes;

import java.util.concurrent.atomic.AtomicInteger;

import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Component;

// Etiqueta de un paquete: cada petición al contenedor debe dar una nueva
@Component
@Scope("prototype")
public class Etiqueta {

    private static final AtomicInteger CREADAS = new AtomicInteger();
    private final int numero = CREADAS.incrementAndGet();

    public int numero() {
        return numero;
    }
}
```

```java
package com.academia.demos.t3.scopes;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Component;

// Singleton que necesita etiquetas: una inyectada directamente y un proveedor
@Component
public class ImpresoraEtiquetas {

    private final Etiqueta inyectada;                 // se resuelve UNA vez, al crear la impresora
    private final ObjectProvider<Etiqueta> proveedor; // pide una nueva cada vez

    public ImpresoraEtiquetas(Etiqueta inyectada, ObjectProvider<Etiqueta> proveedor) {
        this.inyectada = inyectada;
        this.proveedor = proveedor;
    }

    public String imprimirDirecta() {
        return "etiqueta #" + inyectada.numero();
    }

    public String imprimirNueva() {
        return "etiqueta #" + proveedor.getObject().numero();
    }
}
```

```java
package com.academia.demos.t3.scopes;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;

// Singleton contra prototype, y el error de inyectar un prototype en un singleton
public class ScopesDemo {

    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext("com.academia.demos.t3.scopes")) {
            System.out.println("¿impresora singleton? " + (ctx.getBean(ImpresoraEtiquetas.class) == ctx.getBean(ImpresoraEtiquetas.class)));
            System.out.println("¿etiqueta singleton?  " + (ctx.getBean(Etiqueta.class) == ctx.getBean(Etiqueta.class)));
            var impresora = ctx.getBean(ImpresoraEtiquetas.class);
            for (int i = 0; i < 3; i++) {
                System.out.println("directa: " + impresora.imprimirDirecta() + " | proveedor: " + impresora.imprimirNueva());
            }
        }
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t3.scopes.ScopesDemo
¿impresora singleton? true
¿etiqueta singleton?  false
directa: etiqueta #1 | proveedor: etiqueta #4
directa: etiqueta #1 | proveedor: etiqueta #5
directa: etiqueta #1 | proveedor: etiqueta #6
```

El *scope* `request` en una aplicación web (puerto 8100):

```java
package com.academia.demos.t3.web;

import java.util.concurrent.atomic.AtomicInteger;

import org.springframework.stereotype.Component;
import org.springframework.web.context.annotation.RequestScope;

// Vive lo que dura una petición HTTP: un objeto nuevo por petición
@Component
@RequestScope
public class ContextoPeticion {

    private static final AtomicInteger CREADOS = new AtomicInteger();
    private final int id = CREADOS.incrementAndGet();
    private int consultas;

    public int id() {
        return id;
    }

    public int registrarConsulta() {
        return ++consultas;
    }
}
```

```java
package com.academia.demos.t3.web;

import java.util.Map;

import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@SpringBootApplication
@RestController
public class ScopesWebApp {

    private final ContextoPeticion contexto; // en realidad es un proxy que busca el objeto de la petición actual

    public ScopesWebApp(ContextoPeticion contexto) {
        this.contexto = contexto;
    }

    @GetMapping("/api/guias/{numero}")
    Map<String, Object> consultar(@PathVariable String numero) {
        contexto.registrarConsulta();
        int consultas = contexto.registrarConsulta(); // dos usos en la misma petición: mismo objeto
        return Map.of("guia", numero, "contexto", contexto.id(), "consultasEnEstaPeticion", consultas,
                "claseInyectada", contexto.getClass().getSimpleName());
    }

    // Con --demo.fuera-de-peticion=true usa el bean al arrancar, cuando no hay ninguna petición en curso
    @Bean
    ApplicationRunner usoFueraDePeticion(org.springframework.core.env.Environment env) {
        return args -> {
            if (env.getProperty("demo.fuera-de-peticion", Boolean.class, false)) {
                contexto.id();
            }
        };
    }

    public static void main(String[] args) {
        SpringApplication.run(ScopesWebApp.class, args);
    }
}
```

```text
$ curl -s localhost:8100/api/guias/EN-4471; echo; curl -s localhost:8100/api/guias/EN-4472; echo
{"guia":"EN-4471","contexto":2,"consultasEnEstaPeticion":2,"claseInyectada":"ContextoPeticion$$SpringCGLIB$$0"}
{"guia":"EN-4472","contexto":3,"consultasEnEstaPeticion":2,"claseInyectada":"ContextoPeticion$$SpringCGLIB$$0"}
```

**Explicación por partes.**
- **Estereotipos:** las cuatro clases dan `@Component=true`, aunque su anotación directa es otra. El escaneo las
  registra con nombres derivados de la clase anidada.
- **Autoconfiguración, sin propiedad:** el único `GeneradorGuias` es `generadorSecuencial` y entrega `EN-4471`,
  `EN-4472`. Tu aplicación nunca lo declaró.
- **Con `--envios.generador=propio`:** aparece `generadorPropio` (`MED-1`, `MED-2`) y el secuencial desaparece. El
  conteo sigue en 159: un bean reemplazó al otro.
- **Informe:** `GeneradorGuiasAutoConfiguration#generadorSecuencial: Did not match` y la causa exacta: `found beans
  of type ... generadorPropio`.
- **Scopes:** la etiqueta directa siempre es la `#1`; el proveedor da `#4`, `#5`, `#6`. Las `#2` y `#3` se crearon
  en las dos líneas de comparación `¿etiqueta singleton?`.
- **Request:** cada petición tiene su contexto (2 y 3) y dentro de cada una se contaron 2 consultas. El número 1 lo
  consumió la petición con la que el laboratorio esperó a que la aplicación arrancara. La clase inyectada es el
  proxy `ContextoPeticion$$SpringCGLIB$$0`.

> **Error común.** Usar un bean `request` fuera de una petición, por ejemplo al arrancar. Con
> `--demo.fuera-de-peticion=true`, el `ApplicationRunner` de `ScopesWebApp` llama al proxy cuando todavía no hay
> ninguna petición, y la aplicación no arranca. La salida real está justo debajo: lee primero la línea `Caused by`,
> que dice qué falta (una petición ligada al hilo actual).

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t3.web.ScopesWebApp '-Pargumentos=--server.port=8101 --demo.fuera-de-peticion=true' 2>&1 | grep -E 'Caused by|IllegalState|ScopeNotActive|No thread-bound' | head -5 | cut -c1-600
org.springframework.beans.factory.support.ScopeNotActiveException: Error creating bean with name 'scopedTarget.contextoPeticion': Scope 'request' is not active for the current thread; consider defining a scoped proxy for this bean if you intend to refer to it from a singleton
Caused by: java.lang.IllegalStateException: No thread-bound request found: Are you referring to request attributes outside of an actual web request, or processing a request outside of the originally receiving thread? If you are actually operating within a web request and still receive this message, your code is probably running outside of DispatcherServlet: In this case, use RequestContextListener or RequestContextFilter to expose the current request.
```

> **Error común.** Inyectar un *prototype* en un *singleton* y esperar uno nuevo por uso. No hay excepción: la
> salida simplemente repite `etiqueta #1`. Usa `ObjectProvider<T>` y pide `getObject()` cada vez.

> **Buena práctica.** Pon la clase `@SpringBootApplication` en el paquete raíz (`com.academia.envios`) y todo lo
> demás debajo. Así el escaneo encuentra todos tus componentes sin configurar nada.

> **Prevenir errores.** Cuando un bean aparece o desaparece sin explicación, arranca con `--debug` y busca su
> autoconfiguración en «Positive matches» o «Negative matches». El informe da la causa exacta.

> **Ingeniería de software.** Una autoconfiguración con `@ConditionalOnMissingBean` es un valor por defecto que se
> puede reemplazar. Es el mismo patrón de todos los *starters* de Spring Boot.

#### Checkpoint 3.1
Si mueves `GeneradorGuiasAutoConfiguration` al paquete `com.academia.demos.t3.app` (el que escanea la aplicación),
¿qué riesgo aparece?

Respuesta: el escaneo la registraría como configuración normal, junto con las de la aplicación. Su
`@ConditionalOnMissingBean` se evaluaría en un orden que no está garantizado, así que podría registrar el
secuencial aunque exista el propio. Las autoconfiguraciones deben quedar fuera del paquete escaneado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Estereotipos
Crea `demos/t3/estereotipos` con las dos clases. Ejecuta `EstereotiposDemo` y confirma las cuatro líneas
`@Component=true`.

#### Paso 2 · Tu autoconfiguración
Crea `demos/t3/auto` con la interfaz, la implementación y `GeneradorGuiasAutoConfiguration`. Crea el archivo
`src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` con el nombre
completo de la clase.

#### Paso 3 · Los dos caminos
Ejecuta `AutoconfigApp` con `-Pargumentos='--spring.main.web-application-type=none'` y luego agregando
`--envios.generador=propio`. Repite el segundo con `--debug` y busca `GeneradorGuiasAutoConfiguration` en el informe.

#### Paso 4 · Scopes
Ejecuta `ScopesDemo`. Arranca `ScopesWebApp` con `--server.port=8100` y llama dos veces a
`curl -s localhost:8100/api/guias/EN-4471`. Detén la aplicación con `Ctrl+C`.

#### Resumen
- Los **estereotipos** son `@Component` con nombre de capa; el **escaneo de componentes** los registra desde el
  paquete de `@SpringBootApplication` hacia abajo.
- La **autoconfiguración** se lee de `AutoConfiguration.imports` y se procesa después de tus definiciones.
- Cada **condición** decide al registrar; `@ConditionalOnMissingBean` permite que tu bean reemplace al de Boot.
- `--debug` imprime el informe de condiciones con la causa de cada decisión.
- El **scope** decide cuántas instancias hay: `singleton`, `prototype`, `request`, `session`.
- Un *prototype* inyectado en un *singleton* se congela; usa `ObjectProvider`.
- Los beans `request` se inyectan como **proxy de scope** y fallan fuera de una petición.

#### Ejercicio verificable 1
Cambia la etiqueta a *singleton* (quita `@Scope("prototype")`) y pide tres veces `getObject()` al proveedor. ¿Qué
números salen?

Respuesta esperada: `etiqueta #1` las tres veces. El proveedor sigue llamando a `getBean`, pero un *singleton*
siempre devuelve la misma instancia. Comprobado con `ejercicios/t3/Ej3Singleton.java`.

#### Ejercicio verificable 2
Arranca `AutoconfigApp` (o una copia) con `--envios.generador=otro`. ¿Qué bean queda y qué número de guía entrega
primero?

Respuesta esperada: queda `generadorSecuencial` y entrega `EN-4471`. `havingValue = "propio"` no coincide con
`otro`, así que el bean de la aplicación no se registra y la autoconfiguración no se retira.

#### Ejercicio verificable 3
Arranca con `--spring.autoconfigure.exclude=com.academia.demos.t3.auto.GeneradorGuiasAutoConfiguration` y pide un
`GeneradorGuias`. ¿Qué ocurre?

Respuesta esperada: no hay ningún bean de ese tipo; `getBean` lanza `NoSuchBeanDefinitionException: No qualifying
bean of type 'com.academia.demos.t3.auto.GeneradorGuias' available`. Comprobado con `ejercicios/t3/Ej3.java`.

#### En el trabajo
Las empresas con varios microservicios suelen publicar un *starter* interno: un jar con autoconfiguraciones para su
registro de auditoría, su cliente de facturación o su formato de errores. Cada equipo lo agrega como dependencia y
puede reemplazar cualquier pieza definiendo su propio bean. Es exactamente el patrón de `GeneradorGuiasAutoConfiguration`.

</details>

### Tema 4: Ciclo de vida de los beans y apagado ordenado · Intermedio · 55 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- ordenar los 15 pasos del ciclo de vida de un bean, desde el constructor hasta el `destroyMethod`;
- elegir entre `@PostConstruct`, `SmartLifecycle` y un evento de contexto para iniciar trabajo;
- comprobar con `SIGTERM` que un apagado ordenado deja terminar una petición en curso;
- ajustar `spring.lifecycle.timeout-per-shutdown-phase` y leer qué pasa cuando se agota.

**Conceptos clave:** ciclo de vida, @PostConstruct y @PreDestroy, SmartLifecycle, evento de contexto, apagado ordenado, SIGTERM

#### El problema
Un repartidor confirma la entrega de la guía `EN-4471` desde su teléfono. La petición tarda cuatro segundos porque
consulta al operador logístico. Justo en el segundo uno, el equipo de plataforma despliega una versión nueva y el
orquestador detiene el proceso. ¿La confirmación se pierde? ¿Y dónde pones el código que abre una conexión al
arrancar y la cierra al apagar, para que se ejecute en el momento correcto?

#### Glosario del tema

**ciclo de vida**
- **Definición técnica:** secuencia de fases por las que el contenedor lleva a cada bean: instanciación, inyección, procesamiento previo, inicialización, procesamiento posterior, uso y destrucción.
- **En palabras sencillas:** el expediente de un empleado: contratación, inducción, trabajo y retiro, siempre en ese orden.
- **Dónde se rompe la comparación:** un *prototype* no tiene retiro: el contenedor no destruye lo que no guarda.
- **Ejemplo:** `ProcesadorManifiestos` imprime los 15 pasos numerados.
- **Error típico:** usar una dependencia inyectada por *setter* dentro del constructor: todavía vale `null`.

**@PostConstruct y @PreDestroy**
- **Definición técnica:** anotaciones de Jakarta Annotations (`jakarta.annotation`) que marcan el método a ejecutar después de la inyección y antes de la destrucción; las procesa `CommonAnnotationBeanPostProcessor`.
- **En palabras sencillas:** la inducción del primer día y la entrega del puesto el último día.
- **Dónde se rompe la comparación:** `@PostConstruct` corre antes de que existan todos los demás beans; no es «cuando la aplicación está lista».
- **Ejemplo:** `@PostConstruct void postConstruct()` imprime el paso 4.
- **Error típico:** copiar de un tutorial antiguo `import javax.annotation.PostConstruct;`: Spring Boot 4 solo trae `jakarta.annotation`, así que el código no compila.

**SmartLifecycle**
- **Definición técnica:** interfaz con `start()`, `stop()`, `isRunning()` y `getPhase()`; el contenedor arranca todos los beans `SmartLifecycle` después de crear los *singletons* y los detiene, por fases, antes de destruirlos.
- **En palabras sencillas:** los equipos que se encienden cuando toda la bodega está montada y se apagan antes de desmontarla.
- **Dónde se rompe la comparación:** el orden no es por llegada sino por fase: la fase más baja enciende primero y apaga de última.
- **Ejemplo:** `ConsumidorCola` con `getPhase()` igual a 100.
- **Error típico:** abrir un consumidor de cola en `@PostConstruct`: empieza a recibir mensajes antes de que existan los beans que los procesan.

**evento de contexto**
- **Definición técnica:** objeto `ApplicationEvent` que el contexto publica en momentos clave (`ContextRefreshedEvent`, `ContextClosedEvent`; Spring Boot añade `ApplicationReadyEvent`) y que recibe cualquier método `@EventListener`.
- **En palabras sencillas:** el anuncio por el altavoz: «la bodega abrió» o «la bodega va a cerrar».
- **Dónde se rompe la comparación:** el anuncio es síncrono: el contexto espera a que cada oyente termine.
- **Ejemplo:** `@EventListener void alCerrar(ContextClosedEvent e)` imprime el paso 11.
- **Error típico:** hacer trabajo lento en un oyente de `ContextRefreshedEvent`: retrasa el arranque completo.

**apagado ordenado**
- **Definición técnica:** modo del servidor web (`server.shutdown=graceful`) en el que, al cerrar el contexto, deja de aceptar peticiones nuevas y espera las activas hasta `spring.lifecycle.timeout-per-shutdown-phase`.
- **En palabras sencillas:** cerrar la bodega con la puerta trancada para clientes nuevos, pero atendiendo a los que ya están en la fila.
- **Dónde se rompe la comparación:** la espera tiene un límite; al agotarse se corta lo que quede.
- **Ejemplo:** en Spring Boot 4.2 el valor por defecto de `server.shutdown` es `graceful` y el del límite, `30s`.
- **Error típico:** fijar `terminationGracePeriodSeconds` de Kubernetes por debajo del límite de Spring: el orquestador mata el proceso antes.

**SIGTERM**
- **Definición técnica:** señal 15 de POSIX que pide a un proceso terminar; la JVM la atiende ejecutando sus *shutdown hooks*, y Spring Boot registra uno que cierra el contexto.
- **En palabras sencillas:** la llamada del jefe: «termina lo que estás haciendo y vete a casa».
- **Dónde se rompe la comparación:** `SIGKILL` (señal 9) no pide nada: mata al proceso sin ejecutar ningún gancho.
- **Ejemplo:** `kill -TERM $pid`, que es lo que envían Kubernetes, Docker y systemd al detener un servicio.
- **Error típico:** detener con `kill -9`: no hay apagado ordenado ni `@PreDestroy`.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Piensa en la bodega como un edificio que se monta cada mañana y se desmonta cada noche. Al montar, primero llegan
los empleados, luego reciben sus herramientas, después la inducción. Solo cuando todos están en su puesto se
encienden las bandas transportadoras y se abre la puerta a los camiones.

Al desmontar, el orden se invierte. Primero se cierra la puerta a camiones nuevos. Luego se espera a que salgan los
que ya estaban cargando. Después se apagan las bandas y, al final, cada empleado entrega su puesto.

Spring hace lo mismo con cada bean y con la aplicación entera. El **ciclo de vida** dice en qué momento corre cada
gancho. El **apagado ordenado** dice qué pasa con las peticiones que están a medias cuando llega la orden de
cerrar.

En la API de envíos, eso decide si la confirmación de `EN-4471` llega al cliente o se pierde en un despliegue.

##### 2. Definición formal y vocabulario

Los ganchos de inicialización, en el orden que Spring garantiza, son: los métodos `@PostConstruct`, luego
`InitializingBean.afterPropertiesSet()` y, por último, el `initMethod` declarado en `@Bean`. Los de destrucción
siguen el mismo patrón: `@PreDestroy`, `DisposableBean.destroy()` y `destroyMethod`.

`@PostConstruct` y `@PreDestroy` vienen de Jakarta Annotations y los ejecuta `CommonAnnotationBeanPostProcessor`.
Son la opción recomendada porque no atan tu clase a interfaces de Spring.

`SmartLifecycle` trabaja a otra escala: no inicializa un objeto, arranca un servicio. Sus métodos `start()` se
llaman cuando **todos** los *singletons* ya existen. Su `getPhase()` ordena el arranque y el apagado.

Los **eventos de contexto** marcan los hitos globales. `ContextRefreshedEvent` llega al terminar `refresh()`.
`ContextClosedEvent` llega al empezar el cierre. Spring Boot añade `ApplicationReadyEvent`, publicado cuando ya
corrieron los `ApplicationRunner`.

El **apagado ordenado** es una fase del cierre. El servidor web lo implementa con un bean `SmartLifecycle` interno
llamado `webServerGracefulShutdown`.

##### 3. Cómo funciona por dentro, paso a paso

Para un *singleton*, `AbstractAutowireCapableBeanFactory` ejecuta este recorrido:

1. **Instanciar:** llama al constructor (paso 1 de la salida). Los campos inyectables aún están vacíos.
2. **Poblar:** inyecta campos y *setters* `@Autowired` (paso 2).
3. **`postProcessBeforeInitialization`:** cada `BeanPostProcessor` recibe el bean (paso 3). Aquí,
   `CommonAnnotationBeanPostProcessor` ejecuta `@PostConstruct` (paso 4).
4. **Inicializar:** `afterPropertiesSet()` y luego el `initMethod` (pasos 5 y 6).
5. **`postProcessAfterInitialization`:** los procesadores pueden reemplazar el bean, por ejemplo por un proxy (paso
   7; el Tema 5 lo usa).
6. Cuando todos los *singletons* existen, `DefaultLifecycleProcessor` llama `start()` de cada `SmartLifecycle`, de
   la fase más baja a la más alta (paso 8). Después se publica `ContextRefreshedEvent` (paso 9).

```mermaid
flowchart TD
  C["1 constructor"] --> I["2 inyección por setter o campo"]
  I --> B1["3 BeanPostProcessor antes"]
  B1 --> P["4 @PostConstruct"]
  P --> A["5 afterPropertiesSet"]
  A --> M["6 initMethod"]
  M --> B2["7 BeanPostProcessor después: posible proxy"]
  B2 --> S["8 SmartLifecycle.start por fases"]
  S --> R["9 ContextRefreshedEvent"]
  R --> U["10 la aplicación trabaja"]
  U --> CE["11 ContextClosedEvent"]
  CE --> ST["12 SmartLifecycle.stop: fases al revés"]
  ST --> D["13 @PreDestroy, 14 destroy, 15 destroyMethod"]
```

El cierre recorre el camino inverso. Para una aplicación web hay un detalle extra. Al recibir `SIGTERM`, la JVM
ejecuta el *shutdown hook* que registró `SpringApplication`. Ese gancho llama `close()` sobre el contexto.

`close()` publica `ContextClosedEvent` y luego detiene los `SmartLifecycle` desde la fase más alta. La más alta, en
Spring Boot, es la de `webServerGracefulShutdown`: en la salida aparece como `phase 2147482623`. Por eso el servidor
deja de aceptar peticiones **antes** de que se destruya cualquier servicio que esas peticiones usan.

Durante esa fase, Tomcat pausa sus conectores y espera a que terminen las peticiones activas. Si terminan antes del
límite, escribe `Graceful shutdown complete`. Si el límite se agota, escribe `Graceful shutdown aborted with one or
more requests still active` y el cierre continúa.

El código de salida `143` que verás en el laboratorio no es un error. Es `128 + 15`: la convención de POSIX para un
proceso que terminó por la señal 15.

##### 4. Reglas, variantes y casos límite

Un bean `prototype` recibe toda la inicialización, pero nunca la destrucción. El contenedor no guarda la instancia,
así que no puede llamarla al cerrar. El Ejercicio verificable 3 lo comprueba.

Los métodos `@PostConstruct` no reciben parámetros ni devuelven nada. Pueden ser privados. Si lanzan una excepción,
el bean no se crea y el arranque falla.

Un `BeanPostProcessor` declarado con `@Bean` debe ser `static`. Así su configuración no necesita instanciarse antes
de tiempo, y los demás beans de esa configuración siguen recibiendo todo el procesamiento.

Con `server.shutdown=immediate` no hay fase de espera: el servidor se detiene y la petición en curso se corta. El
cliente recibe una conexión cerrada (`curl` informa `HTTP 000`).

`spring.lifecycle.timeout-per-shutdown-phase` limita **cada** fase, no el apagado completo. Su valor por defecto es
`30s`. Kubernetes espera `terminationGracePeriodSeconds`, también 30 segundos por defecto, antes de enviar
`SIGKILL`. Si tu límite de Spring es igual o mayor, el orquestador gana y nada del cierre termina.

`SIGKILL` no se puede atender. Ninguno de los pasos 11 a 15 ocurre con `kill -9`.

##### 5. Relación con lo que ya sabes y lo que viene

En el Tema 1 viste que `refresh()` crea los *singletons*. Aquí viste qué ocurre dentro de cada creación. En Java,
Módulo 3, Tema 2 usaste `AutoCloseable`: si tu bean lo implementa, Spring también llama `close()` al destruirlo.

En Java, Módulo 5, Tema 7 cancelaste tareas sin abandonar recursos. El apagado ordenado es esa misma idea a la
escala de un servidor: dejar terminar, con un límite, en vez de cortar.

El paso 7 es la puerta de entrada de los proxies del Tema 5. Los pools de conexiones del Módulo 3 y los consumidores
de colas de módulos posteriores son `SmartLifecycle`; ahora sabes por qué se cierran después del servidor web.

#### Problema resuelto 4.1
Haz visibles los 15 pasos del ciclo de vida con un solo bean y comprueba, con `SIGTERM` real, que el apagado
ordenado deja terminar una petición de 4 segundos y que el inmediato la corta.

**Razonamiento:**
1. Un bean que implemente todos los ganchos y los numere en el orden en que espero que corran.
2. Un `BeanPostProcessor` y un `SmartLifecycle` para ver los pasos 3, 7, 8 y 12.
3. Dos oyentes de eventos para los pasos 9 y 11.
4. Para el apagado: un endpoint que duerma 4 s, una petición en segundo plano y `kill -TERM` al segundo 1.
5. Repetir con `server.shutdown=immediate` para comparar lo que recibe el cliente.

```java
package com.academia.demos.t4;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;

import org.springframework.beans.factory.DisposableBean;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.beans.factory.annotation.Autowired;

// Bean con TODOS los ganchos de ciclo de vida, para ver en qué orden los llama Spring
public class ProcesadorManifiestos implements InitializingBean, DisposableBean {

    private String bodega;

    public ProcesadorManifiestos() {
        System.out.println(" 1. constructor (bodega=" + bodega + ")");
    }

    @Autowired
    public void setBodega(String bodegaPrincipal) {
        this.bodega = bodegaPrincipal;
        System.out.println(" 2. inyección por setter (bodega=" + bodega + ")");
    }

    @PostConstruct
    void postConstruct() {
        System.out.println(" 4. @PostConstruct");
    }

    @Override
    public void afterPropertiesSet() {
        System.out.println(" 5. InitializingBean.afterPropertiesSet()");
    }

    void abrir() {
        System.out.println(" 6. initMethod = abrir()");
    }

    @PreDestroy
    void preDestroy() {
        System.out.println("13. @PreDestroy");
    }

    @Override
    public void destroy() {
        System.out.println("14. DisposableBean.destroy()");
    }

    void cerrar() {
        System.out.println("15. destroyMethod = cerrar()");
    }
}
```

```java
package com.academia.demos.t4;

import org.springframework.context.SmartLifecycle;

// Componente con start/stop: arranca cuando TODOS los singletons existen y para antes de destruirlos
public class ConsumidorCola implements SmartLifecycle {

    private volatile boolean corriendo;

    @Override
    public void start() {
        corriendo = true;
        System.out.println(" 8. SmartLifecycle.start() fase " + getPhase());
    }

    @Override
    public void stop() {
        corriendo = false;
        System.out.println("12. SmartLifecycle.stop() fase " + getPhase());
    }

    @Override
    public boolean isRunning() {
        return corriendo;
    }

    @Override
    public int getPhase() {
        return 100; // las fases bajas arrancan antes y se detienen después
    }
}
```

```java
package com.academia.demos.t4;

import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.event.ContextClosedEvent;
import org.springframework.context.event.ContextRefreshedEvent;
import org.springframework.context.event.EventListener;

@Configuration
public class ConfigCicloVida {

    @Bean
    String bodegaPrincipal() {
        return "Bodega Fontibón";
    }

    @Bean(initMethod = "abrir", destroyMethod = "cerrar")
    ProcesadorManifiestos procesadorManifiestos() {
        return new ProcesadorManifiestos();
    }

    @Bean
    ConsumidorCola consumidorCola() {
        return new ConsumidorCola();
    }

    // static: los BeanPostProcessor se crean antes que los demás beans
    @Bean
    static BeanPostProcessor trazador() {
        return new BeanPostProcessor() {
            @Override
            public Object postProcessBeforeInitialization(Object bean, String nombre) {
                if (bean instanceof ProcesadorManifiestos) {
                    System.out.println(" 3. BeanPostProcessor ANTES de inicializar");
                }
                return bean;
            }

            @Override
            public Object postProcessAfterInitialization(Object bean, String nombre) {
                if (bean instanceof ProcesadorManifiestos) {
                    System.out.println(" 7. BeanPostProcessor DESPUÉS de inicializar");
                }
                return bean;
            }
        };
    }

    @EventListener
    void alRefrescar(ContextRefreshedEvent e) {
        System.out.println(" 9. ContextRefreshedEvent: contexto listo");
    }

    @EventListener
    void alCerrar(ContextClosedEvent e) {
        System.out.println("11. ContextClosedEvent: empieza el cierre");
    }
}
```

```java
package com.academia.demos.t4;

import org.springframework.context.annotation.AnnotationConfigApplicationContext;

public class CicloVidaDemo {

    public static void main(String[] args) {
        var ctx = new AnnotationConfigApplicationContext(ConfigCicloVida.class);
        System.out.println("10. la aplicación trabaja...");
        ctx.close();
        System.out.println("contexto cerrado");
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t4.CicloVidaDemo
 1. constructor (bodega=null)
 2. inyección por setter (bodega=Bodega Fontibón)
 3. BeanPostProcessor ANTES de inicializar
 4. @PostConstruct
 5. InitializingBean.afterPropertiesSet()
 6. initMethod = abrir()
 7. BeanPostProcessor DESPUÉS de inicializar
 8. SmartLifecycle.start() fase 100
 9. ContextRefreshedEvent: contexto listo
10. la aplicación trabaja...
11. ContextClosedEvent: empieza el cierre
12. SmartLifecycle.stop() fase 100
13. @PreDestroy
14. DisposableBean.destroy()
15. destroyMethod = cerrar()
contexto cerrado
```

Para el apagado se usa la aplicación del proyecto: el endpoint `/api/diagnostico/espera` duerme los milisegundos
que le pidas (lo verás completo en el Proyecto 00). El guion arranca el jar, lanza la petición y envía la señal.

```properties
spring.application.name=sb0
server.port=8100
# Apagado ordenado: es el valor por defecto en Spring Boot 4.2; se declara para que se vea
server.shutdown=graceful
spring.lifecycle.timeout-per-shutdown-phase=20s
```

```bash
#!/bin/bash
# apagado.sh <graceful|immediate> [más propiedades]: arranca el jar, lanza una petición de 4 s, envía SIGTERM al segundo 1
# y muestra qué recibió el cliente y qué escribió Spring Boot al apagarse
cd "$(dirname "$0")/.."
modo=$1
java -jar build/libs/sb0-0.0.1-SNAPSHOT.jar --server.shutdown=$modo "${@:2}" > build/apagado-$modo.log 2>&1 &
pid=$!
for i in $(seq 1 120); do curl -s localhost:8100/actuator/health > /dev/null && break; sleep 0.5; done
curl -s -w ' -> HTTP %{http_code} en %{time_total}s\n' 'localhost:8100/api/diagnostico/espera?ms=4000' \
     > build/apagado-$modo.curl &
sleep 1
kill -TERM $pid                      # lo mismo que hace Kubernetes o systemd al detener el servicio
wait $pid; echo "java terminó con código $?"
wait                                 # espera a que curl termine
echo "--- cliente:"; cat build/apagado-$modo.curl
echo "--- registro de Spring Boot durante el apagado:"; grep -E 'GracefulShutdown' build/apagado-$modo.log || echo '(ninguna línea: no hubo apagado ordenado)'
```

```text
$ ./gradlew -q bootJar
$ scripts/apagado.sh graceful
java terminó con código 143
--- cliente:
{"correlacion":"320dd661","hilo":"Thread[#31,http-nio-8100-exec-2,5,main]","virtual":false,"esperaMs":4000} -> HTTP 200 en 4.041383s
--- registro de Spring Boot durante el apagado:
2026-11-25T21:15:57.769-05:00  INFO 9372 --- [sb0] [ionShutdownHook] o.s.boot.tomcat.GracefulShutdown         : Commencing graceful shutdown. Waiting for active requests to complete
2026-11-25T21:16:00.819-05:00  INFO 9372 --- [sb0] [tomcat-shutdown] o.s.boot.tomcat.GracefulShutdown         : Graceful shutdown complete
```

```text
$ scripts/apagado.sh immediate
java terminó con código 143
--- cliente:
 -> HTTP 000 en 1.026556s
--- registro de Spring Boot durante el apagado:
(ninguna línea: no hubo apagado ordenado)
```

**Explicación por partes.**
- **Pasos 1 y 2:** en el constructor `bodega` vale `null`; el *setter* llega después. Usar `bodega` en el
  constructor habría sido un error.
- **Paso 3 antes que el 4:** el procesador propio se ejecutó antes que `CommonAnnotationBeanPostProcessor`, que es
  quien corre `@PostConstruct`. Ambos son `BeanPostProcessor`.
- **Pasos 8 y 9:** el `start()` llega cuando todos los beans existen, y el evento de contexto listo, después.
- **Pasos 11 a 15:** el cierre es el espejo del arranque; los `SmartLifecycle` paran antes de destruir beans.
- **`graceful`:** la señal llegó al segundo 1, pero el cliente recibió `HTTP 200` a los 4,04 s. Entre `Commencing
  graceful shutdown` y `Graceful shutdown complete` pasaron unos 3 s: lo que faltaba de la petición.
- **`immediate`:** el cliente recibió `HTTP 000` (conexión cortada) a 1,03 s, justo cuando llegó la señal. Spring
  Boot no escribió ninguna línea de apagado ordenado.
- **`código 143`:** terminación normal por `SIGTERM` en los dos casos.

> **Error común.** Fijar un límite de apagado menor que la petición más lenta. Con
> `--spring.lifecycle.timeout-per-shutdown-phase=2s`, Spring Boot escribe `Shutdown phase 2147482623 ends with 1
> bean still running after timeout of 2000ms: [webServerGracefulShutdown]` y luego `Graceful shutdown aborted with
> one or more requests still active`. El cliente recibe `HTTP 000`.

> **Error común.** Leer una dependencia inyectada por *setter* o campo dentro del constructor. En el paso 1 la salida
> muestra `bodega=null`. Mueve ese código a `@PostConstruct` o, mejor, usa inyección por constructor.

> **Buena práctica.** Usa `@PostConstruct` para preparar el propio objeto (validar, cargar una tabla pequeña) y
> `SmartLifecycle` o `ApplicationReadyEvent` para arrancar trabajo que recibe tráfico (consumidores, planificadores).

> **Prevenir errores.** Deja `spring.lifecycle.timeout-per-shutdown-phase` por debajo del tiempo de gracia de tu
> orquestador. Con los valores por defecto de los dos (30 s), el orquestador puede ganar la carrera.

> **Ingeniería de software.** Un despliegue sin cortes no depende solo del código. Depende de que el servidor
> rechace lo nuevo, termine lo viejo y salga a tiempo. Spring Boot resuelve las tres cosas con dos propiedades.

#### Checkpoint 4.1
En la salida, ¿por qué `SmartLifecycle.stop()` (paso 12) ocurre antes que `@PreDestroy` (paso 13) y no después?

Respuesta: porque detener un servicio puede necesitar a otros beans (por ejemplo, confirmar mensajes pendientes).
Spring detiene primero todos los `SmartLifecycle`, mientras los beans siguen vivos, y solo después los destruye.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Los 15 pasos
Crea `demos/t4` con las cuatro clases y ejecuta `./gradlew -q demo -Pclase=com.academia.demos.t4.CicloVidaDemo`.
Antes de ejecutar, escribe en papel el orden que esperas y compáralo.

#### Paso 2 · Construye el jar
Ejecuta `./gradlew -q bootJar`. El jar queda en `build/libs/sb0-0.0.1-SNAPSHOT.jar`.

#### Paso 3 · Apagado con SIGTERM
Ejecuta `scripts/apagado.sh graceful` y luego `scripts/apagado.sh immediate`. Compara el código HTTP y el tiempo
que informa `curl` en cada caso.

#### Paso 4 · Agota el límite
Ejecuta `scripts/apagado.sh graceful --spring.lifecycle.timeout-per-shutdown-phase=2s` y busca la línea `aborted`.

#### Resumen
- El **ciclo de vida** sigue un orden fijo: constructor, inyección, procesadores, inicialización, uso, destrucción.
- **@PostConstruct y @PreDestroy** preparan y liberan el propio bean; vienen de `jakarta.annotation`.
- **SmartLifecycle** arranca cuando todos los beans existen y se detiene, por fases, antes de destruirlos.
- Los **eventos de contexto** marcan hitos globales: `ContextRefreshedEvent`, `ContextClosedEvent`.
- **SIGTERM** dispara el *shutdown hook* de Spring Boot; `SIGKILL` no ejecuta nada.
- El **apagado ordenado** (por defecto en Spring Boot 4.2) espera las peticiones activas hasta 30 s por fase.

#### Ejercicio verificable 1
Agrega un segundo `SmartLifecycle` llamado `conexionBroker` con fase `0`. ¿En qué orden arrancan y se detienen los
dos?

Respuesta esperada: arranca `conexionBroker (fase 0)` y luego `consumidorCola (fase 100)`; al cerrar se detiene
primero `consumidorCola (fase 100)` y al final `conexionBroker (fase 0)`. Comprobado con `ejercicios/t4/Ej4.java`.

#### Ejercicio verificable 2
Repite el apagado con límite de 2 s y una petición de 4 s. ¿Qué código HTTP recibe el cliente y cuánto tarda?

Respuesta esperada: `HTTP 000` en unos 3 s: 1 s antes de la señal más los 2 s del límite. El registro muestra
`Graceful shutdown aborted with one or more requests still active`.

#### Ejercicio verificable 3
Declara un bean `prototype` con un método `@PreDestroy` que imprima un texto, pídelo una vez y cierra el contexto.
¿Se imprime el texto?

Respuesta esperada: no. El contenedor no conserva las instancias *prototype*, así que no las destruye. Si necesitas
liberar algo, hazlo tú o usa otro *scope*.

#### En el trabajo
En Kubernetes, cada despliegue envía `SIGTERM` a los pods viejos. Los equipos que no configuran el apagado ordenado
ven picos de errores 502 en cada despliegue. La revisión típica incluye `server.shutdown`, el límite por fase de
Spring, `terminationGracePeriodSeconds` y un `preStop` corto para que el balanceador deje de enviar tráfico primero.

</details>

### Tema 5: Proxies y AOP: @Aspect, @Around y BeanPostProcessor · Intermedio · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- escribir un aspecto `@Around` que mida o audite métodos marcados con una anotación propia;
- explicar cómo un `BeanPostProcessor` reemplaza tu bean por un proxy CGLIB o JDK;
- reconocer las tres llamadas que el proxy no intercepta: autoinvocación, métodos `final` y métodos privados;
- leer `NoSuchBeanDefinitionException` cuando pides por clase un bean envuelto en un proxy JDK.

**Conceptos clave:** AOP, aspecto, punto de corte, consejo @Around, proxy CGLIB, proxy JDK, autoinvocación, BeanPostProcessor

#### El problema
Operaciones quiere saber cuánto tarda cada registro de guía y auditoría quiere una línea por cada consulta de
rastreo. Copiar `System.nanoTime()` y un `log.info` en treinta métodos ensucia el código del negocio y alguien
olvidará uno. Además, cuando el equipo intenta auditar un lote de guías, solo aparece la auditoría del lote, no la de
cada guía. ¿Cómo se añade un comportamiento a muchos métodos sin tocarlos, y por qué a veces no funciona?

#### Glosario del tema

**AOP**
- **Definición técnica:** programación orientada a aspectos: técnica para modularizar comportamientos transversales (medición, auditoría, transacciones, seguridad) y aplicarlos a muchos puntos del programa sin modificarlos.
- **En palabras sencillas:** un control de seguridad en la puerta del edificio en vez de un guardia en cada oficina.
- **Dónde se rompe la comparación:** en Spring el control solo está en la puerta principal: lo que ocurre entre oficinas del mismo piso no pasa por él.
- **Ejemplo:** medir `RegistroEnvios.registrar` sin escribir ninguna línea de medición dentro del método.
- **Error típico:** usar AOP para lógica del negocio («si la ciudad es Cali, sumar recargo»): queda escondida donde nadie la busca.

**aspecto**
- **Definición técnica:** clase anotada con `@Aspect` que agrupa puntos de corte y consejos; en Spring debe ser además un bean.
- **En palabras sencillas:** el reglamento del control de seguridad: dónde se aplica y qué se hace.
- **Dónde se rompe la comparación:** un aspecto sin `@Component` (o `@Bean`) no se aplica nunca; Spring no lo encuentra.
- **Ejemplo:** `@Aspect @Component public class AuditoriaAspect`.
- **Error típico:** olvidar el *starter* `spring-boot-starter-aspectj`: la anotación `@Aspect` ni siquiera compila.

**punto de corte**
- **Definición técnica:** expresión del lenguaje de AspectJ que selecciona puntos de unión; en Spring AOP solo existen las ejecuciones de métodos públicos de beans.
- **En palabras sencillas:** la lista de puertas donde se instala el control.
- **Dónde se rompe la comparación:** la lista se evalúa una vez, al crear el proxy, no en cada llamada.
- **Ejemplo:** `@annotation(com.academia.demos.t5.Auditado)` o `execution(* com.academia.envios..*Service.*(..))`.
- **Error típico:** escribir mal el nombre completo de la anotación en la expresión: el aspecto no se aplica y no hay error.

**consejo @Around**
- **Definición técnica:** método del aspecto que envuelve la llamada; recibe un `ProceedingJoinPoint` y decide si, cuándo y cuántas veces llamar a `proceed()`.
- **En palabras sencillas:** el guardia que te detiene, te deja pasar y te ve salir.
- **Dónde se rompe la comparación:** si el consejo no llama `proceed()`, el método real nunca se ejecuta.
- **Ejemplo:** `Object resultado = punto.proceed();` dentro de `medir`.
- **Error típico:** olvidar devolver el resultado de `proceed()`: el llamador recibe `null`.

**proxy CGLIB**
- **Definición técnica:** subclase generada en tiempo de ejecución que sobrescribe los métodos del bean y delega en él después de aplicar los consejos; su nombre lleva `$$SpringCGLIB$$`.
- **En palabras sencillas:** un doble que se viste igual que tú, recibe las visitas y te las pasa.
- **Dónde se rompe la comparación:** el doble no puede imitar lo que Java prohíbe sobrescribir: métodos `final` y `private`.
- **Ejemplo:** `ServicioRastreo$$SpringCGLIB$$0`.
- **Error típico:** marcar `final` un método con `@Transactional` o un consejo: se ejecuta sin el comportamiento.

**proxy JDK**
- **Definición técnica:** objeto creado con `java.lang.reflect.Proxy` que implementa las interfaces del bean y nada más; su clase es del estilo `jdk.proxy2.$Proxy58`.
- **En palabras sencillas:** un intermediario que solo sabe hacer lo que dice el contrato.
- **Dónde se rompe la comparación:** como no es subclase del bean, no se puede usar donde se pide la clase concreta.
- **Ejemplo:** con `spring.aop.proxy-target-class=false`, `ServicioRastreo` queda como `jdk.proxy2.$Proxy58`.
- **Error típico:** pedir `getBean(ServicioRastreo.class)` con proxy JDK: `No qualifying bean of type ... available`.

**autoinvocación**
- **Definición técnica:** llamada de un método del bean a otro método del mismo bean a través de `this`; no pasa por el proxy y por eso no aplica consejos.
- **En palabras sencillas:** hablar con tu compañero de escritorio no pasa por el control de la puerta.
- **Dónde se rompe la comparación:** si llamas por el proxy (por ejemplo con `ObjectProvider` de ti mismo), sí pasa.
- **Ejemplo:** `consultarLote` llama `this::consultar` y la auditoría de cada guía no aparece.
- **Error típico:** poner `@Transactional` en un método que solo se llama desde otro método de la misma clase.

**BeanPostProcessor**
- **Definición técnica:** interfaz de extensión del contenedor con `postProcessBeforeInitialization` y `postProcessAfterInitialization`; puede modificar o reemplazar cada bean recién creado.
- **En palabras sencillas:** la estación de control de calidad por la que pasa cada pieza antes de entregarse.
- **Dónde se rompe la comparación:** puede devolver otra pieza distinta, y el resto del programa recibirá esa.
- **Ejemplo:** `ReporteProxies` imprime la clase final de `servicioRastreo`, que ya es un proxy.
- **Error típico:** declarar un `BeanPostProcessor` que depende de servicios del negocio: esos servicios se crean antes de tiempo y quedan sin proxies.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

En un edificio de oficinas no hay un guardia en cada escritorio. Hay un control en la entrada: registra quién llega,
a qué hora entra y a qué hora sale. Las oficinas no saben que el control existe y no cambian su trabajo.

La **AOP** aplica esa idea al código. La medición de tiempos y la auditoría son el control de entrada. Los métodos
del negocio, como `registrar` o `consultar`, son las oficinas. Escribes el control una vez, en un **aspecto**, y
dices en qué puertas se instala con un **punto de corte**.

Spring instala el control poniendo un **proxy** delante de tu bean. Quien llama al servicio habla en realidad con el
proxy, que ejecuta el aspecto y luego llama al servicio real.

Ese diseño tiene un límite natural. Si dentro de la oficina un empleado le pasa un papel a otro, el control de la
puerta no se entera. Es la **autoinvocación**, y explica por qué la auditoría de cada guía del lote no aparece.

##### 2. Definición formal y vocabulario

Un **aspecto** es un bean anotado con `@Aspect`. Contiene **consejos**: métodos que se ejecutan en ciertos puntos.
Spring soporta `@Before`, `@AfterReturning`, `@AfterThrowing`, `@After` y el más general, el **consejo @Around**.

Cada consejo lleva un **punto de corte**, escrito en el lenguaje de expresiones de AspectJ. Spring usa la librería
`aspectjweaver` solo para leer esas expresiones. La aplicación se hace con proxies en tiempo de ejecución, no
modificando el *bytecode*.

En Spring AOP, el único punto de unión posible es la ejecución de un método de un bean, llamado desde fuera del
bean. No hay puntos de unión para constructores, campos ni métodos privados.

El proxy puede ser de dos tipos. Un **proxy JDK** implementa las interfaces del bean. Un **proxy CGLIB** es una
subclase del bean. Spring Boot usa CGLIB por defecto: la propiedad `spring.aop.proxy-target-class` vale `true`.

El que crea los proxies es un **BeanPostProcessor**: `AnnotationAwareAspectJAutoProxyCreator`. Spring Boot lo
registra mediante `AopAutoConfiguration`, que en el informe del Tema 3 aparece como «matched».

##### 3. Cómo funciona por dentro, paso a paso

Sigue la creación de `servicioRastreo` en `AopApp`:

1. El contenedor instancia `ServicioRastreo` e inicializa el objeto (pasos 1 a 6 del Tema 4).
2. En `postProcessAfterInitialization`, `AnnotationAwareAspectJAutoProxyCreator` revisa todos los aspectos.
   Evalúa cada punto de corte contra los métodos de la clase.
3. `@annotation(...Auditado)` coincide con tres métodos. Como hay coincidencias, crea un proxy y **devuelve el proxy
   en lugar del bean**.
4. Los `BeanPostProcessor` que corren después ya reciben el proxy. Por eso `ReporteProxies` imprime
   `ServicioRastreo$$SpringCGLIB$$0`.
5. El contenedor guarda el proxy como el *singleton*. Todo el que inyecte `Rastreo` recibe el proxy.

```mermaid
sequenceDiagram
  participant C as Llamador
  participant P as Proxy CGLIB
  participant A as AuditoriaAspect
  participant S as ServicioRastreo real
  C->>P: consultarLote([EN-4472, EN-4473])
  P->>A: auditar(punto)
  A->>S: proceed()
  S->>S: this.consultar(EN-4472) sin proxy
  S->>S: this.consultar(EN-4473) sin proxy
  S-->>A: lista
  A-->>P: lista
  P-->>C: lista
```

El diagrama explica la salida: una auditoría para `consultarLote` y ninguna para las dos llamadas internas. Dentro
de `ServicioRastreo`, `this` es el objeto real, no el proxy.

El consejo `@Around` controla la llamada con `proceed()`:

```java
long inicio = System.nanoTime();
try {
    Object valor = punto.proceed(); // aquí se ejecuta el método real
    resultado = "ok";
    return valor;
} finally {
    log.info("{} -> {} en {} µs", ...);
}
```

El bloque `finally` garantiza la línea de registro también cuando el método lanza una excepción. Así lo verás en el
Proyecto 00: `-> error en 277 µs`.

##### 4. Reglas, variantes y casos límite

Un proxy CGLIB no puede sobrescribir métodos `final`. Spring lo detecta al crear el proxy y escribe una advertencia
(`WARN`) al arrancar. La llamada sigue funcionando, pero sin consejos.

Tampoco intercepta métodos `private`, ni métodos `static`. El punto de corte puede coincidir con ellos en el texto,
pero el proxy nunca los ve.

Con proxy JDK, el bean solo es visible por sus interfaces. `getBean(Rastreo.class)` funciona;
`getBean(ServicioRastreo.class)` falla con `No qualifying bean of type`. A cambio, el método `final` sí se
intercepta, porque el proxy llama por la interfaz.

Para la autoinvocación hay tres salidas. La mejor es mover el método a otro bean. La segunda es llamarse a sí mismo
a través del proxy con `ObjectProvider<T>` (Ejercicio verificable 1). La tercera, `AopContext.currentProxy()`,
requiere `@EnableAspectJAutoProxy(exposeProxy = true)` y acopla tu código a Spring.

Si varios aspectos coinciden con el mismo método, el orden lo decide `@Order` en la clase del aspecto. El de número
menor envuelve a los demás: entra primero y sale de último.

##### 5. Relación con lo que ya sabes y lo que viene

En Java, Módulo 19, Tema 7 construiste un proxy dinámico con `java.lang.reflect.Proxy` y un `InvocationHandler`.
El proxy JDK de Spring es exactamente eso. El proxy CGLIB resuelve el caso en que no hay interfaz.

En el Tema 3 viste el proxy de *scope* `request`; en el Tema 4, el paso 7 del ciclo de vida. Este tema une las dos
cosas: el paso 7 es donde Spring cambia tu bean por un proxy.

`@Transactional` (Módulo 3), `@Cacheable` y la seguridad por método (Módulo 5) son aspectos que Spring ya trae.
Sus errores más comunes son los de este tema: autoinvocación y métodos `final`.

#### Problema resuelto 5.1
Audita las consultas de rastreo con una anotación `@Auditado`, demuestra cuál es la clase real del bean y encuentra,
con una sola ejecución, las tres llamadas que el aspecto no ve. Después compara con proxy JDK.

**Razonamiento:**
1. Una anotación propia hace explícito qué se audita: el punto de corte `@annotation(...)` la busca.
2. Un contador en el aspecto permite comparar «llamadas esperadas» con «llamadas auditadas».
3. Un `BeanPostProcessor` propio imprime la clase del bean al final del ciclo, cuando ya es proxy.
4. Tres casos de prueba: llamada externa, lote que se llama a sí mismo y método `final`.
5. La misma aplicación con `spring.aop.proxy-target-class=false` muestra el proxy JDK.

```java
package com.academia.demos.t5;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

// Marca los métodos que deben dejar rastro de auditoría
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface Auditado {
}
```

```java
package com.academia.demos.t5;

import java.util.List;

// Contrato del servicio (sirve para ver la diferencia entre proxy JDK y proxy CGLIB)
public interface Rastreo {

    String consultar(String guia);

    List<String> consultarLote(List<String> guias);

    String consultarFinal(String guia);
}
```

```java
package com.academia.demos.t5;

import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class ServicioRastreo implements Rastreo {

    @Auditado
    @Override
    public String consultar(String guia) {
        return guia + ": en bodega Medellín";
    }

    // Llama a consultar() con «this»: esa llamada NO pasa por el proxy
    @Auditado
    @Override
    public List<String> consultarLote(List<String> guias) {
        return guias.stream().map(this::consultar).toList();
    }

    // final: CGLIB no puede sobrescribirlo, así que el aspecto no lo ve
    @Auditado
    @Override
    public final String consultarFinal(String guia) {
        return guia + ": consultada por método final";
    }
}
```

```java
package com.academia.demos.t5;

import java.util.concurrent.atomic.AtomicInteger;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class AuditoriaAspect {

    public static final AtomicInteger LLAMADAS = new AtomicInteger();

    // «execution» del punto de corte: cualquier método anotado con @Auditado
    @Around("@annotation(com.academia.demos.t5.Auditado)")
    public Object auditar(ProceedingJoinPoint punto) throws Throwable {
        LLAMADAS.incrementAndGet();
        System.out.println("  [auditoría] antes de " + punto.getSignature().getName() + "(" + punto.getArgs()[0] + ")");
        Object resultado = punto.proceed();
        System.out.println("  [auditoría] después de " + punto.getSignature().getName());
        return resultado;
    }
}
```

```java
package com.academia.demos.t5;

import org.springframework.aop.support.AopUtils;
import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.stereotype.Component;

// BeanPostProcessor propio: ve cada bean DESPUÉS de que el creador de proxies ya actuó
@Component
public class ReporteProxies implements BeanPostProcessor {

    @Override
    public Object postProcessAfterInitialization(Object bean, String nombre) {
        if (nombre.equals("servicioRastreo")) {
            System.out.println("[BPP] " + nombre + " -> " + bean.getClass().getName()
                    + " | cglib=" + AopUtils.isCglibProxy(bean) + " jdk=" + AopUtils.isJdkDynamicProxy(bean));
        }
        return bean;
    }
}
```

```java
package com.academia.demos.t5;

import java.util.List;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class AopApp {

    public static void main(String[] args) {
        var ctx = SpringApplication.run(AopApp.class, args);
        Rastreo rastreo = ctx.getBean(Rastreo.class);

        System.out.println("1) llamada externa:");
        System.out.println("   " + rastreo.consultar("EN-4471"));
        System.out.println("2) lote de 2 guías (autoinvocación):");
        System.out.println("   " + rastreo.consultarLote(List.of("EN-4472", "EN-4473")));
        System.out.println("3) método final:");
        System.out.println("   " + rastreo.consultarFinal("EN-4474"));
        System.out.println("veces que actuó el aspecto: " + AuditoriaAspect.LLAMADAS.get());

        System.out.println("pidiendo el bean por su clase concreta...");
        try {
            System.out.println("   " + ctx.getBean(ServicioRastreo.class).getClass().getSimpleName());
        } catch (Exception e) {
            System.out.println("   " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
        ctx.close();
    }
}
```

Con la configuración por defecto (CGLIB):

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t5.AopApp '-Pargumentos=--spring.main.web-application-type=none --spring.main.banner-mode=off --logging.level.root=warn'
[BPP] servicioRastreo -> com.academia.demos.t5.ServicioRastreo$$SpringCGLIB$$0 | cglib=true jdk=false
1) llamada externa:
  [auditoría] antes de consultar(EN-4471)
  [auditoría] después de consultar
   EN-4471: en bodega Medellín
2) lote de 2 guías (autoinvocación):
  [auditoría] antes de consultarLote([EN-4472, EN-4473])
  [auditoría] después de consultarLote
   [EN-4472: en bodega Medellín, EN-4473: en bodega Medellín]
3) método final:
   EN-4474: consultada por método final
veces que actuó el aspecto: 2
pidiendo el bean por su clase concreta...
   ServicioRastreo$$SpringCGLIB$$0
```

Con proxy JDK:

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t5.AopApp '-Pargumentos=--spring.main.web-application-type=none --spring.main.banner-mode=off --logging.level.root=warn --spring.aop.proxy-target-class=false'
[BPP] servicioRastreo -> jdk.proxy2.$Proxy58 | cglib=false jdk=true
1) llamada externa:
  [auditoría] antes de consultar(EN-4471)
  [auditoría] después de consultar
   EN-4471: en bodega Medellín
2) lote de 2 guías (autoinvocación):
  [auditoría] antes de consultarLote([EN-4472, EN-4473])
  [auditoría] después de consultarLote
   [EN-4472: en bodega Medellín, EN-4473: en bodega Medellín]
3) método final:
  [auditoría] antes de consultarFinal(EN-4474)
  [auditoría] después de consultarFinal
   EN-4474: consultada por método final
veces que actuó el aspecto: 3
pidiendo el bean por su clase concreta...
   NoSuchBeanDefinitionException: No qualifying bean of type 'com.academia.demos.t5.ServicioRastreo' available
```

**Explicación por partes.**
- **`[BPP] ... $$SpringCGLIB$$0 | cglib=true`:** el bean ya es una subclase generada cuando llega a tu procesador.
- **Llamada externa:** el aspecto entra y sale. Es el caso normal.
- **Lote:** se audita `consultarLote`, pero no las dos `consultar` internas. Esperabas 3 auditorías y hubo 1.
- **Método `final`:** ninguna auditoría. El total es 2, cuando el código «pedía» 5.
- **Clase concreta con CGLIB:** `getBean(ServicioRastreo.class)` funciona porque el proxy es subclase.
- **Con JDK:** la clase es `jdk.proxy2.$Proxy58`. El método `final` sí se audita (3 en total), pero pedir el bean
  por su clase concreta falla.

> **Error común.** Marcar `final` un método que debe pasar por un aspecto. Con CGLIB, Spring escribe al arrancar:
>
> `WARN ... o.s.aop.framework.CglibAopProxy : Unable to proxy interface-implementing method [public final
> java.lang.String com.academia.demos.t5.ServicioRastreo.consultarFinal(java.lang.String)] because it is marked as
> final, consider using interface-based JDK proxies instead.`
>
> Si la clase no implementa ninguna interfaz, el texto cambia pero la advertencia sigue ahí: `Public final method
> [...] cannot get proxied via CGLIB, consider removing the final marker or using interface-based JDK proxies.`
> (comprobado con `ejercicios/t5final/FinalSinInterfaz.java`). Quita el `final`.

> **Error común.** Pedir por clase concreta un bean con proxy JDK. El resultado es
> `NoSuchBeanDefinitionException: No qualifying bean of type 'com.academia.demos.t5.ServicioRastreo' available`,
> aunque el bean exista. Pídelo por su interfaz o deja CGLIB.

> **Buena práctica.** Usa una anotación propia (`@Medido`, `@Auditado`) como punto de corte. Cualquiera que lea el
> método sabe que hay un aspecto, y renombrar paquetes no rompe la expresión.

> **Prevenir errores.** En cada aspecto nuevo, escribe una prueba que compruebe `AopUtils.isAopProxy(bean)` para el
> bean que debe interceptar. La prueba del Proyecto 00 lo hace con `RegistroEnvios`.

> **Rendimiento.** Cada llamada por proxy añade una cadena de interceptores. En el Proyecto 00 el aspecto midió
> registros de 127 a 2 966 µs, en su mayoría del propio método; el costo del proxy es pequeño, pero no es cero.

#### Checkpoint 5.1
Si quitas `@Component` de `AuditoriaAspect` pero dejas `@Aspect`, ¿qué cambia en la salida?

Respuesta: el aspecto deja de ser un bean, así que el creador de proxies no lo encuentra. El servicio ya no es proxy
y no aparece ninguna línea de auditoría. Con un caso mínimo (`ejercicios/t5sincomp/SinComponente.java`) la salida es
`Rastreo proxy=false -> EN-4471`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Dependencia
Confirma que `build.gradle.kts` tiene `implementation("org.springframework.boot:spring-boot-starter-aspectj")`.
Sin ella, `org.aspectj.lang.annotation.Aspect` no existe y el código no compila.

#### Paso 2 · El aspecto y el servicio
Crea `demos/t5` con las seis clases. Ejecuta `AopApp` con
`-Pargumentos='--spring.main.web-application-type=none --spring.main.banner-mode=off --logging.level.root=warn'`.

#### Paso 3 · Cuenta las auditorías
Antes de mirar la salida, escribe cuántas auditorías esperarías si el proxy viera todo (5) y cuántas crees que verá.
Compara con `veces que actuó el aspecto`.

#### Paso 4 · Proxy JDK
Repite agregando `--spring.aop.proxy-target-class=false`. Observa la clase del proxy y el error al pedir la clase
concreta.

#### Resumen
- La **AOP** aplica comportamientos transversales sin tocar los métodos del negocio.
- Un **aspecto** es un bean `@Aspect`; su **punto de corte** dice dónde y su **consejo @Around** dice qué hacer.
- Un **BeanPostProcessor** (`AnnotationAwareAspectJAutoProxyCreator`) reemplaza el bean por un proxy en el paso 7.
- Spring Boot usa **proxy CGLIB** por defecto; el **proxy JDK** solo expone interfaces.
- La **autoinvocación**, los métodos `final` y los `private` no pasan por el proxy.
- Varios aspectos sobre el mismo método se ordenan con `@Order`: el menor envuelve a los demás.

#### Ejercicio verificable 1
En una copia del servicio, inyecta `ObjectProvider<Rastreo> yoMismo` y haz que `consultarLote` llame a
`yoMismo.getObject().consultar(...)`. Con una consulta suelta y un lote de dos guías, ¿cuántas auditorías hay?

Respuesta esperada: 4 (1 de la consulta suelta, 1 del lote y 2 de las consultas internas, que ahora pasan por el
proxy). Comprobado con `ejercicios/t5/Ej5.java`.

#### Ejercicio verificable 2
Agrega un segundo aspecto `Seguridad` con `@Order(1)` y marca la auditoría con `@Order(2)`. ¿En qué orden aparecen
las líneas de entrada y salida para una consulta?

Respuesta esperada: `seguridad entra`, `auditoría entra`, `auditoría sale`, `seguridad sale`. El de menor número
envuelve al otro.

#### Ejercicio verificable 3
Con `spring.aop.proxy-target-class=false`, ¿cuántas veces actúa el aspecto en `AopApp` y por qué cambia respecto a
CGLIB?

Respuesta esperada: 3. El proxy JDK llama al método `final` a través de la interfaz `Rastreo`, así que lo
intercepta. La autoinvocación del lote sigue sin auditarse.

#### En el trabajo
En una empresa, los aspectos más comunes no los escribe el equipo: son `@Transactional`, `@Cacheable`, `@Async`,
`@PreAuthorize` y `@Retryable`. El error de producción típico es una transacción que «no hace *rollback*» porque el
método se llamó desde la misma clase. Ahora sabes buscar la autoinvocación antes que culpar a la base de datos.

</details>

### Tema 6: Varias implementaciones (@Primary, @Qualifier) y expresiones SpEL · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- leer el error «required a single bean, but 2 were found» y resolverlo de cuatro maneras;
- inyectar todas las implementaciones de una interfaz en una `List` o un `Map` y elegir en tiempo de ejecución;
- distinguir `${...}` (propiedad) de `#{...}` (expresión SpEL) en `@Value`;
- evaluar reglas SpEL con selección, proyección, navegación segura y un contexto restringido.

**Conceptos clave:** @Primary, @Qualifier, @Fallback, inyección de colecciones, SpEL, contexto de evaluación

#### El problema
La API avisa al destinatario cuando su envío sale. Hay tres canales: SMS, correo y WhatsApp, cada uno con su
implementación de `NotificadorCliente`. Las facturas siempre van por correo, el resto por SMS, y algunos clientes
eligieron WhatsApp. Al agregar la segunda implementación, la aplicación dejó de arrancar. Además, el área comercial
quiere escribir reglas como «pesada y hacia Cali» sin recompilar. ¿Cómo eliges entre varias implementaciones y
cómo evalúas reglas escritas como texto?

#### Glosario del tema

**@Primary**
- **Definición técnica:** anotación que marca un bean como el preferido cuando un punto de inyección de un solo valor encuentra varios candidatos del mismo tipo.
- **En palabras sencillas:** el canal «por defecto» cuando nadie dice cuál quiere.
- **Dónde se rompe la comparación:** solo decide en empates; si el punto de inyección pide uno concreto con `@Qualifier`, `@Primary` no cuenta.
- **Ejemplo:** `@Primary @Component("sms") class NotificadorSms`.
- **Error típico:** marcar dos beans del mismo tipo con `@Primary`: el empate vuelve y el arranque falla.

**@Qualifier**
- **Definición técnica:** anotación que restringe los candidatos de un punto de inyección a los beans con ese calificador; por defecto, el calificador de un bean es su nombre.
- **En palabras sencillas:** pedir el canal por su nombre: «quiero el de correo».
- **Dónde se rompe la comparación:** es texto: si escribes mal el nombre, no hay error de compilación, solo de arranque.
- **Ejemplo:** `@Qualifier("correo") NotificadorCliente paraFacturas`.
- **Error típico:** usar el nombre de la clase (`"notificadorCorreo"`) cuando el bean se registró como `"correo"`.

**@Fallback**
- **Definición técnica:** anotación de Spring Framework 6.2 o superior que marca un bean como candidato de último recurso: se descarta mientras haya otro candidato.
- **En palabras sencillas:** el canal de emergencia, que solo se usa si no hay otro.
- **Dónde se rompe la comparación:** en una `List` o un `Map` sí aparece; solo se aparta en los empates de un solo valor.
- **Ejemplo:** `@Fallback @Component("whatsapp") class NotificadorWhatsapp`.
- **Error típico:** confundirlo con `@Primary`: son opuestos, uno gana empates y el otro los pierde.

**inyección de colecciones**
- **Definición técnica:** cuando el punto de inyección es `List<T>`, `Set<T>`, `T[]` o `Map<String, T>`, Spring inyecta todos los beans de tipo `T`; en el mapa, la clave es el nombre del bean.
- **En palabras sencillas:** pedir la lista completa de canales para elegir tú después.
- **Dónde se rompe la comparación:** el orden de la lista es el de registro, salvo que uses `@Order` u `Ordered`.
- **Ejemplo:** `Map<String, NotificadorCliente> porNombre` con claves `[correo, sms, whatsapp]`.
- **Error típico:** usar el mapa con una clave que llegó del usuario sin validarla: `get` devuelve `null`.

**SpEL**
- **Definición técnica:** Spring Expression Language: lenguaje de expresiones que consulta y manipula objetos en tiempo de ejecución, con operadores, llamadas a métodos, selección `.?[]`, proyección `.![]`, navegación segura `?.` y Elvis `?:`.
- **En palabras sencillas:** una calculadora de reglas que entiende tus objetos Java escritos como texto.
- **Dónde se rompe la comparación:** no es Java: no tiene lambdas ni *streams* con lambdas.
- **Ejemplo:** `pesoKg > 10 and ciudadDestino == 'Cali'` evaluada sobre la guía `EN-4472` da `true`.
- **Error típico:** escribir `#{envios.tarifa-base}` cuando querías leer una propiedad: eso es `${envios.tarifa-base}`.

**contexto de evaluación**
- **Definición técnica:** objeto `EvaluationContext` que define el objeto raíz, las variables (`#nombre`) y qué puede hacer la expresión; `StandardEvaluationContext` permite todo y `SimpleEvaluationContext` restringe tipos, constructores y referencias a beans.
- **En palabras sencillas:** la mesa de trabajo de la calculadora: qué papeles tiene a mano y qué herramientas puede usar.
- **Dónde se rompe la comparación:** con el contexto completo, la «calculadora» puede crear objetos y llamar métodos estáticos de cualquier clase.
- **Ejemplo:** `SimpleEvaluationContext.forReadOnlyDataBinding()` rechaza `T(java.lang.Runtime)`.
- **Error típico:** evaluar con `StandardEvaluationContext` una expresión que escribió un usuario.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Imagina una central de despachos con tres operadores: uno de SMS, uno de correo y uno de WhatsApp. Si el jefe grita
«¡que alguien avise al cliente!», los tres levantan la mano y nadie sabe quién va. Eso es el error de arranque: el
contenedor tiene tres candidatos y una sola silla.

Hay cuatro formas de resolverlo. Nombrar un operador de turno (**@Primary**). Llamar a uno por su nombre
(**@Qualifier**). Decir quién solo va si no hay nadie más (**@Fallback**). O pedir la lista de los tres y decidir
tú, caso por caso (**inyección de colecciones**).

La segunda parte del tema es distinta. El área comercial quiere escribir reglas como «pesada y hacia Cali». En vez
de recompilar por cada regla, **SpEL** permite guardar la regla como texto y evaluarla sobre la guía en ejecución.

El riesgo es evidente: una regla escrita como texto puede hacer más de lo que esperas. Por eso existe el **contexto
de evaluación** restringido.

##### 2. Definición formal y vocabulario

Para un punto de inyección de un solo valor, el contenedor obtiene todos los candidatos del tipo pedido y aplica un
desempate. La implementación está en `DefaultListableBeanFactory.determineAutowireCandidate`.

**@Qualifier** actúa antes, al filtrar candidatos. Por defecto, el calificador de un bean es su nombre. Puedes crear
anotaciones calificadoras propias meta-anotadas con `@Qualifier`.

**@Primary** y **@Fallback** actúan en el desempate: el primero elige, el segundo se aparta. Si aun así quedan
varios, Spring compara el nombre del parámetro con los nombres de los beans y, al final, la anotación `@Priority`.

La **inyección de colecciones** no desempata: entrega todos. `List<T>` respeta `@Order`; `Map<String, T>` usa el
nombre del bean como clave.

**SpEL** se evalúa en dos lugares. En `@Value("#{...}")` lo evalúa el contenedor al inyectar, con un contexto que
puede referirse a beans por su nombre. En código, `SpelExpressionParser` compila el texto a un árbol y lo evalúa
contra el **contexto de evaluación** que tú entregas.

`${...}` no es SpEL. Es un marcador de propiedad que resuelve el `Environment`. Dentro de `#{...}` puedes combinar
los dos: primero se reemplaza `${...}` y luego se evalúa la expresión.

##### 3. Cómo funciona por dentro, paso a paso

Así resuelve el contenedor el primer parámetro de `CentroAvisos`, `NotificadorCliente porDefecto`. El orden sale
del código fuente de Spring Framework 7.1 (`DefaultListableBeanFactory.determineAutowireCandidate`):

1. Busca todos los beans asignables a `NotificadorCliente`: `correo`, `sms`, `whatsapp`. Si el parámetro tuviera
   `@Qualifier`, aquí ya quedaría uno solo.
2. Busca un `@Primary` entre los candidatos: `sms` lo tiene, y gana.
3. Si no hubiera `@Primary`, buscaría un único candidato que **no** sea `@Fallback`. Aquí quedarían dos (`correo` y
   `sms`), así que este paso no decidiría.
4. Después compara el nombre del parámetro (`porDefecto`) con los nombres de los beans.
5. Luego mira la prioridad declarada con `@Priority`, si la hay.
6. Si nada desempata, lanza `NoUniqueBeanDefinitionException`, y Spring Boot la traduce al informe de arranque.

```mermaid
flowchart TD
  A["candidatos del tipo pedido"] --> B{"¿@Qualifier en el parámetro?"}
  B -->|"sí"| C["solo el calificado"]
  B -->|"no"| G{"¿hay un @Primary?"}
  G -->|"sí"| H["el @Primary"]
  G -->|"no"| D{"¿un único candidato sin @Fallback?"}
  D -->|"sí"| F["ese"]
  D -->|"no"| I{"¿nombre del parámetro = nombre de un bean?"}
  I -->|"sí"| J["ese bean"]
  I -->|"no"| P{"¿@Priority más alta única?"}
  P -->|"sí"| Q["ese bean"]
  P -->|"no"| K["NoUniqueBeanDefinitionException"]
```

Para la expresión SpEL `#guias.?[ciudadDestino == 'Cali'].![numero]`, el analizador construye un árbol:

1. `#guias` lee la variable del contexto: la lista de tres guías.
2. `.?[ciudadDestino == 'Cali']` es una **selección**: evalúa la condición con cada elemento como raíz y conserva
   los que dan `true`.
3. `.![numero]` es una **proyección**: evalúa `numero` en cada elemento y devuelve una lista nueva.
4. El resultado es `[EN-4472, EN-4473]`.

Cada nombre como `ciudadDestino` se resuelve con un `PropertyAccessor`. Para un `record`, el acceso por reflexión
llama al método `ciudadDestino()`.

##### 4. Reglas, variantes y casos límite

El informe de Spring Boot para el empate añade una nota: «This may be due to missing parameter name information».
Se refiere al paso 4: sin la opción `-parameters` del compilador, Spring no conoce el nombre del parámetro. Con
Gradle y el *plugin* de Spring Boot esa opción ya está activa.

Ese paso 4 tiene una consecuencia poco conocida. Un parámetro llamado `correo` recibe el bean `correo` sin ninguna
anotación. Funciona, pero renombrar la variable cambia el comportamiento. Prefiere `@Qualifier`, que es explícito.

En SpEL, la navegación segura `repartidor?.toUpperCase()` devuelve `null` si `repartidor` es `null`, en vez de
lanzar una excepción. El operador Elvis `repartidor ?: 'sin asignar'` da un valor por defecto.

Hay variantes de selección: `.^[...]` devuelve el primer elemento que cumple, y `.$[...]` el último.

SpEL no tiene lambdas. Una expresión con `->` falla al analizarse con `EL1042E: Problem parsing right operand`. Un
método mal escrito falla al evaluarse con `EL1004E: Method call: Method lenght() cannot be found`.

`SimpleEvaluationContext` no permite referencias a tipos con `T(...)`, constructores ni beans. Una expresión que lo
intente falla con `EL1005E: Type cannot be found`. Úsalo siempre que el texto venga de fuera del código.

##### 5. Relación con lo que ya sabes y lo que viene

En el Tema 2 viste que Spring resuelve parámetros por tipo. Este tema completa la regla: qué hace cuando el tipo
tiene varios candidatos. El `Cotizador` del Proyecto 00 usa la inyección de colecciones para elegir la tarifa por
modalidad, que es el patrón *Strategy* de Java, Módulo 12, Tema 2.

En el Tema 3 usaste `@ConditionalOnProperty`, que lee propiedades como `${...}`. En el Módulo 1 verás de dónde salen
esas propiedades y por qué `@ConfigurationProperties` es mejor que muchos `@Value` sueltos.

SpEL reaparece en la seguridad por método del Módulo 5: `@PreAuthorize("hasRole('ADMIN')")` es una expresión SpEL
evaluada contra un contexto con el usuario actual.

#### Problema resuelto 6.1
Provoca el empate entre dos notificadores, luego resuelve los tres canales con `@Primary`, `@Qualifier`,
`@Fallback`, `List` y `Map`, lee propiedades con `@Value`, y evalúa reglas SpEL sobre una lista de guías.

**Razonamiento:**
1. Primero el error, en una aplicación aparte con dos implementaciones sin marcar.
2. En la aplicación buena, cada mecanismo resuelve un caso distinto: canal por defecto, canal de facturas,
   canal de emergencia y preferencia del cliente.
3. `@Value` mezcla propiedades y SpEL para ver la diferencia entre `${}` y `#{}`.
4. Las reglas SpEL van en un `main` sin Spring, con un `StandardEvaluationContext` y uno restringido.

```java
package com.academia.demos.t6ambiguo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

// Dos implementaciones, ninguna marcada: Spring no puede elegir
@SpringBootApplication
public class AmbiguoApp {

    public interface Notificador { String canal(); }

    @Component
    static class Sms implements Notificador { public String canal() { return "sms"; } }

    @Component
    static class Correo implements Notificador { public String canal() { return "correo"; } }

    @Service
    static class AvisoEntrega {
        AvisoEntrega(Notificador notificador) { }
    }

    public static void main(String[] args) {
        SpringApplication.run(AmbiguoApp.class, args).close();
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t6ambiguo.AmbiguoApp '-Pargumentos=--spring.main.web-application-type=none --spring.main.banner-mode=off' 2>&1 | sed -n '/APPLICATION FAILED/,/Ensure that/p'
APPLICATION FAILED TO START
***************************

Description:

Parameter 0 of constructor in com.academia.demos.t6ambiguo.AmbiguoApp$AvisoEntrega required a single bean, but 2 were found:
	- ambiguoApp.Correo: defined in file [~/labs/spring/sb0/build/classes/java/main/com/academia/demos/t6ambiguo/AmbiguoApp$Correo.class]
	- ambiguoApp.Sms: defined in file [~/labs/spring/sb0/build/classes/java/main/com/academia/demos/t6ambiguo/AmbiguoApp$Sms.class]

This may be due to missing parameter name information

Action:

Consider marking one of the beans as @Primary, updating the consumer to accept multiple beans, or using @Qualifier to identify the bean that should be consumed

Ensure that your compiler is configured to use the '-parameters' flag.
```

La aplicación con los tres canales:

```java
package com.academia.demos.t6;

// Avisa al destinatario que su envío va en camino
public interface NotificadorCliente {

    String canal();

    default String avisar(String guia) {
        return "[" + canal() + "] Tu envío " + guia + " sale hoy";
    }
}
```

```java
package com.academia.demos.t6;

import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

// @Primary: si alguien pide «un» NotificadorCliente sin decir cuál, recibe este
@Primary
@Component("sms")
public class NotificadorSms implements NotificadorCliente {

    @Override
    public String canal() {
        return "sms";
    }
}
```

```java
package com.academia.demos.t6;

import org.springframework.stereotype.Component;

@Component("correo")
public class NotificadorCorreo implements NotificadorCliente {

    @Override
    public String canal() {
        return "correo";
    }
}
```

```java
package com.academia.demos.t6;

import org.springframework.context.annotation.Fallback;
import org.springframework.stereotype.Component;

// @Fallback (Spring 6.2+): solo se elige si no queda otro candidato
@Fallback
@Component("whatsapp")
public class NotificadorWhatsapp implements NotificadorCliente {

    @Override
    public String canal() {
        return "whatsapp";
    }
}
```

```java
package com.academia.demos.t6;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;

@Service
public class CentroAvisos {

    private final NotificadorCliente porDefecto;           // recibe el @Primary
    private final NotificadorCliente paraFacturas;         // @Qualifier elige por nombre
    private final List<NotificadorCliente> todos;          // todos, en orden
    private final Map<String, NotificadorCliente> porNombre; // clave = nombre del bean

    public CentroAvisos(NotificadorCliente porDefecto,
                        @Qualifier("correo") NotificadorCliente paraFacturas,
                        List<NotificadorCliente> todos,
                        Map<String, NotificadorCliente> porNombre) {
        this.porDefecto = porDefecto;
        this.paraFacturas = paraFacturas;
        this.todos = todos;
        this.porNombre = porNombre;
    }

    public void mostrar(String guia) {
        System.out.println("por defecto  : " + porDefecto.avisar(guia));
        System.out.println("facturas     : " + paraFacturas.avisar(guia));
        System.out.println("lista        : " + todos.stream().map(NotificadorCliente::canal).toList());
        System.out.println("mapa (claves): " + porNombre.keySet());
        // elegir en tiempo de ejecución según la preferencia guardada del cliente
        String preferencia = "whatsapp";
        System.out.println("preferencia  : " + porNombre.get(preferencia).avisar(guia));
    }
}
```

```java
package com.academia.demos.t6;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

// ${...} lee una propiedad; #{...} evalúa una expresión SpEL (y puede contener ${...})
@Component
public class SpelEnBeans {

    @Value("${envios.tarifa-base:4200}")
    long tarifaBase;

    @Value("#{${envios.tarifa-base:4200} * 1.19}")
    double tarifaConIva;

    @Value("#{sms.canal().toUpperCase()}")
    String canalPrincipal;

    @Value("#{'${envios.ciudades:Bogotá,Cali}'.split(',')}")
    String[] ciudades;

    @Value("#{systemProperties['user.timezone'] ?: 'sin zona'}")
    String zona;

    public void mostrar() {
        System.out.println("tarifaBase=" + tarifaBase + " tarifaConIva=" + tarifaConIva
                + " canalPrincipal=" + canalPrincipal + " ciudades=" + String.join("|", ciudades)
                + " zona=" + zona);
    }
}
```

```java
package com.academia.demos.t6;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class QualifierApp {

    public static void main(String[] args) {
        try (var ctx = SpringApplication.run(QualifierApp.class, args)) {
            ctx.getBean(CentroAvisos.class).mostrar("EN-4471");
            ctx.getBean(SpelEnBeans.class).mostrar();
        }
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t6.QualifierApp '-Pargumentos=--spring.main.web-application-type=none --spring.main.banner-mode=off --logging.level.root=warn --envios.tarifa-base=5000'
por defecto  : [sms] Tu envío EN-4471 sale hoy
facturas     : [correo] Tu envío EN-4471 sale hoy
lista        : [correo, sms, whatsapp]
mapa (claves): [correo, sms, whatsapp]
preferencia  : [whatsapp] Tu envío EN-4471 sale hoy
tarifaBase=5000 tarifaConIva=5950.0 canalPrincipal=SMS ciudades=Bogotá|Cali zona=America/Bogota
```

Reglas SpEL en ejecución:

```java
package com.academia.demos.t6.spel;

import java.util.List;

import org.springframework.expression.ExpressionParser;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.SimpleEvaluationContext;
import org.springframework.expression.spel.support.StandardEvaluationContext;

// SpEL fuera de las anotaciones: reglas de negocio escritas como texto y evaluadas en ejecución
public class SpelDemo {

    public record Guia(String numero, String ciudadDestino, double pesoKg, String repartidor) { }

    public static void main(String[] args) {
        ExpressionParser parser = new SpelExpressionParser();
        var guias = List.of(new Guia("EN-4471", "Bogotá", 2.5, "Camila Rojas"),
                new Guia("EN-4472", "Cali", 14.0, null),
                new Guia("EN-4473", "Cali", 3.0, "Andrés Pérez"));

        var ctx = new StandardEvaluationContext(guias.get(1)); // objeto raíz: EN-4472
        System.out.println("regla pesada en Cali : " + parser.parseExpression("pesoKg > 10 and ciudadDestino == 'Cali'").getValue(ctx));
        System.out.println("navegación segura    : " + parser.parseExpression("repartidor?.toUpperCase()").getValue(ctx));
        System.out.println("elvis                : " + parser.parseExpression("repartidor ?: 'sin asignar'").getValue(ctx));

        var lista = new StandardEvaluationContext();
        lista.setVariable("guias", guias);
        System.out.println("selección .?[]       : " + parser.parseExpression("#guias.?[ciudadDestino == 'Cali'].![numero]").getValue(lista));
        System.out.println("proyección .![]      : " + parser.parseExpression("#guias.![pesoKg]").getValue(lista));

        // Tres errores reales: una lambda (SpEL no las conoce), un método mal escrito
        // y un tipo de Java pedido en un contexto restringido
        probar(parser, "#guias.![pesoKg].stream().mapToDouble(p -> p).sum()", lista);
        probar(parser, "ciudadDestino.lenght()", ctx);
        var restringido = SimpleEvaluationContext.forReadOnlyDataBinding().withRootObject(guias.get(0)).build();
        System.out.println("contexto simple      : " + parser.parseExpression("ciudadDestino").getValue(restringido));
        probar(parser, "T(java.lang.Runtime).getRuntime().availableProcessors()", restringido);
    }

    static void probar(ExpressionParser parser, String expresion, org.springframework.expression.EvaluationContext ctx) {
        try {
            System.out.println(parser.parseExpression(expresion).getValue(ctx));
        } catch (org.springframework.expression.ExpressionException e) {
            System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t6.spel.SpelDemo
regla pesada en Cali : true
navegación segura    : null
elvis                : sin asignar
selección .?[]       : [EN-4472, EN-4473]
proyección .![]      : [2.5, 14.0, 3.0]
SpelParseException: Expression [#guias.![pesoKg].stream().mapToDouble(p -> p).sum()] @40: EL1042E: Problem parsing right operand
SpelEvaluationException: EL1004E: Method call: Method lenght() cannot be found on type java.lang.String
contexto simple      : Bogotá
SpelEvaluationException: EL1005E: Type cannot be found 'java.lang.Runtime'
```

**Explicación por partes.**
- **Empate:** Spring Boot lista los dos candidatos con su archivo y propone tres salidas: `@Primary`, aceptar
  varios beans o `@Qualifier`.
- **`por defecto: [sms]`:** el parámetro sin anotación recibió el `@Primary`.
- **`facturas: [correo]`:** `@Qualifier("correo")` ganó aunque `sms` es primario.
- **`lista` y `mapa`:** aparecen los tres, incluido `whatsapp`. `@Fallback` solo se aparta en empates.
- **`preferencia: [whatsapp]`:** la elección en tiempo de ejecución con el mapa.
- **`tarifaConIva=5950.0`:** se pasó `--envios.tarifa-base=5000`; `${}` se reemplazó antes de multiplicar por 1,19.
- **`canalPrincipal=SMS`:** `#{sms.canal().toUpperCase()}` llamó a un método de otro bean por su nombre.
- **SpEL:** la regla da `true` para `EN-4472`; la selección deja las dos guías de Cali; la proyección, los tres
  pesos. Las últimas cuatro líneas son los tres errores reales y la lectura permitida en el contexto simple.

> **Error común.** Agregar una segunda implementación de una interfaz que ya se inyectaba. El arranque falla con
> `Parameter 0 of constructor in ...AvisoEntrega required a single bean, but 2 were found`. La lista que sigue
> nombra a los candidatos: elige uno con `@Primary` o `@Qualifier`, o pide `List<T>`.

> **Error común.** Intentar una lambda dentro de SpEL. El resultado es `SpelParseException: Expression
> [#guias.![pesoKg].stream().mapToDouble(p -> p).sum()] @40: EL1042E: Problem parsing right operand`. La posición
> `@40` apunta al `-`. Haz el cálculo en Java y deja en SpEL solo la regla.

> **Buena práctica.** Nombra los beans de una familia de forma explícita (`@Component("sms")`) y usa esos nombres en
> `@Qualifier` y como claves del mapa. El nombre se vuelve parte del contrato, no un accidente del nombre de clase.

> **Prevenir errores.** Evalúa toda expresión que venga de un usuario, de una base de datos o de un archivo con
> `SimpleEvaluationContext`. La salida muestra que rechaza `T(java.lang.Runtime)`; un contexto completo la habría
> ejecutado.

> **Ingeniería de software.** `Map<String, Interfaz>` convierte un `if/else` por canal en una búsqueda. Agregar
> Telegram será crear una clase con `@Component("telegram")`, sin tocar `CentroAvisos`.

#### Checkpoint 6.1
Si quitas `@Primary` de `NotificadorSms`, ¿arranca `QualifierApp`?

Respuesta: no. En el parámetro `porDefecto` quedan `correo` y `sms` después de apartar el `@Fallback`, ninguno es
primario y ningún bean se llama `porDefecto`. El arranque falla con «required a single bean, but 2 were found».

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · El empate
Crea `demos/t6ambiguo/AmbiguoApp.java` (en un paquete **aparte**: si estuviera dentro de `t6`, el escaneo de
`QualifierApp` también lo encontraría). Ejecútalo y lee el informe.

#### Paso 2 · Los tres canales
Crea las clases de `demos/t6` y ejecuta `QualifierApp` con `--envios.tarifa-base=5000`. Ejecútalo otra vez sin esa
propiedad y observa el valor por defecto `4200` de `${envios.tarifa-base:4200}`.

#### Paso 3 · SpEL
Crea `demos/t6/spel/SpelDemo.java` y ejecútalo. Cambia el objeto raíz a la guía `EN-4471` y predice el resultado
de la regla antes de volver a ejecutar.

#### Resumen
- Un punto de inyección de un solo valor con varios candidatos falla con «required a single bean, but N were found».
- **@Qualifier** filtra por nombre; **@Primary** gana el empate; **@Fallback** lo pierde.
- La **inyección de colecciones** (`List`, `Map`) entrega todos los beans; el mapa usa el nombre como clave.
- `${...}` lee una propiedad; `#{...}` evalúa **SpEL**, que puede contener `${...}`.
- SpEL ofrece selección `.?[]`, proyección `.![]`, `?.` y `?:`, pero no lambdas.
- El **contexto de evaluación** restringido (`SimpleEvaluationContext`) es obligatorio para expresiones externas.

#### Ejercicio verificable 1
En una copia de `AmbiguoApp`, nombra los beans `sms` y `correo` y cambia el parámetro del constructor de
`AvisoEntrega` a `Notificador correo`, sin anotaciones. ¿Arranca? ¿Qué canal recibe?

Respuesta esperada: arranca y recibe `correo`. Spring desempató por el nombre del parámetro. Comprobado con
`ejercicios/t6/Ej6.java` (salida `elegido: correo`).

#### Ejercicio verificable 2
Sobre la lista de tres guías, evalúa `#guias.^[ciudadDestino == 'Cali'].numero` y
`#guias.$[ciudadDestino == 'Cali'].numero`.

Respuesta esperada: `EN-4472` (primera de Cali) y `EN-4473` (última de Cali).

#### Ejercicio verificable 3
¿Qué valor recibe `tarifaConIva` si arrancas `QualifierApp` sin `--envios.tarifa-base`?

Respuesta esperada: `4998.0`, porque `${envios.tarifa-base:4200}` usa el valor por defecto y `4200 * 1.19` en SpEL
da `4998.0` (comprobado evaluando la expresión).

#### En el trabajo
Los sistemas de pagos y de mensajería suelen tener varias pasarelas o proveedores detrás de una interfaz. El patrón
`Map<String, Proveedor>` con nombres explícitos es la forma habitual de elegir por país, por cliente o por
disponibilidad. Las reglas en SpEL aparecen en motores de reglas pequeños; siempre con contexto restringido.

</details>

### Tema 7: Java moderno para Spring Boot: virtual threads, scoped values, pattern matching y AOT/arranque · Avanzado · 70 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- activar hilos virtuales en Tomcat con una propiedad y medir su efecto con 100 peticiones bloqueantes;
- propagar un identificador de correlación con `ScopedValue` desde un filtro hasta el servicio;
- describir los eventos de una guía con un `switch` de patrones exhaustivo sobre una interfaz `sealed`;
- reducir el arranque con la caché AOT de la JVM y con Spring AOT, y conocer las restricciones de cada uno.

**Conceptos clave:** hilo virtual, ScopedValue, switch con patrones, Spring AOT, caché AOT de la JVM

#### El problema
En hora pico, 100 repartidores confirman entregas a la vez y cada confirmación espera 500 ms al operador
logístico. Con 10 hilos en Tomcat, el último espera más de 5 segundos. El equipo de soporte, además, no puede seguir
una petición en los registros porque no hay un identificador que viaje por todas las capas. Y en cada despliegue,
la aplicación tarda varios segundos en arrancar. ¿Qué te da Java 25 para cada uno de esos tres problemas, y cómo se
conecta con Spring Boot?

#### Glosario del tema

**hilo virtual**
- **Definición técnica:** `Thread` ligero gestionado por la JVM (Java 21+) que se monta sobre un hilo de plataforma solo mientras ejecuta; al bloquearse en E/S se desmonta y libera ese hilo.
- **En palabras sencillas:** un repartidor que, mientras espera en una portería, entrega la moto a otro en vez de dejarla parqueada.
- **Dónde se rompe la comparación:** si el trabajo es cálculo puro (sin esperas), no hay moto que soltar y no se gana nada.
- **Ejemplo:** con `spring.threads.virtual.enabled=true`, la petición corre en `VirtualThread[#90,tomcat-handler-52]`.
- **Error típico:** limitar la concurrencia con `server.tomcat.threads.max` con hilos virtuales activos: esa propiedad deja de tener efecto.

**ScopedValue**
- **Definición técnica:** API final en Java 25 (`java.lang.ScopedValue`) que liga un valor inmutable a un alcance dinámico: es visible en todo lo que se ejecute dentro de `where(...).run/call` y desaparece al salir.
- **En palabras sencillas:** la escarapela que te ponen al entrar a la bodega y te quitan al salir: todos ven quién eres mientras estás adentro.
- **Dónde se rompe la comparación:** la escarapela no pasa a otro hilo que tú crees con `Thread`; solo la heredan los hilos de `StructuredTaskScope`.
- **Ejemplo:** `ScopedValue.where(Correlacion.ID, id).call(...)` en `CorrelacionFiltro`.
- **Error típico:** usar `call` con una lambda que lanza dos excepciones comprobadas distintas: Java infiere `Exception` y el código no compila.

**switch con patrones**
- **Definición técnica:** `switch` cuyas etiquetas son patrones de tipo o de registro (`case EnRuta(var guia, var repartidor)`), con guardas `when`; sobre un tipo `sealed`, el compilador exige cubrir todos los subtipos.
- **En palabras sencillas:** una clasificadora de paquetes que reconoce cada tipo por su forma y saca sus partes.
- **Dónde se rompe la comparación:** el orden importa: un caso general antes de uno más específico lo «tapa».
- **Ejemplo:** `RegistroEnvios.describir(EventoEnvio)` con cinco casos.
- **Error típico:** olvidar un subtipo: `the switch expression does not cover all possible input values`.

**Spring AOT**
- **Definición técnica:** procesamiento en tiempo de construcción (`processAot`, *plugin* `org.springframework.boot.aot`) que arranca el contexto, evalúa condiciones y genera código Java que registra las definiciones de beans sin reflexión.
- **En palabras sencillas:** preparar en la noche anterior las planillas del día, para no armarlas en la mañana.
- **Dónde se rompe la comparación:** las planillas quedan fijas: perfiles y condiciones se deciden en el *build* y no cambian al arrancar.
- **Ejemplo:** `RegistroEnvios__BeanDefinitions.java` crea el bean con `new RegistroEnvios(args.get(0), args.get(1))`.
- **Error típico:** generar con un perfil y arrancar con otro esperando beans distintos.

**caché AOT de la JVM**
- **Definición técnica:** archivo que la JVM escribe en una ejecución de entrenamiento con las clases ya cargadas, enlazadas y perfiladas (JEP 483, 514 y 515) y que reutiliza en los arranques siguientes con `-XX:AOTCache`.
- **En palabras sencillas:** la mochila que dejas lista la noche anterior.
- **Dónde se rompe la comparación:** solo sirve con el mismo JDK y el mismo *classpath*; si cambias un jar, hay que entrenar de nuevo.
- **Ejemplo:** `java -XX:AOTCacheOutput=build/normal.aot -Dspring.context.exit=onRefresh -jar ...` escribe 64 MB.
- **Error típico:** entrenar con el jar «gordo» de Spring Boot en lugar del formato extraído que recomienda la documentación.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo

Volvamos a la bodega. Hay 10 motos y 100 entregas, y en cada portería el repartidor espera medio minuto. Si cada
repartidor se queda con su moto mientras espera, las 100 entregas salen en 10 tandas. Si suelta la moto en cada
espera, todas avanzan casi a la vez. Eso es un **hilo virtual**: la espera ya no ocupa un hilo del sistema operativo.

El segundo problema es de identificación. Cada visitante recibe una escarapela al entrar y la entrega al salir.
Cualquiera adentro puede ver quién es, sin preguntarle. **ScopedValue** es esa escarapela para una petición HTTP: el
filtro la pone, el servicio la lee y al terminar desaparece.

El tercero es de forma. Un evento de envío puede ser «creado», «en ruta», «entregado» o «fallido». El **switch con
patrones** los reconoce y saca sus datos en una sola expresión, y el compilador avisa si olvidas uno.

El último es de tiempo. Arrancar una aplicación Spring es cargar miles de clases y decidir cientos de beans. Las dos
técnicas AOT hacen parte de ese trabajo antes: la JVM guarda clases ya preparadas y Spring genera código en el *build*.

##### 2. Definición formal y vocabulario

Un **hilo virtual** es una instancia de `Thread` (Java 21, JEP 444). La JVM lo monta sobre un hilo portador de un
`ForkJoinPool` mientras ejecuta código. Cuando se bloquea en una operación compatible, como `Thread.sleep` o un
*socket*, se desmonta y el portador queda libre.

Spring Boot lo integra con `spring.threads.virtual.enabled`, cuyo valor por defecto es `false`. Con `true`, Tomcat
atiende cada petición en un hilo virtual nuevo, y la propiedad `server.tomcat.threads.max` deja de aplicarse.

`ScopedValue<T>` es final en Java 25 (JEP 506). Se crea con `ScopedValue.newInstance()`. Se liga con
`ScopedValue.where(clave, valor)` y se ejecuta código con `run` o `call`. Dentro, `clave.get()` devuelve el valor;
fuera, `isBound()` es `false`.

El **switch con patrones** usa patrones de registro (Java 21, JEP 440 y 441). Sobre una interfaz `sealed`, el
compilador conoce todos los subtipos y exige exhaustividad sin una rama `default`.

**Spring AOT** genera, en `build/generated/aotSources`, clases `*__BeanDefinitions` y un inicializador del contexto.
Se usan al arrancar con `-Dspring.aot.enabled=true`. La **caché AOT de la JVM** es independiente de Spring y se activa
con `-XX:AOTCache`.

##### 3. Cómo funciona por dentro, paso a paso

Una petición `GET /api/diagnostico/espera?ms=500` con hilos virtuales sigue este camino:

1. El conector de Tomcat acepta la conexión con su propio hilo de entrada.
2. Como `spring.threads.virtual.enabled=true`, Spring Boot configuró el ejecutor de Tomcat para crear un hilo
   virtual por tarea, llamado `tomcat-handler-N`.
3. El hilo virtual entra en `CorrelacionFiltro`. El filtro lee la cabecera `X-Correlacion` y liga el valor con
   `ScopedValue.where(...)`.
4. Dentro de ese alcance corre el resto de la cadena: `DispatcherServlet`, el controlador y el servicio. Cualquiera
   de ellos puede llamar `Correlacion.actual()`.
5. `Thread.sleep(500)` desmonta el hilo virtual. El portador `ForkJoinPool-1-worker-N` queda libre para otra
   petición.
6. Al despertar, el hilo se monta de nuevo, quizá en otro portador, y responde. Al salir de `call`, el valor ligado
   desaparece.

```mermaid
sequenceDiagram
  participant T as Tomcat
  participant V as Hilo virtual tomcat-handler-52
  participant F as CorrelacionFiltro
  participant C as DiagnosticoController
  participant P as Portador ForkJoinPool
  T->>V: nueva petición
  V->>F: doFilterInternal
  F->>F: ScopedValue.where(ID, ruta-norte-07)
  F->>C: cadena.doFilter dentro del alcance
  C->>P: Thread.sleep(500): el hilo se desmonta
  P-->>C: despierta y se monta de nuevo
  C-->>F: respuesta con correlacion
  F-->>T: el alcance termina, ID ya no está ligado
```

El código del filtro tiene un detalle que el compilador obliga a resolver:

```java
ScopedValue.where(Correlacion.ID, id).call(() -> {
    cadena.doFilter(peticion, respuesta);
    return null;
});
```

`call` recibe un `CallableOp<T, X extends Throwable>`. `doFilter` lanza `IOException` y `ServletException`. Java
infiere `X` como el supertipo común, `Exception`, y `doFilterInternal` no puede declararlo. Por eso el filtro del
proyecto captura y relanza cada excepción con su tipo.

Para la caché AOT, el recorrido es otro. La ejecución de entrenamiento arranca el contexto y, por
`-Dspring.context.exit=onRefresh`, sale justo después del `refresh()`. Mientras tanto, la JVM registra qué clases
cargó y enlazó y qué métodos calentó. Al salir escribe el archivo `.aot`.

##### 4. Reglas, variantes y casos límite

Los hilos virtuales ayudan cuando el trabajo **espera**: red, disco, base de datos. Con cálculo puro no ganas nada.
Un recurso con límite propio, como un pool de 10 conexiones, sigue siendo el cuello de botella aunque haya 100
hilos.

Desde Java 24 (JEP 491), un hilo virtual bloqueado dentro de `synchronized` ya no queda «clavado» a su portador. En
Java 21 sí quedaba, y era la principal advertencia al adoptarlos.

Un `ScopedValue` no se hereda en hilos creados con `new Thread` o `Thread.ofVirtual()`. Solo los hijos de
`StructuredTaskScope`, todavía en vista previa en Java 25, lo ven. El Ejercicio verificable 3 lo comprueba.

En un `switch` con patrones, una etiqueta más general antes que una con guarda produce `this case label is
dominated by a preceding case label`. Los casos con `when` van antes del caso general del mismo tipo.

Spring AOT tiene restricciones documentadas: el *classpath* y los perfiles quedan fijos en el *build*, las
condiciones como `@ConditionalOnProperty` se evalúan una vez y no se permiten definiciones de beans que cambien al
arrancar. La caché AOT de la JVM exige el mismo JDK y el mismo *classpath* en el entrenamiento y en la ejecución.

Spring Boot recomienda entrenar sobre el jar extraído con `java -Djarmode=tools -jar app.jar extract`. Ese formato
deja las dependencias como jars normales en `lib/`, que la caché puede reconocer.

##### 5. Relación con lo que ya sabes y lo que viene

Los hilos virtuales y `ScopedValue` se estudiaron en Java, Módulo 5, Temas 3 y 6, con programas sueltos. Aquí ves
cómo Spring Boot los conecta con Tomcat y con un filtro HTTP. El filtro hereda de `OncePerRequestFilter`, que el
Módulo 2 explica junto con el `DispatcherServlet`.

Las interfaces `sealed` y el *pattern matching* vienen de Java, Módulo 7. En el Proyecto 00 sirven para describir el
estado de una guía en la respuesta HTTP.

La caché AOT continúa Java, Módulo 14, Tema 5 (CDS y AOT). El Módulo 3 vuelve a los hilos virtuales con un pool de
conexiones real: allí verás el cuello de botella que este tema solo menciona.

#### Problema resuelto 7.1
Mide el efecto de los hilos virtuales con 100 peticiones de 500 ms y solo 10 hilos de Tomcat, describe el historial
de una guía con un `switch` exhaustivo, y compara cuatro formas de arrancar la misma aplicación.

**Razonamiento:**
1. La prueba de carga debe salir de otro proceso. Un cliente Java con `HttpClient` y un ejecutor de hilos
   virtuales lanza las 100 peticiones a la vez.
2. El servidor informa qué hilo atendió cada petición: así se cuentan los hilos distintos.
3. La única diferencia entre las dos corridas es `--spring.threads.virtual.enabled`.
4. Los eventos de una guía son una jerarquía `sealed` de registros; el `switch` sale de `RegistroEnvios`.
5. Para el arranque, el mismo jar extraído y tres corridas por variante, porque una sola medición miente.

```java
package com.academia.demos.t7;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

// Cliente de carga: lanza N peticiones a la vez contra /api/diagnostico/espera y mide el tiempo total
public class CargaHttp {

    public static void main(String[] args) throws Exception {
        int peticiones = Integer.parseInt(args[0]);
        long esperaMs = Long.parseLong(args[1]);
        var uri = URI.create("http://localhost:8100/api/diagnostico/espera?ms=" + esperaMs);
        Set<String> hilosServidor = ConcurrentHashMap.newKeySet();

        try (var cliente = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
             var ejecutor = Executors.newVirtualThreadPerTaskExecutor()) {
            long inicio = System.nanoTime();
            var futuros = new ArrayList<Future<String>>();
            for (int i = 0; i < peticiones; i++) {
                futuros.add(ejecutor.submit(() -> cliente.send(HttpRequest.newBuilder(uri).build(),
                        HttpResponse.BodyHandlers.ofString()).body()));
            }
            boolean virtual = false;
            for (Future<String> f : futuros) {
                String cuerpo = f.get();
                virtual |= cuerpo.contains("\"virtual\":true");
                // "hilo":"Thread[#33,http-nio-8100-exec-4,5,main]" -> nos quedamos con el nombre
                String hilo = cuerpo.replaceAll(".*\"hilo\":\"([^\"]*)\".*", "$1");
                hilosServidor.add(hilo);
            }
            long ms = (System.nanoTime() - inicio) / 1_000_000;
            System.out.printf("%d peticiones de %d ms -> %d ms en total; hilos virtuales en el servidor: %s; "
                    + "hilos distintos vistos: %d%n", peticiones, esperaMs, ms, virtual, hilosServidor.size());
            System.out.println("ejemplo de hilo: " + hilosServidor.iterator().next());
        }
    }
}
```

```bash
#!/bin/bash
# carga.sh <true|false> [hilos]: arranca el jar con o sin hilos virtuales, con pocos hilos de Tomcat (10 por defecto),
# y lanza 100 peticiones simultáneas de 500 ms
cd "$(dirname "$0")/.."
java -jar build/libs/sb0-0.0.1-SNAPSHOT.jar --spring.threads.virtual.enabled=$1 \
     --server.tomcat.threads.max=${2:-10} > build/carga-$1.log 2>&1 &
pid=$!
for i in $(seq 1 120); do curl -s localhost:8100/actuator/health > /dev/null && break; sleep 0.5; done
./gradlew -q demo -Pclase=com.academia.demos.t7.CargaHttp "-Pargumentos=100 500"
kill $pid; wait $pid 2> /dev/null || true   # 143 = terminado por SIGTERM, es lo esperado
```

```text
$ scripts/carga.sh false
100 peticiones de 500 ms -> 5427 ms en total; hilos virtuales en el servidor: false; hilos distintos vistos: 10
ejemplo de hilo: Thread[#31,http-nio-8100-exec-2,5,main]
```

```text
$ scripts/carga.sh true
100 peticiones de 500 ms -> 1053 ms en total; hilos virtuales en el servidor: true; hilos distintos vistos: 100
ejemplo de hilo: VirtualThread[#90,tomcat-handler-52]/runnable@ForkJoinPool-1-worker-2
```

El filtro de correlación y el `switch` con patrones del proyecto:

```java
package com.academia.envios.servicio;

// Identificador de la petición en curso, visible en cualquier capa sin pasarlo como parámetro
public final class Correlacion {

    public static final ScopedValue<String> ID = ScopedValue.newInstance();

    private Correlacion() {
    }

    public static String actual() {
        return ID.isBound() ? ID.get() : "sin-correlación";
    }
}
```

```java
package com.academia.envios.web;

import java.io.IOException;
import java.util.UUID;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.academia.envios.servicio.Correlacion;

// Liga un identificador a la petición durante TODO su recorrido, y lo desliga al salir
@Component
public class CorrelacionFiltro extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest peticion, HttpServletResponse respuesta, FilterChain cadena)
            throws ServletException, IOException {
        String id = peticion.getHeader("X-Correlacion");
        if (id == null || id.isBlank()) {
            id = UUID.randomUUID().toString().substring(0, 8);
        }
        respuesta.setHeader("X-Correlacion", id);
        try {
            // call() acepta una lambda que lanza excepciones comprobadas; Java infiere «Exception»
            ScopedValue.where(Correlacion.ID, id).call(() -> {
                cadena.doFilter(peticion, respuesta);
                return null;
            });
        } catch (IOException | ServletException | RuntimeException e) {
            throw e; // se relanzan tal cual: el contenedor web sabe tratarlas
        } catch (Exception e) {
            throw new ServletException(e); // no ocurre con doFilter, pero el compilador lo exige
        }
    }
}
```

```java
package com.academia.envios.dominio;

// Jerarquía cerrada: solo existen estos cuatro eventos, y el compilador lo sabe
public sealed interface EventoEnvio {

    String guia();

    record Creado(String guia, String ciudad) implements EventoEnvio { }

    record EnRuta(String guia, String repartidor) implements EventoEnvio { }

    record Entregado(String guia, String recibio) implements EventoEnvio { }

    record Fallido(String guia, String motivo, int intento) implements EventoEnvio { }
}
```

```java
package com.academia.demos.t7;

import java.util.List;

import com.academia.envios.dominio.EventoEnvio;
import com.academia.envios.servicio.RegistroEnvios;

// El historial de una guía descrito con el switch de patrones de RegistroEnvios.describir
public class EventosDemo {

    public static void main(String[] args) {
        List<EventoEnvio> historial = List.of(
                new EventoEnvio.Creado("EN-4471", "Cali"),
                new EventoEnvio.EnRuta("EN-4471", "Camila Rojas"),
                new EventoEnvio.Fallido("EN-4471", "nadie en casa", 1),
                new EventoEnvio.Fallido("EN-4471", "dirección incompleta", 3),
                new EventoEnvio.Entregado("EN-4472", "portería edificio Alcázar"));
        historial.forEach(e -> System.out.println(RegistroEnvios.describir(e)));
    }
}
```

```text
$ ./gradlew -q demo -Pclase=com.academia.demos.t7.EventosDemo
EN-4471 creada con destino Cali
EN-4471 en ruta con Camila Rojas
EN-4471 intento 1 fallido: nadie en casa
EN-4471 DEVUELTA a bodega tras 3 intentos (dirección incompleta)
EN-4472 entregada a portería edificio Alcázar
```

El arranque en cuatro variantes. Para Spring AOT, agrega temporalmente el *plugin*
`id("org.springframework.boot.aot") version "4.2.0"` al bloque `plugins` y genera el código:

```text
$ ./gradlew -q processAot && find build/generated/aotSources -name '*.java' | wc -l && find build/generated/aotSources -name '*.java' | grep -E 'RegistroEnvios|Cotizador' 
… (arranque del contexto durante el build)
106
build/generated/aotSources/com/academia/envios/tarifas/Cotizador__BeanDefinitions.java
build/generated/aotSources/com/academia/envios/servicio/RegistroEnvios__BeanDefinitions.java
```

Una de las 106 clases generadas:

```java
public class RegistroEnvios__BeanDefinitions {
  private static BeanInstanceSupplier<RegistroEnvios> getRegistroEnviosInstanceSupplier() {
    return BeanInstanceSupplier.<RegistroEnvios>forConstructor(Cotizador.class, RepositorioGuias.class)
            .withGenerator((registeredBean, args) -> new RegistroEnvios(args.get(0), args.get(1)));
  }
  // ...
}
```

Con el jar construido así, el guion mide las cuatro variantes:

```bash
#!/bin/bash
# arranque.sh: mide el arranque del mismo jar en cuatro variantes:
#   normal · caché AOT de la JVM (JEP 483/514/515) · Spring AOT · Spring AOT + caché AOT
cd "$(dirname "$0")/.."
medir() {   # arranca, espera la línea «Started», la muestra y detiene la aplicación
  java "$@" > build/arranque.log 2>&1 &
  local pid=$!
  for i in $(seq 1 300); do grep -q 'Started Sb0Application' build/arranque.log && break; sleep 0.2; done
  grep -o 'Started Sb0Application in .*' build/arranque.log
  kill $pid; wait $pid 2> /dev/null || true
}
entrenar() { # ejecución de entrenamiento: arranca el contexto, sale tras el refresh y escribe la caché
  java -XX:AOTCacheOutput="$1" "${@:2}" -Dspring.context.exit=onRefresh -jar $JAR > build/entrenamiento.log 2>&1
  ls -lh "$1" | awk '{print "caché escrita:", $9, $5}'
}
rm -rf build/extraido build/*.aot
# el formato que recomienda Spring Boot para la caché: el jar «extraído» (jar + carpeta lib/)
java -Djarmode=tools -jar build/libs/sb0-0.0.1-SNAPSHOT.jar extract --destination build/extraido
JAR=build/extraido/sb0-0.0.1-SNAPSHOT.jar
entrenar build/normal.aot
entrenar build/spring-aot.aot -Dspring.aot.enabled=true
echo "== 1. normal";                     for i in 1 2 3; do medir -jar $JAR; done
echo "== 2. caché AOT de la JVM";        for i in 1 2 3; do medir -XX:AOTCache=build/normal.aot -jar $JAR; done
echo "== 3. Spring AOT";                 for i in 1 2 3; do medir -Dspring.aot.enabled=true -jar $JAR; done
echo "== 4. Spring AOT + caché AOT";     for i in 1 2 3; do medir -Dspring.aot.enabled=true -XX:AOTCache=build/spring-aot.aot -jar $JAR; done
```

```text
$ ./gradlew -q bootJar
$ scripts/arranque.sh
caché escrita: build/normal.aot 64M
caché escrita: build/spring-aot.aot 61M
== 1. normal
Started Sb0Application in 5.062 seconds (process running for 5.72)
Started Sb0Application in 8.634 seconds (process running for 9.32)
Started Sb0Application in 6.155 seconds (process running for 6.904)
== 2. caché AOT de la JVM
Started Sb0Application in 3.287 seconds (process running for 3.788)
Started Sb0Application in 2.68 seconds (process running for 3.202)
Started Sb0Application in 3.286 seconds (process running for 3.814)
== 3. Spring AOT
Started Sb0Application in 4.328 seconds (process running for 4.973)
Started Sb0Application in 5.006 seconds (process running for 5.717)
Started Sb0Application in 4.938 seconds (process running for 5.599)
== 4. Spring AOT + caché AOT
Started Sb0Application in 2.155 seconds (process running for 2.631)
Started Sb0Application in 2.388 seconds (process running for 2.932)
Started Sb0Application in 1.798 seconds (process running for 2.249)
```

**Explicación por partes.**
- **Sin hilos virtuales:** 5 427 ms y 10 hilos distintos. Diez tandas de 500 ms más el costo de la red local.
- **Con hilos virtuales:** 1 053 ms y 100 hilos distintos (`VirtualThread[#90,tomcat-handler-52]`). El límite de
  10 hilos dejó de aplicar.
- **Eventos:** cinco descripciones; el cuarto evento cae en el caso con guarda `intento >= 3` y dice «DEVUELTA».
- **Spring AOT:** genera 106 archivos Java; el de `RegistroEnvios` llama al constructor sin reflexión.
- **Arranque normal:** entre 5,1 y 8,6 s en esta máquina cargada.
- **Caché AOT de la JVM:** entre 2,7 y 3,3 s; Spring AOT solo: entre 4,3 y 5,0 s; las dos juntas: entre 1,8 y 2,4 s.

> **Error común.** Tener varias clases `@SpringBootApplication` en el mismo proyecto y construir el jar. Gradle
> falla así:

```text
$ ./gradlew bootJar
FAILURE: Build failed with an exception.

* What went wrong:
Execution failed for task ':resolveMainClassName' (registered by plugin 'org.springframework.boot').
> Unable to find a single main class from the following candidates [com.academia.envios.Sb0Application, com.academia.demos.t3.web.ScopesWebApp, com.academia.demos.t3.app.AutoconfigApp, com.academia.demos.t2ciclo.CicloApp]
```

> La solución es el bloque `springBoot { mainClass = "com.academia.envios.Sb0Application" }` del
> `build.gradle.kts`.

> **Error común.** Pasar a `ScopedValue...call` una lambda que lanza dos excepciones comprobadas distintas:
> `CorrelacionFiltro.java:28: error: unreported exception Exception; must be caught or declared to be thrown`.
> Captura y relanza cada tipo, como en el filtro del proyecto.

> **Error común.** Olvidar un subtipo de una interfaz `sealed` en el `switch` (archivo `errores/SwitchIncompleto.java`):

```text
$ javac -d build/errores -cp build/classes/java/main errores/SwitchIncompleto.java
errores/SwitchIncompleto.java:7: error: the switch expression does not cover all possible input values
        return switch (evento) {
               ^
1 error
[código de salida: 1]
```

> **Buena práctica.** Activa los hilos virtuales cuando tu aplicación pase la mayor parte del tiempo esperando E/S, y
> mide antes y después con una carga parecida a la real. No los actives para «ir más rápido» en cálculo.

> **Prevenir errores.** Si usas Spring AOT, construye la imagen con el mismo perfil con el que la vas a ejecutar.
> Las condiciones ya no se reevalúan al arrancar.

> **Rendimiento.** Las mediciones de esta edición son de una máquina compartida y cargada. Las proporciones son
> estables (la caché AOT de la JVM redujo el arranque a cerca de la mitad), pero tu número absoluto será otro.

#### Checkpoint 7.1
Con hilos virtuales activos, ¿qué limita ahora la concurrencia de la API si cada petición necesitara una conexión de
un pool de 10 conexiones a PostgreSQL?

Respuesta: el pool. Habría 100 hilos virtuales, pero solo 10 conexiones; los otros 90 esperarían una conexión libre.
Los hilos virtuales quitan el límite de hilos, no el de los recursos que esos hilos usan.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Prueba de carga
Construye el jar con `./gradlew -q bootJar classes`. Ejecuta `scripts/carga.sh false` y luego `scripts/carga.sh true`.
Anota el tiempo total y los hilos distintos de cada corrida.

#### Paso 2 · Correlación
Arranca el jar y llama a `curl -s 'localhost:8100/api/diagnostico/espera?ms=10' -H 'X-Correlacion: diag-1'`. La
respuesta debe contener `"correlacion":"diag-1"`. Sin la cabecera, el filtro genera un identificador de 8
caracteres.

#### Paso 3 · Exhaustividad
Compila `errores/SwitchIncompleto.java` con
`javac -d build/errores -cp build/classes/java/main errores/SwitchIncompleto.java` y lee el error.

#### Paso 4 · Arranque
Agrega el *plugin* de Spring AOT, ejecuta `./gradlew -q bootJar` y luego `scripts/arranque.sh`. Al terminar, quita el
*plugin*: con él, cada `./gradlew demo` vuelve a ejecutar `processAot`.

#### Resumen
- Un **hilo virtual** libera su portador al bloquearse; con 10 hilos de Tomcat, 100 peticiones de 500 ms pasaron de
  5,4 s a 1,1 s.
- `spring.threads.virtual.enabled=true` hace que `server.tomcat.threads.max` deje de aplicarse.
- **ScopedValue** liga un valor a un alcance; no se hereda en hilos creados a mano.
- El **switch con patrones** sobre un tipo `sealed` es exhaustivo; el compilador detecta casos faltantes o tapados.
- **Spring AOT** genera código de definiciones en el *build*; fija perfiles y condiciones.
- La **caché AOT de la JVM** guarda clases preparadas; requiere el mismo JDK y *classpath*.

#### Ejercicio verificable 1
Con hilos de plataforma y `server.tomcat.threads.max=50` (`scripts/carga.sh false 50`), ¿cuánto tardan las 100
peticiones de 500 ms y cuántos hilos distintos aparecen?

Respuesta esperada: alrededor de 1,1 a 1,4 s (dos tandas de 500 ms más el costo de la red local) y 50 hilos
distintos. En la corrida de esta edición: `1338 ms` y `50`.

#### Ejercicio verificable 2
En `errores/CasoDominado.java`, el caso `case EventoEnvio.Fallido f ->` va antes de
`case EventoEnvio.Fallido f when f.intento() >= 3 ->`. ¿Qué dice el compilador?

Respuesta esperada: `error: this case label is dominated by a preceding case label`, señalando la línea del caso
con guarda.

#### Ejercicio verificable 3
Dentro de `ScopedValue.where(Correlacion.ID, "ruta-sur-02").run(...)`, crea un hilo con `Thread.ofVirtual().start`
que imprima `Correlacion.actual()`. ¿Qué imprime el hilo nuevo, y qué imprime `Correlacion.actual()` fuera del
alcance?

Respuesta esperada: el hilo nuevo imprime `sin-correlación` y fuera del alcance también. Solo el código que corre en
el mismo hilo dentro de `run` ve `ruta-sur-02`. Comprobado con `ejercicios/t7/Ej7.java`.

#### En el trabajo
Las APIs que llaman a muchos servicios externos (pagos, operadores logísticos, geolocalización) son las que más
ganan con hilos virtuales. El identificador de correlación es estándar en cualquier equipo con varios servicios: el
mismo valor aparece en los registros de todos. Y la caché AOT se usa en contenedores que escalan rápido, donde cada
segundo de arranque es tiempo sin atender tráfico.

</details>

### Proyecto 00: API de envíos con contenedor, aspectos y apagado ordenado

El proyecto reúne los siete temas en la aplicación `com.academia.envios`: una API que cotiza y registra guías,
describe su estado y se apaga sin cortar peticiones. Es pequeña a propósito: diez clases propias sobre 276 beans
del contenedor.

**Qué debe cumplir:**
1. Todas las dependencias se inyectan por constructor; ninguna clase propia usa `@Autowired` (Tema 2).
2. Hay dos calculadoras de tarifa (`TERRESTRE`, `AEREA`) y el `Cotizador` las recibe todas en una `List`; dos
   calculadoras para la misma modalidad detienen el arranque (Tema 6).
3. `RegistroEnvios.registrar` lleva `@Medido` y un aspecto `@Around` registra su duración, con resultado `ok` o
   `error` (Tema 5).
4. `POST /api/guias` responde `201` con `Location`; un duplicado responde `409`; un dato imposible, `400` (Tema 1 y
   reglas del dominio).
5. Cada respuesta devuelve la cabecera `X-Correlacion`, propagada con `ScopedValue` hasta el registro del servicio
   (Tema 7).
6. El estado de una guía se describe con un `switch` exhaustivo sobre `EventoEnvio` (Tema 7).
7. `server.shutdown=graceful` con límite de 20 s por fase: una petición en curso termina tras `SIGTERM` (Tema 4).
8. Siete pruebas pasan con `./gradlew test`: cuatro unitarias sin Spring y tres de integración con MockMvc.

**El código.** Dominio y tarifas:

```java
package com.academia.envios.dominio;

public enum Modalidad {
    TERRESTRE, AEREA
}
```

```java
package com.academia.envios.dominio;

import java.util.Objects;

// Guía de envío inmutable; el constructor compacto rechaza datos imposibles
public record Guia(String numero, String ciudadDestino, double pesoKg, Modalidad modalidad) {

    public Guia {
        Objects.requireNonNull(numero, "numero");
        Objects.requireNonNull(ciudadDestino, "ciudadDestino");
        Objects.requireNonNull(modalidad, "modalidad");
        if (!numero.matches("EN-\\d{4}")) {
            throw new IllegalArgumentException("número de guía inválido: " + numero);
        }
        if (pesoKg <= 0 || pesoKg > 150) {
            throw new IllegalArgumentException("peso fuera de rango (0, 150] kg: " + pesoKg);
        }
    }
}
```

```java
package com.academia.envios.tarifas;

import com.academia.envios.dominio.Guia;
import com.academia.envios.dominio.Modalidad;

// Estrategia de cotización: una implementación por modalidad
public interface CalculadoraTarifa {

    Modalidad modalidad();

    long cotizar(Guia guia);
}
```

```java
package com.academia.envios.tarifas;

import java.util.Map;

import org.springframework.stereotype.Component;

import com.academia.envios.dominio.Guia;
import com.academia.envios.dominio.Modalidad;

@Component
public class TarifaTerrestre implements CalculadoraTarifa {

    private static final Map<String, Long> POR_KILO = Map.of(
            "Bogotá", 4200L, "Medellín", 4800L, "Cali", 5100L, "Barranquilla", 6300L);

    @Override
    public Modalidad modalidad() {
        return Modalidad.TERRESTRE;
    }

    @Override
    public long cotizar(Guia guia) {
        Long porKilo = POR_KILO.get(guia.ciudadDestino());
        if (porKilo == null) {
            throw new IllegalArgumentException("sin cobertura terrestre en " + guia.ciudadDestino());
        }
        return Math.round(porKilo * guia.pesoKg());
    }
}
```

```java
package com.academia.envios.tarifas;

import org.springframework.stereotype.Component;

import com.academia.envios.dominio.Guia;
import com.academia.envios.dominio.Modalidad;

@Component
public class TarifaAerea implements CalculadoraTarifa {

    @Override
    public Modalidad modalidad() {
        return Modalidad.AEREA;
    }

    @Override
    public long cotizar(Guia guia) {
        // tarifa plana nacional: $9.800 por kilo, mínimo un kilo
        return Math.round(9800 * Math.max(1.0, guia.pesoKg()));
    }
}
```

```java
package com.academia.envios.tarifas;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.academia.envios.dominio.Guia;
import com.academia.envios.dominio.Modalidad;

// Recibe TODAS las calculadoras (List) y elige por modalidad en tiempo de ejecución
@Service
public class Cotizador {

    private final Map<Modalidad, CalculadoraTarifa> porModalidad = new EnumMap<>(Modalidad.class);

    public Cotizador(List<CalculadoraTarifa> calculadoras) {
        for (CalculadoraTarifa c : calculadoras) {
            if (porModalidad.put(c.modalidad(), c) != null) {
                throw new IllegalStateException("dos calculadoras para " + c.modalidad());
            }
        }
    }

    public long cotizar(Guia guia) {
        return porModalidad.get(guia.modalidad()).cotizar(guia);
    }
}
```

Servicio, repositorio y aspecto:

```java
package com.academia.envios.servicio;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Repository;

import com.academia.envios.dominio.EventoEnvio;
import com.academia.envios.dominio.Guia;

// Almacén en memoria y seguro entre hilos (cada petición HTTP corre en su propio hilo)
@Repository
public class RepositorioGuias {

    public record Registro(Guia guia, long valor, List<EventoEnvio> eventos) { }

    private final ConcurrentHashMap<String, Registro> datos = new ConcurrentHashMap<>();

    public boolean guardarSiNoExiste(Registro registro) {
        return datos.putIfAbsent(registro.guia().numero(), registro) == null;
    }

    public Optional<Registro> buscar(String numero) {
        return Optional.ofNullable(datos.get(numero));
    }

    public void agregarEvento(String numero, EventoEnvio evento) {
        datos.computeIfPresent(numero, (k, r) -> {
            var eventos = new java.util.ArrayList<>(r.eventos());
            eventos.add(evento);
            return new Registro(r.guia(), r.valor(), List.copyOf(eventos));
        });
    }

    public int total() {
        return datos.size();
    }
}
```

```java
package com.academia.envios.servicio;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.academia.envios.aop.Medido;
import com.academia.envios.dominio.EventoEnvio;
import com.academia.envios.dominio.Guia;
import com.academia.envios.tarifas.Cotizador;

// Caso de uso principal: cotizar, registrar y describir el estado de una guía
@Service
public class RegistroEnvios {

    private static final Logger log = LoggerFactory.getLogger(RegistroEnvios.class);

    private final Cotizador cotizador;
    private final RepositorioGuias repositorio;

    public RegistroEnvios(Cotizador cotizador, RepositorioGuias repositorio) {
        this.cotizador = cotizador;
        this.repositorio = repositorio;
    }

    @Medido
    public long registrar(Guia guia) {
        long valor = cotizador.cotizar(guia);
        var evento = new EventoEnvio.Creado(guia.numero(), guia.ciudadDestino());
        if (!repositorio.guardarSiNoExiste(new RepositorioGuias.Registro(guia, valor, List.of(evento)))) {
            throw new IllegalStateException("la guía " + guia.numero() + " ya existe");
        }
        log.info("[{}] guía {} registrada por ${}", Correlacion.actual(), guia.numero(), valor);
        return valor;
    }

    public void registrarEvento(EventoEnvio evento) {
        repositorio.agregarEvento(evento.guia(), evento);
    }

    // switch con patrones de registro: exhaustivo porque EventoEnvio es sealed
    public static String describir(EventoEnvio evento) {
        return switch (evento) {
            case EventoEnvio.Creado(var guia, var ciudad) -> guia + " creada con destino " + ciudad;
            case EventoEnvio.EnRuta(var guia, var repartidor) -> guia + " en ruta con " + repartidor;
            case EventoEnvio.Entregado(var guia, var recibio) -> guia + " entregada a " + recibio;
            case EventoEnvio.Fallido(var guia, var motivo, var intento) when intento >= 3 ->
                    guia + " DEVUELTA a bodega tras " + intento + " intentos (" + motivo + ")";
            case EventoEnvio.Fallido(var guia, var motivo, var intento) ->
                    guia + " intento " + intento + " fallido: " + motivo;
        };
    }

    public java.util.Optional<RepositorioGuias.Registro> buscar(String numero) {
        return repositorio.buscar(numero);
    }
}
```

```java
package com.academia.envios.aop;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

// Marca los métodos cuyo tiempo queremos medir
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface Medido {
}
```

```java
package com.academia.envios.aop;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

// Aspecto: código que se ejecuta ALREDEDOR de cada método marcado con @Medido
@Aspect
@Component
public class MedicionAspect {

    private static final Logger log = LoggerFactory.getLogger(MedicionAspect.class);

    @Around("@annotation(com.academia.envios.aop.Medido)")
    public Object medir(ProceedingJoinPoint punto) throws Throwable {
        long inicio = System.nanoTime();
        String resultado = "error";
        try {
            Object valor = punto.proceed(); // aquí se ejecuta el método real
            resultado = "ok";
            return valor;
        } finally {
            long micros = (System.nanoTime() - inicio) / 1_000;
            log.info("{} -> {} en {} µs", punto.getSignature().toShortString(), resultado, micros);
        }
    }
}
```

Web (el filtro de correlación ya apareció en el Tema 7):

```java
package com.academia.envios.web;

import java.net.URI;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.academia.envios.dominio.Guia;
import com.academia.envios.servicio.RegistroEnvios;

@RestController
@RequestMapping("/api/guias")
public class GuiaController {

    private final RegistroEnvios registro;

    public GuiaController(RegistroEnvios registro) {
        this.registro = registro;
    }

    @PostMapping
    ResponseEntity<Map<String, Object>> crear(@RequestBody Guia guia) {
        long valor = registro.registrar(guia);
        return ResponseEntity.created(URI.create("/api/guias/" + guia.numero()))
                .body(Map.of("guia", guia.numero(), "valor", valor));
    }

    @GetMapping("/{numero}")
    ResponseEntity<Map<String, Object>> consultar(@PathVariable String numero) {
        return registro.buscar(numero)
                .map(r -> ResponseEntity.ok(Map.<String, Object>of("guia", numero, "valor", r.valor(),
                        "estado", RegistroEnvios.describir(r.eventos().getLast()))))
                .orElse(ResponseEntity.notFound().build());
    }

    // Errores de datos -> 400 y duplicados -> 409 (en el Módulo 2 esto se hace con ProblemDetail)
    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<Map<String, String>> invalida(IllegalArgumentException e) {
        return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }

    @ExceptionHandler(IllegalStateException.class)
    ResponseEntity<Map<String, String>> duplicada(IllegalStateException e) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", e.getMessage()));
    }
}
```

```java
package com.academia.envios.web;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.academia.envios.servicio.Correlacion;

// Endpoints para observar hilos y apagado: no son parte del negocio
@RestController
@RequestMapping("/api/diagnostico")
public class DiagnosticoController {

    // Simula una consulta lenta (por ejemplo, al operador logístico) que bloquea el hilo
    @GetMapping("/espera")
    Map<String, Object> espera(@RequestParam(defaultValue = "1000") long ms) throws InterruptedException {
        Thread.sleep(ms);
        Thread hilo = Thread.currentThread();
        return Map.of("hilo", hilo.toString(), "virtual", hilo.isVirtual(), "correlacion", Correlacion.actual(),
                "esperaMs", ms);
    }
}
```

```java
package com.academia.envios;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class Sb0Application {

	public static void main(String[] args) {
		SpringApplication.run(Sb0Application.class, args);
	}

}
```

Las pruebas:

```java
package com.academia.envios.servicio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;

import org.junit.jupiter.api.Test;

import com.academia.envios.dominio.EventoEnvio;
import com.academia.envios.dominio.Guia;
import com.academia.envios.dominio.Modalidad;
import com.academia.envios.tarifas.Cotizador;
import com.academia.envios.tarifas.TarifaAerea;
import com.academia.envios.tarifas.TarifaTerrestre;

// Prueba unitaria SIN Spring: posible porque todo llega por constructor
class RegistroEnviosTest {

    private final RegistroEnvios registro = new RegistroEnvios(
            new Cotizador(List.of(new TarifaTerrestre(), new TarifaAerea())), new RepositorioGuias());

    @Test
    void cotizaTerrestreYAereo() {
        assertThat(registro.registrar(new Guia("EN-4471", "Bogotá", 2.5, Modalidad.TERRESTRE))).isEqualTo(10_500);
        assertThat(registro.registrar(new Guia("EN-4472", "Cali", 0.4, Modalidad.AEREA))).isEqualTo(9_800);
    }

    @Test
    void rechazaGuiaDuplicada() {
        var guia = new Guia("EN-4473", "Medellín", 1.0, Modalidad.TERRESTRE);
        registro.registrar(guia);
        assertThatThrownBy(() -> registro.registrar(guia))
                .isInstanceOf(IllegalStateException.class).hasMessage("la guía EN-4473 ya existe");
    }

    @Test
    void describeTercerIntentoComoDevolucion() {
        assertThat(RegistroEnvios.describir(new EventoEnvio.Fallido("EN-4474", "sin dirección", 3)))
                .startsWith("EN-4474 DEVUELTA");
    }

    @Test
    void cotizadorRechazaDosCalculadorasDeLaMismaModalidad() {
        assertThatThrownBy(() -> new Cotizador(List.of(new TarifaAerea(), new TarifaAerea())))
                .hasMessage("dos calculadoras para AEREA");
    }
}
```

```java
package com.academia.envios;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.aop.support.AopUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.ApplicationContext;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.academia.envios.servicio.RegistroEnvios;
import com.academia.envios.tarifas.CalculadoraTarifa;

// Prueba de integración: contexto completo de Spring + MockMvc (sin abrir un puerto real)
@SpringBootTest
@AutoConfigureMockMvc
class Sb0ApplicationTests {

    @Autowired
    MockMvc mvc;

    @Autowired
    ApplicationContext contexto;

    @Test
    void elContextoTieneDosCalculadorasYUnServicioConProxy() {
        assertThat(contexto.getBeanNamesForType(CalculadoraTarifa.class)).containsExactly("tarifaAerea", "tarifaTerrestre");
        assertThat(AopUtils.isCglibProxy(contexto.getBean(RegistroEnvios.class))).isTrue();
    }

    @Test
    void creaConsultaYRechazaDuplicado() throws Exception {
        String cuerpo = """
                {"numero":"EN-4481","ciudadDestino":"Barranquilla","pesoKg":2.0,"modalidad":"TERRESTRE"}""";
        mvc.perform(post("/api/guias").contentType(MediaType.APPLICATION_JSON).content(cuerpo)
                        .header("X-Correlacion", "prueba-1"))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/guias/EN-4481"))
                .andExpect(header().string("X-Correlacion", "prueba-1"))
                .andExpect(jsonPath("$.valor").value(12600));
        mvc.perform(get("/api/guias/EN-4481"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("EN-4481 creada con destino Barranquilla"));
        mvc.perform(post("/api/guias").contentType(MediaType.APPLICATION_JSON).content(cuerpo))
                .andExpect(status().isConflict());
    }

    @Test
    void rechazaPesoImposible() throws Exception {
        mvc.perform(post("/api/guias").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"numero":"EN-4482","ciudadDestino":"Cali","pesoKg":0,"modalidad":"AEREA"}"""))
                .andExpect(status().isBadRequest());
    }
}
```

```text
$ ./gradlew test
> Task :compileJava UP-TO-DATE
> Task :processResources UP-TO-DATE
> Task :classes UP-TO-DATE
> Task :compileTestJava
> Task :processTestResources NO-SOURCE
> Task :testClasses
OpenJDK 64-Bit Server VM warning: Sharing is only supported for boot loader classes because bootstrap classpath has been appended

> Task :test

Sb0ApplicationTests > rechazaPesoImposible() PASSED

Sb0ApplicationTests > elContextoTieneDosCalculadorasYUnServicioConProxy() PASSED

Sb0ApplicationTests > creaConsultaYRechazaDuplicado() PASSED

RegistroEnviosTest > cotizaTerrestreYAereo() PASSED

RegistroEnviosTest > describeTercerIntentoComoDevolucion() PASSED

RegistroEnviosTest > cotizadorRechazaDosCalculadorasDeLaMismaModalidad() PASSED

RegistroEnviosTest > rechazaGuiaDuplicada() PASSED

BUILD SUCCESSFUL in 9s
4 actionable tasks: 2 executed, 2 up-to-date
Consider enabling configuration cache to speed up this build: https://docs.gradle.org/9.9.2/userguide/configuration_cache_enabling.html
```

La advertencia `Sharing is only supported for boot loader classes` la escribe la JVM cuando, durante las pruebas,
algo agrega clases al *classpath* de arranque y la JVM desactiva parte de su caché de clases; no afecta el
resultado.

**La API en marcha** (jar con `--spring.threads.virtual.enabled=true`, puerto 8100):

```text
$ curl -s -i -X POST localhost:8100/api/guias -H 'Content-Type: application/json' -H 'X-Correlacion: ruta-norte-07' -d '{"numero":"EN-4471","ciudadDestino":"Bogotá","pesoKg":2.5,"modalidad":"TERRESTRE"}' | grep -v -E '^Date:'; echo
HTTP/1.1 201 
X-Correlacion: ruta-norte-07
Location: /api/guias/EN-4471
Content-Type: application/json
Transfer-Encoding: chunked

{"guia":"EN-4471","valor":10500}
```

```text
$ curl -s localhost:8100/api/guias/EN-4471; echo; curl -s -o /dev/null -w '%{http_code}\n' localhost:8100/api/guias/EN-9999
{"valor":10500,"estado":"EN-4471 creada con destino Bogotá","guia":"EN-4471"}
404
```

```text
$ curl -s -X POST localhost:8100/api/guias -H 'Content-Type: application/json' -d '{"numero":"EN-4471","ciudadDestino":"Bogotá","pesoKg":2.5,"modalidad":"TERRESTRE"}' -w ' HTTP %{http_code}\n'; curl -s -X POST localhost:8100/api/guias -H 'Content-Type: application/json' -d '{"numero":"EN-4472","ciudadDestino":"Leticia","pesoKg":1,"modalidad":"TERRESTRE"}' -w ' HTTP %{http_code}\n'; curl -s -X POST localhost:8100/api/guias -H 'Content-Type: application/json' -d '{"numero":"4473","ciudadDestino":"Cali","pesoKg":1,"modalidad":"AEREA"}' -w ' HTTP %{http_code}\n'
{"error":"la guía EN-4471 ya existe"} HTTP 409
{"error":"sin cobertura terrestre en Leticia"} HTTP 400
{"error":"número de guía inválido: 4473"} HTTP 400
```

```text
$ curl -s 'localhost:8100/api/diagnostico/espera?ms=10' -H 'X-Correlacion: diag-1'; echo
{"hilo":"VirtualThread[#47,tomcat-handler-10]/runnable@ForkJoinPool-1-worker-1","correlacion":"diag-1","esperaMs":10,"virtual":true}
```

Lo que escribieron el servicio y el aspecto durante esas peticiones:

```text
2026-11-25T21:29:33.508-05:00  INFO 26068 --- [sb0] [omcat-handler-1] c.a.envios.servicio.RegistroEnvios       : [ruta-norte-07] guía EN-4471 registrada por $10500
2026-11-25T21:29:33.510-05:00  INFO 26068 --- [sb0] [omcat-handler-1] com.academia.envios.aop.MedicionAspect   : RegistroEnvios.registrar(..) -> ok en 2966 µs
2026-11-25T21:29:33.588-05:00  INFO 26068 --- [sb0] [omcat-handler-6] com.academia.envios.aop.MedicionAspect   : RegistroEnvios.registrar(..) -> error en 277 µs
2026-11-25T21:29:33.602-05:00  INFO 26068 --- [sb0] [omcat-handler-8] com.academia.envios.aop.MedicionAspect   : RegistroEnvios.registrar(..) -> error en 127 µs
```

**Tabla de pruebas con evidencia real:**

| # | Requisito | Cómo se comprobó | Resultado |
|---|---|---|---|
| 1 | Inyección por constructor | `RegistroEnviosTest` crea todo con `new`, sin Spring | 4 pruebas `PASSED` |
| 2 | Dos calculadoras, una por modalidad | `elContextoTieneDosCalculadorasYUnServicioConProxy` y `cotizadorRechazaDosCalculadoras...` | `PASSED`; mensaje `dos calculadoras para AEREA` |
| 3 | Aspecto de medición | registro del servicio | `RegistroEnvios.registrar(..) -> ok en 2966 µs` y dos `-> error` |
| 4 | Códigos HTTP | `curl` | `201` con `Location`, `409`, `400` (ciudad sin cobertura), `400` (número inválido), `404` |
| 5 | Correlación | cabecera y registro | `X-Correlacion: ruta-norte-07` en la respuesta y `[ruta-norte-07] guía EN-4471 registrada por $10500` |
| 6 | `switch` exhaustivo | `GET /api/guias/EN-4471` y `EventosDemo` | `"estado":"EN-4471 creada con destino Bogotá"` |
| 7 | Apagado ordenado | `scripts/apagado.sh graceful` | `HTTP 200 en 4.041383s` tras `SIGTERM` al segundo 1 |
| 8 | Hilos virtuales | `GET /api/diagnostico/espera` | `"virtual":true`, hilo `VirtualThread[#47,tomcat-handler-10]` |

Observa la fila 4: la guía con número `4473` nunca llegó al servicio. El constructor compacto del `record Guia`
la rechazó mientras Jackson construía el objeto, y Spring encontró el `IllegalArgumentException` como causa de la
excepción de lectura. Por eso solo hay dos líneas `-> error` del aspecto y no tres. El Módulo 2 reemplaza este
manejo con Bean Validation y `ProblemDetail`.

**Entregables:**
- El proyecto `sb0` completo, con `./gradlew test` en verde (7 pruebas).
- La salida de `scripts/apagado.sh graceful` e `immediate`, con una frase que explique la diferencia.
- La salida de `scripts/carga.sh false` y `true`, con los tiempos de tu máquina.
- Una prueba nueva, escrita por ti, que compruebe que `GET /api/guias/EN-9999` responde `404`.
- Una tercera calculadora (`MENSAJERIA_URBANA`, solo Bogotá, $7.500 fijos) agregada sin modificar `Cotizador`:
  basta un valor nuevo en `Modalidad` y una clase `@Component`.
