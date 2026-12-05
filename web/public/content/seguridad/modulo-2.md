# Módulo 2: Inyecciones (SQLi, Command Injection) y XSS desde la raíz

> **Tu punto de partida real:** Ya proteges credenciales y sesiones. El siguiente paso es defender tus entradas de datos: casi todas las brechas graves nacen cuando tu programa mezcla instrucciones (código SQL, comandos del sistema o HTML) con texto escrito por el usuario.

> **De dónde venimos:** En el [Módulo 1: Contraseñas y sesiones](/curso/seguridad/1) cerraste *Módulo de autenticación con scrypt, comparación en tiempo constante y cookies endurecidas*. Ahora abres `~/labs/seguridad/m2` dentro del proyecto **Auditoría de seguridad de una API web** para dar el siguiente paso lógico: **Inyecciones (SQLi, Command Injection) y XSS desde la raíz**.

## Aprende construyendo

### Tema 1: Inyección SQL (SQLi) y consultas parametrizadas frente a concatenación de texto · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- reproducir por qué concatenar texto en una consulta SQL convierte datos en instrucciones;
- erradicar la inyección SQL usando **consultas parametrizadas** (*prepared statements*);
- detectar cuándo un ORM no te salva automáticamente (consultas crudas, `ORDER BY` dinámico).

> **Antes de seguir:** Limpiar comillas a mano con `.replace("'", "")` siempre falla ante codificaciones o dialectos SQL distintos; la solución real es estructural, no cosmética.

> **Problema real:** Un buscador construye `SELECT * FROM productos WHERE nombre = '${q}'`. Un atacante envía `' OR '1'='1` y extrae toda la tabla, incluyendo registros ocultos o contraseñas mediante `UNION SELECT`.

> **Modelo mental:** Concatenar SQL es dictar una carta y dejar que el visitante escriba encima de tu misma hoja: puede añadir órdenes nuevas al final. Una **consulta parametrizada** envía el molde SQL por un carril cerrado y los valores del usuario por casillas aparte: aunque el usuario escriba `DROP TABLE`, el motor lo trata como simple texto literal dentro de la casilla.

#### Cómo funciona

```mermaid
flowchart LR
  In["Entrada: ' OR '1'='1"] --> Bad["Concatenación: SELECT ... WHERE user = '' OR '1'='1' (Ejecuta código)"]
  In --> Good["Parametrizada: SELECT ... WHERE user = ? + parámetro literal"]
  Good --> Safe["Motor SQL compara texto literal (0 filas devueltas)"]
```

1. **Compilación previa de la plantilla:** El motor SQL analiza primero la estructura de la consulta con marcadores (`?` o `$1`) sin conocer aún los valores.
2. **Enlace de parámetros (*binding*):** Los datos viajan en un paso separado como valores tipados y nunca pueden alterar verbos, operadores ni condiciones de la consulta.
3. **Identificadores dinámicos:** Como los marcadores `?` no sirven para nombres de columna o tabla (`ORDER BY`), estos deben pasar por una **lista blanca** estricta antes de interpolarse.

#### Glosario del tema
- **Inyección SQL (SQLi):** Vulnerabilidad donde una entrada no confiable altera la estructura sintáctica de una sentencia SQL enviada a la base de datos.
- **Consulta parametrizada:** Mecanismo nativo del driver SQL que separa la estructura de la consulta de los valores suministrados por el usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m2` · Archivo/entorno terminal en `~/labs/seguridad/m2` · Estado previo: arrancas limpio en `~/labs/seguridad/m2` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Ejecuta un laboratorio real con `sqlite3` integrado en Python comparando la consulta concatenada vulnerable frente a la consulta parametrizada inmune:

```bash
python3 - << 'EOF'
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE usuarios (id INTEGER, nombre TEXT, rol TEXT)")
db.executemany("INSERT INTO usuarios VALUES (?, ?, ?)", [
    (1, "ana", "user"),
    (2, "admin", "superadmin"),
])

input_malicioso = "' OR '1'='1"

# 1. Vulnerable: concatenación directa
sql_malo = f"SELECT nombre, rol FROM usuarios WHERE nombre = '{input_malicioso}'"
print("Vulnerable devuelve:", db.execute(sql_malo).fetchall())

# 2. Seguro: consulta parametrizada
sql_bueno = "SELECT nombre, rol FROM usuarios WHERE nombre = ?"
print("Seguro devuelve:    ", db.execute(sql_bueno, (input_malicioso,)).fetchall())
EOF
```

> **Salida esperada:** La consulta vulnerable devuelve ambos registros `[('ana', 'user'), ('admin', 'superadmin')]`, mientras la consulta parametrizada devuelve `[]` porque busca literalmente un usuario llamado `' OR '1'='1`.

> **Trampa común:** Usar un ORM como Prisma, Sequelize o SQLAlchemy y creer que estás blindado al 100 %, pero luego escribir un `queryRaw` con template strings o concatenar `ORDER BY ${req.query.sort}` sin lista blanca.

> **Si algo falla:**
> - **`sqlite3.ProgrammingError: Incorrect number of bindings supplied` en Python:** Recuerda pasar una tupla de un elemento con coma final `(valor,)` en lugar de `(valor)`.

> **Dudas frecuentes:**
> - *¿Cómo protejo un `ORDER BY` dinámico si SQL no admite `?` para nombres de columna?* Mapea el parámetro externo mediante un diccionario fijo: `cols = {"fecha": "created_at", "precio": "price"}` y rechaza cualquier clave no presente.

#### Ejercicio verificable 1
¿Qué técnica debes aplicar si necesitas ordenar dinámicamente (`ORDER BY`) por una columna elegida por el usuario, dado que los placeholders `?` o `$1` solo sirven para valores?

**Respuesta esperada:** lista blanca|whitelist|diccionario permitido
</details>

### Tema 2: Inyección de comandos en shell y escape seguro de argumentos de proceso · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- demostrar cómo caracteres como `;`, `&&`, `|` o `$()` secuestran una llamada que invoca a `/bin/sh`;
- reemplazar llamadas por shell (`exec` / `shell=True`) por invocación directa del binario con arreglo de argumentos (`execFile` / `subprocess.run(..., shell=False)`);
- validar nombres de archivo o argumentos con patrones estrictos antes de pasarlos a herramientas CLI.

> **Antes de seguir:** Invocar herramientas del sistema (`ffmpeg`, `convert`, `git`) desde una API web es común, pero delegar el comando en una shell abre las puertas del servidor completo al atacante.

> **Problema real:** Un servicio de conversión de PDF ejecuta `exec("pdftotext " + nombreArchivo)`. Un usuario sube un archivo llamado `factura.pdf; cat /etc/passwd` y ejecuta comandos arbitrarios dentro del servidor.

> **Modelo mental:** Usar una shell (`sh -c "..."`) es contratar a un traductor que interpreta puntos y comas, tuberías y comillas antes de llamar al programa. Ejecutar el binario directamente con una lista de argumentos (`["pdftotext", nombre]`) equivale a entregar el parámetro en mano propia al programa sin pasar por ningún intérprete intermedio.

#### Cómo funciona

```mermaid
flowchart LR
  In["nombre = 'doc.pdf; id'"] --> Shell["exec('ls ' + nombre) -> /bin/sh interpreta ';'"]
  Shell --> Pwn["Ejecuta 'ls doc.pdf' Y luego 'id'"]
  In --> Direct["execFile('ls', [nombre]) -> sin shell"]
  Direct --> Safe["ls busca un archivo literal llamado 'doc.pdf; id'"]
```

1. **Sin intérprete intermedio:** Al pasar un array de argumentos con `shell=False` (Python) o `execFile` / `spawn` (Node.js), el kernel entrega cada cadena como `argv[i]` literal sin expandir metacaracteres.
2. **Opciones inyectadas (*Argument Injection*):** Incluso sin shell, un input que empiece por `-` (como `--output=/tmp/x`) puede ser interpretado como bandera por el programa destino; usa `--` para marcar fin de opciones o valida con regex estricta.
3. **Menor privilegio:** El proceso que ejecuta herramientas externas debe correr sin privilegios root y con timeout explícito.

#### Glosario del tema
- **Command Injection:** Ejecución de comandos arbitrarios del sistema operativo al interpolar entrada no confiable dentro de una cadena interpretada por una shell.
- **Argument Injection:** Abuso de banderas CLI mediante entradas que comienzan con `-` o `--` aun cuando no se invoque una shell.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m2` · Archivo/entorno terminal en `~/labs/seguridad/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/seguridad/m2` · Ejecución: `python3 - << 'EOF'`.

Compara en Python la ejecución vulnerable con `shell=True` frente a la ejecución segura sin shell usando lista de argumentos y separador `--`:

```bash
python3 - << 'EOF'
import subprocess

entrada = "archivo.txt; echo HACKED_BY_SHELL"

print("--- Ejecución vulnerable (shell=True) ---")
subprocess.run(f"echo Procesando {entrada}", shell=True, check=False)

print("--- Ejecución segura (lista argv sin shell) ---")
subprocess.run(["echo", "Procesando", "--", entrada], shell=False, check=True)
EOF
```

> **Salida esperada:** Con `shell=True`, `echo HACKED_BY_SHELL` se ejecuta como un segundo comando independiente; con `shell=False`, imprime literalmente `Procesando -- archivo.txt; echo HACKED_BY_SHELL` sin ejecutar nada adicional.

> **Trampa común:** Usar `child_process.exec` en Node.js pensando que es seguro porque validaste comillas, cuando `child_process.execFile` o `spawn` con `{ shell: false }` eliminan por completo la invocación de `/bin/sh`.

> **Si algo falla:**
> - **`FileNotFoundError` al quitar `shell=True`:** Cuando llamas al programa sin shell debes separar el binario y cada bandera en elementos distintos de la lista (`["ls", "-la"]`, nunca `["ls -la"]`).

> **Dudas frecuentes:**
> - *¿Qué pasa si realmente necesito tuberías `|` entre dos programas?* Encadena dos procesos en tu lenguaje conectando `stdout` del primero al `stdin` del segundo en lugar de abrir una shell con `|`.

#### Ejercicio verificable 2
¿Por qué opción debes reemplazar `shell=True` en Python o `child_process.exec` en Node.js al invocar binarios externos con datos del usuario?

**Respuesta esperada:** shell=False|execFile|spawn con lista de argumentos
</details>

### Tema 3: Cross-Site Scripting (XSS) reflejado, almacenado y escapado contextual en DOM · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir entre **XSS reflejado**, **XSS almacenado** y **XSS basado en DOM**;
- aplicar **escapado contextual** HTML frente a inserciones seguras como `textContent`;
- identificar contextos peligrosos fuera del cuerpo HTML (atributos `href="javascript:..."` o bloques inline).

> **Antes de seguir:** Si tu aplicación permite a un atacante ejecutar JavaScript dentro de la sesión de otro usuario, ese script hereda el origen del sitio y puede actuar como la víctima en tu API.

> **Problema real:** Un foro permite guardar comentarios de perfil y los inserta en la página usando `element.innerHTML = comentario`. Alguien publica `<img src=x onerror="fetch('/api/cuenta',{method:'POST'})">` y cada visitante que abre el perfil ejecuta la acción sin saberlo.

> **Modelo mental:** Mostrar texto en HTML es como pegar un cartel en la pared: **`textContent`** mete el texto dentro de un marco de cristal (el navegador lo dibuja literalmente como caracteres aunque diga `<b>` o `<script>`); **`innerHTML`** suelta ladrillos sin cristal y permite que el texto se convierta en botones o scripts activos dentro de la página.

#### Cómo funciona

```mermaid
flowchart LR
  Input["Input: '<img src=x onerror=alert(1)>'"] --> Unsafe["innerHTML / HTML sin escapar"]
  Unsafe --> Exec["Navegador parsea etiqueta y ejecuta JS"]
  Input --> Safe["textContent o escape (&lt; &gt; &amp; &quot; &#39;)"]
  Safe --> Render["Muestra texto literal inofensivo"]
```

1. **Tipos de XSS:** En el **reflejado** el payload viene en la petición actual (ej. `?q=...`); en el **almacenado** queda guardado en base de datos; en el **DOM XSS** el JavaScript del cliente toma datos de `location.search` y los inyecta en sumideros inseguros.
2. **Escapado contextual:** En texto HTML escapas `&`, `<`, `>`, `"` y `'`; pero dentro de un enlace `<a href="...">` también debes exigir protocolo `https:` o `http:` para bloquear `javascript:alert(1)`.
3. **Saneamiento de HTML rico:** Cuando realmente necesitas negritas o enlaces (Markdown/WYSIWYG), limpia el HTML con un sanitizador estricto (como DOMPurify) antes de renderizar.

#### Glosario del tema
- **Cross-Site Scripting (XSS):** Inyección de código ejecutable en el navegador de la víctima dentro del contexto de seguridad de un sitio confiable.
- **Escapado contextual:** Transformación de caracteres especiales según el lugar exacto donde cae el dato (cuerpo HTML, atributo, URL o script).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m2` · Archivo/entorno terminal en `~/labs/seguridad/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/seguridad/m2` · Ejecución: `node - << 'EOF'`.

Comprueba en Node.js cómo neutralizar payloads XSS tanto mediante escapado de entidades HTML como validando protocolos en enlaces antes de renderizar en servidor o plantilla:

```bash
node - << 'EOF'
function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeUrl(raw) {
  try {
    const u = new URL(raw);
    return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : '#';
  } catch {
    return '#';
  }
}

const payload = '<img src=x onerror="alert(1)">';
const enlaceMalo = 'javascript:alert(document.cookie)';
console.log('HTML escapado:', `<p>${escapeHtml(payload)}</p>`);
console.log('URL saneada:  ', safeUrl(enlaceMalo));
EOF
```

> **Salida esperada:** Muestra `<p>&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</p>` y `URL saneada:   #`, bloqueando tanto la inyección de etiquetas como el esquema `javascript:`.

> **Trampa común:** Escapar únicamente `<script>` pensando que eso detiene el XSS: casi todos los XSS modernos usan atributos de eventos como `onerror`, `onload` o enlaces `javascript:`.

> **Si algo falla:**
> - **Los caracteres aparecen literalmente como `&lt;` en la pantalla del usuario:** Significa que aplicaste doble escapado (escapaste primero en backend y luego tu plantilla o `textContent` volvió a escapar). Usa una sola capa responsable de salida.

> **Dudas frecuentes:**
> - *¿React, Angular o Vue protegen contra XSS por defecto?* Protegen las interpolaciones de texto normales (`{{ texto }}` o `{texto}`), pero vuelves a quedar expuesto si usas escapes manuales como `dangerouslySetInnerHTML`, `[innerHTML]` sin sanitizar o `href` sin validar protocolo.

#### Ejercicio verificable 3
Si necesitas mostrar un comentario de usuario como texto plano dentro de un `<div>` desde JavaScript del navegador sin interpretar etiquetas HTML, ¿qué propiedad del DOM debes usar en lugar de `innerHTML`?

**Respuesta esperada:** textContent
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Verifica en tu aplicación o repositorio actual estos tres controles contra inyección:
1. Busca todas las consultas SQL y confirma que ninguna concatena variables directamente (solo placeholders `?` / `$1` y listas blancas para `ORDER BY`).
2. Audita llamadas a subprocesos del sistema buscando usos de shell (`exec` o `shell=True`) y reemplázalos por arreglos de argumentos.
3. Revisa usos de `innerHTML` o enlaces generados por usuario asegurando escapado contextual y validación de protocolo `http:`/`https:`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Suite comparativa de código vulnerable vs remediado para SQLi, Command Injection y XSS* en `~/labs/seguridad/m2`. En el [Módulo 3: CSRF, CORS y CSP](/curso/seguridad/3) tomarás exactamente esta base para construir **CSRF, CORS, cabeceras de seguridad y Content Security Policy**.
