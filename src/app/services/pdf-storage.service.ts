import { Injectable } from '@angular/core';

export interface PdfArmazenado {
  id: string;
  documentoId: string;
  nomeArquivo: string;
  blob: Blob;
  dataCriacao: string;
  tamanho: number;
}

const DB_NAME = 'gerareciboonline_pdfs';
const DB_VERSION = 1;
const STORE_NAME = 'pdfs';

@Injectable({
  providedIn: 'root'
})
export class PdfStorageService {
  private db: IDBDatabase | null = null;
  private dbReady: Promise<IDBDatabase>;
  private isAvailable = typeof indexedDB !== 'undefined';

  constructor() {
    this.dbReady = this.isAvailable ? this.initDB() : Promise.resolve(null as any);
  }

  private initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB not available'));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('Erro ao abrir IndexedDB:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('documentoId', 'documentoId', { unique: false });
          store.createIndex('dataCriacao', 'dataCriacao', { unique: false });
        }
      };
    });
  }

  private async getDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;
    const db = await this.dbReady;
    if (!db) throw new Error('IndexedDB not available');
    return db;
  }

  async salvarPdf(documentoId: string, nomeArquivo: string, blob: Blob): Promise<PdfArmazenado> {
    if (!this.isAvailable) {
      throw new Error('IndexedDB not available');
    }
    const db = await this.getDB();

    const pdf: PdfArmazenado = {
      id: this.gerarId(),
      documentoId,
      nomeArquivo,
      blob,
      dataCriacao: new Date().toISOString(),
      tamanho: blob.size
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.add(pdf);

      request.onsuccess = () => resolve(pdf);
      request.onerror = () => reject(request.error);
    });
  }

  async listarPdfs(): Promise<PdfArmazenado[]> {
    if (!this.isAvailable) {
      return [];
    }
    const db = await this.getDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const pdfs = request.result as PdfArmazenado[];
        // Ordena por data de criação decrescente
        pdfs.sort((a, b) => new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime());
        resolve(pdfs);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async buscarPorDocumentoId(documentoId: string): Promise<PdfArmazenado[]> {
    if (!this.isAvailable) {
      return [];
    }
    const db = await this.getDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('documentoId');
      const request = index.getAll(documentoId);

      request.onsuccess = () => {
        const pdfs = request.result as PdfArmazenado[];
        pdfs.sort((a, b) => new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime());
        resolve(pdfs);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async buscarPorId(id: string): Promise<PdfArmazenado | undefined> {
    if (!this.isAvailable) {
      return undefined;
    }
    const db = await this.getDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result as PdfArmazenado | undefined);
      request.onerror = () => reject(request.error);
    });
  }

  async excluirPdf(id: string): Promise<boolean> {
    if (!this.isAvailable) {
      return false;
    }
    const db = await this.getDB();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  }

  async excluirPdfsDoDocumento(documentoId: string): Promise<number> {
    const pdfs = await this.buscarPorDocumentoId(documentoId);
    let count = 0;
    
    for (const pdf of pdfs) {
      await this.excluirPdf(pdf.id);
      count++;
    }
    
    return count;
  }

  async abrirPdf(pdf: PdfArmazenado): Promise<void> {
    const url = URL.createObjectURL(pdf.blob);
    window.open(url, '_blank');
    // Limpa a URL após um tempo
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  async baixarPdf(pdf: PdfArmazenado): Promise<void> {
    const url = URL.createObjectURL(pdf.blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = pdf.nomeArquivo;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  formatarTamanho(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  private gerarId(): string {
    return 'pdf_' + Date.now().toString(36) + Math.random().toString(36).substring(2);
  }
}
