# FaroLab

[![Código: MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-blue)](LICENSE)
[![Contenido: CC BY 4.0](https://img.shields.io/badge/contenido-CC%20BY%204.0-lightgrey)](web/public/content/LICENCIA-CONTENIDO.md)

Academia en español para aprender programación de cero a experto. Es una aplicación Angular que muestra
lecciones escritas en Markdown, guarda el progreso en el navegador y trae laboratorios que se ejecutan en
tu computador, incluida una **nube local con Floci** (AWS, Azure y GCP sin cuenta ni costo).

**Estado:** 25 cursos técnicos, 354 módulos de libro y 1.671 temas indexados, organizados en 5 rutas de aprendizaje (DevOps, Backend Java, Backend Node, Frontend y Móvil).

## Empezar

Necesitas Node.js 22 o superior.

```bash
cd web
npm ci
npm start            # abre http://localhost:4200
```

## Desarrollo

```bash
cd web
npm ci
npm start            # http://localhost:4200
npm test -- --watch=false
npm run e2e
```

## Estructura

| Ruta | Qué es |
|---|---|
| `web/` | aplicación Angular |
| `web/public/content/<curso>/modulo-N.md` | lecciones en Markdown |
| `web/src/app/tracks/*.track.ts` | definición de módulos por curso |
| `web/public/content/topic-index.json` | índice de temas por curso y módulo |
| `docs/PLANTILLA_CURSO.md` | plantilla académica única de los cursos |
| `docs/PLAN_PLANTILLA.md` | plan para llevar todos los cursos a la plantilla |
| `docs/PENDIENTES.md` | lista de arreglos pendientes |
| `docs/PROJECT_FAROLOGISTICA_360.md` | arquitectura y ruta transversal del proyecto logístico en los cursos |
| `docs/referencias/` | libros, repos y herramientas de referencia |

## Licencia

Código bajo MIT ([LICENSE](LICENSE)); contenido bajo CC BY 4.0
([LICENCIA-CONTENIDO.md](web/public/content/LICENCIA-CONTENIDO.md)).
