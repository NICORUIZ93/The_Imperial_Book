import { Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark' | 'sepia';

const STORAGE_KEY = 'imperial-book-theme';
/** Clave anterior: se sigue leyendo para no perder la preferencia guardada. */
const LEGACY_KEY = 'academia-floci-theme';

/**
 * Tema claro/oscuro/sepia compartido por toda la app (catálogo, course-shell,
 * lesson-viewer, command-palette). Persiste en localStorage y aplica el
 * atributo [data-theme] en <html>, que es lo que leen las variables CSS
 * definidas en src/styles.scss y src/styles/_tokens.scss.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>(this.loadInitial());

  constructor() {
    this.apply(this.theme());
  }

  private loadInitial(): Theme {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'sepia') return saved;
    } catch {
      // localStorage no disponible: se ignora
    }
    return 'dark';
  }

  private apply(theme: Theme): void {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }

  setTheme(next: Theme): void {
    this.theme.set(next);
    this.apply(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // localStorage no disponible: se ignora
    }
  }

  toggle(): void {
    this.setTheme(this.theme() === 'dark' ? 'light' : 'dark');
  }

  isDark(): boolean {
    return this.theme() === 'dark';
  }
}
