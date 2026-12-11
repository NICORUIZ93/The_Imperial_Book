# Módulo 0: Producto, operación y alcance

Este curso termina en un capstone local ejecutable. No requiere completar otros cursos de FaroLab y no despliega recursos AWS.

### Tema 1: Personas usuarias y límites de acceso · Fundamentos · 25 min

#### Explicación

Operaciones crea y asigna pedidos. El conductor consulta solo los pedidos asociados a su identidad. La API valida cada petición; ocultar un botón en la interfaz no sustituye autorización.

#### Ejemplos

```mermaid
flowchart LR
    Ops[Operaciones] -->|crea y asigna| API[Pedidos API]
    Driver[Conductor] -->|consulta asignaciones| API
    API -->|verifica dueño o conductor asignado| DB[(PostgreSQL)]
```

![Flujo de una entrega de última milla](./figures/flujo-ultimo-km.svg)

#### Comprueba que funciona

En el repositorio, localiza `PedidoController` y confirma que la ruta del conductor usa un claim firmado `conductor_id`. La identidad no se recibe como parámetro del navegador.

### Tema 2: Ciclo de vida de un pedido · Fundamentos · 25 min

#### Explicación

El backend es la fuente de verdad y acepta solo transiciones válidas. Las acciones del móvil se pueden reintentar sin duplicar el historial.

#### Ejemplos

```mermaid
stateDiagram-v2
    [*] --> CREADO
    CREADO --> ASIGNADO
    ASIGNADO --> EN_RUTA
    EN_RUTA --> ENTREGADO
    EN_RUTA --> INCIDENCIA
    INCIDENCIA --> EN_RUTA
    ENTREGADO --> [*]
```

#### Comprueba que funciona

En `projects/farologistica-360/mobile`, ejecuta `flutter test`. La prueba del modelo compara la máquina de estados móvil con las transiciones del servidor.

### Tema 3: Alcance y criterios de aceptación · Fundamentos · 30 min

#### Explicación

El flujo de aceptación incluye portal, dos servicios, Keycloak, PostgreSQL, app móvil y evidencia asíncrona en Floci. La app no registra GPS; esa función requiere una decisión de privacidad aparte.

#### Ejemplos

```mermaid
flowchart LR
    Prerequisitos --> Floci --> Bootstrap --> Compose --> Aceptacion
```

Se requiere Docker Compose, Java 25, Node 22+, Flutter 3.50+, OpenSSL, AWS CLI, `curl`, `jq` y Python 3.

**Instalación desde cero por sistema operativo**

| Sistema | Pasos antes de clonar el proyecto |
|---|---|
| **Windows 10/11** | Instala Docker Desktop con WSL2, Temurin JDK 25, Node.js 22 LTS, Flutter 3.50+, AWS CLI v2 y Python 3. Instala Git for Windows y `jq`; agrega `flutter/bin` y `jq.exe` al `PATH`. |
| **macOS** | Instala Docker Desktop, JDK 25, Node.js 22, Flutter 3.50+, AWS CLI v2, `jq` y Python 3. `curl` y OpenSSL están disponibles en Command Line Tools; agrega `flutter/bin` al `PATH`. |
| **Linux** | Instala Docker Engine con el plugin Compose, JDK 25, Node.js 22, Flutter 3.50+, AWS CLI v2, `curl`, `jq`, OpenSSL y Python 3. Agrega `flutter/bin` al `PATH` y permite a tu usuario ejecutar Docker. |

**Comprueba las herramientas** desde una terminal nueva. En Windows usa `py --version` en lugar de `python3 --version`.

```bash
docker compose version
java -version
node --version
flutter --version
aws --version
jq --version
python3 --version
```

```salida
Compose v2, Java 25, Node 22, Flutter 3.50+, AWS CLI v2, jq y Python 3.
```

**Para ir más allá:** [Docker Desktop](https://docs.docker.com/desktop/), [Temurin](https://adoptium.net/temurin/releases/), [Node.js](https://nodejs.org/en/download), [Flutter](https://docs.flutter.dev/get-started/install), [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) y [jq](https://jqlang.org/download/).

#### Comprueba que funciona

Confirma que cada comando responde y revisa `projects/farologistica-360/README.md`. Todos los recursos de AWS en esta ruta deben apuntar a Floci local.
