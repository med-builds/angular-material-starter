import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-overview',
  imports: [RouterLink, MatButton, MatCard, MatCardContent, MatIcon],
  templateUrl: './overview.html',
})
export class Overview {
  protected readonly sections = [
    {
      title: 'Foundations',
      icon: 'palette',
      description: 'Colors, type, shape and elevation.',
      path: '/foundations',
    },
    {
      title: 'Actions',
      icon: 'touch_app',
      description: 'Buttons, selection and emphasis.',
      path: '/actions',
    },
    {
      title: 'Forms',
      icon: 'edit_note',
      description: 'Accessible inputs and validation.',
      path: '/forms',
    },
    {
      title: 'Layout & navigation',
      icon: 'view_quilt',
      description: 'Cards, tabs and connected flows.',
      path: '/layout',
    },
    {
      title: 'Data display',
      icon: 'table_chart',
      description: 'Lists, sorting and pagination.',
      path: '/data',
    },
    {
      title: 'Feedback & overlays',
      icon: 'notifications',
      description: 'Dialogs, feedback and progress.',
      path: '/feedback',
    },
  ] as const;
}
