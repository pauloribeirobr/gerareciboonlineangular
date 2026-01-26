export interface DeclaracaoHipossuficiencia {
  id: string;
  tipo: 'declaracao-hipossuficiencia';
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
  dataCriacao: string;
  dataAtualizacao: string;
}

export const ESTADOS_CIVIS = [
  'Solteiro(a)',
  'Casado(a)',
  'Divorciado(a)',
  'Viúvo(a)',
  'Separado(a)',
  'União Estável'
];

export const TEXTO_DECLARACAO = 'Declaro que, em função de minha condição financeira, não tenho condições de arcar com o pagamento das custas processuais, sob pena de implicar em prejuízo próprio e de minha família, nos termos do art. 5°, LXXIV, da Constituição da República e da Lei n° 1.060/50.';
