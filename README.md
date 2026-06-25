# Lista de espera — Daiana Ferreira

Landing page pronta para publicar na Vercel, com formulário conectado ao Google Sheets por uma função serverless.

## Arquivos principais

- `index.html`: página principal
- `styles.css`: identidade visual e responsividade
- `script.js`: formulário, UTMs, contagem regressiva e interações
- `api/lead.js`: endpoint seguro da Vercel que envia os leads ao Google Sheets
- `google-apps-script.gs`: código para receber os leads na planilha
- `privacidade.html` e `termos.html`: páginas legais editáveis

## 1. Configurar o Google Sheets

1. Crie uma planilha vazia no Google Sheets.
2. Dentro dela, acesse **Extensões > Apps Script**.
3. Apague o conteúdo padrão e cole o código de `google-apps-script.gs`.
4. Troque `TROQUE_POR_UM_SEGREDO_FORTE` por uma senha longa e aleatória.
5. Clique em **Implantar > Nova implantação**.
6. Selecione **Aplicativo da Web**.
7. Em "Executar como", escolha **Você**.
8. Em "Quem pode acessar", escolha **Qualquer pessoa**.
9. Autorize e copie a URL terminada em `/exec`.

A aba `Leads` e os títulos das colunas serão criados automaticamente no primeiro cadastro.

## 2. Publicar na Vercel

### Opção A — arrastar a pasta pelo painel

1. Descompacte o projeto.
2. Envie os arquivos para um repositório GitHub ou use a CLI da Vercel.
3. Importe o projeto na Vercel.

### Opção B — CLI

```bash
npm i -g vercel
vercel
```

## 3. Criar as variáveis de ambiente

Na Vercel, acesse **Project > Settings > Environment Variables** e crie:

```text
GOOGLE_SHEETS_WEBHOOK_URL = URL /exec gerada pelo Apps Script
LEADS_WEBHOOK_SECRET = o mesmo segredo usado no arquivo google-apps-script.gs
```

Marque Production, Preview e Development e faça um novo deploy.

## 4. Testar

1. Abra o endereço publicado.
2. Faça um cadastro real.
3. Confirme se uma nova linha apareceu na aba `Leads`.
4. Teste também uma URL com UTM, por exemplo:

```text
https://seusite.com/?utm_source=instagram&utm_medium=stories&utm_campaign=lancamento_29_06
```

## Ajustes finais importantes

- Trocar o texto provisório de contato na Política de Privacidade pelo e-mail oficial.
- Confirmar se o horário do lançamento é 20h. Atualmente a contagem usa 29/06/2026 às 20h, horário de Brasília.
- Se desejar redirecionar para um grupo depois do cadastro, altere o sucesso em `script.js`.

## Segurança

O navegador nunca recebe o link da planilha nem o segredo. O formulário envia os dados para `/api/lead`; a função da Vercel valida os campos e só então encaminha ao Google Apps Script.
