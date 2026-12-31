import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  resource,
  viewChild,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet, isActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { PRESET_PREVIEW, STARTER_PRESET } from '../../core/presets/starter-preset';
import { SESSION_AUTH_CONFIG } from '../../core/auth/config/session-auth-config';
import { appIdentity, brandName } from '../../core/config/app-identity';

const layoutWidths = {
  compact: 'layout-compact',
  standard: 'layout-standard',
  rail: 'layout-workspace',
  workspace: 'layout-workspace',
  reading: 'layout-reading',
} as const;

export type AppLayout = keyof typeof layoutWidths;

export interface ShellNavigation {
  label: string;
  items: readonly { label: string; path: string; fragment?: string }[];
}

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, NgComponentOutlet, NgTemplateOutlet],
  templateUrl: './shell.html',
})
export class Shell {
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  protected readonly authPage = isActive('/auth', this.router, {
    paths: 'subset',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  });
  protected readonly identity = appIdentity;
  protected readonly brandName = brandName();
  protected readonly preset = inject(STARTER_PRESET);
  protected readonly preview = inject(PRESET_PREVIEW);
  // Route data can choose a layout independently from the active visual preset.
  readonly layout = input<AppLayout>();
  readonly navigation = input<ShellNavigation>();
  private readonly activeLayout = computed<AppLayout>(() => {
    const layout = this.layout();
    if (layout && Object.hasOwn(layoutWidths, layout)) return layout;
    if (this.authPage()) return 'standard';
    const preset = this.preset();
    return preset === 'business' ? 'rail' : preset === 'essential' ? 'compact' : 'standard';
  });
  protected readonly showNavigation = computed(
    () => !this.authPage() && this.activeLayout() === 'rail' && !!this.navigation()?.items?.length,
  );
  protected readonly containerWidth = computed(() => layoutWidths[this.activeLayout()]);
  private readonly accountLoader = inject(SESSION_AUTH_CONFIG)?.loadAccount;
  protected readonly showAccount = computed(() => {
    const preset = this.preset();
    return (
      !!this.accountLoader &&
      !this.authPage() &&
      (preset === 'business' || preset === 'product' || preset === 'intelligence')
    );
  });
  // Load account UI only when a configured preset actually displays it.
  protected readonly account = resource({
    params: () => (this.showAccount() ? this.accountLoader : undefined),
    loader: ({ params: load }) => load(),
  });

  constructor() {
    // Listen to completed route changes, including navigation between shell instances.
    // Do not steal focus on query/filter changes or same-page anchors.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        const previous = this.router.lastSuccessfulNavigation()?.previousNavigation?.finalUrl;
        if (
          !previous ||
          previous.toString().split(/[?#]/)[0] === event.urlAfterRedirects.split(/[?#]/)[0]
        )
          return;
        afterNextRender(
          () => {
            const main = this.main().nativeElement;
            (main.querySelector<HTMLElement>('[data-route-focus]') ?? main).focus({
              preventScroll: true,
            });
          },
          { injector: this.injector },
        );
      });
  }
}
