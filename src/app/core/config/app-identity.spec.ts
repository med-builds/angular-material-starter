import {
  appIdentity,
  applyAppIdentity,
  brandName,
  pageTitle,
  previewPreferencesKey,
} from './app-identity';

describe('Application identity', () => {
  it('uses the short name when supplied and the full name otherwise', () => {
    expect(brandName()).toBe(appIdentity.shortName || appIdentity.name);
    const identity = { ...appIdentity, name: 'Acme Workspace', shortName: undefined };
    expect(brandName(identity)).toBe('Acme Workspace');
    expect(pageTitle('Projects', identity)).toBe('Projects | Acme Workspace');
    expect(previewPreferencesKey).toBe(`${appIdentity.id}:preview:v1`);
  });

  it('updates initial metadata, replaces the existing favicon and avoids duplicate links', () => {
    const doc = document.implementation.createHTMLDocument('Old application');
    const oldIcon = doc.createElement('link');
    oldIcon.rel = 'icon';
    oldIcon.type = 'image/x-icon';
    oldIcon.href = 'old.ico';
    doc.head.append(oldIcon);
    const identity = { ...appIdentity, name: 'Acme Workspace', faviconUrl: 'brand.svg' };

    applyAppIdentity(doc, identity);
    applyAppIdentity(doc, identity);
    expect(doc.title).toBe('Acme Workspace');
    expect(doc.head.querySelectorAll('link[rel="icon"]')).toHaveLength(1);
    expect(oldIcon.getAttribute('href')).toBe('brand.svg');
    expect(oldIcon.hasAttribute('type')).toBe(false);
  });

  it('creates a favicon if the index has none', () => {
    const doc = document.implementation.createHTMLDocument();
    applyAppIdentity(doc);
    expect(doc.title).toBe(appIdentity.name);
    expect(doc.head.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe(
      appIdentity.faviconUrl,
    );
  });
});
