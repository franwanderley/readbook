# Design Document: Skills Learning Tracker (ReadBook)

Este documento descreve as definições de arquitetura, banco de dados, fluxos de autenticação e rotas para a implementação do projeto **Skills Learning Tracker** (ReadBook).

---

## 1. Resumo do Entendimento

* **Objetivo:** Ajudar usuários a criarem e manterem um hábito consistente de leitura, permitindo registrar sessões diárias de forma simples e visualizando o progresso através de um heatmap de contribuições (estilo GitHub).
* **Escopo Principal:** 
  * Autenticação híbrida (E-mail/Senha tradicional + Login social do Google).
  * Integração com a Google Books API (busca e detalhes do livro).
  * Registro de leitura diária fornecendo a página atual onde o usuário parou e notas opcionais.
  * Heatmap de progresso baseado em meta diária global de leitura configurada pelo usuário.
* **Não-Escopo:** Venda ou aluguel de livros, leitor de arquivos interno (PDF/EPUB) ou funcionalidades sociais (feed de amigos, comentários).

---

## 2. Decisões de Arquitetura (Decision Log)

1. **Estrutura de Repositório (Monorepo Desacoplado)**
   * **Decisão:** Diretórios independentes `/api` e `/web` no mesmo repositório Git, sem gerenciar workspaces compartilhados do npm/yarn.
   * **Motivo:** Simplifica a configuração inicial, reduz a barreira operacional e permite inicializar ou rodar cada serviço de forma totalmente isolada.

2. **Relação com API do Google Books (Referência de ID)**
   * **Decisão:** O banco de dados salva apenas o ID do livro retornado pelo Google Books. Todas as informações do livro (capa, título, páginas totais) são consumidas em tempo real diretamente da API.
   * **Motivo:** Evita duplicação desnecessária de dados no banco local e reduz o esforço de sincronização de informações.

3. **Métrica do Heatmap de Contribuições (Meta Global por Perfil)**
   * **Decisão:** Uma única meta configurada no perfil do usuário (ex: 15 páginas/dia) define a cor dos blocos do heatmap.
   * **Motivo:** Abordagem intuitiva e motivadora. Diferencia leituras abaixo da meta (verde claro) de leituras que atingiram ou superaram a meta (verde forte).

4. **Registro de Leitura (Página Atual Acumulada)**
   * **Decisão:** O usuário registra em qual página parou de ler. O sistema calcula a diferença em relação à leitura anterior para computar as páginas lidas no dia.
   * **Motivo:** Excelente experiência de usuário (UX), simulando fielmente o uso de um marcador físico de páginas.

---

## 3. Estrutura de Diretórios do Monorepo

```text
/readbook
├── api/                  # Backend Fastify + Prisma
│   ├── prisma/           # Schema e migrações do banco
│   │   └── schema.prisma
│   ├── src/
│   │   ├── plugins/      # Autenticação JWT e middlewares
│   │   ├── routes/       # Definições de endpoints
│   │   └── server.ts     # Ponto de entrada
│   ├── package.json
│   └── tsconfig.json
└── web/                  # Frontend Next.js + React + Tailwind
    ├── src/
    │   ├── app/          # Estrutura do App Router
    │   ├── components/   # Componentes globais (Heatmap, BookCard)
    │   └── services/     # Serviços de consumo da API (Fetch)
    ├── package.json
    └── tsconfig.json
```

---

## 4. Modelagem do Banco de Dados (Prisma Schema)

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id           String       @id @default(uuid())
  email        String       @unique
  name         String
  passwordHash String?      // Nulo caso o usuário utilize apenas login social
  dailyGoal    Int          @default(15) // Meta de leitura diária
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt
  logs         ReadingLog[]

  @@map("users")
}

model ReadingLog {
  id           String   @id @default(uuid())
  userId       String
  googleBookId String   // ID do livro na Google Books API
  stoppedPage  Int      // Página em que o usuário parou
  pagesRead    Int      // Páginas lidas no dia (calculado no insert)
  notes        String?  @db.Text
  createdAt    DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("reading_logs")
}
```

---

## 5. Especificações da API (Fastify + Swagger/Scalar)

### Rotas de Autenticação (`/auth`)
* `POST /auth/signup`
  * Body: `{ email, password, name }`
  * Cria usuário criptografando a senha com hash seguro (`bcrypt`).
* `POST /auth/login`
  * Body: `{ email, password }`
  * Verifica credenciais e retorna token JWT.
* `POST /auth/google`
  * Body: `{ token }`
  * Valida o token de OAuth fornecido pelo Google, recupera as informações básicas (e-mail, nome) do usuário, registra no banco de dados caso seja o primeiro acesso e gera o token JWT do sistema.

### Rotas de Logs de Leitura (`/logs` - Requer Autenticação JWT)
* `POST /logs`
  * Body: `{ googleBookId, stoppedPage, notes }`
  * Processo: Busca o último log do usuário para esse livro. Calcula a diferença e salva `pagesRead`.
* `GET /logs/heatmap`
  * Response: Retorna dados agregados por dia para o heatmap: `[{ date: "2026-07-07", totalPages: 18, goalMet: true }]`.
* `GET /logs/history/:googleBookId`
  * Response: Histórico de progresso e notas cadastradas para o livro específico.

### Rotas de Proxy de Livros (`/books`)
* `GET /books/search?q=...`
  * Consulta a API do Google Books no servidor e devolve os resultados filtrados ao frontend, prevenindo problemas de CORS.
* `GET /books/:id`
  * Retorna os detalhes de um único livro com base no ID da API do Google Books.

---

## 6. Telas do Frontend (Next.js)

* **`/login` & `/signup`:** Login/Cadastro manual e integração do botão de autenticação social do Google.
* **`/` (Dashboard):** 
  * Configuração da meta diária.
  * Componente de **Heatmap**: Grid anual contendo os dias do ano coloridos com base nas leituras registradas.
  * Listagem dos livros rastreados atualmente pelo usuário (resolvendo os metadados dinamicamente via backend a partir dos IDs no histórico).
* **`/search`:** Barra de busca para encontrar livros na Google Books API e adicioná-los à estante de rastreamento.
* **`/books/[id]`:** Exibição dos dados do livro, formulário para registrar leitura diária atualizando a página onde parou, e timeline histórica com notas e progresso relativo de páginas.

---

## 7. Requisitos Não-Funcionais

* **Segurança:** Hashes de senha robustos, chaves JWT seguras e comunicação backend-frontend utilizando HTTPS. Tokens armazenados em cookies HTTP-Only no frontend.
* **Desempenho:** Carregamento rápido de tela com Next.js Server Components para os dados estruturais e Fetch no cliente para os dados dinâmicos. APIs leves em Fastify com tempo de resposta médio inferior a 200ms.
