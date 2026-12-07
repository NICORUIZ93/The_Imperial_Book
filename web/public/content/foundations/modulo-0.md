# Módulo 0: Cómo funciona tu entorno de desarrollo

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Ninguno (punto de entrada de Capa 2).
> - **Resultado verificable:** Configurar tu entorno, escribir algoritmos básicos, manipular estructuras simples y entender HTTP/web.
> - **Qué NO cubre (Fuente Única de Verdad):** No sustituye a `git`, `python`, `linux` ni `sql`: los introduce brevemente y enlaza a cada curso dueño.

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Cómo funciona tu entorno de desarrollo**, comprobando su comportamiento con pruebas reproducibles.

## Antes de comenzar (sin requisitos ocultos)

- Instala **JDK 25** (Eclipse Temurin LTS en `adoptium.net`) y **Visual Studio Code** con la extensión *Extension Pack for Java*.
- Abre una terminal (**Terminal → New Terminal** en VS Code, Terminal en macOS/Linux o PowerShell en Windows).
- No necesitas crear ninguna carpeta todavía: en la Capa 2 del Tema 1 crearemos juntos `~/labs/foundations/aurora-base` y comprobaremos tu instalación.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Computador, sistema operativo, programa y proceso**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Cómo funciona tu entorno de desarrollo**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En programación e ingeniería web, cada instrucción manipula **datos en memoria**, **flujo de control** o **estado del DOM**. Antes de escribir código, distingue qué parte pertenece al modelo de datos (variables/objetos), qué reglas deciden qué rama ejecutar y cómo se refleja ese estado en la interfaz. En este módulo aplicas exactamente ese principio al trabajar con **Cómo funciona tu entorno de desarrollo**.

**Ficha conceptual (las 5 preguntas clave para Cómo funciona tu entorno de desarrollo):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Cómo funciona tu entorno de desarrollo** dentro de `foundations`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Cómo funciona tu entorno de desarrollo** en proyectos de foundations. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `foundations`. |
| **Por qué se aplica aquí** | Porque dominar **Cómo funciona tu entorno de desarrollo** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Cómo funciona tu entorno de desarrollo**. |


### Tema 1: Computador, sistema operativo, programa y proceso · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir un archivo de programa guardado en disco de un **proceso** activo en memoria;
- identificar el papel del sistema operativo asignando CPU, RAM y un identificador (`PID`);
- localizar y verificar el proceso activo de tu propia sesión en la terminal.

**Problema real:** Guardas un archivo corregido, ves que la app sigue mostrando el error anterior y piensas que el editor no guardó; en realidad un **proceso** viejo con la versión anterior seguía corriendo en memoria sin reiniciarse.

**Modelo mental:** Un programa en disco es una **receta impresa en papel**; un proceso es el **cocinero ejecutando esa receta en este instante**. Puedes abrir diez ventanas del navegador desde una sola app instalada: un programa, diez procesos independientes en RAM.

#### Cómo funciona

```mermaid
flowchart LR
  Disco["Programa en disco (archivo inactivo)"] -->|"Sistema operativo carga"| RAM["Proceso en RAM (PID único + estado)"]
  RAM -->|"Termina o falla"| Exit["Código de salida (0 = éxito, != 0 = error)"]
```

1. **Almacenamiento pasivo:** Antes de ejecutar nada, tu programa solo ocupa bytes en disco esperando instrucciones.
2. **Instanciación por el SO:** Al lanzar un comando, el sistema operativo crea un espacio aislado en RAM, le asigna un número identificador (`PID`) y le da turnos de CPU.
3. **Finalización medible:** Cuando el proceso acaba, libera la RAM y devuelve un número (`exit code`): `0` si todo salió bien, distinto de `0` si algo falló.

#### Conceptos clave
- **Programa:** Conjunto de instrucciones almacenadas en un archivo en disco de forma pasiva.
- **Proceso:** Instancia activa de un programa ejecutándose en memoria RAM con su propio `PID`.
- **PID (Process ID):** Número entero único que el sistema operativo asigna a cada proceso mientras vive.

#### Vista previa visual: Programa en disco vs Procesos activos en RAM

Un mismo archivo guardado en disco puede lanzarse varias veces; cada ejecución crea un **proceso independiente en RAM** con su propio `PID`. Haz clic en **Ejecutar programa** para verlo:

```preview
<style>
  .grid { display: grid; grid-template-columns: 1fr 1.4fr; gap: 12px; }
  .box { border: 1px solid var(--border); background: var(--card); border-radius: 10px; padding: 12px; }
  .title { font-weight: 700; font-size: 13px; margin: 0 0 8px; }
  .file { font-family: monospace; font-size: 12px; padding: 8px; border: 1px dashed var(--accent); border-radius: 6px; margin-bottom: 10px; }
  .btn { background: var(--accent); color: #fff; border: 0; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 12px; }
  .proc { display: flex; justify-content: space-between; align-items: center; padding: 6px 8px; border: 1px solid var(--border); border-radius: 6px; margin-bottom: 6px; font-size: 12px; }
  .kill { background: transparent; color: #ef4444; border: 1px solid #ef4444; border-radius: 4px; padding: 2px 6px; cursor: pointer; font-size: 11px; }
</style>
<div class="grid">
  <div class="box">
    <p class="title">Disco (pasivo)</p>
    <div class="file">Entorno.java (1 archivo)</div>
    <button class="btn" id="run">▶ Ejecutar programa</button>
  </div>
  <div class="box">
    <p class="title">Memoria RAM (procesos vivos)</p>
    <div id="ram"></div>
  </div>
</div>
<script>
  const ram = document.getElementById('ram');
  let nextPid = 48210;
  function spawn() {
    const pid = nextPid;
    nextPid += Math.floor(Math.random() * 19) + 3;
    const row = document.createElement('div');
    row.className = 'proc';
    row.innerHTML = '<span><strong>PID ' + pid + '</strong> · Entorno.java (activo)</span><button class="kill">Finalizar (exit 0)</button>';
    row.querySelector('.kill').onclick = () => row.remove();
    ram.appendChild(row);
  }
  document.getElementById('run').onclick = spawn;
  spawn();
</script>
```

[Laboratorio visual interactivo: Comparador de Complejidad Big-O en vivo](/visuals/temas/foundations/cpu-memoria-complejidad-lab.html)

[Laboratorio visual interactivo: Maquetación CSS (Box Model, Flexbox y CSS Grid)](/visuals/temas/frontend/maquetacion-css-lab.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

#### Paso 0 — Prepara tu carpeta viva (solo la primera vez)

```bash
java --version
mkdir -p ~/labs/foundations/aurora-base && cd ~/labs/foundations/aurora-base
pwd
```

**Verificación:** Debes ver `openjdk 25` (o superior) y la ruta terminada en `labs/foundations/aurora-base`. Si `java` dice *command not found*, cierra y reabre la terminal tras instalar JDK 25.

Crea una carpeta de trabajo y ejecuta un pequeño programa Java que imprima su propio PID y la ruta de trabajo:

```bash
mkdir -p primera-sesion && cd primera-sesion
cat <<'EOF' > Entorno.java
void main() {
    IO.println("PID actual: " + ProcessHandle.current().pid());
    IO.println("Carpeta: " + System.getProperty("user.dir"));
}
EOF
java Entorno.java
```

**Salida esperada:**
```text
PID actual: 48210
Carpeta: .../primera-sesion
```
(El número `PID` cambia en cada ejecución porque el SO crea un proceso nuevo cada vez.)

> **Trampa común:** Editar el código fuente en VS Code y esperar que un proceso ya abierto en otra pestaña refleje el cambio sin volver a ejecutarlo. Modificar el disco no actualiza un proceso que ya está corriendo en RAM.

**Si algo falla:**
- **`error: class Entorno is public...` o fallo al compilar `IO.println`:** Confirma con `java --version` que tienes **JDK 25+** (Java 21 no incluye `IO.println` directo sin clase).
- **La terminal dice `file not found: Entorno.java`:** Ejecuta `pwd` y `ls` para verificar que estás dentro de `primera-sesion` donde creaste el archivo.

#### Ejercicio verificable 1
Si ejecutas `java Entorno.java` dos veces seguidas, ¿el número de `PID actual` impreso en pantalla será idéntico o distinto?

**Respuesta esperada:** distinto

</details>

### Tema 2: Del archivo fuente al programa en ejecución · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar el recorrido completo **escribir fuente → guardar en disco → compilar a bytecode → ejecutar en JVM**;
- recordar por qué olvidar **guardar** hace que Java ejecute la versión anterior;
- leer el número de línea en un error de compilación y corregirlo rápido.

**Problema real:** Cambias un texto en `Saludo.java`, corres `java Saludo.java` y sigue imprimiendo la frase vieja; miras el archivo, juras que "ya lo cambiaste", pero el punto blanco de la pestaña en VS Code indica que **no estaba guardado en disco**.

**Modelo mental:** La terminal jamás lee lo que flota sin guardar en tu editor: lee únicamente los bytes grabados en el disco. Y Java primero revisa la gramática completa del archivo (compilación) antes de ejecutar la primera línea. Si la gramática falla en la línea 3, **nada** del programa llega a ejecutarse.

#### Cómo funciona

```mermaid
flowchart LR
  Edit["1. Escribir y GUARDAR en disco (.java)"] --> Comp["2. Compilación a bytecode (revisa sintaxis)"]
  Comp -->|"Error sintáctico"| Msg["Avisa archivo + línea exacta"]
  Comp -->|"Válido"| Run["3. JVM ejecuta instrucciones paso a paso"]
```

1. **Fuente en disco:** Guardas `Saludo.java` (`Cmd+S` / `Ctrl+S`); ahora los cambios existen fuera del editor.
2. **Compilación rápida:** `java Saludo.java` detecta que es un archivo `.java`, revisa llaves, puntos y comas y tipos en memoria y lo traduce a *bytecode*.
3. **Ejecución aislada:** Si no hubo errores de sintaxis, la JVM (Máquina Virtual de Java) arranca el programa desde `main`.

#### Conceptos clave
- **Código fuente:** Archivo de texto editable (`.java`) pensado para que lo lea y mantenga el programador.
- **Error de compilación:** Fallo detectado antes de ejecutar (como olvidar un `;` o cerrar unas comillas); el programa no arranca hasta corregirlo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Crea `Saludo.java`, ejecútalo y luego provoca a propósito un error olvidando cerrar un paréntesis o punto y coma:

```bash
cat <<'EOF' > Saludo.java
void main() {
    IO.println("Primera corrida limpia");
}
EOF
java Saludo.java
```

**Salida esperada:**
```text
Primera corrida limpia
```

Ahora quita temporalmente el `;` final de la línea 2, guarda y vuelve a ejecutar `java Saludo.java` para ver el formato del mensaje de error (`Saludo.java:2: error: ';' expected`), corrígelo y vuelve a correr.

> **Trampa común:** Compilar dos veces seguidas asumiendo que "algo cambió" cuando en VS Code aparece un punto sólido en la pestaña del archivo (cambios sin guardar). Activa **File → Auto Save** para evitar ese error para siempre.

**Si algo falla:**
- **Java apunta a la línea siguiente al olvido:** Un `;` faltante en la línea 2 suele reportarse en la línea 2 o al comienzo de la línea 3; revisa siempre la línea señalada y la anterior.

#### Ejercicio verificable 2
Si te falta un punto y coma (`;`) en la línea 5, pero la línea 2 tiene `IO.println("Inicio");`, ¿se imprime `"Inicio"` antes de detenerse?

**Respuesta esperada:** No|no se imprime

</details>

### Tema 3: Archivos, carpetas y rutas sin perderse · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir una **ruta absoluta** (parte desde la raíz `/`) de una **ruta relativa** (parte desde tu carpeta actual `pwd`);
- navegar sin perderte usando `pwd`, `ls`, `cd ..` y `cd ~`;
- entender por qué el mismo comando relativo funciona desde una carpeta y falla desde otra.

**Problema real:** Ejecutas `java Saludo.java` y recibes `error: file not found: Saludo.java` aunque estás viendo el archivo abierto frente a ti en el editor; la terminal quedó parada en tu carpeta personal en lugar de entrar dentro de `primera-sesion`.

**Modelo mental:** Una **ruta absoluta** es una dirección postal completa (`Calle Mayor 10, Madrid` — funciona estés donde estés). Una **ruta relativa** es una indicación relativa (`gira a la derecha aquí` — depende por completo de dónde estés parado al decirla). `.` significa "aquí", `..` significa "la carpeta padre arriba" y `~` significa "tu carpeta personal".

#### Cómo funciona

```mermaid
flowchart LR
  Root["/ (raíz o C:\\)"] --> Home["/home/usuario (~)"]
  Home --> Work["~/primera-sesion (pwd actual)"]
  Work -->|".. (subir un nivel)"| Home
  Work -->|"Saludo.java (ruta relativa)"| File["Archivo local"]
```

1. **Anclaje actual (`pwd`):** Toda ruta que no empieza por `/` (o `C:\`) se pega automáticamente detrás de tu carpeta actual.
2. **Navegación explícita:** `cd subcarpeta` baja un nivel; `cd ..` sube un nivel hacia la carpeta madre; `cd` sin argumentos vuelve a tu carpeta personal (`~`).
3. **Inspección rápida (`ls`):** Antes de ejecutar o borrar nada, lista los archivos presentes en tu ubicación real.

#### Conceptos clave
- **Working directory (`pwd`):** Carpeta en la que está situada tu terminal en un momento dado y desde donde se resuelven las rutas relativas.
- **Ruta relativa vs absoluta:** La absoluta empieza desde la raíz del sistema (`/`); la relativa depende de `pwd`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Prueba cómo cambia el alcance de un archivo relativo al subir y volver a entrar de carpeta:

```bash
pwd
mkdir -p subcarpeta
cd subcarpeta
pwd
cd ..
ls
```

**Salida esperada:** `pwd` muestra primero `.../primera-sesion`, luego `.../primera-sesion/subcarpeta`, y tras `cd ..` vuelves al directorio original donde `ls` lista `Entorno.java`, `Saludo.java` y `subcarpeta`.

**Trampa común:** Poner espacios o acentos raros en nombres de carpetas de proyectos (`Mi Proyecto Nuevo/`) y luego olvidarlos sin comillas en terminal, provocando que Bash busque tres carpetas distintas (`Mi`, `Proyecto`, `Nuevo/`). Usa minúsculas y guiones (`mi-proyecto`).

**Si algo falla:**
- **`cd: no such file or directory`:** Comprueba mayúsculas/minúsculas con `ls` (en Linux/Docker `Saludo.java` y `saludo.java` son archivos distintos).

#### Ejercicio verificable 3
Si estás en `/home/ana/proyectos/web`, ¿a qué ruta exacta apunta el comando `cd ..`?

**Respuesta esperada:** /home/ana/proyectos

</details>

### Tema 4: Cómo leer un comando antes de ejecutarlo · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- descomponer cualquier orden de terminal en **programa + opciones (flags) + argumentos**;
- consultar el código de salida de un comando con `$?` en Bash/Zsh (`$LASTEXITCODE` en PowerShell);
- entender por qué nunca debes copiar comandos de internet sin identificar primero sus flags peligrosos.

**Problema real:** Un alumno pega `rm -rf build /` con un espacio accidental antes de `/` o ejecuta un comando destructivo pensando que `-r` significaba "reporte", cuando en realidad activa el modo recursivo sin confirmación.

**Modelo mental:** Un comando funciona igual que llamar a una función por teclado: `[nombre del programa] [-banderas de comportamiento] [archivos o datos objetivo]`. Cuando termina, el programa devuelve silenciosamente un **código de salida** (`0` = éxito; distinto de `0` = falló y por qué).

#### Cómo funciona

```mermaid
flowchart LR
  Cmd["ls -la /tmp"] --> Prog["1. Programa: ls"]
  Cmd --> Flags["2. Opciones/Flags: -l (detalle) -a (ocultos)"]
  Cmd --> Arg["3. Argumento: /tmp (sobre qué actuar)"]
  Prog --> Exit["Código salida $? -> 0 (OK) / >0 (Error)"]
```

1. **Programa (`ls`, `mkdir`, `java`):** El sistema busca ese ejecutable en las carpetas listadas en `PATH`.
2. **Flags (`-l`, `--version`, `--help`):** Suelen empezar por `-` (una letra) o `--` (palabra completa) y alteran *cómo* trabaja el programa.
3. **Argumentos y `$?`:** Indican los archivos o valores de entrada; al terminar, `echo $?` revela si tuvo éxito (`0`) o falló (`!= 0`).

#### Conceptos clave
- **Flag (bandera u opción):** Parámetro precedido por `-` o `--` que activa un comportamiento específico (ej. `-p` en `mkdir -p` crea carpetas intermedias sin fallar si ya existen).
- **Código de salida (exit code):** Entero entre `0` y `255` devuelto al terminar un comando; los pipelines de CI detienen un despliegue apenas ven un valor distinto de `0`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Comprueba la diferencia entre una ejecución exitosa (`0`) y una fallida mirando `$?`:

```bash
ls Saludo.java
echo "Salida comando válido: $?"
ls no-existe.txt 2>/dev/null || echo "Salida tras error: $?"
```

**Salida esperada:**
```text
Saludo.java
Salida comando válido: 0
Salida tras error: 1
```
(En macOS/BSD `ls` devuelve `1`; en GNU/Linux devuelve `2`: en ambos casos es distinto de cero.)

**Trampa común:** Ejecutar `mkdir carpeta` dentro de un script cuando la carpeta madre aún no existe o cuando la carpeta ya fue creada, haciendo que el script aborte con error. Usa `mkdir -p ruta/anidada` para hacerlo seguro e idempotente.

**Si algo falla:**
- **No sabes qué hace una bandera:** Ejecuta `<programa> --help | head -n 20` antes de correr el comando real sobre tus archivos.

#### Ejercicio verificable 4
Por convención universal en terminales UNIX, Linux, macOS y pipelines CI/CD, ¿qué número exacto de código de salida (`$?`) indica que un comando terminó **sin errores**?

**Respuesta esperada:** 0

</details>

### Tema 5: Primer programa, primer error y primera evidencia · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- pedir datos por teclado o argumento en Java 25 usando `IO.readln(...)`;
- distinguir un error de **compilación** de una **excepción en ejecución** (como `NumberFormatException` o división por cero);
- redactar un `README.md` corto con comando, salida observada y error diagnosticado como evidencia reproducible.

**Problema real:** Pides la edad o cantidad de unidades por consola, un usuario pulsa Enter vacío o escribe `"abc"`, y la aplicación explota con una traza gigante roja llamada *stack trace*; un principiante entra en pánico y cierra todo en vez de leer la primera línea de la excepción.

**Modelo mental:** Todo programa útil tiene entrada → transformación → salida. Un error en ejecución ocurre cuando tu sintaxis era válida pero los **datos** rompieron una suposición (por ejemplo intentar convertir `"hola"` a entero). Un buen programador lee dos cosas del *stack trace*: el nombre del error (arriba) y el archivo con línea exacta donde nació en **tu** código.

#### Cómo funciona

```mermaid
flowchart LR
  In["Entrada usuario (String con IO.readln)"] --> Parse["Convertir con Integer.parseInt()"]
  Parse -->|"Texto válido '42'"| Out["Cálculo y salida limpia"]
  Parse -->|"Texto inválido 'abc'"| Stack["Excepción en runtime (archivo:línea exacta)"]
```

1. **Lectura interactiva:** `IO.readln` pausa el proceso hasta recibir tu texto + Enter.
2. **Validación de frontera:** Convertir texto externo a número es una frontera peligrosa; si no es dígito válido, Java lanza `NumberFormatException`.
3. **Lectura del fallo y evidencia:** Anotas qué entrada causó qué error y qué línea señaló el *stack trace*, convirtiendo cada fallo en diagnóstico reutilizable.

#### Conceptos clave
- **Stack trace:** Informe ordenado que imprime la JVM cuando ocurre un error en ejecución, mostrando el tipo de fallo y la pila exacta de líneas por donde pasó.
- **Evidencia reproducible:** Registro mínimo (comando ejecutado + entrada + salida obtenida) que permite a otra persona ver exactamente lo mismo que viste tú.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Escribe `Registro.java`, ejecútalo primero con un número válido y luego escribe `"abc"` cuando pida unidades para leer el stack trace real:

```bash
cat <<'EOF' > Registro.java
void main() {
    var nombre = IO.readln("Producto: ");
    var texto = IO.readln("Unidades: ");
    var unidades = Integer.parseInt(texto);
    IO.println("Registrado: " + nombre + " x" + unidades);
}
EOF
printf "Teclado
3
" | java Registro.java
```

**Salida esperada:**
```text
Producto: Unidades: Registrado: Teclado x3
```
Si envías `"abc"`, verás: `Exception in thread "main" java.lang.NumberFormatException: For input string: "abc" at Registro.main(Registro.java:4)`.

**Trampa común:** Copiar solo la frase *"no me funcionó"* cuando pides ayuda o reportas un bug. Sin incluir el comando exacto, la entrada y las 3 primeras líneas del error nadie puede reproducir ni ayudarte a la primera.

**Si algo falla:**
- **El programa se queda "colgado" sin hacer nada:** Está esperando a que escribas algo tras `IO.readln` y pulses Enter.

#### Ejercicio verificable 5
Al pasar `"abc"` a `Integer.parseInt("abc")`, ¿qué nombre exacto de excepción lanza Java en ejecución?

**Respuesta esperada:** NumberFormatException

</details>

### Tema 6: VS Code, comandos y atajos comprobables · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- abrir la paleta de comandos (`Ctrl+Shift+P` / `Cmd+Shift+P`) y la terminal integrada (`Ctrl+\``) sin depender de menús largos;
- activar el guardado automático (`files.autoSave = afterDelay`) en `.vscode/settings.json`;
- evitar la desincronización clásica entre lo que ves en pantalla y lo que hay realmente en disco.

**Problema real:** Compartes proyecto con otro compañero; tú usas tabuladores y no guardas automático, él usa espacios y Auto Save, y la mitad de sus cambios se ven distintos o compilas versiones desfasadas sin darte cuenta.

**Modelo mental:** La **Paleta de Comandos** (`Cmd/Ctrl+Shift+P`) es el equivalente de una terminal dentro del editor: en vez de memorizar diez menús ocultos, escribes la acción que quieres (`Toggle Terminal`, `Format Document`) y ves su atajo real al lado. Y `.vscode/settings.json` convierte el comportamiento del editor en archivo reproducible para todo tu equipo.

#### Cómo funciona

```mermaid
flowchart LR
  Pal["Paleta (Ctrl/Cmd+Shift+P)"] -->|"Busca por nombre"| Act["Acción + Atajo real de tu teclado"]
  Cfg[".vscode/settings.json"] -->|"files.autoSave: afterDelay"| Disk["Disco siempre sincronizado con el editor"]
```

1. **Descodificación rápida:** Con la Paleta de Comandos accedes a cualquier ajuste, terminal o formateador en 2 segundos.
2. **Guardado automático:** `afterDelay` escribe tus cambios al disco tras `500 ms` de pausa sin esperar a que pulses `Ctrl+S`.
3. **Diagnóstico editor vs disco:** Si alguna vez dudas si un cambio se guardó, `cat Archivo.java` en terminal muestra la verdad absoluta del disco.

#### Conceptos clave
- **Paleta de Comandos:** Buscador global de acciones en VS Code accesible con `Cmd+Shift+P` (macOS) o `Ctrl+Shift+P` (Windows/Linux).
- **Buffer vs disco:** El *buffer* es lo que editas en pantalla en RAM; el archivo en *disco* es lo único que leen `java`, `git` y la terminal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Crea una configuración mínima `.vscode/settings.json` para tu carpeta de trabajo y verifícala desde terminal:

```bash
mkdir -p .vscode
cat <<'EOF' > .vscode/settings.json
{
  "files.autoSave": "afterDelay",
  "files.autoSaveDelay": 500
}
EOF
cat .vscode/settings.json
```

**Salida esperada:** Muestra el objeto JSON con `files.autoSave` en `"afterDelay"` y `files.autoSaveDelay` en `500`.

**Trampa común:** Editar un archivo en una carpeta y abrir una terminal apuntando a otra copia distinta del proyecto con el mismo nombre; revisas `Entorno.java` arriba, corres `java Entorno.java` abajo y cambias horas el archivo equivocado. Confirma siempre la ruta con `pwd` dentro de la terminal integrada.

**Si algo falla:**
- **VS Code marca llaves rojas en `settings.json`:** Verifica comillas dobles `"` en claves y valores de texto y que no falte ninguna coma separando propiedades.

#### Ejercicio verificable 6
En VS Code, ¿qué valor de la propiedad `"files.autoSave"` guarda tus cambios automáticamente tras unos milisegundos sin tener que pulsar `Ctrl+S` / `Cmd+S`?

**Respuesta esperada:** afterDelay

</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu primera carpeta `primera-sesion` verificando que puedes demostrar por tu cuenta:
1. Ejecutar `java Entorno.java` y señalar cuál es su `PID` actual y su carpeta (`pwd`).
2. Provocar un error de compilación y un `NumberFormatException` leyendo en ambos qué línea exacta señaló Java.
3. Escribir un `README.md` de 5 líneas con el comando que corriste, su salida real y la corrección del error provocado.

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Computador, sistema operativo, programa y proceso**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Cómo funciona tu entorno de desarrollo** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un formulario calcula totales sumando precios como texto (`'10' + '5' = '105'`) en lugar de convertir y validar tipos numéricos.

#### Procedimiento recomendado antes de programar (Cómo funciona tu entorno de desarrollo)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Cómo funciona tu entorno de desarrollo** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Cómo funciona tu entorno de desarrollo** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Cómo funciona tu entorno de desarrollo** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Cómo funciona tu entorno de desarrollo** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Los fundamentos de ingeniería exigen descomponer el problema en entradas, procesamiento determinista y salidas verificables, usando control de flujo claro, tipos adecuados y pruebas de escritorio.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba el resultado con un caso nominal, un caso vacío/cero y un valor límite.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Cómo funciona tu entorno de desarrollo** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Cómo funciona tu entorno de desarrollo** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa el Tema 1 de este módulo para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 1](/curso/foundations/1).
