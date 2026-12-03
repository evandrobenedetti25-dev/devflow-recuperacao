// ===== PARTE 1: CRUD com a API =====
const API = 'http://localhost:3000/projetos';

const form = document.getElementById('formProjeto');
const projetoId = document.getElementById('projetoId');
const tabela = document.getElementById('tabelaProjetos');
const mensagem = document.getElementById('mensagem');

let projetos = [];

function mostrarMensagem(texto) {
  mensagem.textContent = texto;
}

async function carregarProjetos() {
  try {
    const resposta = await fetch(API);
    projetos = await resposta.json();
    renderizarTabela();
  } catch (erro) {
    mostrarMensagem('Não foi possível conectar com a API');
  }
}

function renderizarTabela() {
  tabela.innerHTML = ''; // limpa as linhas antigas antes de renderizar

  projetos.forEach((p) => {
    const tr = document.createElement('tr');
    tr.innerHTML =
      '<td>' + p.codigo + '</td>' +
      '<td>' + p.titulo + '</td>' +
      '<td>' + p.descricao + '</td>' +
      '<td>R$ ' + Number(p.orcamento).toFixed(2) + '</td>' +
      '<td>' +
        '<button data-acao="editar" data-id="' + p.id + '">Editar</button> ' +
        '<button data-acao="excluir" data-id="' + p.id + '">Excluir</button>' +
      '</td>';
    tabela.appendChild(tr);
  });

  document.dispatchEvent(new Event('listaAtualizada'));
}

// Os botões são criados dinamicamente, então usamos delegação de eventos
tabela.addEventListener('click', (e) => {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.dataset.acao === 'editar') editarProjeto(id);
  if (e.target.dataset.acao === 'excluir') excluirProjeto(id);
});

function editarProjeto(id) {
  const p = projetos.find((item) => String(item.id) === String(id));
  if (!p) return;

  projetoId.value = p.id;
  document.getElementById('codigo').value = p.codigo;
  document.getElementById('titulo').value = p.titulo;
  document.getElementById('descricao').value = p.descricao;
  document.getElementById('orcamento').value = p.orcamento;
  document.getElementById('chave').value = p.chave_acesso;

  mostrarMensagem('Editando o projeto ' + p.codigo);
  form.dispatchEvent(new Event('input')); // avisa as validações
}

async function excluirProjeto(id) {
  if (!confirm('Deseja realmente excluir este projeto?')) return;

  try {
    const resposta = await fetch(API + '/' + id, { method: 'DELETE' });
    const resultado = await resposta.json();
    mostrarMensagem(resultado.mensagem || resultado.erro);
    carregarProjetos();
  } catch (erro) {
    mostrarMensagem('Não foi possível conectar com a API');
  }
}

function limparFormulario() {
  form.reset();
  projetoId.value = ''; // reset() não limpa o campo oculto preenchido por JS
  form.dispatchEvent(new Event('input'));
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const dados = {
    codigo: document.getElementById('codigo').value,
    titulo: document.getElementById('titulo').value,
    descricao: document.getElementById('descricao').value,
    orcamento: Number(document.getElementById('orcamento').value),
    chave_acesso: document.getElementById('chave').value
  };

  const id = projetoId.value;
  const url = id ? API + '/' + id : API;
  const metodo = id ? 'PUT' : 'POST';

  try {
    const resposta = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    });
    const resultado = await resposta.json();

    if (!resposta.ok) {
      mostrarMensagem(resultado.erro); // ex.: código duplicado (409)
      return;
    }

    mostrarMensagem(resultado.mensagem);
    limparFormulario();
    await carregarProjetos();
    document.dispatchEvent(new Event('salvoComSucesso'));
  } catch (erro) {
    mostrarMensagem('Não foi possível conectar com a API');
  }
});

document.getElementById('btnCancelar').addEventListener('click', () => {
  limparFormulario();
  mostrarMensagem('');
});

document.addEventListener('DOMContentLoaded', carregarProjetos);
