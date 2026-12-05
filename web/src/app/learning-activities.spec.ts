import { TRACK_PROJECTS } from './learning-activities';

describe('Learning activities', () => {
  it('defines one complete project for all 28 tracks', () => {
    expect(TRACK_PROJECTS).toHaveLength(28);
    expect(new Set(TRACK_PROJECTS.map(project => project.trackId)).size).toBe(28);
    TRACK_PROJECTS.forEach(project => {
      expect(project.milestones).toHaveLength(4);
      expect(project.verification).toHaveLength(4);
      expect(project.deliverable.length).toBeGreaterThan(40);
    });
  });
});
