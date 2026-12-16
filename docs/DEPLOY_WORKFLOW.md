# Fluxo de Ambientes: Desenvolvimento -> Homologacao -> Producao

Este guia define como testar qualquer nova funcionalidade ou correcao em **Homologacao** antes de publicar para os jogadores em **Producao**.

## Mapa de Ambientes

| Ambiente | Branch Git | URL | Variaveis Vercel | Quando usar |
| --- | --- | --- | --- | --- |
| **Desenvolvimento** | `feature/*` ou `fix/*` | `http://localhost:5173` | `Development` | Codificacao e testes locais rapidos |
| **Homologacao** | `homolog` | URL Preview da Vercel (`https://mana-e-dados-*-hazel-c7ed.vercel.app`) | `Preview` | Validar no celular, testar login Google/e-mail e APIs reais sem afetar producao |
| **Producao** | `main` | `https://mana-e-dados.vercel.app` | `Production` | Versao estavel usada pela comunidade |

> O Supabase Auth ja autoriza redirecionamento para `http://localhost:5173/**`, `https://mana-e-dados-*-hazel-c7ed.vercel.app/**` (Homologacao) e `https://mana-e-dados.vercel.app/**` (Producao).

---

## Passo a Passo do Dia a Dia

### 1. Desenvolver localmente
```bash
git checkout homolog
git checkout -b fix/meu-ajuste
npm run dev
```

Quando terminar o ajuste, valide tudo localmente:
```bash
npm run check
```

### 2. Subir para Homologacao (Vercel Preview)
```bash
git checkout homolog
git merge fix/meu-ajuste
npm run deploy:homolog
```

- O comando `npm run deploy:homolog` executa `vercel` (sem `--prod`) e gera uma **URL de Homologacao** isolada.
- Abra a URL de Homologacao no celular e valide:
  - Mesa 1v1, relogio e turnos;
  - Importacao de deck e precos TCGplayer;
  - Login com Google / E-mail e sincronizacao na nuvem.

### 3. Promover para Producao (somente apos validar em Homologacao)
```bash
git checkout main
git merge homolog
npm run check
npm run deploy:prod
git push origin main homolog
```

### Dica para banco de dados (Supabase)
- Qualquer mudanca no arquivo `supabase/schema.sql` deve continuar **100% idempotente** (`create table if not exists`, `drop policy if exists`).
- Se no futuro houver mudancas estruturais pesadas no banco, crie um segundo projeto gratuito no Supabase chamado `grimorio-fab-homolog` e aponte apenas as variaveis do ambiente **Preview** na Vercel para ele — mantendo producao totalmente isolada.
