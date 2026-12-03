/* Catálogo base (usado na vitrine, no select do cadastro e como fallback).
   Quando o back-end estiver pronto, os ids devem bater com a tabela `produtos`. */
const PRODUTOS = [
  { id: 1,  nome: 'Shampoo Automotivo Neutro 1,5L',     categoria: 'Lavagem',    preco: 34.90,  emoji: '🧼', desc: 'Alta espuma, remove sujeira sem agredir a cera.' },
  { id: 2,  nome: 'Shampoo Descontaminante 1L',         categoria: 'Lavagem',    preco: 49.90,  emoji: '🫧', desc: 'Remove partículas ferrosas e resíduos pesados.' },
  { id: 3,  nome: 'Cera de Carnaúba Premium 200g',      categoria: 'Proteção',   preco: 89.90,  emoji: '✨', desc: 'Brilho profundo e proteção contra chuva e sol.' },
  { id: 4,  nome: 'Selante Sintético 500ml',            categoria: 'Proteção',   preco: 119.90, emoji: '🛡️', desc: 'Proteção de longa duração com toque sedoso.' },
  { id: 5,  nome: 'Coating Cerâmico 50ml',              categoria: 'Proteção',   preco: 249.90, emoji: '💎', desc: 'Camada cerâmica hidrofóbica e resistente.' },
  { id: 6,  nome: 'Polidor Composto Médio 500g',        categoria: 'Polimento',  preco: 79.90,  emoji: '🌟', desc: 'Corrige riscos leves e devolve o brilho.' },
  { id: 7,  nome: 'Aplicador de Espuma (kit 3)',        categoria: 'Acessórios', preco: 14.90,  emoji: '🟦', desc: 'Aplicação uniforme de ceras e selantes.' },
  { id: 8,  nome: 'Microfibra Premium 40x40 (kit 3)',   categoria: 'Acessórios', preco: 39.90,  emoji: '🧽', desc: 'Super macia, não risca e absorve muito.' },
  { id: 9,  nome: 'Revitalizador de Plásticos 300ml',   categoria: 'Interior',   preco: 44.90,  emoji: '🚗', desc: 'Renova painéis e plásticos com acabamento fosco.' },
  { id: 10, nome: 'Limpador de Estofados 500ml',        categoria: 'Interior',   preco: 52.90,  emoji: '💺', desc: 'Remove manchas de bancos de tecido e carpetes.' },
  { id: 11, nome: 'Pretinho para Pneus 500ml',          categoria: 'Acabamento', preco: 29.90,  emoji: '⚫', desc: 'Acabamento acetinado e proteção contra ressecamento.' },
  { id: 12, nome: 'Limpa Vidros Antiembaçante 500ml',   categoria: 'Acabamento', preco: 27.90,  emoji: '🪟', desc: 'Vidros limpos, sem marcas e com mais visibilidade.' }
];

const brl = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
