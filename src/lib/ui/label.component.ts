import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { cn } from '../utils';

@Component({
  selector: 'ui-label',
  standalone: true,
  imports: [CommonModule],
  template: `
    <label
      [class]="labelClasses"
      [for]="htmlFor"
    >
      <ng-content></ng-content>
    </label>
  `,
  styles: [`
    .label {
      @apply text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70;
    }
  `]
})
export class LabelComponent {
  @Input() htmlFor: string = '';
  @Input() class: string = '';

  get labelClasses(): string {
    return cn('label', this.class);
  }
}