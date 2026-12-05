import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { marked } from 'marked';
import { describe, expect, it } from 'vitest';
import { App } from '../app';
import { routes } from '../app.routes';
import { ContentService } from '../content.service';
import { BookModeService } from './book-mode.service';

const SAMPLE_MARKDOWN = `# Módulo 0: Demo pestañas

## Aprende construyendo

### Tema 1: Separación por pestañas · Básico · 15 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar podrás navegar por pestañas sin acordeones anidados.

> **Problema real:** Abrir cinco acordeones anidados dificulta comparar teoría y código.

> **Modelo mental:** Cada tema separa teoría, práctica y verificación en paneles alternables.

#### Glosario del tema
- **Pestaña:** Contenedor interactivo con rol ARIA \`tab\`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
\`\`\`bash
echo "hola pestañas"
\`\`\`

> **Trampa común:** Olvidar sincronizar \`aria-selected\` al cambiar de panel.

#### Ejercicio verificable 1
¿Qué atributo ARIA indica la pestaña activa?

**Respuesta esperada:** aria-selected

</details>
`;

describe('LessonViewerComponent — pestañas editoriales por tema', () => {
  it('convierte Capa 1, Capa 2 y Ejercicio verificable en pestañas interactivas y soporta Ver todo', async () => {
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
    bookMode.setEnabled(false);

    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/curso/git/0');
    fixture.detectChanges();
    await new Promise(resolve => setTimeout(resolve, 120));
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const shell = host.querySelector<HTMLElement>('.topic-tabs-shell');
    expect(shell).not.toBeNull();

    const tabs = Array.from(shell!.querySelectorAll<HTMLButtonElement>('[data-topic-tab]'));
    expect(tabs.map(t => t.dataset['topicTab'])).toEqual(['teoria', 'lab', 'verificacion']);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');

    const panels = Array.from(shell!.querySelectorAll<HTMLElement>('.topic-tab-panel'));
    expect(panels[0].hidden).toBe(false);
    expect(panels[1].hidden).toBe(true);
    expect(panels[2].hidden).toBe(true);

    // Cambiar a la pestaña Código y Laboratorio
    tabs[1].click();
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(panels[0].hidden).toBe(true);
    expect(panels[1].hidden).toBe(false);
    expect(panels[2].hidden).toBe(true);

    // Activar "Ver todo" muestra los 3 paneles simultáneamente
    const showAll = shell!.querySelector<HTMLButtonElement>('[data-topic-show-all]')!;
    showAll.click();
    expect(showAll.getAttribute('aria-pressed')).toBe('true');
    expect(panels.every(p => !p.hidden)).toBe(true);

    // Volver a modo pestañas deja visible solo la primera
    showAll.click();
    expect(showAll.getAttribute('aria-pressed')).toBe('false');
    expect(panels[0].hidden).toBe(false);
    expect(panels[1].hidden).toBe(true);
  });
});
