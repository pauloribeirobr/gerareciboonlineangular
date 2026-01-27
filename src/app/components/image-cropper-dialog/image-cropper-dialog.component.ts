import { Component, inject, ViewChild, OnInit, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BsModalRef } from 'ngx-bootstrap/modal';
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
    ImageCropperComponent
  ],
  template: `
    <div class="modal-header">
      <h5 class="modal-title">{{ data.title || 'Recortar Imagem' }}</h5>
      <button type="button" class="btn-close" (click)="cancelar()" aria-label="Close"></button>
    </div>
    <div class="modal-body">
      @if (loading) {
        <div class="loading text-center py-4">Carregando imagem...</div>
      }
      @if (loadError) {
        <div class="error text-center py-4 text-danger">Erro ao carregar imagem. Tente novamente.</div>
      }
      <div class="cropper-container" [class.d-none]="loading || loadError">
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
        <div class="controls d-flex justify-content-center gap-2 mt-3 p-2 bg-light rounded">
          <button class="btn btn-outline-secondary btn-sm" (click)="rotateLeft()" title="Girar para esquerda">
            <i class="bi bi-arrow-counterclockwise"></i>
          </button>
          <button class="btn btn-outline-secondary btn-sm" (click)="rotateRight()" title="Girar para direita">
            <i class="bi bi-arrow-clockwise"></i>
          </button>
          <button class="btn btn-outline-secondary btn-sm" (click)="flipHorizontal()" title="Espelhar horizontal">
            <i class="bi bi-arrow-left-right"></i>
          </button>
          <button class="btn btn-outline-secondary btn-sm" (click)="flipVertical()" title="Espelhar vertical">
            <i class="bi bi-arrow-up-down"></i>
          </button>
        </div>
      }
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" (click)="cancelar()">Cancelar</button>
      <button type="button" class="btn btn-primary" (click)="confirmar()" [disabled]="!croppedImage || loading">
        <i class="bi bi-crop me-2"></i>
        Recortar
      </button>
    </div>
  `,
  styles: [`
    .cropper-container {
      max-height: 50vh;
      min-height: 200px;
      overflow: hidden;
    }

    .loading, .error {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 200px;
      color: #666;
    }

    .error {
      color: #dc3545;
    }

    @media (max-width: 600px) {
      .cropper-container {
        max-height: 35vh;
        min-height: 120px;
      }
    }
  `]
})
export class ImageCropperDialogComponent implements OnInit {
  modalRef = inject(BsModalRef);
  data: ImageCropperDialogData = {} as ImageCropperDialogData;
  onClose = new EventEmitter<ImageCropperDialogResult | undefined>();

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
    // Para ngx-bootstrap, os dados vêm do initialState
    if (this.modalRef) {
      Object.assign(this.data, this.modalRef.content || {});
    }

    // Comprimir imagem no mobile se for grande
    if (window.innerWidth < 768 && this.data.imageFile?.size > 1024 * 1024) { // > 1MB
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
    this.modalRef.hide();
    this.onClose.emit(undefined);
  }

  confirmar(): void {
    if (this.croppedImage) {
      this.modalRef.hide();
      this.onClose.emit({ base64: this.croppedImage } as ImageCropperDialogResult);
    }
  }
}
