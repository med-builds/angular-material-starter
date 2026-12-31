import { applyAppearance, applyColorScheme } from './appearance';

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
  it('applies an explicit color scheme and removes it when returning to the system', () => {
    const doc = document.implementation.createHTMLDocument();
    const root = doc.documentElement;
    root.dataset['preset'] = 'content';
    root.dataset['design'] = 'expressive';
    applyColorScheme(doc, 'dark');
    expect(root.dataset['theme']).toBe('dark');
    applyColorScheme(doc, 'light');
    expect(root.dataset['theme']).toBe('light');
    applyColorScheme(doc, 'system');
    expect(root.hasAttribute('data-theme')).toBe(false);
    expect(root.dataset['preset']).toBe('content');
    expect(root.dataset['design']).toBe('expressive');
  });
});
