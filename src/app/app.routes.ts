import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'recibo-simples-com-logo',
    loadComponent: () => import('./pages/recibo-simples/recibo-simples.component').then(m => m.ReciboSimplesComponent)
  },
  {
    path: 'recibo-simples-com-logo/:id',
    loadComponent: () => import('./pages/recibo-simples/recibo-simples.component').then(m => m.ReciboSimplesComponent)
  },
  {
    path: 'declaracao-de-hipossuficiencia',
    loadComponent: () => import('./pages/declaracao-hipossuficiencia/declaracao-hipossuficiencia.component').then(m => m.DeclaracaoHipossuficienciaComponent)
  },
  {
    path: 'declaracao-de-hipossuficiencia/:id',
    loadComponent: () => import('./pages/declaracao-hipossuficiencia/declaracao-hipossuficiencia.component').then(m => m.DeclaracaoHipossuficienciaComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
