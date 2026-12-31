import { Component } from '@angular/core';
import { MatTab, MatTabContent, MatTabGroup } from '@angular/material/tabs';
import { LayoutPattern } from './layout/layout-pattern';
import { StatesPattern } from './states/states-pattern';
import { LivePattern } from './live/live-pattern';
import { AssistantPattern } from './assistant/assistant-pattern';
import { AnalyticsPattern } from './analytics/analytics-pattern';
import { ReadingPattern } from './reading/reading-pattern';

@Component({
  selector: 'app-patterns-page',
  imports: [
    MatTab,
    MatTabContent,
    MatTabGroup,
    LayoutPattern,
    StatesPattern,
    LivePattern,
    AssistantPattern,
    AnalyticsPattern,
    ReadingPattern,
  ],
  template: `
    <section class="min-w-0 space-y-5" aria-labelledby="patterns-heading">
      <header class="space-y-2">
        <h1
          id="patterns-heading"
          data-route-focus
          tabindex="-1"
          class="type-headline-lg-emphasized"
        >
          App patterns
        </h1>
        <p class="type-body-md text-on-surface-variant">
          Explore working interaction patterns beyond forms and tables.
        </p>
      </header>
      <mat-tab-group aria-label="Application patterns">
        <mat-tab label="Layouts">
          <ng-template matTabContent><app-layout-pattern /></ng-template>
        </mat-tab>
        <mat-tab label="States">
          <ng-template matTabContent><app-states-pattern /></ng-template>
        </mat-tab>
        <mat-tab label="Live updates">
          <ng-template matTabContent><app-live-pattern /></ng-template>
        </mat-tab>
        <mat-tab label="AI workspace">
          <ng-template matTabContent><app-assistant-pattern /></ng-template>
        </mat-tab>
        <mat-tab label="Analytics">
          <ng-template matTabContent><app-analytics-pattern /></ng-template>
        </mat-tab>
        <mat-tab label="Reading">
          <ng-template matTabContent><app-reading-pattern /></ng-template>
        </mat-tab>
      </mat-tab-group>
    </section>
  `,
})
export class PatternsPage {}
