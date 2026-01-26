import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';

import { StorageService } from '../../services/storage.service';
import { ConfirmDialogComponent } from '../../components/confirm-dialog/confirm-dialog.component';
import { ImageCropperDialogComponent, ImageCropperDialogResult } from '../../components/image-cropper-dialog/image-cropper-dialog.component';
import { ReciboSimples, FORMAS_PAGAMENTO, ESTADOS_BRASIL, FormaPagamento } from '../../models';

@Component({
  selector: 'app-recibo-simples',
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
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatSnackBarModule,
    MatDialogModule,
    MatTabsModule,
    CurrencyPipe,
    DatePipe
  ],
  templateUrl: './recibo-simples.component.html',
  styleUrl: './recibo-simples.component.scss'
})
export class ReciboSimplesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private storageService = inject(StorageService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);
  private dialog = inject(MatDialog);

  form!: FormGroup;
  formasPagamento = FORMAS_PAGAMENTO;
  estados = ESTADOS_BRASIL;
  logo: string | null = null;
  imagensAnexas: string[] = [];
  tabAtiva = 0;
  modoVisualizacao = false;
  editandoId: string | null = null;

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
      this.form.patchValue({
        ...recibo,
        dataRecibo: new Date(recibo.dataRecibo)
      });
      this.logo = recibo.logo || null;
      this.imagensAnexas = recibo.imagensAnexas || [];
    }
  }

  onLogoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    
    const file = input.files[0];
    input.value = '';
    
    const dialogRef = this.dialog.open(ImageCropperDialogComponent, {
      data: {
        imageFile: file,
        aspectRatio: 1,
        title: 'Recortar Logo'
      },
      maxWidth: '95vw',
      maxHeight: '95vh'
    });

    dialogRef.afterClosed().subscribe((result: ImageCropperDialogResult | undefined) => {
      if (result?.base64) {
        this.logo = result.base64;
        this.cdr.detectChanges();
      }
    });
  }

  removerLogo(): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        titulo: 'Excluir Logo',
        mensagem: 'Tem certeza que deseja excluir o logo?'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.logo = null;
        this.cdr.detectChanges();
      }
    });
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
    
    const dialogRef = this.dialog.open(ImageCropperDialogComponent, {
      data: {
        imageFile: file,
        aspectRatio: 0, // Livre - sem aspect ratio fixo
        title: `Recortar Anexo (${index + 1}/${files.length})`
      },
      maxWidth: '95vw',
      maxHeight: '95vh'
    });

    dialogRef.afterClosed().subscribe((result: ImageCropperDialogResult | undefined) => {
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
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        titulo: 'Excluir Imagem',
        mensagem: 'Tem certeza que deseja excluir esta imagem anexa?'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.imagensAnexas.splice(index, 1);
        this.cdr.detectChanges();
      }
    });
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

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

    if (this.editandoId) {
      this.storageService.atualizarReciboSimples(this.editandoId, dadosRecibo);
      this.snackBar.open('Recibo atualizado com sucesso!', 'Fechar', { duration: 3000 });
    } else {
      this.storageService.salvarReciboSimples(dadosRecibo);
      this.snackBar.open('Recibo salvo com sucesso!', 'Fechar', { duration: 3000 });
    }

    this.router.navigate(['/']);
  }

  imprimir(): void {
    window.print();
  }

  getFormaPagamentoLabel(value: FormaPagamento): string {
    return this.formasPagamento.find(f => f.value === value)?.label || value;
  }

  visualizar(): void {
    this.modoVisualizacao = true;
  }

  voltarEdicao(): void {
    this.modoVisualizacao = false;
  }

  voltar(): void {
    this.router.navigate(['/']);
  }
}
