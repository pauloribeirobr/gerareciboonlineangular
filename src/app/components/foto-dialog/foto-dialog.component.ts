import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface FotoDialogData {
  multiplas: boolean;
  titulo?: string;
}

export interface FotoDialogResult {
  imagens: string[];
}

@Component({
  selector: 'app-foto-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">
      <h2 class="text-xl font-bold mb-4">{{ data?.titulo || 'Capturar Foto' }}</h2>
      <p>Componente de foto simplificado - funcionalidade removida.</p>
    </div>
  `
})
export class FotoDialogComponent {
  data?: FotoDialogData;
}
