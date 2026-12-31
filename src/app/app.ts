import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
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
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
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
      .observe('(min-width: 840px)')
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
    { value: 'system', label: 'System', icon: 'brightness_auto' },
    { value: 'light', label: 'Light', icon: 'light_mode' },
    { value: 'dark', label: 'Dark', icon: 'dark_mode' },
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

  protected setTheme(mode: ThemeMode): void {
    this.theme.set(mode);
    this.document.documentElement.style.colorScheme = mode === 'system' ? 'light dark' : mode;
    try {
      this.document.defaultView?.localStorage.setItem('starter-theme', mode);
    } catch {
      // Appearance still works for the current session.
    }
  }
}
