export const projectStatuses = [
  { value: 'planned', label: 'Planned' },
  { value: 'active', label: 'In progress' },
  { value: 'done', label: 'Completed' },
] as const;

export type ProjectStatus = (typeof projectStatuses)[number]['value'];

export interface ProjectDraft {
  name: string;
  description: string;
  status: ProjectStatus;
}

export interface Project extends ProjectDraft {
  id: number;
}
