import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'recibo-simples-com-logo',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'recibo-simples-com-logo/:id',
    renderMode: RenderMode.Server
  },
  {
    path: 'declaracao-de-hipossuficiencia',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'declaracao-de-hipossuficiencia/:id',
    renderMode: RenderMode.Server
  },
  {
    path: 'sobre',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'politica-de-privacidade',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'contato',
    renderMode: RenderMode.Prerender
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
