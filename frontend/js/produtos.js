/* Vitrine de produtos com filtro por categoria (consome GET {API_URL}/produtos com fallback local) */
document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('grid-produtos');
  const filtros = document.getElementById('filtros');
  if (!grid || !filtros) return;

  let listaProdutos = PRODUTOS;

  try {
    const resp = await fetch(`${CONFIG.API_URL}/produtos`);
    if (resp.ok) {
      const dadosApi = await resp.json();
      if (Array.isArray(dadosApi) && dadosApi.length > 0) {
        listaProdutos = dadosApi;
      }
    }
  } catch (_) {
    /* Mantém catálogo local caso o servidor ainda não esteja rodando */
  }

  const categorias = ['Todos', ...new Set(listaProdutos.map((p) => p.categoria))];
  filtros.innerHTML = categorias
    .map((c, i) => `<button class="chip${i === 0 ? ' active' : ''}" data-cat="${c}">${c}</button>`)
    .join('');

  function render(cat) {
    const lista = cat === 'Todos' ? listaProdutos : listaProdutos.filter((p) => p.categoria === cat);
    grid.innerHTML = lista
      .map(
        (p) => `
      <article class="card product">
        <div class="thumb" aria-hidden="true">${p.emoji || '✨'}</div>
        <div class="body">
          <span class="cat">${p.categoria}</span>
          <h3>${p.nome}</h3>
          <p>${p.desc || ''}</p>
          <div class="price">${brl(p.preco)}</div>
        </div>
      </article>`
      )
      .join('');
  }

  filtros.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    filtros.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    render(btn.dataset.cat);
  });

  render('Todos');
});
