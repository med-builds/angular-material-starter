import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatSidenav, MatSidenavContainer, MatSidenavContent } from '@angular/material/sidenav';
import { MatToolbar } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';

type ThemeMode = 'system' | 'light' | 'dark';

@Component({
  selector: 'app-root',
  imports: [
    MatIconButton,
    MatIcon,
    MatSidenav,
    MatSidenavContainer,
    MatSidenavContent,
    MatToolbar,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
  ],
  templateUrl: './app.html',
})
export class App {
  private readonly document = inject(DOCUMENT);
  protected readonly expanded = toSignal(
    inject(BreakpointObserver)
      .observe('(min-width: 52.5rem)')
      .pipe(map((result) => result.matches)),
    { initialValue: false },
  );
  protected readonly theme = signal<ThemeMode>('system');
  protected readonly navigation = [
    { label: 'Overview', icon: 'home', path: '/' },
    { label: 'Foundations', icon: 'palette', path: '/foundations' },
    { label: 'Actions', icon: 'touch_app', path: '/actions' },
    { label: 'Forms', icon: 'edit_note', path: '/forms' },
    { label: 'Layout & navigation', icon: 'view_quilt', path: '/layout' },
    { label: 'Data display', icon: 'table_chart', path: '/data' },
    { label: 'Feedback & overlays', icon: 'notifications', path: '/feedback' },
  ] as const;
  protected readonly themes = [
    { value: 'system', label: 'System' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ] as const;

  constructor() {
    try {
      const stored = this.document.defaultView?.localStorage.getItem('starter-theme');
      if (stored === 'light' || stored === 'dark') this.setTheme(stored);
    } catch {
      // System appearance remains usable when browser storage is unavailable.
    }
  }

  protected focusRoute(content: HTMLElement, scroller: MatSidenavContent): void {
    scroller.getElementRef().nativeElement.scrollTop = 0;
    content.focus({ preventScroll: true });
  }

  protected setTheme(mode: string): void {
    if (mode !== 'system' && mode !== 'light' && mode !== 'dark') return;
    this.theme.set(mode);
    if (mode === 'system') {
      this.document.documentElement.removeAttribute('data-theme');
    } else {
      this.document.documentElement.setAttribute('data-theme', mode);
    }
    try {
      this.document.defaultView?.localStorage.setItem('starter-theme', mode);
    } catch {
      // Appearance still works for the current session.
    }
  }
}
