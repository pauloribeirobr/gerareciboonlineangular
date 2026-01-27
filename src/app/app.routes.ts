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
    path: 'sobre',
    loadComponent: () => import('./pages/sobre/sobre.component').then(m => m.SobreComponent)
  },
  {
    path: 'politica-de-privacidade',
    loadComponent: () => import('./pages/politica-privacidade/politica-privacidade.component').then(m => m.PoliticaPrivacidadeComponent)
  },
  {
    path: 'contato',
    loadComponent: () => import('./pages/contato/contato.component').then(m => m.ContatoComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
