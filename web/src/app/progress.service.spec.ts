import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ProgressService } from './progress.service';

describe('ProgressService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('stores module, exercise and quiz completion without duplicate entries', () => {
    const service = TestBed.inject(ProgressService);

    service.toggleModuleComplete('java', 0);
    service.completeExercise('java', 0, 'variables-1');
    service.completeExercise('java', 0, 'variables-1');
    expect(service.isModuleComplete('java', 0)).toBe(true);
    expect(service.isExerciseComplete('java', 0, 'variables-1')).toBe(true);
    expect(service.trackProgress('java').completedExercises).toEqual(['0:variables-1']);
    expect(service.percentComplete('java', 15)).toBe(7);
  });

  it('unmarks a module when toggled twice', () => {
    const service = TestBed.inject(ProgressService);

    service.toggleModuleComplete('java', 3);
    expect(service.isModuleComplete('java', 3)).toBe(true);

    service.toggleModuleComplete('java', 3);
    expect(service.isModuleComplete('java', 3)).toBe(false);
    expect(service.trackProgress('java').completedModules).toEqual([]);
  });

  it('exports and restores a versioned progress backup', () => {
    const service = TestBed.inject(ProgressService);
    service.toggleModuleComplete('java', 2);
    service.completeExercise('java', 2, 'fetch-lazy');
    const backup = service.exportProgress();

    localStorage.clear();
    const restored = new ProgressService();
    restored.importProgress(backup);

    expect(restored.isModuleComplete('java', 2)).toBe(true);
    expect(restored.isExerciseComplete('java', 2, 'fetch-lazy')).toBe(true);
    expect(JSON.parse(localStorage.getItem('farolab-progress-v2') ?? '{}').java.completedModules).toEqual([2]);
  });

  it('migrates saved progress to the FaroLab storage key', () => {
    localStorage.setItem('academia-progress-v2', JSON.stringify({
      java: { completedModules: [1], completedExercises: [], completedTopics: [] },
    }));

    const service = TestBed.inject(ProgressService);

    expect(service.isModuleComplete('java', 1)).toBe(true);
    expect(JSON.parse(localStorage.getItem('farolab-progress-v2') ?? '{}').java.completedModules).toEqual([1]);
  });

  it('rejects an invalid backup without changing current progress', () => {
    const service = TestBed.inject(ProgressService);
    service.toggleModuleComplete('java', 1);

    expect(() => service.importProgress('not json')).toThrowError('El archivo no contiene JSON válido.');
    expect(() => service.importProgress(JSON.stringify({
      format: 'academia-floci-progress',
      version: 1,
      exportedAt: new Date().toISOString(),
      tracks: { java: { completedModules: ['invalid'], completedExercises: [] } },
    }))).toThrowError('La copia contiene progreso inválido para la ruta "java".');
    expect(service.isModuleComplete('java', 1)).toBe(true);
  });

  it('exports the FaroLab backup format and still accepts earlier formats', () => {
    const service = TestBed.inject(ProgressService);
    expect(JSON.parse(service.exportProgress()).format).toBe('farolab-progress');

    for (const format of ['imperial-book-progress', 'academia-floci-progress']) {
      service.importProgress(JSON.stringify({
        format,
        version: 1,
        exportedAt: new Date().toISOString(),
        tracks: { java: { completedModules: [0], completedExercises: [] } },
      }));
      expect(service.isModuleComplete('java', 0)).toBe(true);
    }
  });

  it('rejects backups larger than 1 MB', () => {
    const service = TestBed.inject(ProgressService);
    const backup = JSON.stringify({
      format: 'academia-floci-progress',
      version: 1,
      exportedAt: new Date().toISOString(),
      tracks: {},
      padding: 'x'.repeat(1_000_000),
    });

    expect(() => service.importProgress(backup)).toThrowError('El archivo supera el tamaño máximo de 1 MB.');
  });

  it('tracks topic reading per module and keeps it when other progress changes', () => {
    const service = TestBed.inject(ProgressService);

    service.toggleTopicComplete('angular', 0, 'tema-1-objetivo');
    expect(service.isTopicComplete('angular', 0, 'tema-1-objetivo')).toBe(true);
    expect(service.isTopicComplete('angular', 1, 'tema-1-objetivo')).toBe(false);

    service.toggleModuleComplete('angular', 0);
    service.completeExercise('angular', 0, 'componente-1');
    expect(service.isTopicComplete('angular', 0, 'tema-1-objetivo')).toBe(true);

    service.toggleTopicComplete('angular', 0, 'tema-1-objetivo');
    expect(service.isTopicComplete('angular', 0, 'tema-1-objetivo')).toBe(false);
    expect(service.trackProgress('angular').completedTopics).toEqual([]);
    expect(service.trackProgress('angular').completedModules).toEqual([0]);
  });

  it('roundtrips topic reading in a backup and accepts backups without that field', () => {
    const service = TestBed.inject(ProgressService);
    service.toggleTopicComplete('java', 4, 'clases-y-objetos');
    const backup = service.exportProgress();

    localStorage.clear();
    const restored = new ProgressService();
    restored.importProgress(backup);
    expect(restored.isTopicComplete('java', 4, 'clases-y-objetos')).toBe(true);

    restored.importProgress(JSON.stringify({
      format: 'academia-floci-progress',
      version: 1,
      exportedAt: new Date().toISOString(),
      tracks: { java: { completedModules: [], completedExercises: [] } },
    }));
    expect(restored.trackProgress('java').completedTopics).toEqual([]);
  });

  it('rejects invalid topic keys in a backup without changing current progress', () => {
    const service = TestBed.inject(ProgressService);
    service.toggleTopicComplete('java', 1, 'tema-2');

    const invalidBackup = (completedTopics: unknown) => JSON.stringify({
      format: 'academia-floci-progress',
      version: 1,
      exportedAt: new Date().toISOString(),
      tracks: { java: { completedModules: [], completedExercises: [], completedTopics } },
    });

    expect(() => service.importProgress(invalidBackup(['sin-modulo'])))
      .toThrowError('La copia contiene progreso inválido para la ruta "java".');
    expect(() => service.importProgress(invalidBackup(['99:tema'])))
      .toThrowError('La copia contiene progreso inválido para la ruta "java".');
    expect(() => service.importProgress(invalidBackup('tema-2')))
      .toThrowError('La copia contiene progreso inválido para la ruta "java".');
    expect(service.isTopicComplete('java', 1, 'tema-2')).toBe(true);
  });

  it('keeps in-memory progress and surfaces a clear error on import if localStorage throws', () => {
    const service = TestBed.inject(ProgressService);
    const setItemSpy = vi.spyOn(Object.getPrototypeOf(localStorage), 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    try {
      expect(() => service.toggleModuleComplete('java', 0)).not.toThrow();
      expect(service.isModuleComplete('java', 0)).toBe(true);

      const backup = service.exportProgress();
      expect(() => service.importProgress(backup))
        .toThrowError('No hay espacio disponible en el navegador para guardar la copia.');
    } finally {
      setItemSpy.mockRestore();
    }
  });

  it('migrates backups exported before v5 renumbering (e.g. devops, spring-microservices)', () => {
    const service = TestBed.inject(ProgressService);
    const legacyBackup = JSON.stringify({
      format: 'academia-floci-progress',
      version: 1,
      renumberingVersion: 4,
      exportedAt: new Date().toISOString(),
      tracks: {
        devops: { completedModules: [0], completedExercises: ['0:ejercicio-1'] },
        'spring-microservices': { completedModules: [0, 1], completedExercises: [] },
      },
    });

    service.importProgress(legacyBackup);
    expect(service.isModuleComplete('linux', 0)).toBe(true);
    expect(service.isExerciseComplete('linux', 0, 'ejercicio-1')).toBe(true);
    expect(service.isModuleComplete('spring-microservices', 0)).toBe(true);
  });

  it('tracks study activity streak and review queue for failed exercises', () => {
    const service = TestBed.inject(ProgressService);
    expect(service.currentStreak()).toBe(0);
    expect(service.activityDays(56).length).toBe(56);

    service.recordFailedExercise('sql', 0, 'ejercicio-1', 'SQL · M0 (Ejercicio 1)');
    expect(service.pendingReviews().length).toBe(1);

    service.completeExercise('sql', 0, 'ejercicio-1');
    expect(service.pendingReviews().length).toBe(0);
    expect(service.currentStreak()).toBe(1);
    expect(service.totalCompletedExercises()).toBe(1);
  });
});
