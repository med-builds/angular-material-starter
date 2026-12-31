import { Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

@Component({
  selector: 'app-home-page',
  imports: [MatButton, MatFormField, MatLabel, MatInput],
  template: `
    <h1 class="type-headline-md-emphasized">Home</h1>
    <div class="flex flex-col gap-4 medium:flex-row medium:items-center">
      <mat-form-field>
        <mat-label>Project name</mat-label>
        <input matInput />
      </mat-form-field>
      <button matButton="filled">Save</button>
    </div>
  `,
})
export class HomePage {}
