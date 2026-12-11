import { BookModeService } from './book-mode.service';

const STORAGE_KEY = 'farolab-book-mode';

describe('BookModeService', () => {
  beforeEach(() => localStorage.clear());

  it('abre en lectura continua lineal con todos los módulos visibles cuando no hay preferencia guardada', () => {
    expect(new BookModeService().enabled()).toBe(false);
  });

  it('recuerda el modo continuo entre instancias', () => {
    const service = new BookModeService();
    service.setEnabled(false);

    expect(localStorage.getItem(STORAGE_KEY)).toBe('off');
    expect(new BookModeService().enabled()).toBe(false);
  });

  it('alterna y persiste el valor contrario', () => {
    const service = new BookModeService();
    service.setEnabled(false);
    service.toggle();

    expect(service.enabled()).toBe(true);
    expect(localStorage.getItem(STORAGE_KEY)).toBe('on');
  });

  it('ignora un valor guardado desconocido', () => {
    localStorage.setItem(STORAGE_KEY, 'quizá');

    expect(new BookModeService().enabled()).toBe(false);
  });

  it('migra la preferencia guardada con el nombre anterior', () => {
    localStorage.setItem('imperial-book-book-mode', 'on');

    expect(new BookModeService().enabled()).toBe(true);
    expect(localStorage.getItem(STORAGE_KEY)).toBe('on');
  });
});
