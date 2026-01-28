import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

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
  imports: [CommonModule],
  template: `
    <div class="p-6">
      <h2 class="text-xl font-bold mb-4">{{ data?.title || 'Recortar Imagem' }}</h2>
      <p>Componente de recorte de imagem simplificado - funcionalidade removida.</p>
    </div>
  `
})
export class ImageCropperDialogComponent {
  data?: ImageCropperDialogData;
}
