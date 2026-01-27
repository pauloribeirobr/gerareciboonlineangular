import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

import { StorageService } from '../../services/storage.service';
import { PdfStorageService } from '../../services/pdf-storage.service';
import { FooterComponent } from '../../components/footer/footer.component';
import { Documento, ReciboSimples, DeclaracaoHipossuficiencia } from '../../models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    DatePipe,
    FooterComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private storageService = inject(StorageService);
  private pdfStorageService = inject(PdfStorageService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  documentos: Documento[] = [];

  ngOnInit(): void {
    this.carregarDocumentos();
  }

  carregarDocumentos(): void {
    this.documentos = this.storageService.listarDocumentos();
  }

  abrirDocumento(doc: Documento): void {
    switch (doc.tipo) {
      case 'recibo-simples':
        this.router.navigate(['/recibo-simples-com-logo', doc.id]);
        break;
      case 'declaracao-hipossuficiencia':
        this.router.navigate(['/declaracao-de-hipossuficiencia', doc.id]);
        break;
      default:
        alert('Tipo de documento não suportado para visualização.');
    }
  }

  excluirDocumento(doc: Documento): void {
    if (confirm('Tem certeza que deseja excluir este documento?')) {
      this.storageService.excluir(doc.id);
      this.pdfStorageService.excluirPdfsDoDocumento(doc.id);
      alert('Documento excluído com sucesso!');
      setTimeout(() => {
        this.carregarDocumentos();
        this.cdr.detectChanges();
      }, 0);
    }
  }

  async downloadPdfDocumento(doc: Documento): Promise<void> {
    try {
      const pdfs = await this.pdfStorageService.buscarPorDocumentoId(doc.id);

      if (!pdfs || pdfs.length === 0) {
        alert('PDF não encontrado para este documento.');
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

      alert('PDF baixado com sucesso!');
    } catch (error) {
      console.error('Erro ao baixar PDF:', error);
      alert('Erro ao baixar o PDF.');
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

  getIconeBootstrap(tipo: string): string {
    switch (tipo) {
      case 'recibo-simples':
        return 'bi-receipt';
      case 'declaracao-hipossuficiencia':
        return 'bi-file-text';
      default:
        return 'bi-file-earmark';
    }
  }
}
