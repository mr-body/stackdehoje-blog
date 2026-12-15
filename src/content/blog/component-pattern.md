---
title: "Component Pattern: como estruturar interfaces limpas e escaláveis"
description: "Entenda o Component Pattern na prática, veja como evitar componentes monolíticos cheios de props e aprenda a usar composição e Compound Components com exemplos de antes e depois."
pubDate: "2026-12-15"
heroImage: "../../assets/blog-placeholder-1.jpg"
---

O **Component Pattern** (padrão de componentização) é uma das ideias mais importantes do desenvolvimento front-end moderno. Em vez de construir páginas inteiras em blocos gigantes de HTML, CSS e lógica misturados, dividimos a interface em **unidades independentes, reutilizáveis e com responsabilidade bem definida**.

Mais do que "quebrar um arquivo grande em arquivos menores", aplicar bem o Component Pattern significa projetar **contratos claros entre componentes** — usando composição, isolamento de estado e APIs previsíveis.

---

## Por que o Component Pattern importa?

À medida que uma aplicação cresce, componentes mal estruturados costumam sofrer de três problemas clássicos:

1. **Explosão de props:** cada variação visual vira uma nova prop booleana (`isCompact`, `hideHeader`, `showBadge`, `withShadow`).
2. **Acoplamento excessivo:** regras de negócio, chamadas de API e marcação visual ficam presas no mesmo lugar.
3. **Baixa reutilização:** é mais rápido duplicar o componente do que tentar adaptá-lo para um novo contexto.

O Component Pattern resolve isso ao priorizar **responsabilidade única** e **composição**.

---

## Os pilares do padrão

### 1. Responsabilidade única (Single Responsibility)

Cada componente deve ter um motivo claro para existir. Um botão cuida da interação e aparência do botão; um card cuida da estrutura visual do cartão; a página orquestra os dados e conecta as peças.

### 2. Composição em vez de configuração excessiva

Em vez de prever dezenas de casos com `if/else` baseados em props, você expõe espaços de composição (como `children` no React ou `<slot />` no Astro) para que quem usa o componente decida o que vai dentro dele.

### 3. Compound Components (Componentes Compostos)

Quando um componente possui partes relacionadas que precisam trabalhar juntas (como um `Card`, `Modal`, `Tabs` ou `Dropdown`), podemos agrupá-las em subcomponentes semânticos (`Card.Root`, `Card.Header`, `Card.Body`, `Card.Footer`) que compartilham propósito sem engessar o layout.

---

## Exemplo na prática: Antes vs. Depois

Imagine um componente de card de artigo que começou simples, mas foi ganhando novos requisitos com o tempo: imagem opcional, badge de categoria, resumo, autor, botão de ação e modo destaque.

### Antes: componente monolítico orientado a props

```tsx
// components/ArticleCard.tsx
interface ArticleCardProps {
  title: string;
  excerpt?: string;
  category?: string;
  imageUrl?: string;
  authorName?: string;
  isFeatured?: boolean;
  showReadMore?: boolean;
  readMoreLabel?: string;
  onReadMore?: () => void;
}

export function ArticleCard({
  title,
  excerpt,
  category,
  imageUrl,
  authorName,
  isFeatured = false,
  showReadMore = true,
  readMoreLabel = "Ler artigo",
  onReadMore,
}: ArticleCardProps) {
  return (
    <article className={isFeatured ? "card card--featured" : "card"}>
      {imageUrl && (
        <div className="card__media">
          <img src={imageUrl} alt={title} />
          {category && <span className="card__badge">{category}</span>}
        </div>
      )}

      <div className="card__content">
        {!imageUrl && category && (
          <span className="card__badge">{category}</span>
        )}
        <h3>{title}</h3>
        {excerpt && <p>{excerpt}</p>}
      </div>

      {(authorName || showReadMore) && (
        <footer className="card__footer">
          {authorName && <span>Por {authorName}</span>}
          {showReadMore && (
            <button type="button" onClick={onReadMore}>
              {readMoreLabel}
            </button>
          )}
        </footer>
      )}
    </article>
  );
}
```

#### O que dá errado aqui?
- Sempre que surge uma variação nova (ex.: exibir tempo de leitura no topo ou colocar dois botões no rodapé), você precisa adicionar mais props e mais condicionais no componente.
- A API do componente fica inchada e difícil de entender apenas olhando para a chamada.

---

### Depois: Component Pattern com composição

Separando o card em partes pequenas e componíveis (**Compound Components**), cada bloco assume seu papel e o consumidor ganha total flexibilidade:

```tsx
// components/Card.tsx
import type { ReactNode } from "react";

interface CardRootProps {
  children: ReactNode;
  featured?: boolean;
}

function CardRoot({ children, featured = false }: CardRootProps) {
  return (
    <article className={featured ? "card card--featured" : "card"}>
      {children}
    </article>
  );
}

function CardMedia({ children }: { children: ReactNode }) {
  return <div className="card__media">{children}</div>;
}

function CardBadge({ children }: { children: ReactNode }) {
  return <span className="card__badge">{children}</span>;
}

function CardBody({ children }: { children: ReactNode }) {
  return <div className="card__content">{children}</div>;
}

function CardFooter({ children }: { children: ReactNode }) {
  return <footer className="card__footer">{children}</footer>;
}

export const Card = {
  Root: CardRoot,
  Media: CardMedia,
  Badge: CardBadge,
  Body: CardBody,
  Footer: CardFooter,
};
```

Agora, montar qualquer variação do card fica declarativo e explícito:

```tsx
// pages/BlogFeed.tsx
import { Card } from "../components/Card";

export function BlogFeed() {
  return (
    <Card.Root featured>
      <Card.Media>
        <img src="/capa.jpg" alt="Component Pattern" />
        <Card.Badge>Arquitetura</Card.Badge>
      </Card.Media>

      <Card.Body>
        <h3>Component Pattern na prática</h3>
        <p>Como trocar dezenas de props booleanas por composição limpa.</p>
      </Card.Body>

      <Card.Footer>
        <span>Por Walter Santana · 4 min de leitura</span>
        <a href="/blog/component-pattern">Ler artigo ↗</a>
      </Card.Footer>
    </Card.Root>
  );
}
```

#### Por que essa versão escala melhor?
- **Zero props desnecessárias:** se um card não tiver imagem ou rodapé, basta não renderizar `Card.Media` ou `Card.Footer`.
- **Leitura imediata:** ao abrir `BlogFeed.tsx`, você enxerga exatamente a estrutura visual resultante.
- **Extensível sem quebrar código existente:** adicionar um botão de compartilhar ou um link externo no rodapé não exige alterar `Card.tsx`.

---

## Cuidados para não exagerar

O Component Pattern busca **clareza**, não fragmentação artificial. Alguns sinais de alerta:

- **Microcomponentes sem necessidade:** criar um componente separado para algo que só existe em um lugar e tem duas linhas de JSX raramente ajuda.
- **Abstrações prematuras:** espere identificar um padrão real de repetição ou complexidade antes de generalizar demais.
- **Prop drilling excessivo:** se você passa a mesma informação por quatro níveis de componentes intermediários, avalie usar composição direta (`children`) ou contexto (como `React Context`).

---

## Resumo

Aplicar o **Component Pattern** significa trocar componentes rígidos e cheios de condicionais por **peças pequenas, semânticas e componíveis**. Quando combinamos esse padrão com boa separação de responsabilidades (como isolar busca de dados em custom hooks ou loaders), a interface fica mais previsível, fácil de testar e muito mais agradável de evoluir.
