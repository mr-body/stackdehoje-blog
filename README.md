# Stackdehoje

**Stackdehoje** é um blog de tecnologia, programação e desenvolvimento de software criado por **Walter Alexandre Santana**. O projeto combina a velocidade do Astro com o Directus como CMS headless, oferecendo uma interface responsiva, suporte a tema claro/escuro, artigos em Markdown ou HTML e uma experiência de leitura otimizada para desenvolvedores.

Site público: [stackdehoje.vercel.app](https://stackdehoje.vercel.app)

## Principais recursos

- Interface moderna e responsiva para artigos de tecnologia.
- Integração com Directus para listar e publicar postagens pelo painel administrativo.
- Páginas dinâmicas de artigos geradas pelo slug.
- Conteúdo rico em Markdown convertido e exibido com componentes React.
- Destaque de sintaxe com blocos de código, número de linhas e botão de copiar.
- Tema claro e escuro com preferência armazenada no navegador.
- Busca e filtro de artigos no lado do cliente.
- Tempo estimado de leitura e metadados de autor, categoria e data.
- Sitemap, feed RSS e metadados básicos para SEO.
- Conteúdo estático em Markdown/MDX como alternativa ao Directus.
- Deploy configurado para Vercel e infraestrutura local via Docker Compose.

## Tecnologias

| Tecnologia | Utilização |
| --- | --- |
| [Astro 7](https://docs.astro.build/) | Framework principal e renderização server-side |
| [React](https://react.dev/) | Componentes interativos, como conteúdo rico e blocos de código |
| [TypeScript](https://www.typescriptlang.org/) | Tipagem da aplicação e dos dados |
| [Tailwind CSS 4](https://tailwindcss.com/) | Integração de utilitários e estilos visuais |
| [Directus 12](https://directus.io/) | CMS headless e API REST dos artigos |
| [PostgreSQL/PostGIS](https://postgis.net/) | Banco de dados persistente para o Directus |
| [Redis](https://redis.io/) | Cache do Directus |
| [Vercel](https://vercel.com/) | Plataforma de deploy configurada no projeto |
| [MDX](https://mdxjs.com/) | Conteúdo adicional baseado em Markdown |

## Pré-requisitos

- Node.js 22.23.4 ou superior.
- npm.
- Docker e Docker Compose para executar o Directus localmente.
- Uma conta na Vercel, caso deseje publicar o site.

Confira a versão instalada:

```bash
node --version
npm --version
docker --version
docker compose version
```

## Instalação local

1. Clone o repositório:

```bash
git clone https://github.com/mr-body/blog.git
cd blog
```

2. Instale as dependências:

```bash
npm install
```

3. Crie o arquivo de ambiente:

```bash
cp .env.example .env
```

4. Configure a URL pública do Directus:

```dotenv
PUBLIC_DIRECTUS_URL=http://localhost:8055
DIRECTUS_URL=http://localhost:8055
```

`PUBLIC_DIRECTUS_URL` é a variável usada pelo frontend Astro para consumir os artigos e imagens. `DIRECTUS_URL` está definida no esquema de ambiente do projeto e pode representar a URL administrativa/API usada em integrações futuras.

## Executar o Directus

O `docker-compose.yaml` cria quatro recursos:

- PostgreSQL/PostGIS na porta interna `5432`.
- Redis na porta interna `6379`.
- Directus na porta `8055`.
- Volumes locais em `data/database`, `uploads` e `extensions`.

Antes de iniciar, altere os valores fictícios no arquivo `docker-compose.yaml`:

```yaml
SECRET: "gere-uma-chave-secreta"
ADMIN_EMAIL: "seu-email"
ADMIN_PASSWORD: "uma-senha-forte"
```

Inicie os serviços:

```bash
docker compose up -d
```

Confira os containers e aguarde o health check:

```bash
docker compose ps
```

Acesse o painel em [http://localhost:8055/admin](http://localhost:8055/admin) e entre com o administrador configurado.

Para encerrar os containers:

```bash
docker compose down
```

Os dados persistidos em `data/database` e `uploads` não são removidos pelo comando acima.

## Configurar os artigos no Directus

A aplicação espera uma coleção chamada `posts` com os seguintes campos:

| Campo | Tipo sugerido | Finalidade |
| --- | --- | --- |
| `slug` | String, único | Identifica a URL `/blog/[slug]` |
| `title` | String | Título do artigo |
| `excerpt` | Text | Resumo exibido nos cards e metadados |
| `content` | Markdown ou WYSIWYG | Conteúdo do artigo |
| `image` | Arquivo ou UUID da imagem | Capa exibida na listagem e na página |
| `author` | Relacionamento para coleção de autores | Nome exibido no artigo |
| `category` | Relacionamento para coleção de categorias | Categoria exibida no artigo |
| `published_date` | Data ou data/hora | Ordenação e data de publicação |

O código acessa os relacionamentos com `author.name` e `category.name`. Configure permissões públicas de leitura para `posts` e, quando necessário, para os relacionamentos e arquivos usados pelas capas.

Exemplo conceitual de publicação:

```text
slug: component-pattern
title: Component Pattern
excerpt: Como estruturar interfaces limpas e escaláveis.
content: Conteúdo em Markdown ou HTML
author.name: Walter Alexandre Santana
category.name: Tecnologia
published_date: 2026-12-15
```

## Executar o blog

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Por padrão, o Astro estará disponível em [http://localhost:4321](http://localhost:4321).

Comandos disponíveis:

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o ambiente de desenvolvimento |
| `npm run build` | Gera o build de produção |
| `npm run preview` | Executa localmente o conteúdo compilado |
| `npm run astro -- --help` | Lista os comandos da CLI do Astro |
| `npx astro check` | Executa verificações do Astro e TypeScript |

## Estrutura do projeto

```text
.
├── public/                  # Arquivos públicos e estáticos
├── src/
│   ├── assets/              # Imagens, fontes e assets importados
│   ├── components/          # Componentes Astro e componentes React
│   │   └── ui/              # Primitivos de interface
│   ├── content/
│   │   └── blog/            # Artigos locais em Markdown ou MDX
│   ├── hooks/               # Hooks React
│   ├── layouts/             # Layout base do site
│   ├── lib/                 # Cliente Directus e utilidades
│   ├── pages/
│   │   ├── index.astro      # Página inicial e listagem do CMS
│   │   ├── blog/[...slug].astro
│   │   └── rss.xml.js      # Feed RSS
│   ├── styles/              # Estilos globais
│   ├── consts.ts            # Dados globais do site
│   └── content.config.ts    # Esquema da coleção de conteúdo local
├── astro.config.mjs         # Configuração do Astro e integração Vercel
├── docker-compose.yaml      # Infraestrutura local do Directus
├── .env.example             # Modelo das variáveis de ambiente
└── package.json             # Dependências e scripts
```

## Rotas principais

| Rota | Origem dos dados |
| --- | --- |
| `/` | Artigos da coleção `posts` no Directus |
| `/blog/[slug]` | Artigo correspondente ao slug no Directus |
| `/rss.xml` | Artigos locais da coleção Astro |
| `/sitemap-index.xml` | Sitemap gerado pela integração oficial |

Quando o Directus estiver indisponível, a página inicial mostra um estado de erro controlado e a página do artigo retorna HTTP `503`. Isso evita que o CMS fora do ar quebre o render completo do site.

## Configuração do Astro

Antes de publicar, revise os seguintes pontos:

- Em `astro.config.mjs`, substitua `https://example.com` por a URL canônica do site.
- Em `src/consts.ts`, ajuste o título e a descrição padrão, caso necessário.
- Em `src/layouts/Layout.astro`, confirme título, descrição e metadados.
- Configure `PUBLIC_DIRECTUS_URL` no provedor de deploy.
- Use uma URL HTTPS pública do Directus em produção.

Exemplo de variável na Vercel:

```dotenv
PUBLIC_DIRECTUS_URL=https://cms.seudominio.com
DIRECTUS_URL=https://cms.seudominio.com
```

## Deploy na Vercel

O projeto usa o adaptador `@astrojs/vercel` com saída server-side. Para deploy manual:

```bash
npm run build
npx vercel
```

Ao importar o repositório na Vercel:

1. Selecione o framework **Astro**.
2. Mantenha `npm run build` como comando de build.
3. Configure as variáveis `PUBLIC_DIRECTUS_URL` e `DIRECTUS_URL`.
4. Publique o deploy.

O arquivo `vercel.json` confirma o framework como Astro.

## Conteúdo local

Além do Directus, o projeto possui uma coleção local de conteúdo em `src/content/blog`.

Formato mínimo de um artigo:

```md
---
title: "Título do artigo"
description: "Descrição para cards e SEO"
pubDate: "2026-12-15"
updatedDate: "2026-12-16"
heroImage: "../../assets/blog-placeholder-1.jpg"
---

Conteúdo em Markdown ou MDX.
```

Os metadados são validados em `src/content.config.ts`. Para incluir imagens locais, mantenha os arquivos em `src/assets` ou em uma pasta compatível com a importação usada no frontmatter.

## Segurança e operações

- Nunca use as credenciais padrão do Docker Compose em produção.
- Gere um valor forte para `SECRET` do Directus.
- Restrinja permissões públicas a leitura dos dados necessários.
- Configure backups do volume PostgreSQL e das imagens em `uploads`.
- Não versione arquivos `.env`, credenciais ou dados locais.
- Use HTTPS para o CMS e para o site em ambientes de produção.

## Licença

Este projeto ainda não possui uma licença definida. Entre em contato com o autor antes de redistribuir ou utilizar o código comercialmente.

## Autor

**Walter Alexandre Santana**

- Portfólio: [waalexan.tech](https://portfolio.waalexan.tech/)
