import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { DateAdapter } from '@angular/material/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MAT_SNACK_BAR_DEFAULT_OPTIONS } from '@angular/material/snack-bar';
import { MAT_DIALOG_DEFAULT_OPTIONS } from '@angular/material/dialog';
import { MAT_PAGINATOR_DEFAULT_OPTIONS } from '@angular/material/paginator';
import { MAT_TOOLTIP_DEFAULT_OPTIONS } from '@angular/material/tooltip';
import { App } from './app';
import { routes } from './app.routes';
import { provideDesignSystem } from './core/design-system';

describe('Starter shell', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideDesignSystem()],
    }).compileComponents();
  });

  it('renders its overview and marks active navigation', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain('Overview');
    expect(element.querySelector('nav a[aria-current="page"]')?.textContent).toContain('Overview');
  });

  it('loads a feature route and marks the matching link', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/foundations');
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain('Foundations');
    expect(element.querySelector('nav a[aria-current="page"]')?.textContent).toContain(
      'Foundations',
    );
  });

  it('persists the selected appearance and restores it on the next shell', async () => {
    const key = 'starter-theme';
    const previous = localStorage.getItem(key);
    const previousTheme = document.documentElement.getAttribute('data-theme');
    try {
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      const select = fixture.nativeElement.querySelector(
        'select[aria-label="Appearance"]',
      ) as HTMLSelectElement;
      expect(select.options).toHaveLength(3);
      select.value = 'dark';
      select.dispatchEvent(new Event('change'));
      await fixture.whenStable();
      expect(localStorage.getItem(key)).toBe('dark');
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
      fixture.destroy();
      const restored = TestBed.createComponent(App);
      restored.detectChanges();
      const restoredSelect = restored.nativeElement.querySelector(
        'select[aria-label="Appearance"]',
      ) as HTMLSelectElement;
      expect(restoredSelect.value).toBe('dark');
      restoredSelect.value = 'system';
      restoredSelect.dispatchEvent(new Event('change'));
      await restored.whenStable();
      expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    } finally {
      if (previous === null) localStorage.removeItem(key);
      else localStorage.setItem(key, previous);
      if (previousTheme === null) document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', previousTheme);
    }
  });

  it('registers the global form field policy at the application injector', () => {
    expect(TestBed.inject(MAT_FORM_FIELD_DEFAULT_OPTIONS)).toEqual({
      appearance: 'outline',
      subscriptSizing: 'dynamic',
    });
  });

  it('uses the shared form and date defaults on the lazy forms route', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/forms');
    await fixture.whenStable();
    const injector = fixture.debugElement.query(By.css('app-forms')).injector;
    expect(injector.get(MAT_FORM_FIELD_DEFAULT_OPTIONS)).toMatchObject({
      appearance: 'outline',
      subscriptSizing: 'dynamic',
    });
    expect(injector.get(DateAdapter).today()).toBeInstanceOf(Date);
    expect(injector.get(MAT_SNACK_BAR_DEFAULT_OPTIONS).duration).toBe(5000);
  });

  it('uses the shared paginator and form field defaults on the data route', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/data');
    await fixture.whenStable();
    const injector = fixture.debugElement.query(By.css('app-data')).injector;
    expect(injector.get(MAT_PAGINATOR_DEFAULT_OPTIONS).pageSizeOptions).toEqual([10, 25, 50]);
    expect(injector.get(MAT_FORM_FIELD_DEFAULT_OPTIONS).appearance).toBe('outline');
  });

  it('uses the shared overlay defaults on the feedback route', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/feedback');
    await fixture.whenStable();
    const injector = fixture.debugElement.query(By.css('app-feedback')).injector;
    expect(injector.get(MAT_DIALOG_DEFAULT_OPTIONS).maxWidth).toContain('560px');
    expect(injector.get(MAT_SNACK_BAR_DEFAULT_OPTIONS).duration).toBe(5000);
    expect(injector.get(MAT_TOOLTIP_DEFAULT_OPTIONS).showDelay).toBe(300);
  });
});
