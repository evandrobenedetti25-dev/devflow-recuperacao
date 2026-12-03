const API = 'http://localhost:3000/projetos';
const LIMITE = 5000;

const form = document.getElementById('formProjeto');
const projetoId = document.getElementById('projetoId');
const codigo = document.getElementById('codigo');
const titulo = document.getElementById('titulo');
const descricao = document.getElementById('descricao');
const orcamento = document.getElementById('orcamento');
const chave = document.getElementById('chave');
const tabela = document.getElementById('tabelaProjetos');
const mensagem = document.getElementById('mensagem');
const contador = document.getElementById('contador');
const avisoOrcamento = document.getElementById('avisoOrcamento');
const forca = document.getElementById('forca');
const alerta = document.getElementById('alerta');
const btnSalvar = document.getElementById('btnSalvar');
const btnOlho = document.getElementById('btnOlho');
const btnTema = document.getElementById('btnTema');
const visor = document.getElementById('visor');
const spanCiclos = document.getElementById('ciclos');

let projetos = [];
let bloqueado = false;

function mostrarMensagem(texto, sucesso = false) {
  mensagem.textContent = texto;
  mensagem.classList.toggle('ok', sucesso);
}

async function carregarProjetos() {
  try {
    const resposta = await fetch(API);
    if (!resposta.ok) throw new Error();
    projetos = await resposta.json();
    renderizarTabela();
    atualizarResumo();
    validarFormulario();
  } catch {
    mostrarMensagem('Não foi possível conectar com a API');
  }
}

function criarBotao(rotulo, acao, id) {
  const botao = document.createElement('button');
  botao.textContent = rotulo;
  botao.dataset.acao = acao;
  botao.dataset.id = id;
  return botao;
}

function renderizarTabela() {
  tabela.innerHTML = '';

  projetos.forEach((p) => {
    const tr = tabela.insertRow();
    [p.codigo, p.titulo, p.descricao, 'R$ ' + Number(p.orcamento).toFixed(2)].forEach((texto) => {
      tr.insertCell().textContent = texto;
    });
    tr.insertCell().append(criarBotao('Editar', 'editar', p.id), ' ', criarBotao('Excluir', 'excluir', p.id));
  });
}

tabela.addEventListener('click', (e) => {
  const { acao, id } = e.target.dataset;
  if (acao === 'editar') editarProjeto(id);
  if (acao === 'excluir') excluirProjeto(id);
});

function editarProjeto(id) {
  const p = projetos.find((item) => String(item.id) === id);
  if (!p) return;

  projetoId.value = p.id;
  codigo.value = p.codigo;
  titulo.value = p.titulo;
  descricao.value = p.descricao;
  orcamento.value = p.orcamento;
  chave.value = p.chave_acesso;

  mostrarMensagem('Editando o projeto ' + p.codigo, true);
  validarFormulario();
}

async function excluirProjeto(id) {
  if (!confirm('Deseja realmente excluir este projeto?')) return;

  try {
    const resposta = await fetch(API + '/' + id, { method: 'DELETE' });
    const resultado = await resposta.json();
    mostrarMensagem(resultado.mensagem || resultado.erro, resposta.ok);
    if (projetoId.value === id) limparFormulario();
    carregarProjetos();
  } catch {
    mostrarMensagem('Não foi possível conectar com a API');
  }
}

function limparFormulario() {
  form.reset();
  projetoId.value = '';
  validarFormulario();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const dados = {
    codigo: codigo.value.trim(),
    titulo: titulo.value.trim(),
    descricao: descricao.value.trim(),
    orcamento: Number(orcamento.value),
    chave_acesso: chave.value
  };
  const id = projetoId.value;

  try {
    const resposta = await fetch(id ? API + '/' + id : API, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    });
    const resultado = await resposta.json();

    if (!resposta.ok) {
      mostrarMensagem(resultado.erro);
      return;
    }

    mostrarMensagem(resultado.mensagem, true);
    limparFormulario();
    await carregarProjetos();
    bloquearSalvar();
  } catch {
    mostrarMensagem('Não foi possível conectar com a API');
  }
});

document.getElementById('btnCancelar').addEventListener('click', () => {
  limparFormulario();
  mostrarMensagem('');
});

function saldoDisponivel(ignorarId) {
  const gasto = projetos
    .filter((p) => String(p.id) !== ignorarId)
    .reduce((soma, p) => soma + Number(p.orcamento), 0);
  return Math.round((LIMITE - gasto) * 100) / 100;
}

function atualizarResumo() {
  const saldo = saldoDisponivel();
  const total = LIMITE - saldo;

  document.getElementById('total').textContent = total.toFixed(2);
  document.getElementById('saldo').textContent = saldo.toFixed(2);
  alerta.classList.toggle('visivel', total >= LIMITE * 0.8);
}

function validarFormulario() {
  const qtd = descricao.value.length;
  contador.textContent = 'Restam ' + (140 - qtd) + ' caracteres';
  const descricaoOk = qtd >= 1 && qtd <= 140;

  const valor = Number(orcamento.value);
  const saldo = saldoDisponivel(projetoId.value);
  const orcamentoOk = valor > 0 && valor <= saldo;

  if (orcamento.value === '' || orcamentoOk) {
    avisoOrcamento.textContent = '';
  } else if (valor <= 0) {
    avisoOrcamento.textContent = 'O orçamento deve ser maior que zero';
  } else {
    avisoOrcamento.textContent = 'Acima do saldo disponível (R$ ' + saldo.toFixed(2) + ')';
  }

  const tamanho = chave.value.length;
  forca.className =
    tamanho >= 12 ? 'forte' :
    tamanho >= 8 ? 'media' :
    tamanho >= 4 ? 'fraca' : '';

  btnSalvar.disabled = !(descricaoOk && orcamentoOk) || bloqueado;
}

form.addEventListener('input', validarFormulario);

function bloquearSalvar() {
  bloqueado = true;
  btnSalvar.textContent = 'Aguarde 3s...';
  validarFormulario();

  setTimeout(() => {
    bloqueado = false;
    btnSalvar.textContent = 'Salvar';
    validarFormulario();
  }, 3000);
}

function ocultarChave() {
  chave.type = 'password';
}

btnOlho.addEventListener('pointerdown', () => {
  chave.type = 'text';
});
btnOlho.addEventListener('pointerleave', ocultarChave);
['pointerup', 'pointercancel'].forEach((evento) => document.addEventListener(evento, ocultarChave));

btnTema.addEventListener('click', () => {
  const escuro = document.body.classList.toggle('modo-escuro');
  btnTema.textContent = escuro ? 'Voltar ao Claro' : 'Ativar Escuro';
});

let tempoTotal = 25 * 60;
let segundos = tempoTotal;
let intervalo = null;
let ciclos = 0;

function formatar(total) {
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}

function mostrarTempo() {
  visor.textContent = formatar(segundos);
}

function iniciar() {
  if (intervalo !== null || segundos <= 0) return;

  intervalo = setInterval(() => {
    segundos--;
    mostrarTempo();

    if (segundos <= 0) {
      pausar();
      ciclos++;
      spanCiclos.textContent = ciclos;
      visor.textContent = '00:00 - Ciclo concluído!';
    }
  }, 1000);
}

function pausar() {
  clearInterval(intervalo);
  intervalo = null;
}

function reiniciar() {
  pausar();
  segundos = tempoTotal;
  mostrarTempo();
}

document.getElementById('btnIniciar').addEventListener('click', iniciar);
document.getElementById('btnPausar').addEventListener('click', pausar);
document.getElementById('btnReiniciar').addEventListener('click', reiniciar);

document.querySelectorAll('.btn-tempo').forEach((botao) => {
  botao.addEventListener('click', () => {
    tempoTotal = Number(botao.dataset.minutos) * 60;
    reiniciar();
  });
});

validarFormulario();
carregarProjetos();
