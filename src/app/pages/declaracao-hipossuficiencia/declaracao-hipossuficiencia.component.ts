import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { StorageService } from '../../services/storage.service';
import { PdfStorageService } from '../../services/pdf-storage.service';
import { PdfGeneratorService, DeclaracaoHipossuficienciaData } from '../../services/pdf-generator.service';
import { FooterComponent } from '../../components/footer/footer.component';
import { DeclaracaoHipossuficiencia, ESTADOS_CIVIS, TEXTO_DECLARACAO, ESTADOS_BRASIL } from '../../models';

@Component({
  selector: 'app-declaracao-hipossuficiencia',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatSnackBarModule,
    DatePipe,
    FooterComponent
  ],
  templateUrl: './declaracao-hipossuficiencia.component.html',
  styleUrl: './declaracao-hipossuficiencia.component.scss'
})
export class DeclaracaoHipossuficienciaComponent implements OnInit {
  private fb = inject(FormBuilder);
  private storageService = inject(StorageService);
  private pdfStorageService = inject(PdfStorageService);
  private pdfGeneratorService = inject(PdfGeneratorService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);

  form!: FormGroup;
  estadosCivis = ESTADOS_CIVIS;
  estados = ESTADOS_BRASIL;
  textoDeclaracao = TEXTO_DECLARACAO;
  modoVisualizacao = false;
  editandoId: string | null = null;
  gerandoPdf = false;

  ngOnInit(): void {
    this.initForm();
    
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.carregarDeclaracao(id);
    }
  }

  private initForm(): void {
    this.form = this.fb.group({
      nome: ['', Validators.required],
      estadoCivil: ['', Validators.required],
      profissao: ['', Validators.required],
      rg: ['', Validators.required],
      cpf: ['', Validators.required],
      cep: ['', Validators.required],
      endereco: ['', Validators.required],
      complemento: [''],
      bairro: ['', Validators.required],
      cidade: ['', Validators.required],
      estado: ['', Validators.required],
      data: [new Date(), Validators.required]
    });
  }

  private carregarDeclaracao(id: string): void {
    const declaracao = this.storageService.buscarPorId(id) as DeclaracaoHipossuficiencia;
    if (declaracao && declaracao.tipo === 'declaracao-hipossuficiencia') {
      this.editandoId = id;
      this.modoVisualizacao = true;
      this.form.patchValue({
        ...declaracao,
        data: new Date(declaracao.data)
      });
      this.form.disable();
    }
  }

  async salvarEGerarPdf(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.snackBar.open('Por favor, preencha todos os campos obrigatórios.', 'Fechar', { duration: 3000 });
      return;
    }

    if (this.gerandoPdf) {
      return;
    }

    this.gerandoPdf = true;
    this.cdr.detectChanges();

    try {
      const formValue = this.form.value;

      const dadosDeclaracao = {
        tipo: 'declaracao-hipossuficiencia' as const,
        nome: formValue.nome,
        estadoCivil: formValue.estadoCivil,
        profissao: formValue.profissao,
        rg: formValue.rg,
        cpf: formValue.cpf,
        cep: formValue.cep,
        endereco: formValue.endereco,
        complemento: formValue.complemento || undefined,
        bairro: formValue.bairro,
        cidade: formValue.cidade,
        estado: formValue.estado,
        data: formValue.data.toISOString()
      };

      let documentoId: string;
      if (this.editandoId) {
        this.storageService.atualizarDeclaracaoHipossuficiencia(this.editandoId, dadosDeclaracao);
        documentoId = this.editandoId;
      } else {
        const novaDeclaracao = this.storageService.salvarDeclaracaoHipossuficiencia(dadosDeclaracao);
        documentoId = novaDeclaracao.id;
      }

      await this.gerarPdf(documentoId);

      this.snackBar.open('Declaração salva e PDF gerado com sucesso!', 'Fechar', { duration: 3000 });
      this.router.navigate(['/']);
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      this.snackBar.open('Declaração salva, mas ocorreu um erro ao gerar o PDF.', 'Fechar', { duration: 5000 });
    } finally {
      this.gerandoPdf = false;
      this.cdr.detectChanges();
    }
  }

  private async gerarPdf(documentoId: string): Promise<void> {
    const formValue = this.form.value;
    const nomeArquivo = `declaracao_hipossuficiencia_${documentoId}.pdf`;

    const dadosPdf: DeclaracaoHipossuficienciaData = {
      nome: formValue.nome,
      estadoCivil: formValue.estadoCivil,
      profissao: formValue.profissao,
      rg: formValue.rg,
      cpf: formValue.cpf,
      cep: formValue.cep,
      endereco: formValue.endereco,
      complemento: formValue.complemento || undefined,
      bairro: formValue.bairro,
      cidade: formValue.cidade,
      estado: formValue.estado,
      data: formValue.data.toISOString()
    };

    const docDefinition = this.pdfGeneratorService.gerarDefinicaoDeclaracaoHipossuficiencia(dadosPdf);
    const pdfBlob = await this.pdfGeneratorService.gerarPdfBlob(docDefinition);
    await this.pdfStorageService.salvarPdf(documentoId, nomeArquivo, pdfBlob);
  }

  async downloadPdf(): Promise<void> {
    if (!this.editandoId) {
      this.snackBar.open('Nenhum PDF disponível para download.', 'Fechar', { duration: 3000 });
      return;
    }

    try {
      const pdfs = await this.pdfStorageService.buscarPorDocumentoId(this.editandoId);

      if (!pdfs || pdfs.length === 0) {
        this.snackBar.open('PDF não encontrado.', 'Fechar', { duration: 3000 });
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

  voltar(): void {
    this.router.navigate(['/']);
  }
}
