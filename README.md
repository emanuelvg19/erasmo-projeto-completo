# Erasmo – Estética Automotiva (Full Stack: HTML/CSS/JS + Python Flask + SQLite)

Projeto completo integrando o front-end original ao back-end em **Python (Flask)** e banco de dados relacional **SQLite** com **6 tabelas** interligadas por Chaves Estrangeiras (`FOREIGN KEY`) e restrições `UNIQUE` e `CHECK`.

## Estrutura de Pastas

```text
erasmo-projeto-completo/
├── backend/
│   ├── app.py              # API REST em Python (Flask) + SQLite
│   ├── requirements.txt    # Dependências Python
│   └── erasmo.db           # Gerado automaticamente na 1ª execução
├── database/
│   └── schema.sql          # DDL completo (6 tabelas, FKs, UNIQUE, CHECK) + dados iniciais
└── frontend/
    ├── index.html
    ├── produtos.html
    ├── dicas.html
    ├── sobre.html
    ├── cadastro.html
    ├── relatorio.html
    ├── css/style.css
    └── js/
        ├── config.js       # Aponta para http://127.0.0.1:5000/api
        ├── produtos-data.js
        ├── produtos.js     # Consome GET /api/produtos (com fallback local)
        ├── cadastro.js     # Envia POST /api/cadastro
        ├── relatorio.js    # Consome GET /api/relatorio
        └── main.js
```

## Como Executar Localmente

### 1. Iniciar o Back-end (Python)
Abra o terminal na pasta `backend/`:

```bash
cd backend
python -m venv venv
# No Windows:
venv\Scripts\activate
# No Linux/Mac:
source venv/bin/activate

pip install -r requirements.txt
python app.py
```

O servidor iniciará em `http://127.0.0.1:5000` e criará automaticamente o arquivo `erasmo.db` a partir de `database/schema.sql`.

### 2. Abrir o Front-end
Abra a pasta `frontend/` com o **Live Server** do VS Code (ou rode `python -m http.server 8080` dentro de `frontend/`) e acesse:
- `http://127.0.0.1:8080/cadastro.html` para cadastrar um cliente, veículo e pedido.
- `http://127.0.0.1:8080/relatorio.html` para visualizar os indicadores gerados via `JOIN`, `GROUP BY`, `SUM` e `COUNT`.
