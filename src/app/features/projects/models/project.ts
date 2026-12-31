export const projectStatuses = [
  { value: 'planned', label: 'Planned', symbol: 'schedule' },
  { value: 'active', label: 'In progress', symbol: 'pending' },
  { value: 'done', label: 'Completed', symbol: 'check_circle' },
] as const;

export type ProjectStatus = (typeof projectStatuses)[number]['value'];

export const projectStatusDetails = Object.fromEntries(
  projectStatuses.map((status) => [status.value, status]),
) as Record<ProjectStatus, (typeof projectStatuses)[number]>;

export interface ProjectDraft {
  name: string;
  description: string;
  status: ProjectStatus;
}

export interface Project extends ProjectDraft {
  id: number;
}
