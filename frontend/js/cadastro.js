/* Cadastro: validação no front-end + envio real para a API (back-end) */
document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('form-cadastro');
  const alertBox = document.getElementById('alerta');
  const selProduto = document.getElementById('produto');
  const inputQtd = document.getElementById('quantidade');
  const totalEl = document.getElementById('total-estimado');
  let catalogo = PRODUTOS;

  /* ---- carrega produtos (API → fallback local) ---- */
  try {
    const r = await fetch(`${CONFIG.API_URL}/produtos`);
    if (r.ok) {
      const lista = await r.json();
      if (Array.isArray(lista) && lista.length) catalogo = lista;
    }
  } catch (_) { /* usa o catálogo local */ }

  selProduto.innerHTML =
    '<option value="">Selecione um produto</option>' +
    catalogo.map((p) => `<option value="${p.id}">${p.nome} — ${brl(p.preco)}</option>`).join('');

  function atualizaTotal() {
    const p = catalogo.find((x) => String(x.id) === selProduto.value);
    const q = parseInt(inputQtd.value, 10);
    totalEl.textContent = p && q > 0 ? brl(p.preco * q) : 'R$ 0,00';
  }
  selProduto.addEventListener('change', atualizaTotal);
  inputQtd.addEventListener('input', atualizaTotal);

  /* ---- máscaras simples ---- */
  const tel = document.getElementById('telefone');
  tel.addEventListener('input', () => {
    let v = tel.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 6) v = `(${v.slice(0, 2)}) ${v.slice(2, v.length - 4)}-${v.slice(-4)}`;
    else if (v.length > 2) v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
    tel.value = v;
  });
  const placa = document.getElementById('placa');
  placa.addEventListener('input', () => {
    placa.value = placa.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7);
  });

  /* ---- regras de validação ---- */
  const anoAtual = new Date().getFullYear();
  const regras = {
    nome:       (v) => v.trim().length < 3 ? 'Informe o nome completo (mín. 3 letras).' : '',
    email:      (v) => !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? 'Informe um e-mail válido.' : '',
    telefone:   (v) => { const d = v.replace(/\D/g, ''); return d.length < 10 || d.length > 11 ? 'Telefone com DDD (10 ou 11 dígitos).' : ''; },
    nascimento: (v) => {
      if (!v) return 'Informe a data de nascimento.';
      const idade = (Date.now() - new Date(v).getTime()) / 31557600000;
      return idade < 18 || idade > 120 ? 'É preciso ter entre 18 e 120 anos.' : '';
    },
    cidade:     (v) => v.trim().length < 2 ? 'Informe a cidade.' : '',
    marca:      (v) => v.trim().length < 2 ? 'Informe a marca do veículo.' : '',
    modelo:     (v) => v.trim().length < 1 ? 'Informe o modelo do veículo.' : '',
    ano:        (v) => { const n = Number(v); return !n || n < 1950 || n > anoAtual + 1 ? `Ano entre 1950 e ${anoAtual + 1}.` : ''; },
    placa:      (v) => !/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(v) ? 'Placa inválida (ex.: ABC1D23).' : '',
    produto:    (v) => !v ? 'Escolha um produto.' : '',
    quantidade: (v) => { const n = Number(v); return !Number.isInteger(n) || n < 1 || n > 100 ? 'Quantidade entre 1 e 100.' : ''; }
  };

  function validaCampo(id) {
    const el = document.getElementById(id);
    const msg = regras[id](el.value);
    const wrap = el.closest('.field');
    wrap.classList.toggle('invalid', !!msg);
    wrap.querySelector('.error').textContent = msg;
    return !msg;
  }
  Object.keys(regras).forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener('blur', () => validaCampo(id));
    el.addEventListener('input', () => el.closest('.field').classList.contains('invalid') && validaCampo(id));
  });

  function mostra(tipo, texto) {
    alertBox.className = `alert show ${tipo}`;
    alertBox.textContent = texto;
    alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* ---- envio ---- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertBox.className = 'alert';

    const resultados = Object.keys(regras).map(validaCampo);
    if (resultados.includes(false)) {
      mostra('err', 'Revise os campos destacados antes de enviar.');
      form.querySelector('.invalid input, .invalid select')?.focus();
      return;
    }

    const dados = {
      cliente: {
        nome: form.nome.value.trim(),
        email: form.email.value.trim().toLowerCase(),
        telefone: form.telefone.value.replace(/\D/g, ''),
        data_nascimento: form.nascimento.value,
        cidade: form.cidade.value.trim()
      },
      veiculo: {
        marca: form.marca.value.trim(),
        modelo: form.modelo.value.trim(),
        ano: Number(form.ano.value),
        placa: form.placa.value
      },
      pedido: {
        produto_id: Number(form.produto.value),
        quantidade: Number(form.quantidade.value),
        observacoes: form.observacoes.value.trim()
      }
    };

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Enviando...';

    try {
      const resp = await fetch(`${CONFIG.API_URL}/cadastro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
      });
      const corpo = await resp.json().catch(() => ({}));

      if (resp.ok) {
        mostra('ok', corpo.mensagem || 'Cadastro realizado com sucesso! Obrigado por escolher a Erasmo.');
        form.reset();
        atualizaTotal();
      } else if (resp.status === 409) {
        mostra('err', corpo.mensagem || 'Este e-mail ou placa já está cadastrado.');
      } else {
        mostra('err', corpo.mensagem || 'Não foi possível salvar. Verifique os dados e tente novamente.');
      }
    } catch (_) {
      mostra('err', 'Não foi possível conectar ao servidor. Verifique se o back-end está no ar.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Finalizar cadastro';
    }
  });

  form.addEventListener('reset', () => {
    document.querySelectorAll('.field').forEach((f) => {
      f.classList.remove('invalid');
      f.querySelector('.error').textContent = '';
    });
    alertBox.className = 'alert';
    setTimeout(atualizaTotal, 0);
  });
});
