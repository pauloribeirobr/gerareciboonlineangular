# Gerar Recibo Online

POC de um sistema para geração de recibos e declarações em formato PDF (HTML para impressão A4).

## Funcionalidades

### Recibo Simples com Logo (`/recibo-simples-com-logo/`)
- Valor e data do recibo
- Dados do destinatário (nome, CPF/CNPJ)
- Referência do pagamento
- Cidade e Estado
- Dados do emissor (nome, CPF/CNPJ, telefone)
- Formas de pagamento: PIX, Dinheiro, Cheque, Depósito, Boleto, Cartão de Crédito
- Opção de 2 vias
- Upload de logo
- Anexar múltiplas imagens

### Declaração de Hipossuficiência (`/declaracao-de-hipossuficiencia/`)
- Dados pessoais completos
- Endereço completo com CEP
- Texto padrão conforme legislação
- Formatação para impressão A4

## Tecnologias

- Angular 21
- Angular Material (tema padrão indigo-pink)
- PWA (para acesso à câmera)
- LocalStorage para persistência (preparado para API futura)

## Como Executar

```bash
# Instalar dependências
npm install

# Executar em modo desenvolvimento (acessível via rede)
ng serve --host 0.0.0.0

# Executar com HTTPS (necessário para câmera em smartphones)
ng serve --host 0.0.0.0 --ssl --ssl-key ssl/server.key --ssl-cert ssl/server.crt

# Build para produção
ng build
```

## Acesso via Smartphone

Para usar a câmera no smartphone, é necessário acessar via HTTPS:
1. Execute o servidor com a opção `--ssl` (veja acima)
2. No smartphone, aceite o certificado auto-assinado
3. Acesse `https://<IP-DO-PC>:4200`

## Estrutura do Projeto

```
src/app/
├── components/
│   └── foto-dialog/          # Componente para captura de fotos
├── models/
│   ├── recibo-simples.model.ts
│   └── declaracao-hipossuficiencia.model.ts
├── pages/
│   ├── home/                 # Página inicial com cards
│   ├── recibo-simples/       # Formulário de recibo
│   └── declaracao-hipossuficiencia/
├── services/
│   └── storage.service.ts    # Persistência em LocalStorage
└── app.routes.ts             # Rotas da aplicação
```

## API (Futura)

O `StorageService` já possui métodos `exportarParaAPI()` e `importarDeAPI()` preparados para integração com backend.

## Licença

POC - Projeto de demonstração
