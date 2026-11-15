# Oficina do Sim

Plataforma de vendas e apresentação de produtos personalizados para casamentos, desenvolvida para a Oficina do Sim.

🌐 **Site:** https://oficinadosim.com.br

## Sobre o projeto

A Oficina do Sim é uma loja virtual especializada em produtos e detalhes personalizados para casamentos, oferecendo itens para padrinhos, lembrancinhas, acessórios e outros produtos relacionados ao universo de casamentos.

O projeto busca oferecer uma experiência de navegação simples, elegante e responsiva, facilitando a descoberta de produtos e a solicitação de orçamentos.

## Tecnologias utilizadas

- **React 19** — construção da interface.
- **TypeScript** — tipagem e segurança do código.
- **Vite** — ambiente de desenvolvimento e build.
- **Tailwind CSS** — estilização e responsividade.
- **Supabase** — banco de dados, autenticação e armazenamento.
- **Lucide React** — biblioteca de ícones.
- **Vercel** — hospedagem e publicação.

## Funcionalidades

### Loja virtual
- Catálogo de produtos.
- Navegação por categorias.
- Busca de produtos.
- Detalhes e imagens dos produtos.
- Sacola de compras.
- Personalizações e observações dos produtos.
- Solicitação de orçamento consolidado pelo WhatsApp.

### Experiência do usuário
- Layout responsivo para desktop, tablet e dispositivos móveis.
- Navegação adaptada para mobile.
- Visualização ampliada de imagens.
- Seções institucionais.
- Integração com redes sociais.
- Informações de contato e políticas da loja.

### Painel administrativo
- Gerenciamento de produtos.
- Gerenciamento de categorias.
- Organização das categorias em destaque na página inicial.
- Controle de informações e imagens.

### Módulo de orçamentos
- Registro de solicitações de orçamento.
- Numeração automática.
- Identificação dos produtos e quantidades.
- Preservação dos preços no momento da solicitação.
- Controle de status.
- Histórico de alterações.
- Proteção contra registros duplicados por idempotência.
- Integração com o WhatsApp.

**Observação:** o módulo de orçamentos depende da configuração e aplicação das migrations correspondentes no Supabase.

## Como executar o projeto

### 1. Pré-requisitos

- Node.js instalado.
- npm instalado.
- Acesso ao projeto Supabase.
- Git instalado.

### 2. Clonar o repositório

```bash
git clone https://github.com/vitorlucasreal/oficina-do-sim.git
```

### 3. Entrar na pasta

```bash
cd oficina-do-sim
```

### 4. Instalar dependências

```bash
npm install
```

### 5. Configurar variáveis de ambiente

Configure as credenciais necessárias do Supabase e demais integrações conforme os arquivos de configuração do projeto.

Não compartilhe chaves privadas ou credenciais no repositório.

### 6. Executar em desenvolvimento

```bash
npm run dev
```

### 7. Gerar build de produção

```bash
npm run build
```

## Estrutura do projeto

```text
oficina-do-sim/
│
├── public/
│   └── Arquivos estáticos
│
├── src/
│   ├── components/
│   │   ├── admin/
│   │   └── Componentes da interface
│   │
│   ├── hooks/
│   ├── services/
│   ├── assets/
│   ├── App.tsx
│   ├── data.ts
│   └── types.ts
│
├── supabase/
│   └── migrations/
│
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Banco de dados

O projeto utiliza Supabase para persistência de dados e controle de acesso.

As migrations ficam organizadas em:

```text
supabase/migrations/
```

Elas devem ser aplicadas no projeto Supabase correspondente antes de utilizar as funcionalidades que dependem das estruturas criadas por elas.

O controle de acesso utiliza políticas de Row Level Security (RLS) e funções PostgreSQL quando necessário.

## Publicação

O projeto utiliza a Vercel para hospedagem.

O fluxo de publicação é integrado ao GitHub:

1. Alterações são realizadas no código.
2. Os arquivos são revisados e testados.
3. As alterações são enviadas para a branch `main`.
4. A Vercel identifica o novo commit.
5. O deploy é iniciado automaticamente.

## Testes e validação

Antes de publicar alterações, recomenda-se executar:

```bash
npx tsc --noEmit
npm run build
```

Também devem ser testados os fluxos principais da loja, especialmente:

- Navegação e busca.
- Visualização dos produtos.
- Adição e remoção de itens da sacola.
- Solicitação de orçamento.
- Integração com WhatsApp.
- Painel administrativo.
- Autenticação e permissões.

## Repositório

GitHub: https://github.com/vitorlucasreal/oficina-do-sim

## Domínio

https://oficinadosim.com.br

---

**Oficina do Sim**  
Detalhes que fazem parte de grandes histórias.