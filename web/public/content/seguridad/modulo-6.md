# Módulo 6: Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)

> **De dónde venimos:** En el [Módulo 5: Seguridad Web](/curso/seguridad/5) dejaste listo en `~/labs/seguridad/aurora-sec`: *Escape XSS, políticas CSP y módulo de cabeceras de seguridad en src/12_seguridad_web.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/seguridad/aurora-sec`** de **Tienda Aurora Seguridad (aurora-sec)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)**.

## Aprende construyendo

### Tema 1: OWASP API Top 10: Mass Assignment, exposición excesiva y Rate Limiting · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- filtrar estrictamente los campos permitidos al crear o actualizar: Cero Mass Assignment
- proyectar explícitamente los campos devueltos en respuestas json: Nunca expongas `passwordHash` ni banderas internas
- aplicar rate limiting por ip/usuario y límites de paginación (`limit <= 100`): Previene raspado masivo y DoS

> **Antes de empezar:** En APIs REST/GraphQL los errores más frecuentes son aceptar campos de más en el `POST`/`PATCH` (*Mass Assignment*) y devolver campos de más en la respuesta (*Excessive Data Exposure*).

> **Problema real:** Un usuario envía `{"nombre":"Ana","esAdmin":true}` al editar su perfil y el backend copia `req.body` directo a la BD convirtiéndola en administradora.

> **Modelo mental:** Usa siempre **DTOs explícitos** de entrada (solo `nombre`) y **DTOs explícitos** de salida (nunca serialices la entidad `Usuario` completa con `passwordHash` ni campos internos).

#### Cómo funciona

```mermaid
flowchart LR
  In["JSON entrante"] -->|"DTO Entrada (lista blanca)"| Dom["Dominio"] -->|"DTO Salida (sin campos internos)"| Out["JSON saliente"]
```

1. **Filtrar estrictamente los campos permitidos al crear o actualizar:** Cero Mass Assignment.
2. **Proyectar explícitamente los campos devueltos en respuestas JSON:** Nunca expongas `passwordHash` ni banderas internas.
3. **Aplicar Rate Limiting por IP/usuario y límites de paginación (`limit <= 100`):** Previene raspado masivo y DoS.

#### Glosario del tema
- **Mass Assignment (BOPLA):** Vulnerabilidad donde el cliente logra modificar propiedades internas protegidas (como `rol`, `saldo`, `verificado`) enviándolas en el JSON.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `src/14_anti_mass_assignment.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `package.json` · Comando para probarlo: `node src/14_anti_mass_assignment.mjs`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/14_anti_mass_assignment.mjs`:

```js
export function extraerPerfilEditable(body) {
  const nombre = typeof body?.nombre === 'string' ? body.nombre.trim().slice(0, 80) : '';
  if (!nombre) throw new Error('Nombre requerido');
  return { nombre };
}
console.log(extraerPerfilEditable({ nombre: 'Ana', esAdmin: true, saldo: 999999 }));
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/14_anti_mass_assignment.mjs
```

Aunque el atacante inyecte `esAdmin: true` y `saldo: 999999`, la función los ignora por completo devolviendo solo `{ nombre: "Ana" }`.

> **Salida esperada:**
> ```text
> { nombre: 'Ana' }
> ```

> **Trampa común:** Hacer `await db.users.update({ where: { id }, data: req.body })` sin proyectar campos permitidos.

> **Si algo falla:**
> - **En GraphQL:** Además limita profundidad máxima de consulta (*query depth*) y complejidad para evitar consultas anidadas infinitas.

> **Dudas frecuentes:**
> - *¿Qué es un límite de paginación seguro?* Fija un techo duro en servidor (ej. `Math.min(limit, 100)`) para impedir `?limit=10000000`.

#### Ejercicio verificable 1
¿Cómo se elimina de raíz la vulnerabilidad de *Mass Assignment* al recibir un JSON de actualización de perfil?

**Respuesta esperada:** Mapeando explícitamente solo los campos permitidos mediante un DTO/esquema de lista blanca en lugar de pasar req.body directo al modelo o BD

</details>

### Tema 2: Gestión de secretos en todo el ciclo de vida y rotación sin caídas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- separar secretos por entorno (`dev`, `staging`, `prod`): Nunca uses una clave de producción en local
- habilitar auditoría de acceso a secretos: Sabes qué servicio leyó qué secreto y cuándo
- practicar la rotación antes de necesitarla en una emergencia: Músculo operativo probado

> **Antes de empezar:** Los secretos viven en 3 sitios prohibidos frecuentes: código fuente, variables `ENV` de Dockerfile y tickets/chats.

> **Problema real:** Un secreto compartido por 5 servicios nunca se rota en 4 años por miedo a tumbar producción.

> **Modelo mental:** Usa un gestor dedicado (AWS Secrets Manager, GCP Secret Manager, Vault) + **rotación en dos pasos (dual-key)**: aceptas temporalmente clave vieja y nueva (o JWKS), rotas emisores y retiras la vieja sin 1 segundo de corte.

#### Cómo funciona

```mermaid
flowchart LR
  K1["1. Clave A activa"] --> K2["2. Aceptar A + B y emitir con B"] --> K3["3. Revocar A (0 downtime)"]
```

1. **Separar secretos por entorno (`dev`, `staging`, `prod`):** Nunca uses una clave de producción en local.
2. **Habilitar auditoría de acceso a secretos:** Sabes qué servicio leyó qué secreto y cuándo.
3. **Practicar la rotación antes de necesitarla en una emergencia:** Músculo operativo probado.

#### Glosario del tema
- **Rotación dual-key:** Patrón de rotación sin downtime donde durante una ventana corta se aceptan tanto la clave saliente como la entrante antes de revocar la antigua.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `docs/gestion-secretos.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `docs/` · Comando para probarlo: `test -f docs/gestion-secretos.md && echo "Ciclo secretos listo"`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/gestion-secretos.md`:

```markdown
# Ciclo de vida seguro de secretos
1. Cero secretos en Git, Dockerfiles o imágenes.
2. Secretos separados por entorno en Vault / Cloud Secret Manager.
3. Rotación sin cortes mediante ventana dual-key o JWKS.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/gestion-secretos.md && echo "Ciclo secretos listo"
```

Con rotación dual-key cambiar una llave comprometida deja de ser una operación traumática.

> **Salida esperada:**
> ```text
> Ciclo secretos listo
> ```

> **Trampa común:** Compartir el mismo token de pasarela de pago entre desarrolladores y producción.

> **Si algo falla:**
> - **Si se filtra un secreto:** Revoca primero, investiga después.

> **Dudas frecuentes:**
> - *¿Qué es un secreto dinámico en Vault?* Credenciales SQL creadas al vuelo con vida de 1 hora que expiran solas automáticamente.

#### Ejercicio verificable 2
¿Cómo permite la estrategia *dual-key* (o JWKS con múltiples claves) rotar una clave de firma sin causar caídas ni desconectar usuarios?

**Respuesta esperada:** Aceptando temporalmente tanto la clave anterior como la nueva para verificar mientras se firma con la nueva, antes de revocar la vieja

</details>

### Tema 3: Seguridad de la cadena de suministro: lockfiles, typosquatting, SBOM y firmas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `npm ci` / lockfiles con hashes de integridad: Detecta alteraciones de paquetes en tránsito
- evitar instalar paquetes de 10 líneas con 30 dependencias transitivas: Menos dependencias = menor riesgo
- conocer `--ignore-scripts` en entornos sensibles: Bloquea ejecución automática de scripts `postinstall` maliciosos

> **Antes de empezar:** Hoy muchos ataques no buscan un fallo en tu código: publican un paquete malicioso en npm/PyPI con nombre casi igual al real (*typosquatting*) o secuestran una librería popular.

> **Problema real:** Un desarrollador escribe `npm install reqeusts` (errata) e instala malware que roba sus variables de entorno en `postinstall`.

> **Modelo mental:** Defiende tu cadena de suministro con 4 hábitos: instalar siempre con lockfile (`npm ci`), revisar paquetes nuevos (descargas, mantenedores, scripts `postinstall`), generar SBOM + escaneo Trivy en CI y reducir dependencias innecesarias.

#### Cómo funciona

```mermaid
flowchart LR
  Dep["Nueva dependencia"] --> Rev["Revisar origen + lockfile + npm ci"] --> Scan["Trivy / Audit + SBOM en CI"]
```

1. **Usar `npm ci` / lockfiles con hashes de integridad:** Detecta alteraciones de paquetes en tránsito.
2. **Evitar instalar paquetes de 10 líneas con 30 dependencias transitivas:** Menos dependencias = menor riesgo.
3. **Conocer `--ignore-scripts` en entornos sensibles:** Bloquea ejecución automática de scripts `postinstall` maliciosos.

#### Glosario del tema
- **Typosquatting:** Ataque que publica paquetes maliciosos con nombres casi idénticos a librerías populares aprovechando errores al teclear.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `docs/supply-chain.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `docs/gestion-secretos.md` · Comando para probarlo: `test -f docs/supply-chain.md && echo "Guia supply chain lista"`.

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/supply-chain.md`:

```markdown
# Defensa de cadena de suministro
1. Revisar nombre, autor y popularidad antes de añadir cualquier librería.
2. Usar `npm ci` y lockfiles versionados con hashes.
3. Escaneo SCA automático + SBOM + actualización frecuente (Dependabot/Renovate).
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/supply-chain.md && echo "Guia supply chain lista"
```

Minimizar y auditar dependencias reduce drásticamente el riesgo de ataques de cadena de suministro.

> **Salida esperada:**
> ```text
> Guia supply chain lista
> ```

> **Trampa común:** Dejar 150 librerías obsoletas sin actualizar durante 3 años acumulando decenas de CVEs públicos explotables.

> **Si algo falla:**
> - **Nota:** En ecosistemas modernos también existe **SLSA** (proveniencia verificable de builds) y firma con **Sigstore/Cosign**.

> **Dudas frecuentes:**
> - *¿Qué herramienta revisa dependencias en muchos lenguajes a la vez?* Trivy y OSV-Scanner (de Google).

#### Ejercicio verificable 3
¿Qué es un ataque de *typosquatting* en gestores de paquetes como npm o PyPI?

**Respuesta esperada:** Publicar un paquete malicioso con un nombre casi idéntico al de una librería popular para infectar a quien cometa un error tipográfico al instalar

</details>

> **Hacia dónde vamos:** Ya tienes listo *Guías operativas y defensas contra Mass Assignment y abuso en APIs* dentro de `~/labs/seguridad/aurora-sec`. En el [Módulo 7: Cloud y Zero Trust](/curso/seguridad/7) continuaremos sobre estos mismos archivos para avanzar a **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)**.
