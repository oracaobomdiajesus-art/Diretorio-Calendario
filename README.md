# Diretório-Calendário

Índice de datas importantes (Enem, vestibulares, pós-graduação, feriados, eleições, datas internacionais), com filtros por país, assunto e situação, e links para notas e fontes oficiais.

Site estático, sem etapa de build. Tudo que é publicado está em `public/`:

- `public/index.html`: a página
- `public/app.js`: filtros e lista
- `public/estilo.css`: visual
- `public/datas.json`: as datas, exportadas da base "Biblioteca de Datas Importantes" no Notion

## Atualizar as datas

Edite `public/datas.json` (ou peça ao Claude para exportar de novo a base do Notion). Cada data tem:

| campo | o que é |
|---|---|
| `evento` | nome do evento |
| `inicio`, `fim` | datas no formato AAAA-MM-DD (`fim` pode ser `null`) |
| `pais` | Brasil, Estados Unidos, Portugal, China, Internacional |
| `assuntos` | lista, ex. `["Educação", "Enem"]` |
| `situacao` | `Confirmada` ou `Estimada` |
| `nota` | link para a nota ou matéria (opcional) |
| `resumo` | texto curto |
| `fonte` | link da fonte oficial |

Cada commit na `main` publica o site de novo no Cloudflare.

## Deploy no Cloudflare (Workers & Pages)

- Como Worker (padrão do "Importar repositório"): sem comando de build; comando de deploy `npx wrangler deploy`. O arquivo `wrangler.jsonc` já aponta para `public/`.
- Como Pages: framework "Nenhum", comando de build vazio, diretório de saída `public`.

## Ver localmente

```
python3 -m http.server -d public 8000
```
e abra http://localhost:8000
