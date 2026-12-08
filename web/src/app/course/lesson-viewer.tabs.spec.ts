import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { marked } from 'marked';
import { describe, expect, it } from 'vitest';
import { App } from '../app';
import { routes } from '../app.routes';
import { ContentService } from '../content.service';
import { BookModeService } from './book-mode.service';

const SAMPLE_MARKDOWN = `# Módulo 0: Lectura lineal de libro

> **De dónde venimos:** Punto de partida desde cero en ~/labs/git.

#### Preparación inicial

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

\`\`\`bash
echo "entorno listo"
\`\`\`

</details>

## Aprende construyendo

### Tema 1: Teoría y práctica continuas · Básico · 15 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar podrás leer todo el capítulo de forma lineal como un libro.

> **Antes de seguir:** Un comando es una instrucción de texto que interpreta tu terminal.

> **Problema real:** Ocultar el código detrás de pestañas obliga a hacer clic en cada sección.

> **Modelo mental:** Todo el tema fluye en secuencia continua de arriba abajo.

#### Glosario del tema
- **Lectura lineal:** Flujo continuo sin secciones ocultas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
> **Origen del ejemplo:** Proyecto ~/labs/git · Archivo \`demo.sh\` · Comando \`echo "hola libro lineal"\`.

\`\`\`bash
echo "hola libro lineal"
\`\`\`

> **Salida esperada:**
> \`\`\`text
> hola libro lineal
> \`\`\`

> **Trampa común:** Esconder ejemplos detrás de pestañas cerradas.

> **Si algo falla:** Comprueba que estás usando una terminal Bash/Zsh compatible.

> **Dudas frecuentes:** ¿Necesito instalar librerías externas? No, echo viene incluido en tu shell.

#### Ejercicio verificable 1
¿Cómo fluyen las secciones de cada tema?

**Respuesta esperada:** linealmente

</details>

### Tema 2: Segundo tema abierto por defecto · Básico · 15 min

<details open>
<summary><strong>Capa 1: Versión esencial — Flujo continuo</strong></summary>

#### Objetivos
Comprobar que todos los temas del capítulo aparecen expandidos al abrir el módulo y sin etiquetas "Capa".

</details>

> **Hacia dónde vamos:** En el siguiente módulo añadirás ramas y merges sobre ~/labs/git.
`;

describe('LessonViewerComponent — lectura lineal tipo libro sin "Capa 1 / Capa 2"', () => {
  it('elimina las etiquetas Capa 1/2 y despliega Concepto y guía, Manos a la obra y Ponlo a prueba linealmente', async () => {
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
    await router.navigateByUrl('/curso/linux/0');
    fixture.detectChanges();
    await new Promise(resolve => setTimeout(resolve, 120));
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.book-shell')).toBeNull();
    expect(host.textContent).not.toMatch(/Capa\s*[12]/i);

    const cards = Array.from(host.querySelectorAll<HTMLElement>('.topic-card'));
    expect(cards.length).toBe(2);
    expect(cards.every(c => c.classList.contains('expanded'))).toBe(true);

    expect(host.querySelector('.topic-tabs-shell')).toBeNull();
    expect(host.querySelector('.editorial-setup-block')).not.toBeNull();

    const layers = Array.from(cards[0].querySelectorAll<HTMLElement>('.editorial-layer-section'));
    expect(layers.map(l => l.dataset['layer'])).toEqual(['teoria', 'lab', 'verificacion']);
    expect(layers.map(l => l.querySelector('.editorial-section-kicker strong')?.textContent)).toEqual([
      'Concepto y guía',
      'Manos a la obra',
      'Ponlo a prueba',
    ]);
    expect(layers.every(l => !l.hidden)).toBe(true);

    expect(cards[0].querySelector('.callout-prevent')).not.toBeNull();
    expect(cards[0].querySelector('.callout-good')).not.toBeNull();
    expect(cards[0].querySelector('.callout-trap')).not.toBeNull();
    expect(cards[0].querySelector('.callout-mental')).not.toBeNull();
    expect(cards[0].querySelector('.callout-origin')).not.toBeNull();
    expect(host.querySelector('.callout-bridge-prev')).not.toBeNull();
    expect(host.querySelector('.callout-bridge-next')).not.toBeNull();
    expect(host.querySelector('.lesson-methodology-strip')).not.toBeNull();
  });
});
