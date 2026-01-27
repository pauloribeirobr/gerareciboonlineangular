import { Injectable } from '@angular/core';
import { Documento, ReciboSimples, DeclaracaoHipossuficiencia } from '../models';

const STORAGE_KEY = 'gerareciboonline_documentos';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  private getAll(): Documento[] {
    if (typeof localStorage === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  private saveAll(documentos: Documento[]): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(documentos));
  }

  listarDocumentos(): Documento[] {
    return this.getAll();
  }

  buscarPorId(id: string): Documento | undefined {
    return this.getAll().find(d => d.id === id);
  }

  salvarReciboSimples(recibo: Omit<ReciboSimples, 'id' | 'dataCriacao' | 'dataAtualizacao'>): ReciboSimples {
    const documentos = this.getAll();
    const novoRecibo: ReciboSimples = {
      ...recibo,
      id: this.gerarId(),
      dataCriacao: new Date().toISOString(),
      dataAtualizacao: new Date().toISOString()
    };
    documentos.push(novoRecibo);
    this.saveAll(documentos);
    return novoRecibo;
  }

  atualizarReciboSimples(id: string, recibo: Partial<ReciboSimples>): ReciboSimples | null {
    const documentos = this.getAll();
    const index = documentos.findIndex(d => d.id === id);
    if (index === -1) return null;
    
    const atualizado = {
      ...documentos[index],
      ...recibo,
      dataAtualizacao: new Date().toISOString()
    } as ReciboSimples;
    
    documentos[index] = atualizado;
    this.saveAll(documentos);
    return atualizado;
  }

  salvarDeclaracaoHipossuficiencia(declaracao: Omit<DeclaracaoHipossuficiencia, 'id' | 'dataCriacao' | 'dataAtualizacao'>): DeclaracaoHipossuficiencia {
    const documentos = this.getAll();
    const novaDeclaracao: DeclaracaoHipossuficiencia = {
      ...declaracao,
      id: this.gerarId(),
      dataCriacao: new Date().toISOString(),
      dataAtualizacao: new Date().toISOString()
    };
    documentos.push(novaDeclaracao);
    this.saveAll(documentos);
    return novaDeclaracao;
  }

  atualizarDeclaracaoHipossuficiencia(id: string, declaracao: Partial<DeclaracaoHipossuficiencia>): DeclaracaoHipossuficiencia | null {
    const documentos = this.getAll();
    const index = documentos.findIndex(d => d.id === id);
    if (index === -1) return null;
    
    const atualizado = {
      ...documentos[index],
      ...declaracao,
      dataAtualizacao: new Date().toISOString()
    } as DeclaracaoHipossuficiencia;
    
    documentos[index] = atualizado;
    this.saveAll(documentos);
    return atualizado;
  }

  excluir(id: string): boolean {
    const documentos = this.getAll();
    const novaLista = documentos.filter(d => d.id !== id);
    if (novaLista.length === documentos.length) return false;
    this.saveAll(novaLista);
    return true;
  }

  private gerarId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  // Método para exportar dados para API futura
  exportarParaAPI(): { documentos: Documento[], versao: string, exportadoEm: string } {
    return {
      documentos: this.getAll(),
      versao: '1.0.0',
      exportadoEm: new Date().toISOString()
    };
  }

  // Método para importar dados de API futura
  importarDeAPI(dados: { documentos: Documento[] }): void {
    this.saveAll(dados.documentos);
  }
}
