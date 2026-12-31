import { Service, signal } from '@angular/core';
import type { Project, ProjectDraft } from '../models/project';

const initialProjects: readonly Project[] = [
  {
    id: 1,
    name: 'Website refresh',
    description: 'Update the landing page and review the responsive layout.',
    status: 'active',
  },
  {
    id: 2,
    name: 'API integration',
    description: 'Connect the frontend to the projects endpoint.',
    status: 'planned',
  },
  {
    id: 3,
    name: 'Accessibility review',
    description: 'Check keyboard navigation, focus and color contrast.',
    status: 'done',
  },
];

@Service()
export class ProjectsStore {
  private readonly state = signal<readonly Project[]>(initialProjects);
  private nextId = initialProjects.reduce((max, project) => Math.max(max, project.id), 0) + 1;

  readonly projects = this.state.asReadonly();

  create(draft: ProjectDraft): void {
    const project = { ...draft, id: this.nextId++ };
    this.state.update((projects) => [project, ...projects]);
  }

  update(id: number, draft: ProjectDraft): void {
    this.state.update((projects) =>
      projects.map((project) => (project.id === id ? { ...draft, id } : project)),
    );
  }

  remove(id: number): void {
    this.state.update((projects) => projects.filter((project) => project.id !== id));
  }
}
