import { Component, inject, ViewChild } from '@angular/core';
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
          [imageFile]="data.imageFile"
          [maintainAspectRatio]="maintainAspectRatio"
          [aspectRatio]="aspectRatio"
          [roundCropper]="data.roundCropper || false"
          [resizeToWidth]="400"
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
    }
  `]
})
export class ImageCropperDialogComponent {
  private dialogRef = inject(MatDialogRef<ImageCropperDialogComponent>);
  data = inject<ImageCropperDialogData>(MAT_DIALOG_DATA);

  @ViewChild('cropper') cropper!: ImageCropperComponent;

  croppedImage: string = '';
  loading = true;
  loadError = false;
  format: OutputFormat = 'png';
  
  // Se aspectRatio for 0 ou undefined, não mantém aspect ratio (livre)
  get maintainAspectRatio(): boolean {
    return !!this.data.aspectRatio && this.data.aspectRatio > 0;
  }
  
  get aspectRatio(): number {
    return this.data.aspectRatio && this.data.aspectRatio > 0 ? this.data.aspectRatio : 1;
  }
  
  transform = {
    scale: 1,
    rotate: 0,
    flipH: false,
    flipV: false
  };

  onImageCropped(event: ImageCroppedEvent): void {
    if (event.blob) {
      const reader = new FileReader();
      reader.onload = () => {
        this.croppedImage = reader.result as string;
      };
      reader.readAsDataURL(event.blob);
    } else if (event.base64) {
      this.croppedImage = event.base64;
    }
  }

  onImageLoaded(image: LoadedImage): void {
    this.loading = false;
    this.loadError = false;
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
