import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { StorageService } from '../../services/storage.service';
import { PdfStorageService } from '../../services/pdf-storage.service';
import { PdfGeneratorService, ReciboSimplesData } from '../../services/pdf-generator.service';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';
import { ImageCropperDialogComponent, ImageCropperDialogResult } from '../../components/image-cropper-dialog/image-cropper-dialog.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { ReciboSimples, FORMAS_PAGAMENTO, ESTADOS_BRASIL, FormaPagamento } from '../../models';
import { LucideAngularModule, Trash, Camera, Image as ImageIcon, Download, Save } from 'lucide-angular';

// UI Components
import { CardComponent } from '../../../lib/ui/card.component';
import { CardHeaderComponent } from '../../../lib/ui/card-header.component';
import { CardTitleComponent } from '../../../lib/ui/card-title.component';
import { CardContentComponent } from '../../../lib/ui/card-content.component';
import { CardFooterComponent } from '../../../lib/ui/card-footer.component';
import { ButtonComponent } from '../../../lib/ui/button.component';
import { InputComponent } from '../../../lib/ui/input.component';
import { LabelComponent } from '../../../lib/ui/label.component';
import { SelectComponent } from '../../../lib/ui/select.component';
import { TextareaComponent } from '../../../lib/ui/textarea.component';
import { CheckboxComponent } from '../../../lib/ui/checkbox.component';

@Component({
  selector: 'app-recibo-simples',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    CurrencyPipe,
    DatePipe,
    FooterComponent,
    LucideAngularModule,
    // UI Components
    CardComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CardContentComponent,
    CardFooterComponent,
    ButtonComponent,
    InputComponent,
    LabelComponent,
    SelectComponent,
    TextareaComponent,
    CheckboxComponent
  ],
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

  form!: FormGroup;
  formasPagamento = FORMAS_PAGAMENTO;
  estados = ESTADOS_BRASIL;
  logo: string | null = null;
  imagensAnexas: string[] = [];
  modoVisualizacao = false;
  editandoId: string | null = null;
  gerandoPdf = false;

  DownloadIcon = Download;
  TrashIcon = Trash;
  CameraIcon = Camera;
  GalleryIcon = ImageIcon;
  SaveIcon = Save;

  ngOnInit(): void {
    this.initForm();
    
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.carregarRecibo(id);
    }
  }

  private initForm(): void {
    this.form = this.fb.group({
      valor: [null, [Validators.required, Validators.min(0.01)]],
      dataRecibo: [new Date(), Validators.required],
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
      // // this.snackBar.open(`Imagem muito grande. Máximo: ${maxSize / (1024 * 1024)}MB`, 'Fechar', { duration: 3000 });
      return;
    }
    
    // const dialogRef = this.dialog.open(ImageCropperDialogComponent, {
    //   data: {
    //     imageFile: file,
    //     aspectRatio: 0, // Livre - sem aspect ratio fixo
    //     title: 'Recortar Logo'
    //   },
    //   maxWidth: window.innerWidth < 768 ? '85vw' : '95vw',
    //   maxHeight: window.innerWidth < 768 ? '60vh' : '95vh'
    // });

    // dialogRef.afterClosed().subscribe((result: ImageCropperDialogResult | undefined) => {
    //   if (result?.base64) {
    //     this.logo = result.base64;
    //     this.cdr.detectChanges();
    //   }
    // });
  }

  removerLogo(): void {
    // const dialogRef = this.dialog.open(ConfirmDialogComponent, {
    //   data: {
    //     titulo: 'Excluir Logo',
    //     mensagem: 'Tem certeza que deseja excluir o logo?'
    //   }
    // });

    // dialogRef.afterClosed().subscribe(result => {
    //   if (result) {
        this.logo = null;
        this.cdr.detectChanges();
    //   }
    // });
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
      // this.snackBar.open(`Imagem ${file.name} muito grande. Máximo: ${maxSize / (1024 * 1024)}MB. Pulando...`, 'Fechar', { duration: 3000 });
      this.processarAnexosComCrop(files, index + 1);
      return;
    }
    
    // const dialogRef = this.dialog.open(ImageCropperDialogComponent, {
    //   data: {
    //     imageFile: file,
    //     aspectRatio: 0, // Livre - sem aspect ratio fixo
    //     title: `Recortar Anexo (${index + 1}/${files.length})`
    //   },
    //   maxWidth: window.innerWidth < 768 ? '85vw' : '95vw',
    //   maxHeight: window.innerWidth < 768 ? '60vh' : '95vh'
    // });

    // dialogRef.afterClosed().subscribe((result: ImageCropperDialogResult | undefined) => {
    //   if (result?.base64) {
    //     this.imagensAnexas = [...this.imagensAnexas, result.base64];
    //     this.cdr.detectChanges();
    //   }
    //   // Processa o próximo arquivo
    //   this.processarAnexosComCrop(files, index + 1);
    // });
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
    // const dialogRef = this.dialog.open(ConfirmDialogComponent, {
    //   data: {
    //     titulo: 'Excluir Imagem',
    //     mensagem: 'Tem certeza que deseja excluir esta imagem anexa?'
    //   }
    // });

    // dialogRef.afterClosed().subscribe(result => {
    //   if (result) {
    //     this.imagensAnexas.splice(index, 1);
    //     this.cdr.detectChanges();
    //   }
    // });
  }

  async salvarEGerarPdf(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // this.snackBar.open('Por favor, preencha todos os campos obrigatórios.', 'Fechar', { duration: 3000 });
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
        dataRecibo: formValue.dataRecibo.toISOString(),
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
      // this.snackBar.open('Recibo salvo e PDF gerado com sucesso!', 'Fechar', { duration: 3000 });
      this.router.navigate(['/']);
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      // this.snackBar.open('Recibo salvo, mas ocorreu um erro ao gerar o PDF.', 'Fechar', { duration: 5000 });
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
      dataRecibo: formValue.dataRecibo.toISOString(),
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
      // this.snackBar.open('Nenhum PDF disponível para download.', 'Fechar', { duration: 3000 });
      return;
    }

    try {
      const pdfs = await this.pdfStorageService.buscarPorDocumentoId(this.editandoId);

      if (!pdfs || pdfs.length === 0) {
        // this.snackBar.open('PDF não encontrado.', 'Fechar', { duration: 3000 });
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

      // this.snackBar.open('PDF baixado com sucesso!', 'Fechar', { duration: 2000 });
    } catch (error) {
      console.error('Erro ao baixar PDF:', error);
      // this.snackBar.open('Erro ao baixar o PDF.', 'Fechar', { duration: 3000 });
    }
  }

  voltar(): void {
    this.router.navigate(['/']);
  }
}
