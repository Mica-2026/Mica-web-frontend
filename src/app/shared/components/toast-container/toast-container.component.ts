import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate } from '@angular/animations';
import { ToastService, Toast } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(100%)' }),
        animate('200ms ease-out', style({ opacity: 1, transform: 'translateX(0)' })),
      ]),
      transition(':leave', [
        animate('150ms ease-in', style({ opacity: 0, transform: 'translateX(100%)' })),
      ]),
    ]),
  ],
  templateUrl: './toast-container.component.html',
  styleUrl: './toast-container.component.css'
})
export class ToastContainerComponent {
  toastService = inject(ToastService);

  toastClass(t: Toast): string {
    const map = {
      success: 'bg-white border-green-200 text-slate-800',
      error:   'bg-white border-red-200   text-slate-800',
      warning: 'bg-white border-amber-200 text-slate-800',
      info:    'bg-white border-slate-200  text-slate-800',
    };
    return map[t.type];
  }

  iconClass(t: Toast): string {
    const map = {
      success: 'text-green-500',
      error:   'text-red-500',
      warning: 'text-amber-500',
      info:    'text-nuit',
    };
    return map[t.type];
  }

  toastIcon(t: Toast): string {
    const map = {
      success: 'check_circle',
      error:   'error',
      warning: 'warning',
      info:    'info',
    };
    return map[t.type];
  }
}