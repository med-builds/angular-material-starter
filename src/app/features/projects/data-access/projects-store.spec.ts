import { TestBed } from '@angular/core/testing';
import { ProjectsStore } from './projects-store';
import type { ProjectDraft } from '../models/project';

describe('ProjectsStore', () => {
  let store: ProjectsStore;
  const draft: ProjectDraft = { name: 'New project', description: 'Example', status: 'planned' };

  beforeEach(() => {
    store = TestBed.inject(ProjectsStore);
  });

  it('starts with explicitly local example projects', () => {
    expect(store.projects()).toHaveLength(3);
    expect(store.projects().map((project) => project.status)).toEqual([
      'active',
      'planned',
      'done',
    ]);
  });

  it('creates and updates a project without changing its identity', () => {
    store.create(draft);
    const project = store.projects()[0];
    expect(project).toEqual({ ...draft, id: 4 });
    store.update(project.id, { ...draft, status: 'done' });
    expect(store.projects()[0]).toEqual({ ...draft, id: 4, status: 'done' });
  });

  it('removes only the selected project and does not reuse identities', () => {
    store.create(draft);
    store.remove(4);
    expect(store.projects()).toHaveLength(3);
    store.create(draft);
    expect(store.projects()[0].id).toBe(5);
  });
});
