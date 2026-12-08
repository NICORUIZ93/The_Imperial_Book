import { LIBROS, urlLibro } from './libros';

describe('libros', () => {
  it('codifica la ruta y añade la página', () => {
    expect(urlLibro('zill-edo', 60)).toBe('/libros/Matem%C3%A1ticas/Ecuaciones%20diferenciales/Ecuaciones%20diferenciales%20con%20aplicaciones%20de%20modelado%20(9ed)%20-%20Zill.pdf#page=60');
    expect(urlLibro('no-existe', 3)).toBeNull();
  });
  it('todas las rutas son PDF dentro de la biblioteca', () => {
    for (const { ruta } of Object.values(LIBROS)) {
      expect(ruta.endsWith('.pdf')).toBe(true);
      expect(ruta.includes('..')).toBe(false);
    }
  });
});
