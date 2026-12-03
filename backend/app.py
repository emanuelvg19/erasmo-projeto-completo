import os
import re
import sqlite3
from datetime import date, datetime
from flask import Flask, jsonify, request
from flask_cors import CORS

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "erasmo.db")
SCHEMA_PATH = os.path.abspath(os.path.join(BASE_DIR, "..", "database", "schema.sql"))

app = Flask(__name__)
CORS(app)  # Permite requisições do front-end (Live Server, GitHub Pages, file://)


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db():
    if not os.path.exists(DB_PATH):
        with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
            sql_script = f.read()
        conn = get_db()
        conn.executescript(sql_script)
        conn.commit()
        conn.close()
        print(f"[OK] Banco de dados criado e populado em: {DB_PATH}")


def calcular_idade(data_nasc_str: str) -> int:
    nasc = datetime.strptime(data_nasc_str, "%Y-%m-%d").date()
    hoje = date.today()
    return hoje.year - nasc.year - ((hoje.month, hoje.day) < (nasc.month, nasc.day))


# ---------------------------------------------------------------------------
# GET /api/produtos -> Lista catálogo com JOIN em categorias
# ---------------------------------------------------------------------------
@app.get("/api/produtos")
def listar_produtos():
    conn = get_db()
    try:
        rows = conn.execute(
            """
            SELECT
                p.id,
                p.nome,
                c.nome AS categoria,
                p.preco,
                p.emoji,
                p.descricao AS desc,
                p.estoque
            FROM produtos p
            INNER JOIN categorias c ON c.id = p.categoria_id
            ORDER BY p.id ASC
            """
        ).fetchall()
        return jsonify([dict(r) for r in rows]), 200
    finally:
        conn.close()


# ---------------------------------------------------------------------------
# POST /api/cadastro -> Transação atômica: Cliente + Veículo + Pedido + Item
# ---------------------------------------------------------------------------
@app.post("/api/cadastro")
def cadastrar_cliente_pedido():
    payload = request.get_json(silent=True) or {}
    cliente = payload.get("cliente") or {}
    veiculo = payload.get("veiculo") or {}
    pedido = payload.get("pedido") or {}

    nome = (cliente.get("nome") or "").strip()
    email = (cliente.get("email") or "").strip().lower()
    telefone = re.sub(r"\D", "", str(cliente.get("telefone") or ""))
    data_nascimento = (cliente.get("data_nascimento") or "").strip()
    cidade = (cliente.get("cidade") or "").strip()

    marca = (veiculo.get("marca") or "").strip()
    modelo = (veiculo.get("modelo") or "").strip()
    placa = re.sub(r"[^A-Z0-9]", "", (veiculo.get("placa") or "").upper())

    try:
        ano = int(veiculo.get("ano"))
        produto_id = int(pedido.get("produto_id"))
        quantidade = int(pedido.get("quantidade"))
    except (TypeError, ValueError):
        return jsonify({"mensagem": "Ano, produto ou quantidade inválidos."}), 400

    observacoes = (pedido.get("observacoes") or "").strip() or None

    if len(nome) < 3 or "@" not in email or len(cidade) < 2:
        return jsonify({"mensagem": "Dados pessoais incompletos ou inválidos."}), 400

    if len(telefone) not in (10, 11):
        return jsonify({"mensagem": "Telefone deve conter 10 ou 11 dígitos com DDD."}), 400

    try:
        idade = calcular_idade(data_nascimento)
    except ValueError:
        return jsonify({"mensagem": "Data de nascimento inválida."}), 400

    if idade < 18 or idade > 120:
        return jsonify({"mensagem": "Idade inválida: o cliente deve ter entre 18 e 120 anos."}), 400

    ano_limite = date.today().year + 1
    if ano < 1950 or ano > ano_limite:
        return jsonify({"mensagem": f"Ano do veículo deve estar entre 1950 e {ano_limite}."}), 400

    if not re.match(r"^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$", placa):
        return jsonify({"mensagem": "Placa inválida (padrão esperado: ABC1D23)."}), 400

    if quantidade < 1 or quantidade > 100:
        return jsonify({"mensagem": "A quantidade deve estar entre 1 e 100."}), 400

    conn = get_db()
    try:
        prod = conn.execute(
            "SELECT id, nome, preco, estoque FROM produtos WHERE id = ?",
            (produto_id,),
        ).fetchone()
        if not prod:
            return jsonify({"mensagem": "Produto selecionado não encontrado."}), 404

        if prod["estoque"] < quantidade:
            return jsonify({"mensagem": f"Estoque insuficiente para {prod['nome']} (disponível: {prod['estoque']})."}), 400

        conn.execute("BEGIN")

        cur_cliente = conn.execute(
            """
            INSERT INTO clientes (nome, email, telefone, data_nascimento, cidade)
            VALUES (?, ?, ?, ?, ?)
            """,
            (nome, email, telefone, data_nascimento, cidade),
        )
        cliente_id = cur_cliente.lastrowid

        cur_veiculo = conn.execute(
            """
            INSERT INTO veiculos (cliente_id, marca, modelo, ano, placa)
            VALUES (?, ?, ?, ?, ?)
            """,
            (cliente_id, marca, modelo, ano, placa),
        )
        veiculo_id = cur_veiculo.lastrowid

        cur_pedido = conn.execute(
            """
            INSERT INTO pedidos (cliente_id, veiculo_id, status, observacoes)
            VALUES (?, ?, 'CONFIRMADO', ?)
            """,
            (cliente_id, veiculo_id, observacoes),
        )
        pedido_id = cur_pedido.lastrowid

        conn.execute(
            """
            INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario)
            VALUES (?, ?, ?, ?)
            """,
            (pedido_id, produto_id, quantidade, prod["preco"]),
        )

        conn.execute(
            "UPDATE produtos SET estoque = estoque - ? WHERE id = ?",
            (quantidade, produto_id),
        )

        conn.commit()
        return jsonify({
            "mensagem": f"Cadastro e pedido #{pedido_id} registrados com sucesso!",
            "pedido_id": pedido_id,
            "cliente_id": cliente_id,
        }), 201

    except sqlite3.IntegrityError as err:
        conn.rollback()
        msg_erro = str(err).lower()
        if "unique" in msg_erro:
            if "clientes.email" in msg_erro:
                return jsonify({"mensagem": "Este e-mail já está cadastrado no sistema."}), 409
            if "veiculos.placa" in msg_erro:
                return jsonify({"mensagem": "Esta placa de veículo já está cadastrada."}), 409
            return jsonify({"mensagem": "Registro duplicado detectado (restrição UNIQUE)."}), 409
        if "check" in msg_erro:
            return jsonify({"mensagem": "Valor inválido bloqueado pelas restrições do banco (CHECK)."}), 400
        return jsonify({"mensagem": "Erro de integridade no banco de dados."}), 400

    except Exception as exc:
        conn.rollback()
        return jsonify({"mensagem": f"Erro interno no servidor: {exc}"}), 500
    finally:
        conn.close()


# ---------------------------------------------------------------------------
# GET /api/relatorio -> Inteligência com JOIN + GROUP BY + SUM/COUNT/AVG
# ---------------------------------------------------------------------------
@app.get("/api/relatorio")
def gerar_relatorio():
    conn = get_db()
    try:
        resumo_row = conn.execute(
            """
            SELECT
                (SELECT COUNT(*) FROM clientes) AS total_clientes,
                COUNT(DISTINCT p.id) AS total_pedidos,
                COALESCE(SUM(ip.quantidade * ip.preco_unitario), 0.0) AS faturamento,
                COALESCE(
                    ROUND(SUM(ip.quantidade * ip.preco_unitario) / NULLIF(COUNT(DISTINCT p.id), 0), 2),
                    0.0
                ) AS ticket_medio
            FROM pedidos p
            INNER JOIN itens_pedido ip ON ip.pedido_id = p.id
            WHERE p.status <> 'CANCELADO'
            """
        ).fetchone()

        por_categoria_rows = conn.execute(
            """
            SELECT
                c.nome AS categoria,
                COUNT(DISTINCT p.id) AS pedidos,
                COALESCE(SUM(ip.quantidade), 0) AS quantidade,
                COALESCE(ROUND(SUM(ip.quantidade * ip.preco_unitario), 2), 0.0) AS faturamento
            FROM categorias c
            LEFT JOIN produtos pr ON pr.categoria_id = c.id
            LEFT JOIN itens_pedido ip ON ip.produto_id = pr.id
            LEFT JOIN pedidos p ON p.id = ip.pedido_id AND p.status <> 'CANCELADO'
            GROUP BY c.id, c.nome
            ORDER BY faturamento DESC, c.nome ASC
            """
        ).fetchall()

        top_produtos_rows = conn.execute(
            """
            SELECT
                pr.nome AS produto,
                c.nome AS categoria,
                SUM(ip.quantidade) AS quantidade,
                ROUND(SUM(ip.quantidade * ip.preco_unitario), 2) AS faturamento
            FROM itens_pedido ip
            INNER JOIN pedidos p ON p.id = ip.pedido_id AND p.status <> 'CANCELADO'
            INNER JOIN produtos pr ON pr.id = ip.produto_id
            INNER JOIN categorias c ON c.id = pr.categoria_id
            GROUP BY pr.id, pr.nome, c.nome
            ORDER BY faturamento DESC, quantidade DESC
            LIMIT 5
            """
        ).fetchall()

        top_clientes_rows = conn.execute(
            """
            SELECT
                cl.nome AS cliente,
                cl.cidade AS cidade,
                COUNT(DISTINCT p.id) AS pedidos,
                ROUND(SUM(ip.quantidade * ip.preco_unitario), 2) AS total_gasto
            FROM clientes cl
            INNER JOIN pedidos p ON p.cliente_id = cl.id AND p.status <> 'CANCELADO'
            INNER JOIN itens_pedido ip ON ip.pedido_id = p.id
            GROUP BY cl.id, cl.nome, cl.cidade
            ORDER BY total_gasto DESC, pedidos DESC
            LIMIT 5
            """
        ).fetchall()

        return jsonify({
            "resumo": dict(resumo_row),
            "por_categoria": [dict(r) for r in por_categoria_rows],
            "top_produtos": [dict(r) for r in top_produtos_rows],
            "top_clientes": [dict(r) for r in top_clientes_rows],
        }), 200
    finally:
        conn.close()


if __name__ == "__main__":
    init_db()
    app.run(host="127.0.0.1", port=5000, debug=True)
