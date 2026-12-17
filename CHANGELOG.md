# Changelog — Grimorio FaB (Mana & Dados)

Todas as mudancas relevantes do projeto sao documentadas neste arquivo.

## [1.3.0] - 2026-12-17

### Adicionado
- **Modos Adult (55:00) e Young (35:00):** substituicao dos modos `CC`, `Blitz` e `Custom` na mesa 1v1 por **Adult** (`55:00`) e **Young** (`35:00`), cobrindo Classic Constructed, Silver Age, Blitz e demais modos com os respectivos relogios oficiais.
- **Troca automatica de herois por formato:** alternar entre **Young** e **Adult** converte automaticamente os herois da mesa para a versao equivalente no formato escolhido (`findCounterpartHero`) aplicando sempre a vida oficial de cada heroi.
- **Seletor de Herois 3 Colunas (`HeroPickerModal`):** modal dedicado em altura ampliada (`92dvh`) exibindo apenas os dois jogadores no topo, busca + botao `Pronto` e grade 3 colunas filtrada pelo formato ativo, permanecendo aberto para trocar ambos os jogadores antes de concluir.
- **Linha do tempo silenciosa no pos-partida + toggle de pre-preenchimento:** registro silencioso em background da duracao da partida e historico cronologico de vida, injetado automaticamente nas notas do Diario somente apos o fim da partida, com preferencia persistida (`autoFillJournalNotes`) para desabilitar e escrever manualmente.
- **E-mail de suporte e LGPD (`hazeldp.dev@gmail.com`):** exibido com link `mailto:` no modal de conta/login (`AuthModal`), no modal Sobre (`AboutModal`) e na Politica de Privacidade (`public/privacidade.html`).

### Alterado / Removido (Conformidade TRP)
- **Zero note taking durante a partida:** removido o botao `Anotar` da barra central e ocultado no `LifeHistoryModal` durante jogos em andamento, preservando **"Anotar Partida no Diario"** exclusivamente apos o encerramento da partida.
- **Remocao do contador de turnos e "Passar Turno":** removidos contador de turnos, tempo por turno, `TurnLogsStrip` e botao `Passar Turno`, mantendo o relogio oficial da rodada em visibilidade dupla e o historico cronologico puro de vida.
- **Remocao de vida customizada:** removidos campos de vida custom e botao "Aplicar Vida"; cada heroi aplica sempre sua vida oficial.

## [1.2.0] - 2026-12-16

### Adicionado
- **Full Art nos Herois:** selecao automatica de banners full art sem moldura (`content.fabrary.net/hero-art/<ID>-og.webp`) para todos os herois no lobby, seletor e mesa 1v1, com cadeia automatica de fallback (`Marvel / S3 / Fabrary Cards CDN`) via `ResilientHeroArt`.
- **Troca direta de heroi no Lobby e na Mesa:** cards interativos com Full Art em `LobbyHeroCards` — tocar na esquerda abre o seletor ja no seu heroi e tocar na direita abre ja no heroi do oponente (o mesmo vale ao tocar no heroi durante a partida).
- **Precos automaticos TCGplayer sem chave:** motor gratuito via GoAgain API + TCGCSV (`api/card-prices.ts`) com cache compartilhado de 24h e consulta automatica ao abrir ou importar decks.
- **Login com Google OAuth (TASK 13):** ativado no Google Cloud Console, Supabase Auth e Vercel (`VITE_ENABLE_GOOGLE_AUTH=true`).
- **Transparencia e LGPD:** aviso objetivo de privacidade/LGPD no modal de conta (`AuthModal`), link no modal Sobre (`AboutModal`) e pagina dedicada `public/privacidade.html`.
- **Tela de boas-vindas pos-confirmacao (`AuthWelcomeModal`):** feedback visual claro ("Tudo certo! Voce esta logado no Grimorio.") ao retornar do link de confirmacao por e-mail ou login Google.
- **Ambiente de Homologacao (`dev -> homolog -> prod`):** branch `homolog`, scripts `npm run check`, `npm run deploy:homolog`, `npm run deploy:prod`, wildcard de preview autorizado no Supabase e guia em `docs/DEPLOY_WORKFLOW.md`.
- **Documentacao estruturada:** `README.md`, `LICENSE` (MIT), `CONTRIBUTING.md`, `SECURITY.md`, `docs/AUDIT_REPORT.md`, `.env.example`, alem das tasks futuras `TASK 14` (Fabrary direct link) e `TASK 15` (preparacao open source).

### Corrigido
- **Artes quebradas de cartas e herois:** reescrita automatica do dominio aposentado `d2wlb52bya4y8z.cloudfront.net` para o bucket ativo da LSS (`legendstory-production-s3-public.s3.amazonaws.com`) e fallback para `content.fabrary.net/cards/<ID>.webp` nas impressoes com `HTTP 403` no S3 (como `Helm of the Arknight`, `Jarl` e `Frankie`), alem de `referrerPolicy="no-referrer"` e novo cache `-v3` no IndexedDB.
- **Redirect de confirmacao de e-mail (`localhost:3000`):** corrigido `site_url` e `additional_redirect_urls` no Supabase Auth para `https://mana-e-dados.vercel.app` e previews de homologacao.
- **Fluxo de cadastro e aviso de verificacao:** modal fecha imediatamente ao criar conta ou entrar, aviso previo sobre confirmacao por e-mail na aba Criar Conta e rotulo simplificado em "Seu nome na mesa".
- **Indicacao de posse no deck importado:** cartas com `0` copias na colecao agora exibem `Faltam Xx` / `+ Ja tenho` em estilo neutro em vez de botoes verdes ambiguos.
- **Estado 0 e isolamento entre contas:** limpeza unica de caches locais antigos (`bootstrapCleanState.ts`) preservando sessoes ativas do Supabase, mais limpeza automatica ao sair ou trocar de conta (`storageReset.ts`).
- **Confiabilidade da sincronizacao na nuvem (`cloudSync.ts`):** checagem explicita de erros do Supabase em leituras/gravacoes e propagacao de exclusoes (`deleteRemoteRecord`) ao apagar decks, oponentes, matchups ou zerar cartas na colecao.
- **Seguranca HTTP e API:** adicionados `X-Frame-Options: DENY`, `Permissions-Policy`, `Strict-Transport-Security` e limite de payload `64 KB` (`HTTP 413`) em `api/card-prices.ts`.
