import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { CurriculumLibraryService } from './curriculum-library.service';

describe('CurriculumLibraryService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    TestBed.configureTestingModule({});
  });

  it('carga y valida el catálogo y un stack del temario', async () => {
    const catalogJson = {
      schemaVersion: 1,
      summary: {
        currentTopics: 1,
        currentTopicsWithExactBookEvidence: 0,
        bookCandidates: 0,
        courseCandidates: 0,
        courses: 0,
        provisionalTopics: 1,
        booksRequiringOcr: 0,
      },
      stacks: [
        {
          id: 'java',
          asset: 'content/curriculum-stacks/java.json',
          hasCurrentTrack: true,
          currentTopicCount: 1,
          exactBookEvidenceTopicCount: 0,
          bookCandidateCount: 0,
          courseCandidateCount: 0,
          topicCount: 1,
          moduleCount: 1,
          bookCount: 0,
          courseCount: 0,
          booksRequiringOcr: 0,
          modules: [{ id: '0', kind: 'current', title: null, topicCount: 1 }],
        },
      ],
    };

    const stackJson = {
      schemaVersion: 1,
      stackId: 'java',
      modules: [
        {
          id: '0',
          kind: 'current',
          title: null,
          topicCount: 1,
          topics: [
            {
              title: 'JVM y bytecode',
              status: 'actual',
              current: { module: '0', order: 1, fragment: 'tema-1-jvm-y-bytecode' },
              sources: [],
              courseSources: [],
            },
          ],
        },
      ],
      books: [],
      courses: [],
      booksRequiringOcr: [],
    };

    vi.spyOn(globalThis, 'fetch').mockImplementation(input => {
      const url = String(input);
      if (url.includes('curriculum-catalog.json')) {
        return Promise.resolve(new Response(JSON.stringify(catalogJson), { status: 200 }));
      }
      if (url.includes('curriculum-stacks/java.json')) {
        return Promise.resolve(new Response(JSON.stringify(stackJson), { status: 200 }));
      }
      return Promise.resolve(new Response('not found', { status: 404 }));
    });

    const service = TestBed.inject(CurriculumLibraryService);
    await service.loadCatalog();
    expect(service.totalTopics()).toBe(1);
    expect(service.catalogError()).toBeNull();

    await service.loadStack('java');
    expect(service.stack('java')?.modules[0]?.topics[0]?.title).toBe('JVM y bytecode');

    await service.loadStack('inexistente');
    expect(service.stackErrors()['inexistente']).toContain('no existe');
  });

  it('expone error cuando el catálogo responde con formato inválido o fallo HTTP', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('fail', { status: 500 }));
    const service = TestBed.inject(CurriculumLibraryService);
    await service.loadCatalog();
    expect(service.catalogError()).toContain('500');
  });
});
