export type Appearance = 'standard' | 'expressive' | 'compact';

export function applyAppearance(document: Document, appearance: Appearance): void {
  const root = document.documentElement;
  if (appearance === 'expressive') root.setAttribute('data-design', 'expressive');
  else root.removeAttribute('data-design');
  if (appearance === 'compact') root.setAttribute('data-density', 'compact');
  else root.removeAttribute('data-density');
}
