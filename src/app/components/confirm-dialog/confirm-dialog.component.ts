import { Component, inject } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';

export interface ConfirmDialogData {
  titulo: string;
  mensagem: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    <div class="modal-header">
      <h5 class="modal-title">{{ data.titulo }}</h5>
      <button type="button" class="btn-close" (click)="cancelar()" aria-label="Close"></button>
    </div>
    <div class="modal-body">
      <p>{{ data.mensagem }}</p>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" (click)="cancelar()">Cancelar</button>
      <button type="button" class="btn btn-danger" (click)="confirmar()">Excluir</button>
    </div>
  `
})
export class ConfirmDialogComponent {
  modalRef = inject(BsModalRef);
  data: ConfirmDialogData = {} as ConfirmDialogData;

  cancelar(): void {
    this.modalRef.hide();
    if (this.modalRef.onHidden) {
      this.modalRef.onHidden.emit(false);
    }
  }

  confirmar(): void {
    this.modalRef.hide();
    if (this.modalRef.onHidden) {
      this.modalRef.onHidden.emit(true);
    }
  }
}
