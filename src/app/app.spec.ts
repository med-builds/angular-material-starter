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

  it('uses the shared form, date and notification defaults', () => {
    expect(TestBed.inject(MAT_FORM_FIELD_DEFAULT_OPTIONS)).toMatchObject({
      appearance: 'outline',
      subscriptSizing: 'dynamic',
    });
    expect(TestBed.inject(DateAdapter).today()).toBeInstanceOf(Date);
    expect(TestBed.inject(MAT_SNACK_BAR_DEFAULT_OPTIONS).duration).toBe(5000);
    expect(TestBed.inject(MAT_DIALOG_DEFAULT_OPTIONS).maxWidth).toContain('560px');
    expect(TestBed.inject(MAT_PAGINATOR_DEFAULT_OPTIONS).pageSizeOptions).toEqual([10, 25, 50]);
    expect(TestBed.inject(MAT_TOOLTIP_DEFAULT_OPTIONS).showDelay).toBe(300);
  });
});
