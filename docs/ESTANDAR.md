# Estándar de contenido de FaroLab

Este es el estándar vigente para crear y revisar lecciones. Si una guía antigua o una instrucción específica
se contradice con este documento, prevalece este estándar. El plan activo del repositorio está en
[PLAN.md](PLAN.md).

## Formato objetivo

Todo tema nuevo o reescrito usa estas tres secciones, en este orden, dentro de
`web/public/content/<curso>/modulo-N.md`:

```markdown
### Tema N: Nombre oficial · Nivel · minutos min

#### Explicación
#### Ejemplos
#### Comprueba que funciona
```

- **Explicación:** desarrolla la idea con precisión y lenguaje claro. Define los términos técnicos al
  presentarlos y explica para qué sirven. Mantén los párrafos breves y evita contenido de relleno.
- **Ejemplos:** enseña el código o procedimiento completo, en pasos que aumentan gradualmente. En cursos de
  programación incluye la animación requerida por el validador; en matemáticas puede usar pasos, prácticas,
  tablas o diagramas; en cursos de proyecto puede usar diagramas Mermaid o animaciones. Muestra resultados
  ejecutados y comprobados, o aclara honestamente lo que no se pudo ejecutar.
- **Comprueba que funciona:** indica de dos a cuatro acciones concretas, qué resultado observar y cómo corregir
  el fallo más probable. Es una verificación guiada, no un cuestionario ni una lista de ejercicios.

El contenido debe poder entenderse dentro de la página y funcionar sin conexión. Los enlaces externos se reservan
para una línea `**Para ir más allá:**`. No agregues ejercicios, preguntas o retos como secciones independientes.

## Calidad técnica y didáctica

- Cubre cada concepto anunciado en el título y el temario, con ejemplos que correspondan a su tecnología.
- Da contexto suficiente para crear y ejecutar los ejemplos desde cero: archivos, versiones, dependencias,
  configuración y comandos cuando sean necesarios.
- No inventes APIs, mensajes, salidas ni resultados. Verifica lo que sea ejecutable y distingue lo observado de
  lo que solo se describe.
- Usa diagramas y animaciones cuando expliquen un mecanismo. Deben ser legibles, accesibles y respetar la
  preferencia de reducir movimiento; consulta [VISUAL_DIAGRAM_GUIDE.md](VISUAL_DIAGRAM_GUIDE.md).
- No incluyas credenciales, secretos, direcciones privadas reales ni rutas locales del equipo.
- Respeta el nivel, el orden y los títulos del curso. No modifiques otros módulos fuera del alcance asignado.

## Formatos anteriores

El validador ya no reconoce el formato anterior de seis temas. El capítulo de variables separables de Ecuaciones
Diferenciales se migró al formato vigente y se retiró esa compatibilidad. [FORMATO_CAPITULO.md](FORMATO_CAPITULO.md)
conserva la estructura anterior solo como referencia histórica. Otros capítulos con estructuras no cubiertas por el
validador permanecen intactos; no se convierten en lote.

Las guías de curso y las instrucciones específicas de [METODO_CURSOS.md](METODO_CURSOS.md) pueden añadir
contexto, pero no crear un estándar global distinto. Las versiones anteriores se conservan en
[historico/](historico/).

## Flujo de verificación

Después de editar contenido, desde `web/`:

```bash
npm run validate:content
npm test -- --watch=false
npm run build
```

Ejecuta también `npm run e2e` cuando el cambio afecte navegación, interacción o renderizado. Comprueba que los
temas y títulos sigan alineados con el track y `web/public/content/topic-index.json`. Reporta los comandos
ejecutados y cualquier limitación de verificación. No hagas commit ni push si no te lo solicitaron.
