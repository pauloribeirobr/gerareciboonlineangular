import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';

import { StorageService } from '../../services/storage.service';
import { PdfStorageService } from '../../services/pdf-storage.service';
import { PdfGeneratorService, ReciboSimplesData } from '../../services/pdf-generator.service';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';
import { ImageCropperDialogComponent, ImageCropperDialogResult } from '../../components/image-cropper-dialog/image-cropper-dialog.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { ReciboSimples, FORMAS_PAGAMENTO, ESTADOS_BRASIL, FormaPagamento } from '../../models';

@Component({
  selector: 'app-recibo-simples',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    BsDatepickerModule,
    CurrencyPipe,
    DatePipe,
    FooterComponent
  ],
  providers: [BsModalService],
  templateUrl: './recibo-simples.component.html',
  styleUrl: './recibo-simples.component.scss'
})
export class ReciboSimplesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private storageService = inject(StorageService);
  private pdfStorageService = inject(PdfStorageService);
  private pdfGeneratorService = inject(PdfGeneratorService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  private modalService = inject(BsModalService);

  form!: FormGroup;
  formasPagamento = FORMAS_PAGAMENTO;
  estados = ESTADOS_BRASIL;
  logo: string | null = null;
  imagensAnexas: string[] = [];
  modoVisualizacao = false;
  editandoId: string | null = null;
  gerandoPdf = false;

  ngOnInit(): void {
    this.initForm();
    
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.carregarRecibo(id);
    }
  }

  private initForm(): void {
    const hoje = new Date();
    const dataFormatada = hoje.toISOString().split('T')[0]; // Formato YYYY-MM-DD para input date
    
    this.form = this.fb.group({
      valor: [null, [Validators.required, Validators.min(0.01)]],
      dataRecibo: [dataFormatada, Validators.required],
      destinatarioNome: ['', Validators.required],
      destinatarioCpfCnpj: [''],
      referenteA: [''],
      cidade: [''],
      estado: [''],
      emissorNome: ['', Validators.required],
      emissorCpfCnpj: [''],
      emissorTelefone: [''],
      formaPagamento: ['pix' as FormaPagamento, Validators.required],
      duasVias: [false]
    });
  }

  private carregarRecibo(id: string): void {
    const recibo = this.storageService.buscarPorId(id) as ReciboSimples;
    if (recibo && recibo.tipo === 'recibo-simples') {
      this.editandoId = id;
      this.modoVisualizacao = true;
      this.form.patchValue({
        ...recibo,
        dataRecibo: new Date(recibo.dataRecibo)
      });
      this.logo = recibo.logo || null;
      this.imagensAnexas = recibo.imagensAnexas || [];
      this.form.disable();
    }
  }

  onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    
    const file = input.files[0];
    input.value = '';

    // Limite de tamanho para mobile (fotos da câmera podem ser grandes)
    const maxSize = window.innerWidth < 768 ? 20 * 1024 * 1024 : 10 * 1024 * 1024; // 20MB mobile, 10MB desktop
    if (file.size > maxSize) {
      alert(`Imagem muito grande. Máximo: ${maxSize / (1024 * 1024)}MB`);
      return;
    }
    
    const modalRef: BsModalRef = this.modalService.show(ImageCropperDialogComponent, {
      initialState: {
        data: {
          imageFile: file,
          aspectRatio: 0, // Livre - sem aspect ratio fixo
          title: 'Recortar Logo'
        }
      },
      class: window.innerWidth < 768 ? 'modal-lg' : 'modal-xl'
    });

    modalRef.content?.onClose.subscribe((result: ImageCropperDialogResult | undefined) => {
      if (result?.base64) {
        this.logo = result.base64;
        this.cdr.detectChanges();
      }
    });
  }

  removerLogo(): void {
    if (confirm('Tem certeza que deseja excluir o logo?')) {
      this.logo = null;
      this.cdr.detectChanges();
    }
  }

  onImagensSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    
    const files = Array.from(input.files);
    input.value = '';
    
    // Processa cada arquivo sequencialmente abrindo o crop
    this.processarAnexosComCrop(files, 0);
  }

  private processarAnexosComCrop(files: File[], index: number): void {
    if (index >= files.length) return;
    
    const file = files[index];

    // Limite de tamanho para mobile (fotos da câmera podem ser grandes)
    const maxSize = window.innerWidth < 768 ? 20 * 1024 * 1024 : 10 * 1024 * 1024; // 20MB mobile, 10MB desktop
    if (file.size > maxSize) {
      alert(`Imagem ${file.name} muito grande. Máximo: ${maxSize / (1024 * 1024)}MB. Pulando...`);
      this.processarAnexosComCrop(files, index + 1);
      return;
    }
    
    const modalRef: BsModalRef = this.modalService.show(ImageCropperDialogComponent, {
      initialState: {
        data: {
          imageFile: file,
          aspectRatio: 0, // Livre - sem aspect ratio fixo
          title: `Recortar Anexo (${index + 1}/${files.length})`
        }
      },
      class: window.innerWidth < 768 ? 'modal-lg' : 'modal-xl'
    });

    modalRef.content?.onClose.subscribe((result: ImageCropperDialogResult | undefined) => {
      if (result?.base64) {
        this.imagensAnexas = [...this.imagensAnexas, result.base64];
        this.cdr.detectChanges();
      }
      // Processa o próximo arquivo
      this.processarAnexosComCrop(files, index + 1);
    });
  }

  private processarImagem(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_SIZE = 1200;
          
          let width = img.width;
          let height = img.height;
          
          if (width > MAX_SIZE || height > MAX_SIZE) {
            if (width > height) {
              height = (height * MAX_SIZE) / width;
              width = MAX_SIZE;
            } else {
              width = (width * MAX_SIZE) / height;
              height = MAX_SIZE;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.7));
          } else {
            reject(new Error('Canvas context error'));
          }
        };
        img.onerror = () => reject(new Error('Image load error'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('File read error'));
      reader.readAsDataURL(file);
    });
  }

  removerImagemAnexa(index: number): void {
    if (confirm('Tem certeza que deseja excluir esta imagem anexa?')) {
      this.imagensAnexas.splice(index, 1);
      this.cdr.detectChanges();
    }
  }

  async salvarEGerarPdf(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }
    
    if (this.gerandoPdf) {
      return;
    }

    this.gerandoPdf = true;
    this.cdr.detectChanges();

    try {
      const formValue = this.form.value;
      const dadosRecibo = {
        tipo: 'recibo-simples' as const,
        valor: formValue.valor,
        dataRecibo: new Date(formValue.dataRecibo).toISOString(),
        destinatarioNome: formValue.destinatarioNome,
        destinatarioCpfCnpj: formValue.destinatarioCpfCnpj || undefined,
        referenteA: formValue.referenteA || undefined,
        cidade: formValue.cidade || undefined,
        estado: formValue.estado || undefined,
        emissorNome: formValue.emissorNome,
        emissorCpfCnpj: formValue.emissorCpfCnpj || undefined,
        emissorTelefone: formValue.emissorTelefone || undefined,
        formaPagamento: formValue.formaPagamento,
        duasVias: formValue.duasVias,
        logo: this.logo || undefined,
        imagensAnexas: this.imagensAnexas
      };

      let documentoId: string;
      if (this.editandoId) {
        this.storageService.atualizarReciboSimples(this.editandoId, dadosRecibo);
        documentoId = this.editandoId;
      } else {
        const novoRecibo = this.storageService.salvarReciboSimples(dadosRecibo);
        documentoId = novoRecibo.id;
      }

      await this.gerarPdf(documentoId);
      
      alert('Recibo salvo e PDF gerado com sucesso!');
      this.router.navigate(['/']);
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Recibo salvo, mas ocorreu um erro ao gerar o PDF.');
    } finally {
      this.gerandoPdf = false;
      this.cdr.detectChanges();
    }
  }

  private async gerarPdf(documentoId: string): Promise<void> {
    const formValue = this.form.value;
    const nomeArquivo = `recibo_simples_${documentoId}.pdf`;

    const dadosPdf: ReciboSimplesData = {
      valor: formValue.valor,
      dataRecibo: new Date(formValue.dataRecibo).toISOString(),
      destinatarioNome: formValue.destinatarioNome,
      destinatarioCpfCnpj: formValue.destinatarioCpfCnpj || undefined,
      referenteA: formValue.referenteA || undefined,
      cidade: formValue.cidade || undefined,
      estado: formValue.estado || undefined,
      emissorNome: formValue.emissorNome,
      emissorCpfCnpj: formValue.emissorCpfCnpj || undefined,
      emissorTelefone: formValue.emissorTelefone || undefined,
      formaPagamento: formValue.formaPagamento,
      formaPagamentoLabel: this.getFormaPagamentoLabel(formValue.formaPagamento),
      duasVias: formValue.duasVias,
      logo: this.logo || undefined,
      imagensAnexas: this.imagensAnexas.length > 0 ? this.imagensAnexas : undefined
    };

    const docDefinition = this.pdfGeneratorService.gerarDefinicaoReciboSimples(dadosPdf);
    const pdfBlob = await this.pdfGeneratorService.gerarPdfBlob(docDefinition);
    await this.pdfStorageService.salvarPdf(documentoId, nomeArquivo, pdfBlob);
  }

  getFormaPagamentoLabel(value: FormaPagamento): string {
    return this.formasPagamento.find(f => f.value === value)?.label || value;
  }

  async downloadPdf(): Promise<void> {
    if (!this.editandoId) {
      alert('Nenhum PDF disponível para download.');
      return;
    }

    try {
      const pdfs = await this.pdfStorageService.buscarPorDocumentoId(this.editandoId);

      if (!pdfs || pdfs.length === 0) {
        alert('PDF não encontrado.');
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

  voltar(): void {
    this.router.navigate(['/']);
  }
}
