import { Injectable, signal } from '@angular/core';
import { TRACKS } from './course-data';
import { applyRenumberings, latestRenumberingVersion, RENUMBERING_VERSION_KEY } from './module-renumbering';

export interface TrackProgress {
  completedModules: number[];
  completedExercises: string[];
  completedTopics: string[];
}

export interface ReviewItem {
  trackId: string;
  moduleId: number;
  exerciseId: string;
  label: string;
  recordedAt: string;
}

export interface ActivityDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3;
}

type ProgressState = Record<string, TrackProgress>;

const EMPTY_TRACK_PROGRESS: TrackProgress = {
  completedModules: [],
  completedExercises: [],
  completedTopics: [],
};
const STORAGE_KEY = 'academia-progress-v2';
const ACTIVITY_KEY = 'academia-activity-v1';
const REVIEW_KEY = 'academia-review-v1';
const LEGACY_CLOUD_KEY = 'cloud-local-academy-progress';
const BACKUP_FORMAT = 'imperial-book-progress';
/** Formato de las copias exportadas antes del cambio de nombre: se siguen aceptando. */
const LEGACY_BACKUP_FORMAT = 'academia-floci-progress';
const BACKUP_VERSION = 1;
const MAX_BACKUP_BYTES = 1_000_000;

@Injectable({ providedIn: 'root' })
export class ProgressService {
  private state = signal<ProgressState>(this.loadInitialState());
  private activity = signal<Record<string, number>>(this.loadActivity());
  private reviews = signal<ReviewItem[]>(this.loadReviews());

  private loadActivity(): Record<string, number> {
    try {
      const raw = localStorage.getItem(ACTIVITY_KEY);
      if (raw) return JSON.parse(raw) as Record<string, number>;
    } catch { /* ignore */ }
    return {};
  }

  private loadReviews(): ReviewItem[] {
    try {
      const raw = localStorage.getItem(REVIEW_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as ReviewItem[];
      }
    } catch { /* ignore */ }
    return [];
  }

  private todayKey(offsetDays = 0): string {
    const d = new Date();
    d.setDate(d.getDate() - offsetDays);
    return d.toISOString().slice(0, 10);
  }

  private bumpActivity(): void {
    const key = this.todayKey(0);
    this.activity.update(map => {
      const next = { ...map, [key]: (map[key] ?? 0) + 1 };
      this.safeWriteStorage(ACTIVITY_KEY, JSON.stringify(next));
      return next;
    });
  }

  private loadInitialState(): ProgressState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return this.applyPendingRenumberings(JSON.parse(raw) as ProgressState);
    } catch {
      // localStorage corrupto: se ignora y se continúa con estado vacío
    }
    return this.migrateLegacyCloudProgress();
  }

  private safeWriteStorage(key: string, value: string): boolean {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  /** Traduce el progreso si algún curso renumeró módulos desde la última visita (specs/020). */
  private applyPendingRenumberings(state: ProgressState): ProgressState {
    const latest = latestRenumberingVersion();
    const applied = Number(localStorage.getItem(RENUMBERING_VERSION_KEY) ?? '0') || 0;
    if (applied >= latest) return state;
    const translated = applyRenumberings(state, applied);
    this.safeWriteStorage(STORAGE_KEY, JSON.stringify(translated));
    this.safeWriteStorage(RENUMBERING_VERSION_KEY, String(latest));
    return translated;
  }

  /** Migra una sola vez el progreso pre-existente (solo Cloud) al nuevo esquema multi-track. */
  private migrateLegacyCloudProgress(): ProgressState {
    try {
      const legacyRaw = localStorage.getItem(LEGACY_CLOUD_KEY);
      if (!legacyRaw) return {};
      const legacy = JSON.parse(legacyRaw) as Partial<TrackProgress>;
      const migrated: ProgressState = {
        cloud: {
          completedModules: legacy.completedModules ?? [],
          completedExercises: [],
          completedTopics: [],
        },
      };
      this.safeWriteStorage(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    } catch {
      return {};
    }
  }

  private persist(): void {
    this.safeWriteStorage(STORAGE_KEY, JSON.stringify(this.state()));
    // Lo que se guarda ya está en la numeración vigente.
    this.safeWriteStorage(RENUMBERING_VERSION_KEY, String(latestRenumberingVersion()));
  }

  exportProgress(): string {
    return JSON.stringify({
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      renumberingVersion: latestRenumberingVersion(),
      tracks: this.state(),
    }, null, 2);
  }

  importProgress(raw: string): void {
    if (new TextEncoder().encode(raw).length > MAX_BACKUP_BYTES) {
      throw new Error('El archivo supera el tamaño máximo de 1 MB.');
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error('El archivo no contiene JSON válido.');
    }

    const fromVersion = Number((parsed as { renumberingVersion?: unknown }).renumberingVersion ?? 0) || 0;
    const rawProgress = this.validateRawBackupStructure(parsed);
    const migrated = applyRenumberings(rawProgress, fromVersion);
    const progress = this.validateMigratedTracks(migrated);
    if (!this.safeWriteStorage(STORAGE_KEY, JSON.stringify(progress))) {
      throw new Error('No hay espacio disponible en el navegador para guardar la copia.');
    }
    this.safeWriteStorage(RENUMBERING_VERSION_KEY, String(latestRenumberingVersion()));
    this.state.set(progress);
  }

  /** Clave `módulo:identificador` usada por ejercicios y temas completados. */
  private isValidTopicKey(key: unknown, totalModules: number): boolean {
    if (typeof key !== 'string') return false;
    const match = /^(\d+):.{1,200}$/.exec(key);
    return !!match && Number.isSafeInteger(Number(match[1])) && Number(match[1]) < totalModules;
  }

  private validateRawBackupStructure(value: unknown): ProgressState {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('La copia no tiene un formato reconocido.');
    }
    const backup = value as Record<string, unknown>;
    if (
      (backup['format'] !== BACKUP_FORMAT && backup['format'] !== LEGACY_BACKUP_FORMAT) ||
      backup['version'] !== BACKUP_VERSION ||
      typeof backup['exportedAt'] !== 'string' ||
      Number.isNaN(Date.parse(backup['exportedAt'])) ||
      !backup['tracks'] ||
      typeof backup['tracks'] !== 'object' ||
      Array.isArray(backup['tracks'])
    ) {
      throw new Error('La copia no tiene un formato o versión compatibles.');
    }

    const tracks: ProgressState = {};
    const entries = Object.entries(backup['tracks']);
    if (entries.length > 100) {
      throw new Error('La copia contiene demasiadas rutas.');
    }
    for (const [trackId, progress] of entries) {
      if (!progress || typeof progress !== 'object' || Array.isArray(progress)) {
        throw new Error('La copia contiene datos de ruta inválidos.');
      }
      const track = progress as Record<string, unknown>;
      const modules = track['completedModules'];
      const exercises = track['completedExercises'];
      // Las copias v1 anteriores al seguimiento por tema no traen este campo.
      const topics = track['completedTopics'] ?? [];
      if (
        !Array.isArray(modules) ||
        modules.length > 1000 ||
        !modules.every(id => Number.isSafeInteger(id) && id >= 0) ||
        new Set(modules).size !== modules.length ||
        !Array.isArray(exercises) ||
        exercises.length > 10_000 ||
        !exercises.every(key => typeof key === 'string' && /^\d+:.{1,200}$/.test(key)) ||
        new Set(exercises).size !== exercises.length ||
        !Array.isArray(topics) ||
        topics.length > 10_000 ||
        !topics.every(key => typeof key === 'string' && /^\d+:.{1,200}$/.test(key)) ||
        new Set(topics).size !== topics.length
      ) {
        throw new Error(`La copia contiene progreso inválido para la ruta "${trackId}".`);
      }
      tracks[trackId] = {
        completedModules: modules,
        completedExercises: exercises,
        completedTopics: topics,
      };
    }
    return tracks;
  }

  private validateMigratedTracks(state: ProgressState): ProgressState {
    const tracks: ProgressState = {};
    const modulesByTrack = new Map(TRACKS.map(track => [track.id, track.modules.length]));
    for (const [trackId, progress] of Object.entries(state)) {
      // Módulos retirados durante una reestructuración (ej. __retirados_v5__) y shells vacíos tras migrar se descartan.
      if (trackId.startsWith('__retirados')) continue;
      const totalModules = modulesByTrack.get(trackId);
      const isEmpty = progress.completedModules.length === 0
        && progress.completedExercises.length === 0
        && progress.completedTopics.length === 0;
      if (!totalModules) {
        if (isEmpty) continue;
        throw new Error('La copia contiene datos de ruta inválidos.');
      }
      if (
        progress.completedModules.length > totalModules ||
        !progress.completedModules.every(id => Number.isSafeInteger(id) && id >= 0 && id < totalModules) ||
        !progress.completedExercises.every(key => this.isValidTopicKey(key, totalModules)) ||
        !progress.completedTopics.every(key => this.isValidTopicKey(key, totalModules))
      ) {
        throw new Error(`La copia contiene progreso inválido para la ruta "${trackId}".`);
      }
      tracks[trackId] = progress;
    }
    return tracks;
  }

  trackProgress(trackId: string): TrackProgress {
    return { ...EMPTY_TRACK_PROGRESS, ...(this.state()[trackId] ?? {}) };
  }

  isModuleComplete(trackId: string, moduleId: number): boolean {
    return this.trackProgress(trackId).completedModules.includes(moduleId);
  }

  percentComplete(trackId: string, totalModules: number): number {
    if (!totalModules) return 0;
    return Math.round((this.trackProgress(trackId).completedModules.length / totalModules) * 100);
  }

  toggleModuleComplete(trackId: string, moduleId: number): void {
    const current = this.trackProgress(trackId);
    const adding = !current.completedModules.includes(moduleId);
    const completedModules = adding
      ? [...current.completedModules, moduleId]
      : current.completedModules.filter(id => id !== moduleId);
    this.state.update(s => ({ ...s, [trackId]: { ...current, completedModules } }));
    if (adding) this.bumpActivity();
    this.persist();
  }

  isExerciseComplete(trackId: string, moduleId: number, exerciseId: string): boolean {
    return this.trackProgress(trackId).completedExercises.includes(`${moduleId}:${exerciseId}`);
  }

  completeExercise(trackId: string, moduleId: number, exerciseId: string): void {
    const current = this.trackProgress(trackId);
    const key = `${moduleId}:${exerciseId}`;
    this.dismissReview(trackId, moduleId, exerciseId);
    if (current.completedExercises.includes(key)) return;
    this.state.update(state => ({
      ...state,
      [trackId]: { ...current, completedExercises: [...current.completedExercises, key] },
    }));
    this.bumpActivity();
    this.persist();
  }

  isTopicComplete(trackId: string, moduleId: number, topicKey: string): boolean {
    return this.trackProgress(trackId).completedTopics.includes(`${moduleId}:${topicKey}`);
  }

  toggleTopicComplete(trackId: string, moduleId: number, topicKey: string): void {
    const current = this.trackProgress(trackId);
    const key = `${moduleId}:${topicKey}`;
    const adding = !current.completedTopics.includes(key);
    const completedTopics = adding
      ? [...current.completedTopics, key]
      : current.completedTopics.filter(item => item !== key);
    this.state.update(state => ({ ...state, [trackId]: { ...current, completedTopics } }));
    if (adding) this.bumpActivity();
    this.persist();
  }

  recordFailedExercise(trackId: string, moduleId: number, exerciseId: string, label: string): void {
    this.reviews.update(list => {
      const filtered = list.filter(
        item => !(item.trackId === trackId && item.moduleId === moduleId && item.exerciseId === exerciseId),
      );
      const next = [{ trackId, moduleId, exerciseId, label, recordedAt: new Date().toISOString() }, ...filtered].slice(0, 12);
      this.safeWriteStorage(REVIEW_KEY, JSON.stringify(next));
      return next;
    });
  }

  dismissReview(trackId: string, moduleId: number, exerciseId: string): void {
    this.reviews.update(list => {
      const next = list.filter(
        item => !(item.trackId === trackId && item.moduleId === moduleId && item.exerciseId === exerciseId),
      );
      if (next.length !== list.length) this.safeWriteStorage(REVIEW_KEY, JSON.stringify(next));
      return next;
    });
  }

  pendingReviews(): ReviewItem[] {
    return this.reviews();
  }

  activityDays(days = 56): ActivityDay[] {
    const map = this.activity();
    const result: ActivityDay[] = [];
    for (let i = days - 1; i >= 0; i -= 1) {
      const date = this.todayKey(i);
      const count = map[date] ?? 0;
      const level: 0 | 1 | 2 | 3 = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : 3;
      result.push({ date, count, level });
    }
    return result;
  }

  currentStreak(): number {
    const map = this.activity();
    let streak = 0;
    const startOffset = (map[this.todayKey(0)] ?? 0) > 0 ? 0 : 1;
    for (let i = startOffset; i < 365; i += 1) {
      if ((map[this.todayKey(i)] ?? 0) > 0) streak += 1;
      else break;
    }
    return streak;
  }

  totalCompletedTopics(): number {
    return Object.values(this.state()).reduce((sum, item) => sum + (item.completedTopics?.length ?? 0), 0);
  }

  totalCompletedExercises(): number {
    return Object.values(this.state()).reduce((sum, item) => sum + (item.completedExercises?.length ?? 0), 0);
  }

  /**
   * Primer módulo pendiente. Con la lista de ids del track se respeta su orden de estudio, que puede no
   * coincidir con la numeración (Control 1 estudia Bode, módulo 20, antes que el módulo 19).
   */
  nextPendingModuleId(trackId: string, modules: number | number[]): number {
    const ids = Array.isArray(modules) ? modules : Array.from({ length: modules }, (_, id) => id);
    const completed = this.trackProgress(trackId).completedModules;
    return ids.find(id => !completed.includes(id)) ?? ids[ids.length - 1] ?? 0;
  }
}
