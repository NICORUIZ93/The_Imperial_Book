import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { marked } from 'marked';
import { describe, expect, it } from 'vitest';
import { App } from '../app';
import { routes } from '../app.routes';
import { ContentService } from '../content.service';
import { BookModeService } from './book-mode.service';

const SAMPLE_MARKDOWN = `# Módulo 0: Lectura lineal de libro

## Aprende construyendo

### Tema 1: Teoría y práctica continuas · Básico · 15 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar podrás leer todo el capítulo de forma lineal como un libro.

> **Problema real:** Ocultar el código detrás de pestañas obliga a hacer clic en cada sección.

> **Modelo mental:** Todo el tema fluye en secuencia continua de arriba abajo.

#### Glosario del tema
- **Lectura lineal:** Flujo continuo sin secciones ocultas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
\`\`\`bash
echo "hola libro lineal"
\`\`\`

> **Trampa común:** Esconder ejemplos detrás de pestañas cerradas.

#### Ejercicio verificable 1
¿Cómo fluyen las secciones de cada tema?

**Respuesta esperada:** linealmente

</details>

### Tema 2: Segundo tema abierto por defecto · Básico · 15 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Comprobar que todos los temas del capítulo aparecen expandidos al abrir el módulo.

</details>
`;

describe('LessonViewerComponent — lectura lineal tipo libro', () => {
  it('muestra todos los temas expandidos y despliega Capa 1, Capa 2 y Verificación linealmente sin pestañas ocultas', async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        {
          provide: ContentService,
          useValue: {
            loadLessonHtml: async () => marked.parse(SAMPLE_MARKDOWN, { async: false }) as string,
          },
        },
      ],
    });

    const bookMode = TestBed.inject(BookModeService);
    expect(bookMode.enabled()).toBe(false);

    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/curso/git/0');
    fixture.detectChanges();
    await new Promise(resolve => setTimeout(resolve, 120));
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    // La barra lateral de módulos está visible por defecto (no oculta por book-shell)
    expect(host.querySelector('.book-shell')).toBeNull();

    // Todos los temas del módulo arrancan expandidos
    const cards = Array.from(host.querySelectorAll<HTMLElement>('.topic-card'));
    expect(cards.length).toBe(2);
    expect(cards.every(c => c.classList.contains('expanded'))).toBe(true);

    // No existen pestañas ni paneles ocultos dentro del tema
    expect(host.querySelector('.topic-tabs-shell')).toBeNull();
    const layers = Array.from(cards[0].querySelectorAll<HTMLElement>('.editorial-layer-section'));
    expect(layers.map(l => l.dataset['layer'])).toEqual(['teoria', 'lab', 'verificacion']);
    expect(layers.every(l => !l.hidden)).toBe(true);
  });
});
