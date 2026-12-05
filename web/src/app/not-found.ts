import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArrowLeft, BookOpen, LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, LucideAngularModule],
  template: `
    <main id="main-content" class="not-found-wrap">
      <section class="not-found-card" aria-labelledby="not-found-title">
        <span class="not-found-badge"><lucide-icon [img]="icons.BookOpen" /> 404 · Fuera de ruta</span>
        <h1 id="not-found-title">Esta página no existe</h1>
        <p>La dirección que abriste no corresponde a ningún curso, módulo ni tema de la biblioteca.</p>
        <div class="not-found-actions">
          <a class="btn-primary" routerLink="/"><lucide-icon [img]="icons.ArrowLeft" /> Volver al catálogo</a>
          <a class="btn-secondary" routerLink="/temario">Explorar el temario</a>
        </div>
      </section>
    </main>
  `,
  styles: [`
    :host {
      display: grid;
      min-height: 100vh;
      place-items: center;
      padding: 24px;
      color: var(--text);
    }
    .not-found-wrap { width: min(560px, 100%); }
    .not-found-card {
      padding: clamp(32px, 5vw, 52px);
      border: 1px solid var(--border);
      border-radius: 22px;
      background: var(--bg-elevated);
      box-shadow: var(--shadow-lg);
      text-align: center;
    }
    .not-found-badge {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 6px 14px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent);
      font: 700 12px/1 var(--font-mono);
    }
    .not-found-badge lucide-icon { width: 14px; height: 14px; display: inline-grid; }
    h1 {
      margin: 18px 0 12px;
      font: 700 clamp(30px, 4.5vw, 42px)/1.1 var(--font-display);
    }
    p {
      margin: 0 auto 28px;
      max-width: 40ch;
      color: var(--text-secondary);
      font-size: 15.5px;
      line-height: 1.65;
    }
    .not-found-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
    .btn-primary, .btn-secondary {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-height: 44px;
      padding: 0 20px;
      border-radius: 12px;
      font: 600 13.5px/1 var(--font-sans);
      text-decoration: none;
      transition: all var(--transition);
    }
    .btn-primary { background: var(--accent); color: var(--accent-contrast); border: 1px solid var(--accent); }
    .btn-primary:hover { background: var(--accent-hover); border-color: var(--accent-hover); box-shadow: var(--glow); }
    .btn-secondary { background: var(--bg-subtle); color: var(--text); border: 1px solid var(--border); }
    .btn-secondary:hover { border-color: var(--accent); color: var(--accent); }
    lucide-icon { width: 15px; height: 15px; display: inline-grid; }
  `],
})
export class NotFoundComponent {
  readonly icons = { ArrowLeft, BookOpen };
}
