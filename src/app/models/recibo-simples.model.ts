export type FormaPagamento = 'pix' | 'dinheiro' | 'cheque' | 'deposito' | 'boleto' | 'cartao_credito';

export interface ReciboSimples {
  id: string;
  tipo: 'recibo-simples';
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
  formaPagamento: FormaPagamento;
  duasVias: boolean;
  logo?: string;
  imagensAnexas: string[];
  dataCriacao: string;
  dataAtualizacao: string;
}

export const FORMAS_PAGAMENTO: { value: FormaPagamento; label: string }[] = [
  { value: 'pix', label: 'PIX' },
  { value: 'dinheiro', label: 'Dinheiro' },
  { value: 'cheque', label: 'Cheque' },
  { value: 'deposito', label: 'Depósito em Conta' },
  { value: 'boleto', label: 'Boleto' },
  { value: 'cartao_credito', label: 'Cartão de Crédito' }
];

export const ESTADOS_BRASIL = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG',
  'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];
