import { Component, inject, ViewChild, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ImageCropperComponent, ImageCroppedEvent, LoadedImage, OutputFormat } from 'ngx-image-cropper';

export interface ImageCropperDialogData {
  imageFile: File;
  aspectRatio?: number;
  roundCropper?: boolean;
  title?: string;
}

export interface ImageCropperDialogResult {
  base64: string;
}

@Component({
  selector: 'app-image-cropper-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    ImageCropperComponent
  ],
  template: `
    <h2 mat-dialog-title>{{ data.title || 'Recortar Imagem' }}</h2>
    <mat-dialog-content>
      @if (loading) {
        <div class="loading">Carregando imagem...</div>
      }
      @if (loadError) {
        <div class="error">Erro ao carregar imagem. Tente novamente.</div>
      }
      <div class="cropper-container" [class.hidden]="loading || loadError">
        <image-cropper
          #cropper
          [imageFile]="compressedFile || data.imageFile"
          [maintainAspectRatio]="!!data.aspectRatio && data.aspectRatio > 0"
          [aspectRatio]="data.aspectRatio && data.aspectRatio > 0 ? data.aspectRatio : 1"
          [roundCropper]="data.roundCropper || false"
          [resizeToWidth]="resizeToWidth"
          [format]="format"
          [transform]="transform"
          (imageCropped)="onImageCropped($event)"
          (imageLoaded)="onImageLoaded($event)"
          (loadImageFailed)="onLoadImageFailed()"
        />
      </div>
      
      @if (!loading && !loadError) {
        <div class="controls">
          <button mat-icon-button (click)="rotateLeft()" title="Girar para esquerda">
            <mat-icon>rotate_left</mat-icon>
          </button>
          <button mat-icon-button (click)="rotateRight()" title="Girar para direita">
            <mat-icon>rotate_right</mat-icon>
          </button>
          <button mat-icon-button (click)="flipHorizontal()" title="Espelhar horizontal">
            <mat-icon>flip</mat-icon>
          </button>
          <button mat-icon-button (click)="flipVertical()" title="Espelhar vertical" class="flip-vertical">
            <mat-icon>flip</mat-icon>
          </button>
        </div>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="cancelar()">Cancelar</button>
      <button mat-raised-button color="primary" (click)="confirmar()" [disabled]="!croppedImage || loading">
        <mat-icon>crop</mat-icon>
        Recortar
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .cropper-container {
      max-height: 50vh;
      min-height: 200px;
      overflow: hidden;
    }
    
    .cropper-container.hidden {
      display: none;
    }
    
    .loading, .error {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 200px;
      color: #666;
    }
    
    .error {
      color: #f44336;
    }
    
    .controls {
      display: flex;
      justify-content: center;
      gap: 8px;
      margin-top: 16px;
      padding: 8px;
      background: #f5f5f5;
      border-radius: 8px;
    }
    
    .flip-vertical mat-icon {
      transform: rotate(90deg);
    }
    
    mat-dialog-content {
      min-width: 280px;
      max-width: 500px;
    }
    
    @media (max-width: 600px) {
      mat-dialog-content {
        min-width: auto;
        width: 100%;
      }
      
      .cropper-container {
        max-height: 35vh;
        min-height: 120px;
      }
    }
  `]
})
export class ImageCropperDialogComponent implements OnInit {
  private dialogRef = inject(MatDialogRef<ImageCropperDialogComponent>);
  data = inject<ImageCropperDialogData>(MAT_DIALOG_DATA);

  @ViewChild('cropper') cropper!: ImageCropperComponent;

  croppedImage: string = '';
  loading = true;
  loadError = false;
  format: OutputFormat = 'png';
  compressedFile: File | null = null;

  transform = {
    scale: 1,
    rotate: 0,
    flipH: false,
    flipV: false
  };

  ngOnInit(): void {
    // Comprimir imagem no mobile se for grande
    if (window.innerWidth < 768 && this.data.imageFile.size > 1024 * 1024) { // > 1MB
      this.compressImage(this.data.imageFile).then(compressed => {
        this.compressedFile = compressed;
      }).catch(() => {
        // Continua com original
      });
    }
  }

  get resizeToWidth(): number {
    return window.innerWidth < 768 ? 50 : 400; // Ainda menor para mobile
  }

  private async compressImage(file: File): Promise<File> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.onload = () => {
        const maxWidth = 800; // Largura máxima para compressão
        const scale = maxWidth / img.width;
        canvas.width = maxWidth;
        canvas.height = img.height * scale;
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name, { type: 'image/jpeg', lastModified: Date.now() });
            resolve(compressedFile);
          } else {
            reject();
          }
        }, 'image/jpeg', 0.8); // Qualidade 80%
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  onImageCropped(event: ImageCroppedEvent): void {
    try {
      if (event.blob) {
        const reader = new FileReader();
        reader.onload = () => {
          this.croppedImage = reader.result as string;
        };
        reader.readAsDataURL(event.blob);
      } else if (event.base64) {
        this.croppedImage = event.base64;
      }
    } catch (error) {
      console.error('Erro ao processar imagem cortada:', error);
      this.loadError = true;
      this.loading = false;
    }
  }

  onImageLoaded(image: LoadedImage): void {
    this.loading = false;
    this.loadError = false;
    // Timeout para evitar processamento longo no mobile
    if (window.innerWidth < 768) {
      setTimeout(() => {
        if (this.loading) {
          this.loadError = true;
          this.loading = false;
        }
      }, 15000); // 15 segundos
    }
  }

  onLoadImageFailed(): void {
    this.loading = false;
    this.loadError = true;
  }

  rotateLeft(): void {
    this.transform = {
      ...this.transform,
      rotate: this.transform.rotate - 90
    };
  }

  rotateRight(): void {
    this.transform = {
      ...this.transform,
      rotate: this.transform.rotate + 90
    };
  }

  flipHorizontal(): void {
    this.transform = {
      ...this.transform,
      flipH: !this.transform.flipH
    };
  }

  flipVertical(): void {
    this.transform = {
      ...this.transform,
      flipV: !this.transform.flipV
    };
  }

  cancelar(): void {
    this.dialogRef.close();
  }

  confirmar(): void {
    if (this.croppedImage) {
      this.dialogRef.close({ base64: this.croppedImage } as ImageCropperDialogResult);
    }
  }
}
