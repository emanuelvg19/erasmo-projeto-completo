# Erasmo – Produtos de Estética Automotiva (front-end)

Projeto final – Análise e Desenvolvimento de Sistemas.
Front-end estático (HTML + CSS + JS puro), pronto para o **GitHub Pages**.

## Páginas
| Arquivo | Conteúdo |
|---|---|
| `index.html` | Home (responsiva) |
| `produtos.html` | Vitrine com filtro por categoria |
| `dicas.html` | Dicas de cuidado (accordion) |
| `sobre.html` | Sobre / contato |
| `cadastro.html` | Formulário (responsivo) com validação JS → envia para a API |
| `relatorio.html` | Dashboard gerencial alimentado pela API |

## Como ligar ao back-end
1. Edite `js/config.js` e coloque a URL da sua API em `API_URL`.
   - No GitHub Pages (HTTPS) a API também precisa ser HTTPS.
   - Habilite **CORS** no back-end para o domínio do GitHub Pages.
2. Endpoints esperados:

### `GET /produtos` (opcional)
```json
[{ "id": 1, "nome": "Shampoo Automotivo Neutro 1,5L", "preco": 34.9 }]
```

### `POST /cadastro`
Corpo (JSON):
```json
{
  "cliente": { "nome": "", "email": "", "telefone": "85999999999", "data_nascimento": "1999-05-20", "cidade": "" },
  "veiculo": { "marca": "", "modelo": "", "ano": 2020, "placa": "ABC1D23" },
  "pedido":  { "produto_id": 1, "quantidade": 2, "observacoes": "" }
}
```
Respostas: `201/200` com `{ "mensagem": "..." }`; `409` para e-mail/placa duplicados (UNIQUE); `400` para dados inválidos (CHECK).

### `GET /relatorio`
```json
{
  "resumo":        { "total_clientes": 0, "total_pedidos": 0, "faturamento": 0, "ticket_medio": 0 },
  "por_categoria": [{ "categoria": "", "pedidos": 0, "quantidade": 0, "faturamento": 0 }],
  "top_produtos":  [{ "produto": "", "categoria": "", "quantidade": 0, "faturamento": 0 }],
  "top_clientes":  [{ "cliente": "", "cidade": "", "pedidos": 0, "total_gasto": 0 }]
}
```
Cada bloco deve vir de uma query com `JOIN` + `GROUP BY` + `SUM/COUNT`.

Enquanto a API não existir, o relatório mostra dados de demonstração (`DEMO_FALLBACK` em `config.js`).

## Sugestão de tabelas (5+, com FKs)
`clientes`, `veiculos` (FK cliente), `categorias`, `produtos` (FK categoria), `pedidos` (FK cliente, veículo), `itens_pedido` (FK pedido, produto).
Constraints sugeridas: `UNIQUE(clientes.email)`, `UNIQUE(veiculos.placa)`, `CHECK(itens_pedido.quantidade > 0)`, `CHECK(produtos.preco >= 0)`.

## Publicar no GitHub Pages
Suba esta pasta para o repositório (junto do back-end e do dump `.sql`), depois em
**Settings → Pages → Deploy from a branch → main / (root)**.
