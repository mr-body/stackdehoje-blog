---
title: "Feature Flags: como lançar funcionalidades com segurança usando Vercel Flags"
description: "Aprenda o que são Feature Flags, como começar com flags locais, conhecer plataformas cloud e self-hosted e integrar o Vercel Flags SDK num projeto Next.js para controlar a apresentação de um novo dashboard."
pubDate: "2026-12-26"
heroImage: "../../assets/blog-placeholder-2.jpg"
---

Uma funcionalidade não precisa de ficar visível para todos os utilizadores no momento em que o código chega à produção. Podemos colocar o código em produção, testar a implementação com uma equipa interna e só depois disponibilizá-la gradualmente.

É precisamente esse o objetivo das **Feature Flags**: controlar funcionalidades através de configurações, sem precisar de alterar o código ou fazer um novo deploy sempre que queremos ativar ou desativar uma experiência.

Neste artigo vamos começar pelo conceito, implementar uma flag local simples, conhecer algumas plataformas de gestão e, por fim, integrar o **Vercel Flags SDK** num projeto Next.js. O exemplo será controlar se o utilizador deve ver o dashboard antigo ou uma nova versão.

## O que são Feature Flags?

Uma Feature Flag (também chamada Feature Toggle) é uma condição que permite decidir, em tempo de execução, se uma funcionalidade deve estar ativa ou não.

Em vez de remover ou adicionar código para controlar o lançamento de uma funcionalidade, deixamos as duas versões disponíveis e usamos uma flag para escolher qual delas apresentar.

Imagine que estamos a desenvolver um novo dashboard. A implementação já está pronta, mas ainda não queremos disponibilizá-la a todos os utilizadores.

Sem Feature Flags, poderíamos manter a nova página numa branch separada ou fazer um deploy quando estivesse pronta. Com uma flag, podemos colocar o código em produção e controlar a sua visibilidade independentemente do deploy.

```tsx
export default function DashboardPage() {
  const showNewDashboard = true;

  return showNewDashboard
    ? <NewDashboard />
    : <LegacyDashboard />;
}
```

Neste exemplo, a decisão está codificada diretamente no projeto. É suficiente para perceber o conceito, mas não é uma solução prática para gerir lançamentos em produção.

## Por que utilizar Feature Flags?

As flags separam duas decisões que muitas vezes confundimos:

- **Deploy:** disponibilizar uma versão do código no ambiente.
- **Release:** decidir quando e para quem uma funcionalidade fica disponível.

Essa separação permite:

- **Lançamentos graduais:** disponibilizar uma funcionalidade primeiro a 5% dos utilizadores e aumentar progressivamente.
- **Testes internos:** permitir que apenas membros da equipa tenham acesso à nova experiência.
- **Testes A/B:** apresentar variantes diferentes a grupos de utilizadores e comparar resultados.
- **Kill switch:** desativar rapidamente uma funcionalidade problemática sem precisar de fazer rollback do deploy.
- **Migrações seguras:** controlar a mudança entre serviços, APIs ou infraestruturas.
- **Lançamento por ambiente:** manter uma funcionalidade ativa em Development, mas desativada em Production.

Uma flag não substitui testes, monitorização ou boas práticas de deployment. É mais uma ferramenta para reduzir o risco de lançar alterações.

## Começar com flags locais

Antes de utilizar uma plataforma externa, podemos implementar o conceito diretamente no projeto.

### 1. Criar uma configuração local

Por exemplo, podemos criar um ficheiro `src/config/features.ts`:

```ts
export const features = {
  newDashboard: true,
  experimentalReports: false,
  advancedFilters: false,
} as const;
```

### 2. Utilizar a flag na página

```tsx
import { features } from "@/config/features";

export default function DashboardPage() {
  return features.newDashboard
    ? <NewDashboard />
    : <LegacyDashboard />;
}
```

A partir daqui, basta alterar `newDashboard` para `true` ou `false` para escolher a versão apresentada.

Também podemos utilizar variáveis de ambiente:

```env
NEXT_PUBLIC_NEW_DASHBOARD=true
```

```ts
export const features = {
  newDashboard: process.env.NEXT_PUBLIC_NEW_DASHBOARD === "true",
};
```

> **Atenção:** variáveis com o prefixo `NEXT_PUBLIC_` são expostas ao browser no Next.js. Não coloques nelas tokens, segredos ou informação sensível. Se a decisão deve ser privada, avalia a flag no servidor.

### 3. Quais são as limitações das flags locais?

Esta abordagem é útil para projetos pequenos, protótipos ou funcionalidades controladas apenas pela equipa de desenvolvimento. Porém, à medida que a aplicação cresce, aparecem algumas limitações:

- Alterar o valor exige modificar a configuração ou as variáveis de ambiente.
- Normalmente é necessário um novo build ou deploy para aplicar alterações de configuração.
- Não existe um painel central para gerir as flags.
- Não é simples definir regras por utilizador, equipa, país ou percentagem de tráfego.
- Em aplicações com vários serviços, cada projeto pode acabar por manter a sua própria configuração.
- Não existe, por defeito, histórico de alterações, rollout progressivo ou uma experiência de testes centralizada.

É neste ponto que entram as plataformas de Feature Flags.

## Plataformas para gerir Feature Flags

Existem várias soluções que permitem criar, configurar e avaliar flags sem manter toda a lógica de gestão dentro do código da aplicação.

Podemos dividi-las, de forma geral, em duas categorias.

### Plataformas cloud (SaaS)

O fornecedor mantém a infraestrutura, o painel de gestão e os serviços de avaliação. A aplicação integra um SDK ou API para consultar as flags.

Algumas opções conhecidas:

| Plataforma | Características |
| --- | --- |
| [Vercel Flags](https://vercel.com/docs/flags) | Integração nativa com projetos Vercel e Flags SDK. |
| [LaunchDarkly](https://launchdarkly.com/) | Gestão avançada de flags, segmentação e experimentação. |
| [Statsig](https://www.statsig.com/) | Feature flags, experimentos e análise de produto. |
| [ConfigCat](https://configcat.com/) | Gestão de flags com SDKs para várias linguagens e plataformas. |
| [PostHog](https://posthog.com/) | Feature flags integradas com analytics e ferramentas de produto. |

A principal vantagem é não precisarmos de operar a infraestrutura de gestão. Em contrapartida, ficamos dependentes do serviço, dos seus limites e do respetivo modelo de preços.

### Plataformas self-hosted

Neste modelo, podemos executar a plataforma na nossa própria infraestrutura, por exemplo num VPS ou num cluster Kubernetes.

Algumas opções:

| Plataforma | Características |
| --- | --- |
| [Unleash](https://www.getunleash.io/) | Plataforma open source de feature management, com opção self-hosted. |
| [Flagsmith](https://www.flagsmith.com/) | Gestão de flags e remote configuration, com opção de alojamento próprio. |
| [GrowthBook](https://www.growthbook.io/) | Feature flags e experimentação, com possibilidade de self-hosting. |
| [Flipt](https://flipt.io/) | Plataforma open source para gestão e avaliação de feature flags. |
| [GO Feature Flag](https://gofeatureflag.org/) | Solução open source orientada a feature flags e integração com diferentes aplicações. |

O self-hosted oferece maior controlo sobre a infraestrutura e os dados, mas também significa que somos responsáveis pela instalação, segurança, disponibilidade, atualizações e backups.

A escolha depende do contexto do projeto. Para este tutorial, vamos utilizar o Vercel Flags, porque queremos explorar uma integração nativa com o ecossistema Vercel e o Flags SDK.

## Vercel Flags e Flags SDK

O **[Vercel Flags](https://vercel.com/docs/flags)** é o serviço da Vercel para criar e gerir Feature Flags diretamente no painel do projeto.

O acesso às flags no código é feito através do **[Flags SDK](https://flags-sdk.dev/)**, uma biblioteca open source e independente de fornecedor (*provider-agnostic*). Isto significa que podemos utilizar uma API consistente no projeto e escolher o provider responsável por fornecer os valores das flags.

Para este exemplo, vamos utilizar:

- **Next.js App Router** para a aplicação.
- **Flags SDK** para declarar e avaliar as flags.
- **@flags-sdk/vercel** como adapter para ligar o SDK ao Vercel Flags.
- **Vercel Dashboard** para gerir os valores e as regras de ativação.

Uma das vantagens desta integração é a avaliação server-side. O servidor resolve a flag antes de devolver a página, permitindo apresentar o dashboard correto sem fazer uma consulta adicional no browser e sem mostrar primeiro uma versão para depois a substituir.

## Implementação passo a passo

Vamos imaginar um projeto Next.js que já possui duas páginas ou componentes:

- `LegacyDashboard`: dashboard atualmente utilizado.
- `NewDashboard`: nova versão que queremos lançar gradualmente.

O objetivo é controlar a apresentação da nova versão através de uma flag chamada `new-dashboard`.

### 1. Instalar as dependências

No terminal, dentro do projeto Next.js, instala os pacotes:

```bash
pnpm add flags @flags-sdk/vercel
```

Se utilizas npm ou yarn, podes substituir o gestor de pacotes pelo que já está configurado no projeto.

### 2. Ligar o projeto à Vercel

O adapter utiliza o token OIDC da Vercel para autenticar as avaliações de flags. Nos deployments da Vercel, esse token é disponibilizado automaticamente.

Para desenvolvimento local, precisamos de associar o projeto à Vercel e sincronizar as variáveis de ambiente.

Se ainda não estiver associado:

```bash
vercel link
```

Depois, executa:

```bash
vercel env pull
```

Este comando atualiza o ficheiro `.env.local` com as variáveis necessárias para o ambiente local, incluindo o contexto de autenticação utilizado pela integração.

Não partilhes o conteúdo desse ficheiro nem coloques tokens em repositórios públicos.

### 3. Criar a primeira Feature Flag no painel

Acede ao projeto no [Vercel Dashboard](https://vercel.com/dashboard) e abre a área **Flags**.

Cria uma flag com estas características:

| Campo | Valor |
| --- | --- |
| Key | `new-dashboard` |
| Tipo | Boolean |
| Valor inicial | `false` |

A key é o identificador que vamos utilizar no código. O valor inicial `false` significa que, por enquanto, todos continuam a utilizar o dashboard antigo.

Ao criar a primeira flag, o Vercel Flags fica ativo para o projeto.

### 4. Declarar a flag no código

Na raiz do projeto, cria um ficheiro `flags.ts`:

```ts
import { flag } from "flags/next";
import { vercelAdapter } from "@flags-sdk/vercel";

export const newDashboardFlag = flag({
  key: "new-dashboard",
  adapter: vercelAdapter,
});
```

Aqui estamos a declarar uma flag booleana e a associá-la ao adapter da Vercel.

Repara que não estamos a definir o valor `true` ou `false` diretamente no código. O valor será resolvido pelo provider, de acordo com a configuração do ambiente e as regras definidas no painel.

A Vercel também faz o registo automático das flags declaradas no código. Depois do deployment, uma nova flag pode aparecer no painel como draft, para ser promovida e configurada.

### 5. Avaliar a flag e apresentar o dashboard correto

Agora podemos utilizar a flag na página do dashboard.

Exemplo em `app/dashboard/page.tsx`:

```tsx
import { newDashboardFlag } from "@/flags";
import { LegacyDashboard } from "@/components/legacy-dashboard";
import { NewDashboard } from "@/components/new-dashboard";

export default async function DashboardPage() {
  const showNewDashboard = await newDashboardFlag();

  return showNewDashboard
    ? <NewDashboard />
    : <LegacyDashboard />;
}
```

Existem alguns detalhes importantes:

1. A página é uma função assíncrona porque a avaliação da flag é feita com `await`.
2. A flag é avaliada no servidor, antes de a página ser enviada ao browser.
3. Se o resultado for `true`, apresentamos o novo dashboard.
4. Se for `false`, mantemos a versão antiga.

Assim, podemos fazer deploy da nova implementação sem a tornar imediatamente visível para todos os utilizadores.

### 6. Configurar a flag por ambiente

No painel da Vercel, podemos gerir os valores da flag por ambiente, como Development, Preview e Production.

Uma configuração inicial possível seria:

| Ambiente | `new-dashboard` |
| --- | --- |
| Development | `true` |
| Preview | `true` |
| Production | `false` |

Desta forma, a equipa consegue testar a nova versão nos ambientes de desenvolvimento e preview, enquanto os utilizadores de produção continuam a utilizar o dashboard atual.

Depois de validar a implementação, basta alterar o valor em Production para ativar a nova experiência. A alteração da configuração da flag não exige um novo deploy da aplicação.

### 7. Ativar a flag apenas para utilizadores específicos

Nem sempre queremos ativar uma funcionalidade para um ambiente inteiro. Podemos querer disponibilizar o novo dashboard apenas para a equipa interna, um conjunto de clientes ou uma organização específica.

Para isso, o Flags SDK permite fornecer contexto de identificação através da função `identify`.

Por exemplo:

```ts
import { dedupe, flag } from "flags/next";
import { vercelAdapter } from "@flags-sdk/vercel";

type Entities = {
  user?: { id: string };
  team?: { id: string };
};

const identify = dedupe(async (): Promise<Entities> => {
  // Substitui por dados reais da sessão autenticada.
  const session = await getSession();

  return {
    user: session?.user
      ? { id: session.user.id }
      : undefined,
    team: session?.team
      ? { id: session.team.id }
      : undefined,
  };
});

export const newDashboardFlag = flag<boolean, Entities>({
  key: "new-dashboard",
  identify,
  adapter: vercelAdapter,
});
```

Neste exemplo, `getSession()` representa a função de autenticação do projeto. Não é uma função fornecida pelo Flags SDK: deves substituí-la pela implementação utilizada na tua aplicação.

No painel do Vercel Flags, também precisas de configurar as entidades disponíveis para targeting. Depois disso, podes criar regras baseadas nos identificadores de utilizador ou equipa.

**Importante:** não coloques IDs fictícios ou fixos em produção. O contexto deve vir da sessão autenticada e representar a entidade que está realmente a fazer o pedido.

### 8. Ativar o Flags Explorer

Durante o desenvolvimento, é útil testar as duas versões sem alterar a configuração partilhada da flag.

O **Flags Explorer**, integrado na Vercel Toolbar, permite visualizar e substituir temporariamente os valores das flags na sessão do browser. Assim, um programador pode testar o novo dashboard sem alterar a configuração global nem fazer um novo deploy.

Para ativar a descoberta das flags, cria o endpoint:

`app/.well-known/vercel/flags/route.ts`

```ts
import { createFlagsDiscoveryEndpoint } from "flags/next";
import { getProviderData } from "@flags-sdk/vercel";
import * as flags from "@/flags";

export const GET = createFlagsDiscoveryEndpoint(async () => {
  return getProviderData(flags);
});
```

Este endpoint permite ao Flags Explorer descobrir as flags declaradas no projeto, consultar os seus metadados e disponibilizar overrides locais para testes.

## Como fica o fluxo completo?

O processo de lançamento do novo dashboard passa a ser:

1. Desenvolvemos o novo dashboard e declaramos a flag no código.
2. Fazemos deploy da aplicação.
3. A Vercel regista a flag e disponibiliza-a no painel.
4. Mantemos a flag desativada em Production enquanto validamos a funcionalidade.
5. Ativamos a flag para a equipa interna ou para um grupo de utilizadores.
6. Acompanhamos o comportamento e corrigimos eventuais problemas.
7. Aumentamos a disponibilização até chegar a todos os utilizadores.
8. Quando a migração estiver concluída, removemos o dashboard antigo e a flag que já deixou de ser necessária.

## Boas práticas ao utilizar Feature Flags

Feature Flags facilitam lançamentos, mas também podem criar complexidade se forem utilizadas sem organização.

Algumas recomendações:

- **Utiliza nomes claros:** prefere `new-dashboard` ou `enable-advanced-reports` em vez de `flag-1`.
- **Define um responsável e um objetivo:** cada flag deve ter uma razão para existir.
- **Evita flags permanentes sem necessidade:** remove flags temporárias depois de concluir o lançamento.
- **Testa os dois caminhos:** verifica o comportamento com a flag ativa e desativada.
- **Avalia flags sensíveis no servidor:** não exponhas segredos nem regras internas no browser.
- **Planeia o fallback:** define o que acontece se a flag não puder ser avaliada.
- **Não confundas autorização com feature flags:** uma flag controla a disponibilidade de uma experiência, mas não substitui permissões, autenticação ou validações de acesso no backend.

## Conclusão

Feature Flags permitem separar o momento em que fazemos deploy do momento em que disponibilizamos uma funcionalidade. Começar com uma configuração local é simples e pode ser suficiente para projetos pequenos, mas plataformas especializadas tornam a gestão mais flexível quando precisamos de segmentação, rollouts, ambientes e controlo centralizado.

Com o Vercel Flags e o Flags SDK, conseguimos declarar as flags no código, avaliá-las no servidor e gerir a sua ativação através do painel da Vercel. No nosso exemplo, isso permite colocar um novo dashboard em produção sem o apresentar imediatamente a todos os utilizadores.

A ideia principal é simples: **fazer deploy não precisa de significar lançar para toda a gente.**

## Referências

- [Vercel Flags: Platform-native feature flags](https://vercel.com/blog/vercel-flags-platform-native-feature-flags)
- [Flags SDK — Vercel Provider](https://flags-sdk.dev/docs/providers/vercel)
- [Vercel Flags Documentation](https://vercel.com/docs/flags)
- [Flags SDK Documentation](https://flags-sdk.dev/)
