import { Injectable, signal } from '@angular/core';
import { readMigratedStorage } from '../brand-storage';

const STORAGE_KEY = 'farolab-book-mode';
const LEGACY_STORAGE_KEYS = ['imperial-book-book-mode', 'academia-floci-book-mode'];

/**
 * Modo de lectura del capítulo. Encendido, cada tema se lee como una página
 * de libro (portada, temas y cierre); apagado, el capítulo completo queda
 * visible en una sola columna. La preferencia se recuerda entre visitas.
 */
@Injectable({ providedIn: 'root' })
export class BookModeService {
  readonly enabled = signal<boolean>(this.loadInitial());

  setEnabled(value: boolean): void {
    this.enabled.set(value);
    try {
      localStorage.setItem(STORAGE_KEY, value ? 'on' : 'off');
    } catch {
      // localStorage no disponible: la preferencia dura solo esta visita.
    }
  }

  toggle(): void {
    this.setEnabled(!this.enabled());
  }

  private loadInitial(): boolean {
    try {
      const saved = readMigratedStorage(STORAGE_KEY, LEGACY_STORAGE_KEYS);
      if (saved === 'on') return true;
      if (saved === 'off') return false;
    } catch {
      // localStorage no disponible: lectura continua lineal por defecto.
    }
    return false;
  }
}
