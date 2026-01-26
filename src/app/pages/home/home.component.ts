import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { StorageService } from '../../services/storage.service';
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
    DatePipe
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private storageService = inject(StorageService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  documentos: Documento[] = [];

  ngOnInit(): void {
    this.carregarDocumentos();
  }

  carregarDocumentos(): void {
    this.documentos = this.storageService.listarDocumentos();
  }

  abrirDocumento(doc: Documento): void {
    if (doc.tipo === 'recibo-simples') {
      this.router.navigate(['/recibo-simples-com-logo', doc.id]);
    } else if (doc.tipo === 'declaracao-hipossuficiencia') {
      this.router.navigate(['/declaracao-de-hipossuficiencia', doc.id]);
    }
  }

  excluirDocumento(doc: Documento): void {
    if (confirm('Tem certeza que deseja excluir este documento?')) {
      this.storageService.excluir(doc.id);
      this.snackBar.open('Documento excluído com sucesso!', 'Fechar', { duration: 3000 });
      this.carregarDocumentos();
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
