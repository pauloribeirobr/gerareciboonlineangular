import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { StorageService } from '../../services/storage.service';
import { PdfStorageService } from '../../services/pdf-storage.service';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { Documento, ReciboSimples, DeclaracaoHipossuficiencia } from '../../models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatDividerModule,
    MatSnackBarModule,
    MatDialogModule,
    DatePipe,
    FooterComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private storageService = inject(StorageService);
  private pdfStorageService = inject(PdfStorageService);
  private snackBar = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  private cdr = inject(ChangeDetectorRef);

  documentos: Documento[] = [];

  ngOnInit(): void {
    this.carregarDocumentos();
  }

  carregarDocumentos(): void {
    this.documentos = this.storageService.listarDocumentos();
  }

  async abrirDocumento(doc: Documento): Promise<void> {
    try {
      const pdfs = await this.pdfStorageService.buscarPorDocumentoId(doc.id);

      if (!pdfs || pdfs.length === 0) {
        this.snackBar.open('PDF não encontrado para este documento.', 'Fechar', { duration: 3000 });
        return;
      }

      const pdfData = pdfs[0];
      const url = window.URL.createObjectURL(pdfData.blob);
      window.open(url, '_blank');

      // Limpa a URL após um tempo para liberar memória
      setTimeout(() => window.URL.revokeObjectURL(url), 60000);
    } catch (error) {
      console.error('Erro ao abrir PDF:', error);
      this.snackBar.open('Erro ao abrir o PDF.', 'Fechar', { duration: 3000 });
    }
  }

  excluirDocumento(doc: Documento): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        titulo: 'Excluir Documento',
        mensagem: 'Tem certeza que deseja excluir este documento?'
      }
    });

    dialogRef.afterClosed().subscribe(async result => {
      if (result) {
        this.storageService.excluir(doc.id);
        await this.pdfStorageService.excluirPdfsDoDocumento(doc.id);
        this.snackBar.open('Documento excluído com sucesso!', 'Fechar', { duration: 3000 });
        setTimeout(() => {
          this.carregarDocumentos();
          this.cdr.detectChanges();
        }, 0);
      }
    });
  }

  async downloadPdfDocumento(doc: Documento): Promise<void> {
    try {
      const pdfs = await this.pdfStorageService.buscarPorDocumentoId(doc.id);

      if (!pdfs || pdfs.length === 0) {
        this.snackBar.open('PDF não encontrado para este documento.', 'Fechar', { duration: 3000 });
        return;
      }

      const pdfData = pdfs[0];
      const url = window.URL.createObjectURL(pdfData.blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = pdfData.nomeArquivo;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      this.snackBar.open('PDF baixado com sucesso!', 'Fechar', { duration: 2000 });
    } catch (error) {
      console.error('Erro ao baixar PDF:', error);
      this.snackBar.open('Erro ao baixar o PDF.', 'Fechar', { duration: 3000 });
    }
  }

  getTipoLabel(tipo: string): string {
    switch (tipo) {
      case 'recibo-simples':
        return 'Recibo Simples';
      case 'declaracao-hipossuficiencia':
        return 'Declaração de Hipossuficiência';
      default:
        return tipo;
    }
  }

  getDescricao(doc: Documento): string {
    if (doc.tipo === 'recibo-simples') {
      const recibo = doc as ReciboSimples;
      return `${recibo.destinatarioNome} - R$ ${recibo.valor.toFixed(2)}`;
    } else if (doc.tipo === 'declaracao-hipossuficiencia') {
      const declaracao = doc as DeclaracaoHipossuficiencia;
      return declaracao.nome;
    }
    return '';
  }

  getIcone(tipo: string): string {
    switch (tipo) {
      case 'recibo-simples':
        return 'receipt';
      case 'declaracao-hipossuficiencia':
        return 'description';
      default:
        return 'article';
    }
  }
}
