import { Injectable } from '@angular/core';
import { TDocumentDefinitions, Content } from 'pdfmake/interfaces';

export interface ReciboSimplesData {
  valor: number;
  dataRecibo: string;
  destinatarioNome: string;
  destinatarioCpfCnpj?: string;
  referenteA?: string;
  cidade?: string;
  estado?: string;
  emissorNome: string;
  emissorCpfCnpj?: string;
  emissorTelefone?: string;
  formaPagamento: string;
  formaPagamentoLabel: string;
  duasVias: boolean;
  logo?: string;
  imagensAnexas?: string[];
}

export interface DeclaracaoHipossuficienciaData {
  nome: string;
  estadoCivil: string;
  profissao: string;
  rg: string;
  cpf: string;
  cep: string;
  endereco: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  data: string;
}

@Injectable({
  providedIn: 'root'
})
export class PdfGeneratorService {
  private pdfMakeInstance: any = null;

  private async getPdfMake(): Promise<any> {
    if (this.pdfMakeInstance) {
      return this.pdfMakeInstance;
    }

    const pdfMakeModule = await import('pdfmake/build/pdfmake');
    const pdfFontsModule = await import('pdfmake/build/vfs_fonts');
    
    this.pdfMakeInstance = pdfMakeModule.default || pdfMakeModule;
    const fonts = (pdfFontsModule as any).default || pdfFontsModule;
    this.pdfMakeInstance.vfs = fonts.pdfMake?.vfs || fonts.vfs;
    
    return this.pdfMakeInstance;
  }

  gerarDefinicaoReciboSimples(dados: ReciboSimplesData): TDocumentDefinitions {
    const valorFormatado = this.formatarMoeda(dados.valor);
    const dataFormatada = this.formatarData(dados.dataRecibo);

    const gerarVia = (): Content[] => {
      const content: Content[] = [];

      if (dados.logo) {
        content.push({
          image: dados.logo,
          width: 100,
          alignment: 'center',
          margin: [0, 0, 0, 10]
        });
      }

      content.push({
        text: 'RECIBO',
        style: 'header',
        alignment: 'center'
      });

      content.push({
        text: `Valor: ${valorFormatado}`,
        style: 'valor',
        alignment: 'right',
        margin: [0, 10, 0, 20]
      });

      let corpoTexto = `Recebi de ${dados.destinatarioNome}`;
      if (dados.destinatarioCpfCnpj) {
        corpoTexto += `, CPF/CNPJ: ${dados.destinatarioCpfCnpj}`;
      }
      corpoTexto += `, a importância de ${valorFormatado}`;
      if (dados.referenteA) {
        corpoTexto += `, referente a: ${dados.referenteA}`;
      }
      corpoTexto += '.';

      content.push({
        text: corpoTexto,
        style: 'body',
        margin: [0, 0, 0, 10]
      });

      content.push({
        text: `Forma de Pagamento: ${dados.formaPagamentoLabel}`,
        style: 'body',
        margin: [0, 0, 0, 10]
      });

      let localData = '';
      if (dados.cidade || dados.estado) {
        localData = `${dados.cidade || ''}${dados.cidade && dados.estado ? ', ' : ''}${dados.estado || ''}, ${dataFormatada}`;
      } else {
        localData = dataFormatada;
      }

      content.push({
        text: localData,
        style: 'body',
        alignment: 'right',
        margin: [0, 10, 0, 30]
      });

      content.push({
        canvas: [{ type: 'line', x1: 150, y1: 0, x2: 400, y2: 0, lineWidth: 1 }],
        alignment: 'center',
        margin: [0, 20, 0, 5]
      });

      content.push({
        text: dados.emissorNome,
        alignment: 'center',
        style: 'assinatura'
      });

      if (dados.emissorCpfCnpj) {
        content.push({
          text: `CPF/CNPJ: ${dados.emissorCpfCnpj}`,
          alignment: 'center',
          style: 'assinaturaInfo'
        });
      }

      if (dados.emissorTelefone) {
        content.push({
          text: `Telefone: ${dados.emissorTelefone}`,
          alignment: 'center',
          style: 'assinaturaInfo'
        });
      }

      return content;
    };

    const content: Content[] = [];
    content.push(...gerarVia());

    if (dados.duasVias) {
      content.push({
        text: '- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -',
        alignment: 'center',
        margin: [0, 30, 0, 30],
        fontSize: 10,
        color: '#666'
      });
      content.push(...gerarVia());
    }

    if (dados.imagensAnexas && dados.imagensAnexas.length > 0) {
      content.push({ text: '', pageBreak: 'before' });
      content.push({
        text: 'Anexos',
        style: 'subheader',
        margin: [0, 0, 0, 20]
      });

      for (const img of dados.imagensAnexas) {
        content.push({
          image: img,
          fit: [400, 300], // Largura máxima 400, altura máxima 300
          alignment: 'center',
          margin: [0, 0, 0, 20]
        });
      }
    }

    return {
      content,
      styles: {
        header: { fontSize: 24, bold: true, margin: [0, 0, 0, 10] },
        subheader: { fontSize: 16, bold: true },
        valor: { fontSize: 14, bold: true, color: '#333' },
        body: { fontSize: 12, lineHeight: 1.5 },
        assinatura: { fontSize: 12, bold: true },
        assinaturaInfo: { fontSize: 10, color: '#666' }
      },
      pageSize: 'A4',
      pageMargins: [40, 40, 40, 40]
    };
  }

  gerarDefinicaoDeclaracaoHipossuficiencia(dados: DeclaracaoHipossuficienciaData): TDocumentDefinitions {
    return {
      content: [
        {
          text: 'DECLARAÇÃO DE HIPOSSUFICIÊNCIA',
          fontSize: 18,
          bold: true,
          alignment: 'center',
          margin: [0, 40, 0, 40]
        },
        {
          text: [
            { text: 'Eu, ', fontSize: 12 },
            { text: dados.nome, fontSize: 12, bold: true },
            { text: ', ', fontSize: 12 },
            { text: dados.estadoCivil, fontSize: 12, bold: true },
            { text: ', ', fontSize: 12 },
            { text: dados.profissao, fontSize: 12, bold: true },
            { text: ', portador(a) do RG nº ', fontSize: 12 },
            { text: dados.rg, fontSize: 12, bold: true },
            { text: ' e inscrito(a) no CPF sob o nº ', fontSize: 12 },
            { text: dados.cpf, fontSize: 12, bold: true },
            { text: ', residente na ', fontSize: 12 },
            { text: dados.endereco, fontSize: 12, bold: true },
            { text: ', bairro ', fontSize: 12 },
            { text: dados.bairro, fontSize: 12, bold: true },
            { text: ', CEP ', fontSize: 12 },
            { text: dados.cep, fontSize: 12, bold: true },
            { text: ', na cidade de ', fontSize: 12 },
            { text: dados.cidade, fontSize: 12, bold: true },
            { text: ' - ', fontSize: 12 },
            { text: dados.estado, fontSize: 12, bold: true },
            { text: '.', fontSize: 12 }
          ],
          alignment: 'justify',
          margin: [0, 0, 0, 30]
        },
        {
          text: 'DECLARO, para os devidos fins e sob as penas da lei, que não possuo condições financeiras de arcar com as custas processuais e honorários advocatícios sem prejuízo do sustento próprio e de minha família, razão pela qual requeiro os benefícios da JUSTIÇA GRATUITA, nos termos do artigo 98 e seguintes do Código de Processo Civil (Lei nº 13.105/2015) e da Lei nº 1.060/50.',
          fontSize: 12,
          alignment: 'justify',
          margin: [0, 0, 0, 40]
        },
        {
          text: [
            { text: dados.cidade, fontSize: 12, bold: true },
            { text: ', ', fontSize: 12 },
            { text: this.formatarData(dados.data), fontSize: 12, bold: true }
          ],
          alignment: 'right',
          margin: [0, 0, 0, 100]
        },
        {
          text: '_'.repeat(50),
          alignment: 'center',
          margin: [0, 0, 0, 5]
        },
        {
          text: dados.nome,
          fontSize: 12,
          bold: true,
          alignment: 'center'
        },
        {
          text: `CPF: ${dados.cpf}`,
          fontSize: 10,
          alignment: 'center'
        }
      ],
      pageSize: 'A4',
      pageMargins: [40, 40, 40, 40]
    };
  }

  async gerarPdfBlob(docDefinition: TDocumentDefinitions): Promise<Blob> {
    try {
      const pdfMake = await this.getPdfMake();

      return new Promise((resolve, reject) => {
        const timeoutId = setTimeout(() => {
          reject(new Error('Timeout ao gerar PDF'));
        }, 30000);

        try {
          const pdfDocGenerator = pdfMake.createPdf(docDefinition);

          if (!pdfDocGenerator) {
            clearTimeout(timeoutId);
            reject(new Error('Falha ao criar document generator'));
            return;
          }

          if (pdfDocGenerator.pdfDocumentPromise instanceof Promise) {
            clearTimeout(timeoutId);

            pdfDocGenerator.pdfDocumentPromise
              .then((pdfDoc: any) => {
                const chunks: any[] = [];

                pdfDoc.on('data', (chunk: any) => {
                  chunks.push(chunk);
                });

                pdfDoc.on('end', () => {
                  const blob = new Blob(chunks as BlobPart[], { type: 'application/pdf' });
                  resolve(blob);
                });

                pdfDoc.on('error', (error: any) => {
                  reject(error);
                });

                if (typeof pdfDoc.end === 'function') {
                  pdfDoc.end();
                }
              })
              .catch((error: any) => {
                reject(error);
              });
          } else if (pdfDocGenerator.bufferPromise && typeof pdfDocGenerator.bufferPromise.then === 'function') {
            clearTimeout(timeoutId);

            pdfDocGenerator.bufferPromise
              .then((buffer: ArrayBuffer) => {
                const blob = new Blob([buffer], { type: 'application/pdf' });
                resolve(blob);
              })
              .catch((error: any) => {
                reject(error);
              });
          } else {
            try {
              pdfDocGenerator.getBase64((base64: string) => {
                clearTimeout(timeoutId);
                try {
                  const binaryString = atob(base64);
                  const bytes = new Uint8Array(binaryString.length);
                  for (let i = 0; i < binaryString.length; i++) {
                    bytes[i] = binaryString.charCodeAt(i);
                  }
                  const blob = new Blob([bytes], { type: 'application/pdf' });
                  resolve(blob);
                } catch (conversionError) {
                  reject(conversionError);
                }
              });
            } catch (getBase64Error) {
              clearTimeout(timeoutId);
              reject(getBase64Error);
            }
          }
        } catch (error) {
          clearTimeout(timeoutId);
          reject(error);
        }
      });
    } catch (error) {
      throw error;
    }
  }

  async downloadPdf(docDefinition: TDocumentDefinitions, nomeArquivo: string): Promise<void> {
    const pdfMake = await this.getPdfMake();
    return new Promise((resolve, reject) => {
      try {
        const pdfDocGenerator = pdfMake.createPdf(docDefinition);
        pdfDocGenerator.download(nomeArquivo, () => {
          resolve();
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  async abrirPdf(docDefinition: TDocumentDefinitions): Promise<void> {
    const pdfMake = await this.getPdfMake();
    return new Promise((resolve, reject) => {
      try {
        const pdfDocGenerator = pdfMake.createPdf(docDefinition);
        pdfDocGenerator.open();
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }

  exportarDefinicaoParaBackend(docDefinition: TDocumentDefinitions): string {
    return JSON.stringify(docDefinition);
  }

  private formatarMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  }

  private formatarData(dataISO: string): string {
    const data = new Date(dataISO);
    return new Intl.DateTimeFormat('pt-BR').format(data);
  }

  private formatarDataExtenso(dataISO: string): string {
    const data = new Date(dataISO);
    return new Intl.DateTimeFormat('pt-BR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(data);
  }
}
