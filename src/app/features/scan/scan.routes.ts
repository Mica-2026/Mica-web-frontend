import { Routes } from '@angular/router';

export const SCAN_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./scan-home/scan-home.component').then(m => m.ScanHomeComponent),
  },
  {
    path: 'identification',
    loadComponent: () => import('./scan-form/scan-form.component').then(m => m.ScanFormComponent),
  },
  {
    path: 'resultats/:sessionId',
    loadComponent: () => import('./scan-results/scan-results.component').then(m => m.ScanResultsComponent),
  },
];