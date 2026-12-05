# Módulo 0: Por qué el software se degrada y cohesión/acoplamiento desde cero

> **Tu punto de partida real:** Empiezas sin depender de ningún lenguaje ni framework concreto. Aquí entiendes por qué proyectos que arrancan veloces terminan volviéndose imposibles de mantener, aprendes a medir **cohesión** y **acoplamiento**, y dibujas mapas claros de cualquier sistema usando el modelo **C4**.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Arquitectura de Tienda Aurora**. Crea tu espacio de trabajo con `mkdir -p ~/labs/arquitectura/m0 && cd ~/labs/arquitectura/m0` (herramientas base: C4 Model, Diseño Modular, UML/Mermaid); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: Entropía del software, bola de lodo (`Big Ball of Mud`) y costo del cambio · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué la velocidad inicial sin diseño colapsa con el tiempo (**entropía del software**);
- reconocer las señales tempranas de un antipatrón **Big Ball of Mud**;
- definir la arquitectura como la gestión del **costo del cambio** a lo largo del tiempo.

> **Antes de seguir:** La arquitectura no trata de dibujar diagramas bonitos antes de programar; trata de decidir qué partes del sistema son fáciles de cambiar mañana sin romper lo que funcionaba ayer.

> **Problema real:** En el mes 1 el equipo lanza una función nueva en 2 días. En el mes 14, cambiar una regla de descuento toma 3 semanas porque el cálculo de impuestos está copiado en 7 archivos, llama directo a la base de datos desde la vista y nadie se atreve a borrar código muerto.

> **Modelo mental:** Construir sin límites internos es como hacer una instalación eléctrica tirando cables por encima de la alfombra: el primer día enciendes la bombilla en diez minutos, pero al añadir la décima habitación cualquier tirón en un cable desconecta la nevera de la cocina (**Big Ball of Mud**). Una buena arquitectura tiende conductos ordenados por zonas: cuesta un poco más el día uno, pero permite cambiar la cocina sin apagar el resto de la casa.

#### Cómo funciona

```mermaid
flowchart LR
  Mes1["Mes 1: Sin límites -> Entrega rápida"] --> Parches["Mes 6: Copiar/pegar + atajos urgentes"]
  Parches --> Mud["Mes 12: Big Ball of Mud (cada cambio rompe 3 sitios)"]
  Mes1Mod["Mes 1: Límites claros"] --> Evol["Mes 12: Cambios locales predecibles y baratos"]
```

1. **Entropía natural:** Todo cambio urgente sin refactorización introduce atajos que aumentan el desorden estructural del código.
2. **Costo marginal del cambio:** En una bola de lodo, el tiempo por funcionalidad crece exponencialmente; con diseño modular, la pendiente se mantiene casi plana.
3. **Deuda técnica consciente vs negligencia:** Tomar un atajo sabiendo cómo y cuándo pagarlo puede ser una buena decisión de negocio; programar sin estructura alguna es simplemente accidente.

#### Glosario del tema
- **Big Ball of Mud:** Sistema de software carente de estructura arquitectónica reconocible, donde todos los módulos dependen arbitrariamente unos de otros.
- **Costo del cambio:** Esfuerzo, tiempo y riesgo necesarios para introducir una modificación nueva o corregir un defecto sin romper funcionalidades existentes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m0` · Archivo/entorno terminal en `~/labs/arquitectura/m0` · Estado previo: arrancas limpio en `~/labs/arquitectura/m0` tras completar la preparación inicial del capítulo · Ejecución: `node - << 'EOF'`.

Ejecuta un breve análisis estático en Node.js sobre un ejemplo de código acoplado vs modular para medir cuántas líneas y razones de cambio tiene cada unidad (*fan-out* de dependencias):

```bash
node - << 'EOF'
const moduloAcoplado = {
  nombre: 'PedidoControllerTodoEnUno',
  dependencias: ['express', 'pgPool', 'smtpClient', 'stripeSdk', 'pdfKit', 'logger'],
  razonesDeCambio: ['HTTP/rutas', 'Esquema SQL', 'Plantilla Email', 'Pasarela Pago', 'Diseño PDF'],
};

const moduloCohesivo = {
  nombre: 'CalcularTotalPedido',
  dependencias: [],
  razonesDeCambio: ['Reglas de descuento e impuestos'],
};

console.log(moduloAcoplado.nombre, '-> riesgos de ruptura:', moduloAcoplado.razonesDeCambio.length);
console.log(moduloCohesivo.nombre, '-> riesgos de ruptura:', moduloCohesivo.razonesDeCambio.length);
EOF
```

> **Salida esperada:** Muestra que `PedidoControllerTodoEnUno` tiene `5` razones independientes para romperse frente a `1` en `CalcularTotalPedido`.

> **Trampa común:** Confundir «código breve» con «arquitectura limpia» o pensar que meter todo en carpetas llamadas `controllers/` y `utils/` ya evita la bola de lodo cuando `utils/` importa a todo el proyecto.

> **Si algo falla:**
> - **Tu equipo siente que refactorizar nunca tiene espacio en el sprint:** Aplica la regla del boy scout: deja cada módulo que toques para una tarea ligeramente más claro y desacoplado de lo que lo encontraste, sin pedir permisos de reescritura total.

> **Dudas frecuentes:**
> - *¿La arquitectura importa en un prototipo desechable de 1 semana?* Si realmente se tira a la basura tras validar la idea, no sobre-diseñes; el problema aparece cuando el prototipo «temporal» pasa a producción y vive cinco años.

#### Ejercicio verificable 1
¿Cuál es el indicador práctico más claro de que un proyecto está degenerando hacia una *Big Ball of Mud*?

**Respuesta esperada:** Que cada cambio pequeño tarda cada vez más y rompe módulos aparentemente no relacionados
</details>

### Tema 2: Cohesión alta y acoplamiento bajo: medir qué cambia junto y qué se rompe en cascada · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir exactamente qué es **cohesión** (fuerza interna de un módulo) y qué es **acoplamiento** (dependencia entre módulos);
- aplicar la heurística de Parnas: **las cosas que cambian por la misma razón van juntas; las que cambian por razones distintas se separan**;
- detectar acoplamientos ocultos (bases de datos compartidas, estado global mutable, formatos internos filtrados).

> **Antes de seguir:** No puedes eliminar todo el acoplamiento (si nada se conecta con nada, el sistema no hace nada); el objetivo es minimizar el acoplamiento innecesario y hacerlo explícito donde exista.

> **Problema real:** Un equipo divide su código en tres archivos: `paso1.js`, `paso2.js` y `paso3.js` (cohesión temporal, solo porque ocurren seguidos), o comparte la misma variable global de configuración en todas partes. Cuando cambia el proveedor de envíos, hay que editar los tres archivos a la vez.

> **Modelo mental:** Imagina los cajones de una cocina: poner todos los cuchillos juntos y todas las especias juntas es **alta cohesión** (todo lo de dentro pertenece al mismo propósito). Poner un cable que ata la puerta de la nevera con la tapa del horno de modo que al abrir una se abre la otra es **alto acoplamiento**: imposible mover una pieza sin arrastrar la otra.

#### Cómo funciona

```mermaid
flowchart LR
  subgraph AltoAcoplamiento["Malo: Alto acoplamiento + Baja cohesión"]
    A1["Módulo Mixto (SQL + Email + Precios)"] <-->|"Lee propiedades privadas"| B1["Módulo Mixto 2 (PDF + Stock)"]
  end
  subgraph BuenDiseno["Bueno: Alta cohesión + Bajo acoplamiento"]
    A2["Módulo Precios (solo reglas precio)"] -->|"Contrato limpio (DTO)"| B2["Módulo Factura (solo formato)"]
  end
```

1. **Cohesión funcional:** Un módulo tiene cohesión alta cuando todos sus elementos colaboran hacia una única responsabilidad de negocio clara.
2. **Acoplamiento por contrato, no por entrañas:** Si A necesita datos de B, A pide un resultado por una interfaz estable en vez de leer directamente la estructura interna o tablas privadas de B.
3. **Acoplamiento temporal y secuencial:** Dos módulos que deben llamarse en cierto orden oculto o esperan los mismos timeouts comparten acoplamiento invisible peligroso.

#### Glosario del tema
- **Cohesión:** Grado en que los elementos internos de un mismo módulo están estrechamente relacionados y enfocados en una única tarea o concepto.
- **Acoplamiento:** Grado de interdependencia entre dos módulos distintos; mide cuánto obliga un cambio en un módulo a modificar otro.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m0` · Archivo/entorno `paso1.js` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/arquitectura/m0` · Ejecución: `python3 - << 'EOF'`.

Refactorea en pseudocódigo ejecutable (Python) una función con baja cohesión y alto acoplamiento hacia dos funciones cohesivas comunicadas por un contrato explícito:

```bash
python3 - << 'EOF'
# ANTES: baja cohesión (calcula precio, formatea HTML y simula envío en una sola función)
def procesar_acoplado(items, tasa_iva):
    total = sum(p * c for p, c in items) * (1 + tasa_iva)
    return f"<html>Total: {total:.2f}</html>"

# DESPUÉS: alta cohesión y bajo acoplamiento por contrato simple
def calcular_total(items, tasa_iva):
    subtotal = sum(p * c for p, c in items)
    return round(subtotal * (1 + tasa_iva), 2)

def renderizar_resumen_texto(total):
    return f"Total verificado: {total:.2f}"

total = calcular_total([(20.0, 2), (10.0, 1)], 0.21)
print(renderizar_resumen_texto(total))
assert total == 60.5
EOF
```

> **Salida esperada:** Imprime `Total verificado: 60.50` y pasa `assert total == 60.5` probando la lógica de cálculo totalmente aislada del formato HTML o texto.

> **Trampa común:** Crear micro-archivos de 5 líneas para todo (*fragmentación extrema*) destruyendo la cohesión: separar código que siempre cambia junto en diez archivos distintos solo añade saltos mentales sin reducir acoplamiento.

> **Si algo falla:**
> - **No sabes si separar dos bloques de código:** Pregunta: «¿si cambia la base de datos o la vista, este cálculo debería cambiar?». Si no, sepáralos; si siempre cambian juntos por la misma regla de negocio, déjalos juntos.

> **Dudas frecuentes:**
> - *¿Eliminar código duplicado siempre es bueno?* No a cualquier precio: si dos módulos de áreas distintas coinciden casualmente hoy en una validación parecida, forzar una librería compartida prematura acopla ambos equipos para siempre (*DRY mal entendido*).

#### Ejercicio verificable 2
Si dos partes del código siempre deben modificarse al mismo tiempo cuando cambia el formato de la base de datos, ¿tienen alto acoplamiento o alta cohesión?

**Respuesta esperada:** Alto acoplamiento
</details>

### Tema 3: Separación de responsabilidades (SoC) y diagramas C4 desde el contexto hasta el componente · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- aplicar la **Separación de Responsabilidades (*Separation of Concerns*)** en capas claras de presentación, aplicación, dominio e infraestructura;
- comunicar cualquier arquitectura en **4 niveles de zoom (Modelo C4)**: Contexto, Contenedores, Componentes y Código;
- evitar diagramas caóticos donde se mezclan bases de datos, usuarios y clases Java/JS en el mismo dibujo.

> **Antes de seguir:** Un diagrama técnico que necesita 20 minutos de explicación verbal para entender qué caja habla con cuál no sirve como herramienta de arquitectura.

> **Problema real:** Entras a un proyecto nuevo y te enseñan una pizarra llena de 40 cajas con flechas cruzadas donde el servicio de Pagos apunta directo a una clase `ButtonComponent` y a un cluster de Redis en el mismo nivel.

> **Modelo mental:** El **Modelo C4** es exactamente **Google Maps** para tu software:
> - **Nivel 1 (Contexto):** El mapa del país — muestra tu sistema como una única caja rodeada de usuarios y sistemas externos (ej. Pasarela Stripe, Email).
> - **Nivel 2 (Contenedores):** El mapa de la ciudad — abre tu sistema mostrando sus procesos desplegables (SPA Web, API Backend, Base PostgreSQL, Cola RabbitMQ).
> - **Nivel 3 (Componentes):** El plano de un edificio — abre la API Backend para ver sus módulos internos (Controlador Pedidos, Dominio Inventario, Repositorio SQL).
> - **Nivel 4 (Código):** El plano eléctrico de una habitación — clases/funciones concretas (casi siempre autogenerado).

#### Cómo funciona

```mermaid
flowchart LR
  User["Usuario (Nivel 1: Persona)"] -->|"HTTPS"| Web["Contenedor Web SPA (Nivel 2)"]
  Web -->|"JSON / REST"| API["Contenedor API Backend (Nivel 2)"]
  API -->|"SQL"| DB["Contenedor PostgreSQL (Nivel 2)"]
  API -->|"HTTPS"| Stripe["Sistema Externo: Pasarela de Pago (Nivel 1)"]
```

1. **Un nivel de zoom por diagrama:** Nunca mezcles una pantalla de navegador con una tabla SQL o una clase interna en el mismo diagrama C4.
2. **Etiquetar siempre cada flecha:** Toda relación debe explicar **qué hace y por qué protocolo** (ej. `"Envía pedido [HTTPS/JSON]"`), nunca una flecha muda sin texto.
3. **Separación de responsabilidades (SoC):** La capa HTTP traduce peticiones y cabeceras; la capa de negocio decide reglas; la capa de infraestructura habla con SQL/colas/redes externas.

#### Glosario del tema
- **Modelo C4:** Notación jerárquica creada por Simon Brown para describir arquitecturas de software en cuatro niveles de abstracción: *Context*, *Containers*, *Components* y *Code*.
- **Separation of Concerns (SoC):** Principio de diseño que divide un programa en secciones distintas donde cada una aborda una preocupación concreta sin invadir las demás.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m0` · Archivo/entorno terminal en `~/labs/arquitectura/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/arquitectura/m0` · Ejecución: `python3 - << 'EOF'`.

Define y valida mediante un script verificador en Python la estructura de un catálogo C4 (Nivel 1 Contexto + Nivel 2 Contenedores) asegurando que toda flecha declara protocolo y descripción:

```bash
python3 - << 'EOF'
c4_contenedores = [
    {"id": "web", "tipo": "Contenedor", "tech": "SPA / Navegador"},
    {"id": "api", "tipo": "Contenedor", "tech": "API REST HTTP"},
    {"id": "db", "tipo": "Contenedor", "tech": "PostgreSQL"},
]
relaciones = [
    {"desde": "web", "hacia": "api", "protocolo": "HTTPS/JSON", "desc": "Crea y consulta pedidos"},
    {"desde": "api", "hacia": "db", "protocolo": "TCP/SQL", "desc": "Persiste pedidos e items"},
]

ids = {c["id"] for c in c4_contenedores}
for r in relaciones:
    assert r["desde"] in ids and r["hacia"] in ids
    assert r["protocolo"] and r["desc"]
print(f"Modelo C4 Nivel 2 válido: {len(c4_contenedores)} contenedores y {len(relaciones)} relaciones documentadas.")
EOF
```

> **Salida esperada:** Valida que todas las relaciones apuntan a contenedores declarados e imprime `Modelo C4 Nivel 2 válido: 3 contenedores y 2 relaciones documentadas.`.

> **Trampa común:** En C4 Nivel 2 llamar «Contenedor» únicamente a contenedores Docker: en el modelo C4, un **Contenedor** significa cualquier unidad ejecutable o almacén de datos independiente (una app móvil, una SPA en el navegador, un proceso API, una base de datos o un bucket S3).

> **Si algo falla:**
> - **Tu diagrama C4 se vuelve ilegible con más de 15 cajas:** Es señal de que intentaste meter Nivel 2 y Nivel 3 juntos, o que el sistema necesita agruparse en Contextos Delimitados primero.

> **Dudas frecuentes:**
> - *¿Debo dibujar diagramas Nivel 4 (Código) para cada servicio?* Casi nunca a mano: el código cambia todos los días y los diagramas de clases quedan obsoletos al instante; mantén actualizados los Niveles 1, 2 y 3 en Markdown/Mermaid junto al repositorio.

#### Ejercicio verificable 3
En el Modelo C4, ¿qué dos niveles de diagrama se utilizan para mostrar respectivamente (a) el sistema frente a usuarios/sistemas externos y (b) los procesos desplegables y bases de datos internas?

**Respuesta esperada:** Nivel 1 Contexto y Nivel 2 Contenedores|Contexto y Contenedores
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu arranque en arquitectura verificando estos tres puntos:
1. Detecta en tu proyecto actual un archivo con más de 3 razones independientes para cambiar y sepáralo en módulos cohesivos.
2. Dibuja en Mermaid el diagrama **C4 Nivel 1 (Contexto)** y **Nivel 2 (Contenedores)** de tu sistema con protocolos explícitos en cada flecha.
3. Confirma que tu lógica de cálculo/negocio puede probarse en memoria sin levantar servidor HTTP ni base de datos.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Mapa C4 de arquitectura y refactorización de un módulo acoplado en componentes cohesivos* en `~/labs/arquitectura/m0`. En el [Módulo 1: Calidad y puertos/adaptadores](/curso/arquitectura/1) tomarás exactamente esta base para construir **Requisitos, atributos de calidad y diseño modular limpio**.
