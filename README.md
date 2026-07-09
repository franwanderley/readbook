# ReadBook 📚 (Skills Learning Tracker)

> Ajudando você a construir e manter um hábito consistente de leitura por meio de gamificação.

**ReadBook** é um gerenciador e rastreador de hábitos de leitura que permite aos usuários registrar seu progresso de leitura diário e visualizar o desempenho ao longo do ano por meio de um **Heatmap de Contribuições** (no estilo clássico de commits do GitHub).

---

## 🚀 Funcionalidades Principais

- **Autenticação Híbrida**: Login tradicional com e-mail e senha seguro (`bcryptjs`) ou Login Social rápido com Google OAuth.
- **Busca Integrada de Livros**: Integração em tempo real com a **Google Books API** para buscar livros e carregar detalhes como número total de páginas, autor, capa e editora.
- **Rastreador de Progresso Inteligente**: Registro prático indicando a página onde o usuário parou. O sistema calcula automaticamente o número de páginas lidas no dia.
- **Meta Diária Customizável**: Configure uma meta diária global de leitura (ex: 15 páginas por dia) para medir seu progresso.
- **Heatmap Interativo**: Visualize sua consistência anual com quadradinhos coloridos representando se a meta diária foi atingida.
- **Notas e Histórico**: Registre observações, pensamentos e notas de leitura para cada dia.

---

## 🛠️ Tecnologias Utilizadas

### Backend (`/api`)
- **Node.js** com **Fastify**: Servidor web assíncrono de alto desempenho.
- **TypeScript**: Tipagem estática para robustez e produtividade.
- **Prisma ORM**: Modelagem de dados limpa e consultas eficientes.
- **PostgreSQL (Neon DB)**: Banco de dados relacional hospedado em nuvem.
- **Zod**: Validação rigorosa de esquemas de API.
- **JWT (JSON Web Tokens)**: Segurança nos fluxos de autenticação.

### Frontend (`/web`)
- **Next.js 16** (App Router): Renderização híbrida inteligente.
- **React**: Biblioteca para construção de interfaces modernas.
- **TailwindCSS**: Estilização baseada em utilitários de alta performance.
- **SWR (Stale-While-Revalidate)**: Cache e sincronização de dados eficiente no cliente.
- **Lucide React**: Biblioteca de ícones modernos e minimalistas.

---

## 📂 Estrutura de Diretórios

```text
/readbook
├── api/                  # Backend Fastify + Prisma
│   ├── prisma/           # Schema e migrações do banco de dados
│   ├── src/
│   │   ├── config/       # Configurações unificadas e variáveis de ambiente
│   │   ├── controllers/  # Controladores de rotas
│   │   ├── repositories/ # Camada de persistência/acesso ao banco
│   │   ├── routes/       # Definições dos endpoints da API
│   │   ├── services/     # Regras de negócio da aplicação
│   │   └── validators/   # Validações de entrada de dados com Zod
│   └── package.json
└── web/                  # Frontend Next.js + React + Tailwind
    ├── src/
    │   ├── app/          # Páginas e rotas (Next.js App Router)
    │   ├── components/   # Componentes globais (Heatmap, BookCard, etc.)
    │   └── services/     # Cliente da API e chamadas http
    └── package.json
```

---

## ⚙️ Configuração do Ambiente

O projeto é dividido em dois diretórios independentes: `/api` e `/web`.

### 1. Configurando o Backend (`/api`)

1. Navegue até o diretório do backend:
   ```bash
   cd api
   ```
2. Crie o arquivo `.env` com base no `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Preencha as variáveis de ambiente necessárias:
   - `DATABASE_URL`: URL de conexão do PostgreSQL.
   - `JWT_SECRET`: Uma chave secreta segura para os tokens da sua aplicação.
   - `GOOGLE_CLIENT_ID`: ID do Cliente OAuth obtido no Google Cloud Console.
   - `GOOGLE_API_KEY`: Chave de API da Google Cloud para consultas anônimas à API de Books.

4. Instale as dependências:
   ```bash
   npm install
   ```
5. Rode as migrações do Prisma para criar as tabelas no banco de dados:
   ```bash
   npx prisma migrate dev
   ```

### 2. Configurando o Frontend (`/web`)

1. Navegue até o diretório do frontend:
   ```bash
   cd ../web
   ```
2. Crie o arquivo `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL="http://localhost:3333"
   NEXT_PUBLIC_GOOGLE_CLIENT_ID="SEU_GOOGLE_CLIENT_ID_AQUI.apps.googleusercontent.com"
   ```
3. Instale as dependências:
   ```bash
   npm install
   ```

---

## 🚦 Executando o Projeto localmente

Para rodar os serviços em ambiente de desenvolvimento local:

### Iniciar o Backend
```bash
cd api
npm run dev
```
O servidor da API estará rodando em [http://localhost:3333](http://localhost:3333).

### Iniciar o Frontend
```bash
cd web
npm run dev
```
O frontend Next.js estará acessível em [http://localhost:3000](http://localhost:3000).

---

## 🔒 Configurações do Google OAuth (Atenção)

Para que a autenticação social funcione corretamente:

1. No [Google Cloud Console](https://console.cloud.google.com/), crie um projeto e configure as credenciais de **ID do cliente OAuth 2.0**.
2. Certifique-se de que a variável `GOOGLE_CLIENT_ID` termime com `.apps.googleusercontent.com` (não confunda com o *Client Secret*).
3. Adicione `http://localhost:3000` e `http://127.0.0.1:3000` em **Origens autorizadas do JavaScript (Authorized JavaScript origins)** nas configurações de credencial no console do Google.
