import { Component, Input, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { cn } from '../utils';

@Component({
  selector: 'ui-checkbox',
  standalone: true,
  imports: [CommonModule],
  template: `
    <input
      type="checkbox"
      [class]="checkboxClasses"
      [id]="id"
      [disabled]="disabled"
      [checked]="checked"
      (change)="onChange($event)"
      (blur)="onBlur()"
    />
  `,
  styles: [`
    .checkbox {
      @apply h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground;
    }
  `],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CheckboxComponent),
      multi: true
    }
  ]
})
export class CheckboxComponent implements ControlValueAccessor {
  @Input() id: string = '';
  @Input() disabled: boolean = false;
  @Input() class: string = '';

  checked: boolean = false;

  private onChangeCallback = (value: boolean) => {};
  private onTouchedCallback = () => {};

  get checkboxClasses(): string {
    return cn('checkbox', this.class);
  }

  writeValue(value: boolean): void {
    this.checked = value || false;
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChangeCallback = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedCallback = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.checked = target.checked;
    this.onChangeCallback(this.checked);
  }

  onBlur(): void {
    this.onTouchedCallback();
  }
}