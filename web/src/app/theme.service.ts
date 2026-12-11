import { Injectable, signal } from '@angular/core';
import { readMigratedStorage } from './brand-storage';

export type Theme = 'light' | 'dark' | 'sepia';

/** Clave nueva desde el rediseño de dic. 2026: las preferencias anteriores eran de otra paleta y se ignoran. */
const STORAGE_KEY = 'farolab-theme-v3';
const LEGACY_STORAGE_KEYS = ['imperial-book-theme-v2'];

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
      const saved = readMigratedStorage(STORAGE_KEY, LEGACY_STORAGE_KEYS);
      if (saved === 'light' || saved === 'dark' || saved === 'sepia') return saved;
    } catch {
      // localStorage no disponible: se ignora
    }
    return 'light';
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
