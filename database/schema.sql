-- ============================================================================
-- ERASMO - Estética Automotiva
-- Modelagem Relacional (6 tabelas conectadas por Chaves Estrangeiras + Constraints)
-- Compatível com SQLite 3 (com PRAGMA foreign_keys = ON) e PostgreSQL/MySQL
-- ============================================================================

PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS itens_pedido;
DROP TABLE IF EXISTS pedidos;
DROP TABLE IF EXISTS veiculos;
DROP TABLE IF EXISTS produtos;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS clientes;

-- 1. Tabela de Clientes
CREATE TABLE clientes (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    nome            VARCHAR(120) NOT NULL CHECK (LENGTH(TRIM(nome)) >= 3),
    email           VARCHAR(160) NOT NULL UNIQUE,
    telefone        VARCHAR(15)  NOT NULL CHECK (LENGTH(telefone) BETWEEN 10 AND 11),
    data_nascimento DATE         NOT NULL,
    cidade          VARCHAR(100) NOT NULL CHECK (LENGTH(TRIM(cidade)) >= 2),
    criado_em       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabela de Veículos (FK -> clientes)
CREATE TABLE veiculos (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER     NOT NULL,
    marca      VARCHAR(60) NOT NULL CHECK (LENGTH(TRIM(marca)) >= 2),
    modelo     VARCHAR(80) NOT NULL CHECK (LENGTH(TRIM(modelo)) >= 1),
    ano        INTEGER     NOT NULL CHECK (ano >= 1950 AND ano <= 2030),
    placa      VARCHAR(7)  NOT NULL UNIQUE CHECK (LENGTH(placa) = 7),
    CONSTRAINT fk_veiculos_cliente
        FOREIGN KEY (cliente_id) REFERENCES clientes(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

-- 3. Tabela de Categorias de Produtos
CREATE TABLE categorias (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    nome      VARCHAR(60)  NOT NULL UNIQUE,
    descricao VARCHAR(255)
);

-- 4. Tabela de Produtos (FK -> categorias)
CREATE TABLE produtos (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    categoria_id INTEGER        NOT NULL,
    nome         VARCHAR(120)   NOT NULL UNIQUE,
    preco        DECIMAL(10, 2) NOT NULL CHECK (preco >= 0),
    emoji        VARCHAR(10)    DEFAULT '✨',
    descricao    VARCHAR(255),
    estoque      INTEGER        NOT NULL DEFAULT 50 CHECK (estoque >= 0),
    CONSTRAINT fk_produtos_categoria
        FOREIGN KEY (categoria_id) REFERENCES categorias(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- 5. Tabela de Pedidos (FK -> clientes, FK -> veiculos)
CREATE TABLE pedidos (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id  INTEGER     NOT NULL,
    veiculo_id  INTEGER     NOT NULL,
    status      VARCHAR(20) NOT NULL DEFAULT 'CONFIRMADO'
                CHECK (status IN ('PENDENTE', 'CONFIRMADO', 'CANCELADO')),
    observacoes TEXT,
    criado_em   TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pedidos_cliente
        FOREIGN KEY (cliente_id) REFERENCES clientes(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_pedidos_veiculo
        FOREIGN KEY (veiculo_id) REFERENCES veiculos(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- 6. Tabela Associativa Itens do Pedido (FK -> pedidos, FK -> produtos)
CREATE TABLE itens_pedido (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    pedido_id      INTEGER        NOT NULL,
    produto_id     INTEGER        NOT NULL,
    quantidade     INTEGER        NOT NULL CHECK (quantidade >= 1 AND quantidade <= 100),
    preco_unitario DECIMAL(10, 2) NOT NULL CHECK (preco_unitario >= 0),
    CONSTRAINT fk_itens_pedido
        FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_itens_produto
        FOREIGN KEY (produto_id) REFERENCES produtos(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT uq_pedido_produto UNIQUE (pedido_id, produto_id)
);

-- ============================================================================
-- CARGA INICIAL (SEED)
-- ============================================================================

INSERT INTO categorias (id, nome, descricao) VALUES
    (1, 'Lavagem',    'Shampoos e descontaminantes para limpeza segura'),
    (2, 'Proteção',   'Ceras, selantes e coating cerâmico'),
    (3, 'Polimento',  'Compostos polidores para correção de pintura'),
    (4, 'Acessórios', 'Aplicadores e toalhas de microfibra'),
    (5, 'Interior',   'Limpeza e revitalização interna'),
    (6, 'Acabamento', 'Finalização de pneus e vidros');

INSERT INTO produtos (id, categoria_id, nome, preco, emoji, descricao, estoque) VALUES
    (1,  1, 'Shampoo Automotivo Neutro 1,5L',   34.90,  '🧼', 'Alta espuma, remove sujeira sem agredir a cera.', 80),
    (2,  1, 'Shampoo Descontaminante 1L',       49.90,  '🫧', 'Remove partículas ferrosas e resíduos pesados.', 60),
    (3,  2, 'Cera de Carnaúba Premium 200g',    89.90,  '✨', 'Brilho profundo e proteção contra chuva e sol.', 45),
    (4,  2, 'Selante Sintético 500ml',          119.90, '🛡️', 'Proteção de longa duração com toque sedoso.', 35),
    (5,  2, 'Coating Cerâmico 50ml',            249.90, '💎', 'Camada cerâmica hidrofóbica e resistente.', 20),
    (6,  3, 'Polidor Composto Médio 500g',      79.90,  '🌟', 'Corrige riscos leves e devolve o brilho.', 40),
    (7,  4, 'Aplicador de Espuma (kit 3)',      14.90,  '🟦', 'Aplicação uniforme de ceras e selantes.', 100),
    (8,  4, 'Microfibra Premium 40x40 (kit 3)', 39.90,  '🧽', 'Super macia, não risca e absorve muito.', 90),
    (9,  5, 'Revitalizador de Plásticos 300ml', 44.90,  '🚗', 'Renova painéis e plásticos com acabamento fosco.', 55),
    (10, 5, 'Limpador de Estofados 500ml',      52.90,  '💺', 'Remove manchas de bancos de tecido e carpetes.', 50),
    (11, 6, 'Pretinho para Pneus 500ml',        29.90,  '⚫', 'Acabamento acetinado e proteção contra ressecamento.', 75),
    (12, 6, 'Limpa Vidros Antiembaçante 500ml', 27.90,  '🪟', 'Vidros limpos, sem marcas e com mais visibilidade.', 70);

INSERT INTO clientes (id, nome, email, telefone, data_nascimento, cidade) VALUES
    (1, 'Carlos Menezes', 'carlos.menezes@email.com', '85991112233', '1992-04-15', 'Fortaleza'),
    (2, 'Juliana Prado',  'juliana.prado@email.com',  '88992223344', '1995-08-22', 'Sobral'),
    (3, 'Rafael Lima',    'rafael.lima@email.com',    '85993334455', '1990-11-03', 'Fortaleza'),
    (4, 'Marina Souza',   'marina.souza@email.com',   '85994445566', '1998-02-19', 'Caucaia'),
    (5, 'Pedro Alves',    'pedro.alves@email.com',    '88995556677', '1994-07-30', 'Sobral');

INSERT INTO veiculos (id, cliente_id, marca, modelo, ano, placa) VALUES
    (1, 1, 'Volkswagen', 'Golf GTI',   2021, 'POX1A23'),
    (2, 2, 'Honda',      'Civic',      2022, 'RTA4B56'),
    (3, 3, 'Toyota',     'Corolla',    2020, 'SBE7C89'),
    (4, 4, 'Hyundai',    'HB20',       2023, 'TCD2D10'),
    (5, 5, 'Chevrolet',  'Onix Plus',  2021, 'UFE9E11');

INSERT INTO pedidos (id, cliente_id, veiculo_id, status, observacoes) VALUES
    (1, 1, 1, 'CONFIRMADO', 'Entregar no período da tarde'),
    (2, 2, 2, 'CONFIRMADO', 'Cliente prefere cera de carnaúba'),
    (3, 3, 3, 'CONFIRMADO', NULL),
    (4, 4, 4, 'CONFIRMADO', 'Kit completo lavagem e interior'),
    (5, 5, 5, 'CONFIRMADO', NULL);

INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario) VALUES
    (1, 5, 2, 249.90),
    (1, 8, 2, 39.90),
    (2, 3, 3, 89.90),
    (2, 1, 2, 34.90),
    (3, 4, 2, 119.90),
    (3, 6, 1, 79.90),
    (4, 9, 2, 44.90),
    (4, 10, 1, 52.90),
    (5, 11, 2, 29.90),
    (5, 12, 2, 27.90);
