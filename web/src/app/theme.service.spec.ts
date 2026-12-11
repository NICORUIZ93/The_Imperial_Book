import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('starts in light mode and toggles to dark, persisting the choice', () => {
    const service = TestBed.inject(ThemeService);

    expect(service.theme()).toBe('light');
    expect(service.isDark()).toBe(false);

    service.toggle();

    expect(service.isDark()).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('farolab-theme-v3')).toBe('dark');
  });

  it('ignores the preference saved with the old palette', () => {
    localStorage.setItem('imperial-book-theme', 'dark');
    expect(TestBed.inject(ThemeService).theme()).toBe('light');
  });

  it('migrates the saved theme to the FaroLab storage key', () => {
    localStorage.setItem('imperial-book-theme-v2', 'dark');

    const service = TestBed.inject(ThemeService);

    expect(service.isDark()).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('farolab-theme-v3')).toBe('dark');
  });
});
