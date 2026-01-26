export type { ReciboSimples, FormaPagamento } from './recibo-simples.model';
export { FORMAS_PAGAMENTO, ESTADOS_BRASIL } from './recibo-simples.model';
export type { DeclaracaoHipossuficiencia } from './declaracao-hipossuficiencia.model';
export { ESTADOS_CIVIS, TEXTO_DECLARACAO } from './declaracao-hipossuficiencia.model';

export type Documento = import('./recibo-simples.model').ReciboSimples | import('./declaracao-hipossuficiencia.model').DeclaracaoHipossuficiencia;
