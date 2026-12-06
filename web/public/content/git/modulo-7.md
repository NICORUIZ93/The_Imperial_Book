# Módulo 7: Pull Requests, Code Review profesional y ramas protegidas

> **De dónde venimos:** En el [Módulo 6: Remotos y GitHub](/curso/git/6) dejaste listo en `~/labs/git/aurora-repo`: *Remoto bare local sincronizado con aurora-repo practicando push, fetch y ramas remotas*. Seguimos trabajando dentro de **la misma carpeta `~/labs/git/aurora-repo`** de **Repositorio Tienda Aurora (aurora-repo)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Pull Requests, Code Review profesional y ramas protegidas**.

## Aprende construyendo

### Tema 1: Pull Requests pequeños, enfocados y fáciles de revisar · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `.github/pull_request_template.md`: GitHub la rellena automáticamente en cada PR nuevo
- separar refactors mecánicos de cambios de lógica: Multiplica la calidad de la revisión
- autorevisar tu propio diff antes de pedir revisión: Atrapa el 50 % de descuidos antes de molestar a nadie

> **Antes de empezar:** Un PR de 1 500 líneas recibe un «LGTM» superficial porque nadie puede revisarlo bien; un PR de 150 líneas recibe feedback valioso en 10 minutos.

> **Problema real:** Un equipo abre PRs gigantes cada viernes que tardan 4 días en revisarse y arrastran 20 conflictos.

> **Modelo mental:** Un buen Pull Request cuenta una historia clara en 3 bloques: **Qué cambia**, **Por qué** y **Cómo se verificó**.

#### Cómo funciona

```mermaid
flowchart LR
  Branch["Rama corta (<300 líneas)"] --> PR["PR con plantilla + CI verde"] --> Rev["Review rápido"] --> Main["Merge a main"]
```

1. **Crear `.github/pull_request_template.md`:** GitHub la rellena automáticamente en cada PR nuevo.
2. **Separar refactors mecánicos de cambios de lógica:** Multiplica la calidad de la revisión.
3. **Autorevisar tu propio diff antes de pedir revisión:** Atrapa el 50 % de descuidos antes de molestar a nadie.

#### Glosario del tema
- **Pull Request (PR / MR):** Solicitud formal para revisar, probar en CI e integrar los cambios de una rama en `main`.
- **PR atómico:** PR acotado a un solo objetivo claro y fácil de revertir si algo falla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `.github/pull_request_template.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `.git` · Comando para probarlo: `git add .github/pull_request_template.md && git commit -m "chore: agregar plantilla de Pull Request"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p .github
```

**Paso 2 — Escribe `.github/pull_request_template.md`** dentro de `~/labs/git/aurora-repo`:

```markdown
## Qué cambia
-

## Por qué
-

## Cómo se probó
- [ ] Pruebas automatizadas en verde
- [ ] Revisé mi propio diff sin archivos temporales
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add .github/pull_request_template.md && git commit -m "chore: agregar plantilla de Pull Request"
```

A partir de ahora cada PR del proyecto tendrá contexto y evidencia de pruebas desde el minuto uno.

> **Salida esperada:**
> ```text
> [main ...] chore: agregar plantilla de Pull Request
> ```

> **Trampa común:** Mezclar un formateo masivo de 40 archivos junto con un arreglo de 5 líneas en el mismo PR.

> **Si algo falla:**
> - **Tu PR creció demasiado:** Divide la base en un primer PR pequeño (ej. modelos/migración) y construye el resto encima.

> **Dudas frecuentes:**
> - *¿Qué es un Draft PR?* Un borrador para recibir feedback temprano de arquitectura sin pedir aprobación final todavía.

#### Ejercicio verificable 1
¿Por qué los Pull Requests pequeños (<300 líneas) producen menos bugs en producción que los PRs gigantes?

**Respuesta esperada:** Porque permiten una revisión humana profunda, generan menos conflictos y son mucho más fáciles de probar y revertir

</details>

### Tema 2: Protección de ramas y asignación automática con CODEOWNERS · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir `.github/codeowners` por rutas críticas: Ejemplo: pagos, seguridad e infraestructura
- exigir checks de ci obligatorios en `main`: Cero código rojo en la rama principal
- habilitar borrado automático de ramas tras merge: Mantiene GitHub limpio sin esfuerzo

> **Antes de empezar:** Nadie —ni siquiera el arquitecto principal— debería hacer `git push` directo a `main` saltándose las pruebas de CI.

> **Problema real:** Un push directo a `main` rompe el despliegue automático para todo el equipo.

> **Modelo mental:** Las **Branch Protection Rules** bloquean el push directo a `main`, exigen CI verde y al menos 1 aprobación; y `.github/CODEOWNERS` asigna automáticamente al dueño experto de cada carpeta.

#### Cómo funciona

```mermaid
flowchart LR
  PR["PR toca sql/ o seguridad/"] --> CO["CODEOWNERS asigna revisor"] --> CI["CI Verde + 1 aprobación"] --> Main["main protegida"]
```

1. **Definir `.github/CODEOWNERS` por rutas críticas:** Ejemplo: pagos, seguridad e infraestructura.
2. **Exigir checks de CI obligatorios en `main`:** Cero código rojo en la rama principal.
3. **Habilitar borrado automático de ramas tras merge:** Mantiene GitHub limpio sin esfuerzo.

#### Glosario del tema
- **`CODEOWNERS`:** Archivo que asigna automáticamente revisores obligatorios según los archivos modificados en un PR.
- **Branch Protection:** Política del servidor Git que exige PR, revisiones y CI en verde antes de permitir cambios en `main`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `.github/CODEOWNERS` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `.github/pull_request_template.md` · Comando para probarlo: `git add .github/CODEOWNERS && git commit -m "chore: definir CODEOWNERS por area"`.

Asegúrate de estar dentro de `~/labs/git/aurora-repo` y crea o actualiza `.github/CODEOWNERS`:

```text
* @equipo-aurora
.github/ @equipo-devops
catalogo.txt @equipo-producto
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add .github/CODEOWNERS && git commit -m "chore: definir CODEOWNERS por area"
```

Cualquier cambio en `.github/` o `catalogo.txt` pedirá revisión automática al equipo responsable.

> **Salida esperada:**
> ```text
> [main ...] chore: definir CODEOWNERS por area
> ```

> **Trampa común:** Poner a una sola persona como único `CODEOWNER` de todo el repo: crea un cuello de botella cuando sale de vacaciones (usa `@org/equipo`).

> **Si algo falla:**
> - **Nota de formato:** Las reglas más abajo en `CODEOWNERS` tienen prioridad sobre las de arriba.

> **Dudas frecuentes:**
> - *¿Debo bloquear force-push en `main`?* Siempre, sin excepciones.

#### Ejercicio verificable 2
¿Por qué en `CODEOWNERS` conviene asignar un `@org/equipo` en lugar de un único usuario individual?

**Respuesta esperada:** Para evitar cuellos de botella o bloqueos cuando esa única persona está ausente o de vacaciones

</details>

### Tema 3: Etiqueta de Code Review: revisar código con respeto y criterio técnico · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- prefijar comentarios con intención (`[bloqueante]`, `[sugerencia]`, `[pregunta]`): Elimina malentendidos de tono en texto escrito
- delegar estilo al linter automático: Reserva energía humana para bugs, seguridad y diseño
- reconocer también buenas soluciones en el pr: Fomenta una cultura técnica saludable

> **Antes de empezar:** Un buen code review mejora el diseño y comparte conocimiento; un mal code review genera fricción y retrasa entregas por gustos personales.

> **Problema real:** Un revisor bloquea un PR durante 2 días discutiendo si poner espacios o comillas simples (cosas que debe resolver un formateador automático).

> **Modelo mental:** Automatiza estilo y formato en CI (`prettier`/`eslint`/`dart format`), comenta sobre el **código** (nunca sobre la persona) y distingue claramente entre bloqueantes (`[bloqueante]`) y sugerencias opcionales (`[nit]`).

#### Cómo funciona

```mermaid
flowchart LR
  Auto["Linter/Formatter (estilo)"] --- Human["Humano (arquitectura, bordes, seguridad, claridad)"]
```

1. **Prefijar comentarios con intención (`[bloqueante]`, `[sugerencia]`, `[pregunta]`):** Elimina malentendidos de tono en texto escrito.
2. **Delegar estilo al linter automático:** Reserva energía humana para bugs, seguridad y diseño.
3. **Reconocer también buenas soluciones en el PR:** Fomenta una cultura técnica saludable.

#### Glosario del tema
- **Conventional Comments:** Formato ligero (`suggestion:`, `issue:`, `nitpick:`, `praise:`) para hacer los code reviews claros y accionables.
- **Nitpick (`nit`):** Observación menor no bloqueante que el autor puede aplicar o ignorar sin retrasar el merge.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Repositorio Tienda Aurora (aurora-repo)** · Carpeta única `~/labs/git/aurora-repo` · Archivo que creas o editas ahora: `docs/guia-code-review.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/git/aurora-repo`: `.git` · Comando para probarlo: `git add docs/guia-code-review.md && git commit -m "docs: agregar guia de Code Review del equipo"`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p docs
```

**Paso 2 — Escribe `docs/guia-code-review.md`** dentro de `~/labs/git/aurora-repo`:

```markdown
# Guía de Code Review — Tienda Aurora
- El formato lo revisa CI; los humanos revisamos corrección, seguridad, tests y claridad.
- Usa etiquetas: `[bloqueante]`, `[sugerencia]`, `[pregunta]`, `[nit]`.
```

Ejecuta en tu terminal dentro de `~/labs/git/aurora-repo`:

```bash
git add docs/guia-code-review.md && git commit -m "docs: agregar guia de Code Review del equipo"
```

Estableces un estándar claro que cualquier equipo profesional valora enormemente.

> **Salida esperada:**
> ```text
> [main ...] docs: agregar guia de Code Review del equipo
> ```

> **Trampa común:** Escribir comentarios vagos como «esto está mal» sin explicar el riesgo ni proponer una alternativa.

> **Si algo falla:**
> - **Discusión larga en comentarios de PR:** Después de 3 respuestas ida y vuelta, haz una llamada de 5 minutos y documenta el acuerdo.

> **Dudas frecuentes:**
> - *¿Qué hacer si el PR tiene 10 `nit`?* Aprobar el PR dejando los `nit` opcionales para no bloquear innecesariamente.

#### Ejercicio verificable 3
¿Qué tipo de observaciones deberían delegarse a herramientas automáticas en CI en lugar de discutirse manualmente en Code Review?

**Respuesta esperada:** Reglas mecánicas de estilo, indentación, formato y lints básicos

</details>

> **Hacia dónde vamos:** Ya tienes listo *Plantilla de PR y archivo CODEOWNERS configurados en aurora-repo* dentro de `~/labs/git/aurora-repo`. En el [Módulo 8: Stash, cherry-pick y bisect](/curso/git/8) continuaremos sobre estos mismos archivos para avanzar a **Herramientas de precisión: stash, cherry-pick y búsqueda binaria con bisect**.
