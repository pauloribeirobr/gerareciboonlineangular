import { Component, ElementRef, ViewChild, inject, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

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
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, MatTabsModule, MatProgressSpinnerModule],
  template: `
    <h2 mat-dialog-title>{{ data.titulo || 'Capturar Foto' }}</h2>
    <mat-dialog-content>
      <mat-tab-group>
        <mat-tab label="Câmera">
          <div style="padding: 16px;">
            @if (cameraErro) {
              <div style="color: #d32f2f; background: #ffebee; padding: 12px; border-radius: 4px; margin-bottom: 16px;">
                <mat-icon style="vertical-align: middle; margin-right: 8px;">warning</mat-icon>
                {{ cameraErro }}
              </div>
            }
            @if (!cameraAtiva && !cameraErro) {
              <button mat-raised-button color="primary" (click)="iniciarCamera()">
                <mat-icon>camera_alt</mat-icon>
                Abrir Câmera
              </button>
            }
            @if (cameraAtiva) {
              <video #videoElement autoplay playsinline style="width: 100%; max-width: 400px;"></video>
              <div style="margin-top: 16px;">
                <button mat-raised-button color="primary" (click)="capturarFoto()">
                  <mat-icon>photo_camera</mat-icon>
                  Capturar
                </button>
                <button mat-button (click)="pararCamera()">Parar Câmera</button>
              </div>
            }
            <canvas #canvasElement style="display: none;"></canvas>
          </div>
        </mat-tab>
        <mat-tab label="Arquivo">
          <div style="padding: 16px;">
            <input type="file" 
                   #fileInputCamera 
                   accept="image/jpeg,image/png,image/gif,image/webp"
                   capture="environment"
                   (change)="onFileSelected($event)"
                   style="display: none;">
            <input type="file" 
                   #fileInputGallery 
                   accept="image/jpeg,image/png,image/gif,image/webp"
                   [multiple]="data.multiplas"
                   (change)="onFileSelected($event)"
                   style="display: none;">
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <button mat-raised-button color="primary" (click)="fileInputCamera.click()" [disabled]="carregando">
                <mat-icon>photo_camera</mat-icon>
                Tirar Foto
              </button>
              <button mat-stroked-button (click)="fileInputGallery.click()" [disabled]="carregando">
                <mat-icon>photo_library</mat-icon>
                Galeria
              </button>
            </div>
            @if (carregando) {
              <div style="margin-top: 16px; display: flex; align-items: center; gap: 8px;">
                <mat-spinner diameter="24"></mat-spinner>
                <span>Processando imagem...</span>
              </div>
            }
          </div>
        </mat-tab>
      </mat-tab-group>

      @if (imagensCapturadas.length > 0) {
        <div style="margin-top: 16px;">
          <h4>Imagens Capturadas ({{ imagensCapturadas.length }})</h4>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            @for (img of imagensCapturadas; track img; let i = $index) {
              <div style="position: relative;">
                <img [src]="img" style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px;">
                <button mat-icon-button 
                        style="position: absolute; top: -8px; right: -8px; transform: scale(0.7);"
                        (click)="removerImagem(i)">
                  <mat-icon>close</mat-icon>
                </button>
              </div>
            }
          </div>
        </div>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="cancelar()">Cancelar</button>
      <button mat-raised-button color="primary" 
              [disabled]="imagensCapturadas.length === 0"
              (click)="confirmar()">
        Confirmar
      </button>
    </mat-dialog-actions>
  `
})
export class FotoDialogComponent implements OnDestroy {
  private dialogRef = inject(MatDialogRef<FotoDialogComponent>);
  private cdr = inject(ChangeDetectorRef);
  data: FotoDialogData = inject(MAT_DIALOG_DATA);

  @ViewChild('videoElement') videoElement!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement') canvasElement!: ElementRef<HTMLCanvasElement>;

  cameraAtiva = false;
  cameraErro: string | null = null;
  carregando = false;
  imagensCapturadas: string[] = [];
  private stream: MediaStream | null = null;

  async iniciarCamera(): Promise<void> {
    this.cameraErro = null;
    
    // Verificar se está em HTTPS (necessário para câmera em dispositivos móveis)
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      this.cameraErro = 'A câmera requer conexão segura (HTTPS). Por favor, use a opção de arquivo ou acesse via HTTPS.';
      return;
    }

    // Verificar se a API está disponível
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.cameraErro = 'Seu navegador não suporta acesso à câmera. Use a opção de arquivo.';
      return;
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      this.cameraAtiva = true;
      setTimeout(() => {
        if (this.videoElement?.nativeElement) {
          this.videoElement.nativeElement.srcObject = this.stream;
        }
      }, 100);
    } catch (error: any) {
      console.error('Erro ao acessar câmera:', error);
      if (error.name === 'NotAllowedError') {
        this.cameraErro = 'Permissão de câmera negada. Por favor, permita o acesso nas configurações do navegador.';
      } else if (error.name === 'NotFoundError') {
        this.cameraErro = 'Nenhuma câmera encontrada no dispositivo.';
      } else if (error.name === 'NotReadableError') {
        this.cameraErro = 'A câmera está sendo usada por outro aplicativo.';
      } else {
        this.cameraErro = `Erro ao acessar câmera: ${error.message || 'Erro desconhecido'}`;
      }
    }
  }

  pararCamera(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    this.cameraAtiva = false;
  }

  capturarFoto(): void {
    if (!this.videoElement?.nativeElement || !this.canvasElement?.nativeElement) return;

    const video = this.videoElement.nativeElement;
    const canvas = this.canvasElement.nativeElement;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      
      if (this.data.multiplas) {
        this.imagensCapturadas.push(imageData);
      } else {
        this.imagensCapturadas = [imageData];
      }
      this.cdr.detectChanges();
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    this.carregando = true;
    const files = Array.from(input.files);
    let processados = 0;

    files.forEach(file => {
      this.comprimirImagem(file).then(compressedImage => {
        if (this.data.multiplas) {
          this.imagensCapturadas.push(compressedImage);
        } else {
          this.imagensCapturadas = [compressedImage];
        }
        processados++;
        if (processados === files.length) {
          this.carregando = false;
          this.cdr.detectChanges();
        }
      }).catch(err => {
        console.error('Erro ao processar imagem:', err);
        processados++;
        if (processados === files.length) {
          this.carregando = false;
          this.cdr.detectChanges();
        }
      });
    });

    // Limpar input para permitir selecionar o mesmo arquivo novamente
    input.value = '';
  }

  private comprimirImagem(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1200;
          const MAX_HEIGHT = 1200;
          
          let width = img.width;
          let height = img.height;
          
          // Redimensionar se necessário
          if (width > MAX_WIDTH) {
            height = (height * MAX_WIDTH) / width;
            width = MAX_WIDTH;
          }
          if (height > MAX_HEIGHT) {
            width = (width * MAX_HEIGHT) / height;
            height = MAX_HEIGHT;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Não foi possível criar contexto do canvas'));
            return;
          }
          
          ctx.drawImage(img, 0, 0, width, height);
          
          // Comprimir para JPEG com qualidade 0.7
          const compressedImage = canvas.toDataURL('image/jpeg', 0.7);
          resolve(compressedImage);
        };
        img.onerror = () => reject(new Error('Erro ao carregar imagem'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
      reader.readAsDataURL(file);
    });
  }

  removerImagem(index: number): void {
    this.imagensCapturadas.splice(index, 1);
  }

  cancelar(): void {
    this.pararCamera();
    this.dialogRef.close(null);
  }

  confirmar(): void {
    this.pararCamera();
    this.dialogRef.close({ imagens: this.imagensCapturadas } as FotoDialogResult);
  }

  ngOnDestroy(): void {
    this.pararCamera();
  }
}
