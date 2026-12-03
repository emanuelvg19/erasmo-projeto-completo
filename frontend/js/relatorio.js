/* Dashboard gerencial: consome GET {API_URL}/relatorio
   Formato esperado do JSON:
   {
     "resumo":        { "total_clientes": 0, "total_pedidos": 0, "faturamento": 0, "ticket_medio": 0 },
     "por_categoria": [ { "categoria": "", "pedidos": 0, "quantidade": 0, "faturamento": 0 } ],
     "top_produtos":  [ { "produto": "", "categoria": "", "quantidade": 0, "faturamento": 0 } ],
     "top_clientes":  [ { "cliente": "", "cidade": "", "pedidos": 0, "total_gasto": 0 } ]
   }
   (cada lista vem de uma query com JOIN + GROUP BY + SUM/COUNT no back-end) */

const DEMO = {
  resumo: { total_clientes: 48, total_pedidos: 132, faturamento: 18742.5, ticket_medio: 142.0 },
  por_categoria: [
    { categoria: 'Proteção',   pedidos: 34, quantidade: 61,  faturamento: 7120.4 },
    { categoria: 'Lavagem',    pedidos: 41, quantidade: 98,  faturamento: 3890.2 },
    { categoria: 'Polimento',  pedidos: 17, quantidade: 29,  faturamento: 2317.1 },
    { categoria: 'Interior',   pedidos: 21, quantidade: 37,  faturamento: 2105.3 },
    { categoria: 'Acabamento', pedidos: 12, quantidade: 33,  faturamento: 1020.9 },
    { categoria: 'Acessórios', pedidos: 7,  quantidade: 41,  faturamento: 1288.6 }
  ],
  top_produtos: [
    { produto: 'Coating Cerâmico 50ml',            categoria: 'Proteção',   quantidade: 14, faturamento: 3498.6 },
    { produto: 'Cera de Carnaúba Premium 200g',    categoria: 'Proteção',   quantidade: 22, faturamento: 1977.8 },
    { produto: 'Selante Sintético 500ml',          categoria: 'Proteção',   quantidade: 12, faturamento: 1438.8 },
    { produto: 'Shampoo Automotivo Neutro 1,5L',   categoria: 'Lavagem',    quantidade: 52, faturamento: 1814.8 },
    { produto: 'Polidor Composto Médio 500g',      categoria: 'Polimento',  quantidade: 19, faturamento: 1518.1 }
  ],
  top_clientes: [
    { cliente: 'Carlos Menezes',  cidade: 'Fortaleza', pedidos: 6, total_gasto: 1249.4 },
    { cliente: 'Juliana Prado',   cidade: 'Sobral',    pedidos: 5, total_gasto: 1032.7 },
    { cliente: 'Rafael Lima',     cidade: 'Fortaleza', pedidos: 4, total_gasto: 897.9 },
    { cliente: 'Marina Souza',    cidade: 'Caucaia',   pedidos: 4, total_gasto: 764.5 },
    { cliente: 'Pedro Alves',     cidade: 'Sobral',    pedidos: 3, total_gasto: 611.2 }
  ]
};

document.addEventListener('DOMContentLoaded', async () => {
  const aviso = document.getElementById('aviso');
  let dados;
  let demo = false;

  try {
    const r = await fetch(`${CONFIG.API_URL}/relatorio`);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    dados = await r.json();
  } catch (err) {
    if (CONFIG.DEMO_FALLBACK) {
      dados = DEMO;
      demo = true;
    } else {
      aviso.className = 'alert show err';
      aviso.textContent = 'Não foi possível carregar o relatório. Verifique se o back-end está no ar.';
      return;
    }
  }

  if (demo) {
    aviso.className = 'alert show info';
    aviso.textContent = 'Modo demonstração: a API não respondeu, então estes são dados de exemplo.';
  }

  /* KPIs */
  const r = dados.resumo;
  document.getElementById('kpi-clientes').textContent = r.total_clientes;
  document.getElementById('kpi-pedidos').textContent = r.total_pedidos;
  document.getElementById('kpi-faturamento').textContent = brl(r.faturamento);
  document.getElementById('kpi-ticket').textContent = brl(r.ticket_medio);

  /* Barras: faturamento por categoria */
  const cats = [...dados.por_categoria].sort((a, b) => b.faturamento - a.faturamento);
  const max = Math.max(...cats.map((c) => c.faturamento), 1);
  const barras = document.getElementById('barras');
  barras.innerHTML = cats
    .map(
      (c) => `
    <div class="bar-row">
      <span>${c.categoria}</span>
      <div class="bar-track"><div class="bar-fill" data-w="${(c.faturamento / max) * 100}"></div></div>
      <span class="val">${brl(c.faturamento)}</span>
    </div>`
    )
    .join('');
  requestAnimationFrame(() =>
    setTimeout(() => barras.querySelectorAll('.bar-fill').forEach((b) => (b.style.width = b.dataset.w + '%')), 50)
  );

  /* Tabelas */
  document.getElementById('tb-categorias').innerHTML = cats
    .map((c) => `<tr><td>${c.categoria}</td><td class="num">${c.pedidos}</td><td class="num">${c.quantidade}</td><td class="num">${brl(c.faturamento)}</td></tr>`)
    .join('');
  document.getElementById('tb-produtos').innerHTML = dados.top_produtos
    .map((p, i) => `<tr><td>${i + 1}</td><td>${p.produto}</td><td>${p.categoria}</td><td class="num">${p.quantidade}</td><td class="num">${brl(p.faturamento)}</td></tr>`)
    .join('');
  document.getElementById('tb-clientes').innerHTML = dados.top_clientes
    .map((c, i) => `<tr><td>${i + 1}</td><td>${c.cliente}</td><td>${c.cidade}</td><td class="num">${c.pedidos}</td><td class="num">${brl(c.total_gasto)}</td></tr>`)
    .join('');
});
