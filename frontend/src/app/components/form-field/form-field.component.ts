import { Component, input, model } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, ControlContainer, FormGroupDirective } from '@angular/forms';

@Component({
  selector: 'app-form-field',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  template: `
    <div class="mb-3">
      <label [for]="id()" class="form-label fw-medium">
        {{ label() }}
        @if (required()) {
          <span class="text-danger ms-1">*</span>
        }
      </label>
      @switch (type()) {
        @case ('select') {
          <select class="form-select" [id]="id()" [formControlName]="controlName()" [disabled]="disabled()" (change)="onChange($event)">
            @if (placeholder()) {
              <option value="" disabled>{{ placeholder() }}</option>
            }
            @for (opt of options(); track opt.value) {
              <option [value]="opt.value">{{ opt.label }}</option>
            }
          </select>
        }
        @case ('textarea') {
          <textarea class="form-control" [id]="id()" [formControlName]="controlName()" [rows]="rows()" [disabled]="disabled()" (input)="onChange($event)"></textarea>
        }
        @default {
          <input [type]="type()" class="form-control" [id]="id()" [formControlName]="controlName()" [placeholder]="placeholder()" [disabled]="disabled()" (input)="onChange($event)">
        }
      }
      @if (helpText()) {
        <div class="form-text">{{ helpText() }}</div>
      }
      @if (showError() && errorMessage()) {
        <div class="text-danger small mt-1">{{ errorMessage() }}</div>
      }
    </div>
  `
})
export class FormFieldComponent {
  controlName = input.required<string>();
  label = input.required<string>();
  type = input<'text' | 'email' | 'number' | 'date' | 'time' | 'select' | 'textarea' | 'password'>('text');
  id = input('');
  placeholder = input('');
  required = input(false);
  disabled = input(false);
  helpText = input('');
  options = input<{ value: any; label: string }[]>([]);
  rows = input(3);
  showError = input(false);
  errorMessage = input('');

  onChange(event: Event): void {
    // FormControl handles value updates automatically
  }
}