import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-spinner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './spinner.component.html',
  styleUrls: ['./spinner.component.scss']
})
export class SpinnerComponent {
  @Input() size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md';
  @Input() type: 'ring' | 'circle' | 'dots' | 'pulse' | 'bars' = 'circle';
  @Input() color: 'theme' | 'accent' | 'white' = 'theme';
  @Input() text: string = '';
  @Input() fullScreen: boolean = false;
  @Input() overlay: boolean = true;

  get containerClass(): string {
    return this.fullScreen ? 'spinner-full-screen' : 'spinner-inline';
  }

  get spinnerClasses(): string {
    return `spinner spinner--${this.type} spinner--${this.size} spinner--${this.color}`;
  }

  get sizeInPixels(): number {
    const sizes = {
      'xs': 20,
      'sm': 32,
      'md': 48,
      'lg': 64,
      'xl': 80
    };
    return sizes[this.size] || 48;
  }
}
