import { CommonModule } from '@angular/common';
import { Component, Input, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { CourseModule, findTrack } from '../course-data';
import { courseLevelLabel } from '../course-module.model';
import { ProgressService } from '../progress.service';
import { IndexedTopic, TopicIndexService } from '../topic-index.service';
import { TopicTitle, plainTitle } from '../topic-title';

interface LevelGroup {
  level: CourseModule['level'];
  modules: CourseModule[];
}

export type ModuleStatus = 'done' | 'current' | 'pending';
export type StackFilter = 'all' | 'spring' | 'node';

const LEVEL_ORDER: CourseModule['level'][] = ['Fundamentos', 'Aplicación', 'Integración', 'Experto'];

@Component({
  selector: 'app-lesson-index',
  imports: [CommonModule, RouterLink, RouterLinkActive, TopicTitle],
  templateUrl: './lesson-index.html',
  styleUrl: './lesson-index.scss',
})
export class LessonIndexComponent {
  @Input({ required: true }) trackId!: string;
  private readonly router = inject(Router);
  readonly topicIndex = inject(TopicIndexService);
  protected readonly plainTitle = plainTitle;
  readonly topicQuery = signal('');
  readonly stackFilter = signal<StackFilter>('all');
  readonly expandedModules = signal<Set<number>>(new Set());
  readonly collapsedModules = signal<Set<number>>(new Set());
  readonly allExpanded = signal(false);
  readonly hasDualStack = computed(() => {
    const modules = this.track()?.modules ?? [];
    return modules.some(m => m.title.startsWith('Ruta Spring')) && modules.some(m => m.title.startsWith('Ruta Node'));
  });
  readonly levelLabel = courseLevelLabel;

  readonly track = computed(() => findTrack(this.trackId));

  readonly groups = computed<LevelGroup[]>(() => {
    const modules = this.track()?.modules ?? [];
    return LEVEL_ORDER
      .map(level => ({ level, modules: modules.filter(m => m.level === level).sort((a, b) => a.id - b.id) }))
      .filter(group => group.modules.length > 0);
  });

  /** Módulo actualmente abierto, derivado de la URL (/curso/:trackId/:moduleId). */
  private readonly currentModuleId = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.extractModuleId(this.router.url)),
      startWith(this.extractModuleId(this.router.url)),
    ),
    { initialValue: this.extractModuleId(this.router.url) },
  );

  constructor(readonly progressService: ProgressService) {}

  topics(moduleId: number): IndexedTopic[] {
    const topics = this.topicIndex.topics(this.trackId, moduleId);
    const query = this.normalize(this.topicQuery());
    return query ? topics.filter(topic => this.normalize(topic.title).includes(query)) : topics;
  }

  moduleMatches(module: CourseModule): boolean {
    const filter = this.stackFilter();
    if (this.hasDualStack() && filter !== 'all') {
      const isSpring = module.title.startsWith('Ruta Spring');
      const isNode = module.title.startsWith('Ruta Node');
      if (filter === 'spring' && !isSpring) return false;
      if (filter === 'node' && !isNode) return false;
    }
    const query = this.normalize(this.topicQuery());
    if (!query) return true;
    return this.normalize(`${module.title} ${module.shortTitle}`).includes(query) || this.topics(module.id).length > 0;
  }

  setStackFilter(filter: StackFilter): void {
    this.stackFilter.set(filter);
  }

  stackLabel(module: CourseModule): 'Spring' | 'Node' | null {
    if (module.title.startsWith('Ruta Spring')) return 'Spring';
    if (module.title.startsWith('Ruta Node')) return 'Node';
    return null;
  }

  hasVisibleModules(group: LevelGroup): boolean {
    return group.modules.some(module => this.moduleMatches(module));
  }

  hasSearchMatches(): boolean {
    return this.groups().some(group => group.modules.some(module => this.moduleMatches(module)));
  }

  updateQuery(event: Event): void {
    this.topicQuery.set((event.target as HTMLInputElement).value);
  }

  private normalize(value: string): string {
    return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
  }

  private extractModuleId(url: string): number | null {
    const match = url.match(/\/curso\/[^/]+\/(\d+)/);
    return match ? Number(match[1]) : null;
  }

  isDone(moduleId: number): boolean {
    return this.progressService.isModuleComplete(this.trackId, moduleId);
  }

  status(moduleId: number): ModuleStatus {
    if (this.isDone(moduleId)) return 'done';
    if (this.currentModuleId() === moduleId) return 'current';
    return 'pending';
  }

  isModuleExpanded(moduleId: number): boolean {
    if (this.topicQuery().length > 0 || this.allExpanded()) return true;
    if (this.expandedModules().has(moduleId)) return true;
    return this.currentModuleId() === moduleId && !this.collapsedModules().has(moduleId);
  }

  toggleModuleTopics(event: Event, moduleId: number): void {
    event.preventDefault();
    event.stopPropagation();
    const expanded = this.isModuleExpanded(moduleId);
    const nextExpanded = new Set(this.expandedModules());
    const nextCollapsed = new Set(this.collapsedModules());
    if (expanded) {
      nextExpanded.delete(moduleId);
      if (this.currentModuleId() === moduleId) nextCollapsed.add(moduleId);
      this.allExpanded.set(false);
    } else {
      nextExpanded.add(moduleId);
      nextCollapsed.delete(moduleId);
    }
    this.expandedModules.set(nextExpanded);
    this.collapsedModules.set(nextCollapsed);
  }

  toggleAllTopics(): void {
    const next = !this.allExpanded();
    this.allExpanded.set(next);
    if (!next) {
      this.expandedModules.set(new Set());
      this.collapsedModules.set(new Set());
    }
  }
}
