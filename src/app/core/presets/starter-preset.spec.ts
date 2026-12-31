import { applyStarterPreset } from './starter-preset';

describe('starter application identity', () => {
  it('changes only the application preset, not independent appearance and OS preference markers', () => {
    const doc = document.implementation.createHTMLDocument();
    doc.documentElement.dataset['design'] = 'expressive';
    doc.documentElement.dataset['theme'] = 'dark';
    applyStarterPreset(doc, 'business');
    expect(doc.documentElement.dataset['preset']).toBe('business');
    expect(doc.documentElement.dataset['design']).toBe('expressive');
    expect(doc.documentElement.dataset['theme']).toBe('dark');
    applyStarterPreset(doc, 'essential');
    expect(doc.documentElement.dataset['preset']).toBe('essential');
  });
});
