export type Appearance = 'standard' | 'expressive' | 'compact';

export function applyAppearance(document: Document, appearance: Appearance): void {
  const root = document.documentElement;
  if (appearance === 'expressive') root.setAttribute('data-design', 'expressive');
  else root.removeAttribute('data-design');
  if (appearance === 'compact') root.setAttribute('data-density', 'compact');
  else root.removeAttribute('data-density');
}

export type ColorScheme = 'system' | 'light' | 'dark';

export function applyColorScheme(document: Document, scheme: ColorScheme): void {
  const root = document.documentElement;
  if (scheme === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', scheme);
}

/** Optional visual treatment; never changes the meaning of an interaction. */
export function applyEnergy(document: Document, enabled: boolean): void {
  if (enabled) document.documentElement.setAttribute('data-energy', 'on');
  else document.documentElement.removeAttribute('data-energy');
}
