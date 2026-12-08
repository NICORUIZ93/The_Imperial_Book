import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { App } from '../app';
import { routes } from '../app.routes';
import { ContentService } from '../content.service';
import { TopicIndexService } from '../topic-index.service';

const MOCK_TOPICS: Record<string, Array<{ title: string; fragment: string }>> = {
  '0': [
    { title: 'Qué es una tabla y por qué importa', fragment: 'tema-1' },
    { title: 'Tu primera consulta con SELECT', fragment: 'tema-2' },
  ],
  '1': [
    { title: 'Filtrado con WHERE', fragment: 'tema-1' },
    { title: 'Ordenación y límites', fragment: 'tema-2' },
  ],
};

function setupAppTest(): void {
  localStorage.clear();
  TestBed.configureTestingModule({
    imports: [App],
    providers: [
      provideRouter(routes),
      {
        provide: ContentService,
        useValue: {
          loadLessonHtml: async () => '<h1>Módulo 0</h1><h2>Aprende construyendo</h2><h3>Tema 1 · Básico · 10 min</h3>',
        },
      },
      {
        provide: TopicIndexService,
        useValue: {
          topics: (_trackId: string, moduleId: number) => MOCK_TOPICS[String(moduleId)] ?? [],
          totalTopics: () => 4,
          allTopics: () => [],
        },
      },
    ],
  });
}

describe('Sidebar TOC y temario completo', () => {
  it('muestra los temas del módulo activo y permite desplegar otros o todos', async () => {
    setupAppTest();
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/curso/sql/0');
    fixture.detectChanges();
    await new Promise(resolve => setTimeout(resolve, 120));
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const expandAll = el.querySelector('.index-expand-all') as HTMLButtonElement | null;
    expect(expandAll?.textContent?.trim()).toBe('Ver todos los temas');

    // Solo módulo 0 activo está desplegado al inicio
    expect(el.querySelectorAll('.module-topics').length).toBe(1);
    expect(el.textContent).toContain('Tu primera consulta con SELECT');

    // Desplegar módulo 1 mediante su botón +
    const expandButtons = el.querySelectorAll('.module-expand-btn') as NodeListOf<HTMLButtonElement>;
    expect(expandButtons.length).toBeGreaterThan(1);
    expandButtons[1].click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.module-topics').length).toBe(2);
    expect(el.textContent).toContain('Filtrado con WHERE');

    // "Ver todos los temas" despliega todos y alterna texto
    expandAll?.click();
    fixture.detectChanges();
    expect(expandAll?.textContent?.trim()).toBe('Solo módulo actual');
    expect(el.querySelectorAll('.module-topics').length).toBe(2);

    // Volver a "Solo módulo actual"
    expandAll?.click();
    fixture.detectChanges();
    expect(expandAll?.textContent?.trim()).toBe('Ver todos los temas');
    expect(el.querySelectorAll('.module-topics').length).toBe(1);
  });

  it('muestra la lista de temas clicables de cada módulo en el temario', async () => {
    setupAppTest();
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/curso/sql');
    fixture.detectChanges();
    await new Promise(resolve => setTimeout(resolve, 120));
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const lists = el.querySelectorAll('.module-topic-list');
    expect(lists.length).toBeGreaterThan(0);
    expect(el.textContent).toContain('Filtrado con WHERE');
    expect(el.querySelectorAll('.module-row').length).toBeGreaterThan(0);
    // El siguiente capítulo aparece abierto; los demás se abren con «Ver los N temas».
    expect(el.querySelectorAll('details.module-topics[open]').length).toBe(1);
  });
});
