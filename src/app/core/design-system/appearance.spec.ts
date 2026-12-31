import { applyAppearance } from './appearance';

describe('appearance presets', () => {
  it('switches appearance without changing theme, language or unrelated root settings', () => {
    const doc = document.implementation.createHTMLDocument();
    const root = doc.documentElement;
    root.setAttribute('lang', 'fr');
    root.setAttribute('data-theme', 'dark');
    applyAppearance(doc, 'expressive');
    expect(root.dataset['design']).toBe('expressive');
    expect(root.hasAttribute('data-density')).toBe(false);
    applyAppearance(doc, 'compact');
    expect(root.hasAttribute('data-design')).toBe(false);
    expect(root.dataset['density']).toBe('compact');
    applyAppearance(doc, 'standard');
    expect(root.hasAttribute('data-design')).toBe(false);
    expect(root.hasAttribute('data-density')).toBe(false);
    expect(root.getAttribute('lang')).toBe('fr');
    expect(root.dataset['theme']).toBe('dark');
  });
});
