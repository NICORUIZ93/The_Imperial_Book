import { Component, inject } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';
import { RouterOutlet } from '@angular/router';
import { CommandPaletteComponent } from './command-palette';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommandPaletteComponent],
  templateUrl: './app.html',
})
export class App {
  constructor() {
    // El service worker guarda el sitio para leer sin conexión. Cuando hay una
    // versión nueva publicada, se activa y se recarga una vez, para no seguir
    // mostrando el contenido viejo hasta la segunda visita.
    const sw = inject(SwUpdate, { optional: true });
    if (sw?.isEnabled) {
      sw.versionUpdates.subscribe(event => {
        if (event.type === 'VERSION_READY') void sw.activateUpdate().then(() => document.location.reload());
      });
      void sw.checkForUpdate().catch(() => undefined);
    }
  }

  skipToMain(event: Event): void {
    event.preventDefault();
    const main = document.getElementById('main-content');
    if (main) {
      main.focus({ preventScroll: false });
      main.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
