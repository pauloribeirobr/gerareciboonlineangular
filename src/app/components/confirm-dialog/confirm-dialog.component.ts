import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ConfirmDialogData {
  titulo: string;
  mensagem: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">
      <h2 class="text-xl font-bold mb-4">{{ data?.titulo || 'Confirmação' }}</h2>
      <p class="mb-6">{{ data?.mensagem || 'Tem certeza?' }}</p>
      <div class="flex justify-end gap-3">
        <button class="px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded" (click)="cancelar()">Cancelar</button>
        <button class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded" (click)="confirmar()">Excluir</button>
      </div>
    </div>
  `
})
export class ConfirmDialogComponent {
  data?: ConfirmDialogData;

  cancelar(): void {
    // Placeholder
  }

  confirmar(): void {
    // Placeholder
  }
}
