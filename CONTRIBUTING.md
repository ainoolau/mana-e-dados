# Contribuindo com o Grimorio FaB

Contribuicoes da comunidade de Flesh and Blood sao muito bem-vindas! Este projeto e gratuito, open-source e sem anuncios.

## Fluxo de Branches e Ambientes

Utilizamos tres niveis para manter a versao de producao sempre estavel:

1. **Desenvolvimento (`feature/*` ou `fix/*`):** desenvolvimentos e testes locais com `npm run dev`.
2. **Homologacao (`homolog`):** branch de validacao publicada em ambiente Preview da Vercel antes de ir ao ar para todos.
3. **Producao (`main`):** versao estavel publicada em `https://mana-e-dados.vercel.app`.

Veja detalhes completos em [docs/DEPLOY_WORKFLOW.md](docs/DEPLOY_WORKFLOW.md).

## Padroes de Codigo e Qualidade

- **TypeScript Strict:** zero `any` e zero `@ts-ignore`.
- **Componentes enxutos:** manter componentes React `.tsx` abaixo de **200 linhas**, extraindo logica pura para `src/domain/` e helpers/subcomponentes quando necessario.
- **Tokens semanticos:** usar apenas tokens definidos em `src/index.css` (nunca espalhar cores hexadecimais arbitrarias nos componentes).
- **Mobile-first e acessibilidade:** alvos de toque primarios `>= 48x48px` (`min-h-12`), `touch-action: manipulation`, `tabular-nums` para numeros dinamicos e `aria-label` em PT-BR em botoes de icone.
- **Seguranca:** nunca commitar arquivos `.env*`, chaves privadas ou tokens.

## Validacao Obrigatoria Antes de Abrir PR

```bash
npm run check
```

Esse comando executa `npm run typecheck`, `npm test -- --run` e `npm run build`. Todos precisam passar sem erros.
