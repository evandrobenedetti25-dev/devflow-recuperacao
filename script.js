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



// ===== PARTE 2: Validações e orçamento =====
const LIMITE = 5000;

const descricao = document.getElementById('descricao');
const contador = document.getElementById('contador');
const orcamentoInput = document.getElementById('orcamento');
const avisoOrcamento = document.getElementById('avisoOrcamento');
const chave = document.getElementById('chave');
const forca = document.getElementById('forca');
const btnOlho = document.getElementById('btnOlho');
const btnSalvar = document.getElementById('btnSalvar');
const alerta = document.getElementById('alerta');

let bloqueado = false; // true durante o anti-spam

// Soma numérica (Number) para não concatenar strings
function somarTotal(ignorarId) {
  let total = 0;
  projetos.forEach((p) => {
    if (String(p.id) !== String(ignorarId)) {
      total += Number(p.orcamento);
    }
  });
  return total;
}

function atualizarResumo() {
  const total = somarTotal(null);
  document.getElementById('total').textContent = total.toFixed(2);
  document.getElementById('saldo').textContent = (LIMITE - total).toFixed(2);

  if (total >= LIMITE * 0.8) {
    alerta.classList.add('visivel');
  } else {
    alerta.classList.remove('visivel');
  }
}

function validarFormulario() {
  // Contador de caracteres
  const qtd = descricao.value.length;
  contador.textContent = 'Restam ' + (140 - qtd) + ' caracteres';
  const descricaoOk = qtd >= 1 && qtd <= 140;

  // Orçamento (na edição, ignora o valor antigo do próprio projeto)
  const valor = Number(orcamentoInput.value);
  const saldo = LIMITE - somarTotal(projetoId.value);
  const orcamentoOk = valor > 0 && valor <= saldo;

  if (orcamentoInput.value === '' || orcamentoOk) {
    avisoOrcamento.textContent = '';
  } else if (valor <= 0) {
    avisoOrcamento.textContent = 'O orçamento deve ser maior que zero';
  } else {
    avisoOrcamento.textContent = 'Acima do saldo disponível (R$ ' + saldo.toFixed(2) + ')';
  }

  // Força da chave (da condição mais forte para a mais fraca)
  const tamanho = chave.value.length;
  forca.className = '';
  if (tamanho >= 12) {
    forca.classList.add('forte');
  } else if (tamanho >= 8) {
    forca.classList.add('media');
  } else if (tamanho >= 4) {
    forca.classList.add('fraca');
  }

  btnSalvar.disabled = !(descricaoOk && orcamentoOk) || bloqueado;
}

form.addEventListener('input', validarFormulario);

document.addEventListener('listaAtualizada', () => {
  atualizarResumo();
  validarFormulario();
});

// Revelador da chave
function ocultarChave() {
  chave.type = 'password';
}

btnOlho.addEventListener('mousedown', () => {
  chave.type = 'text';
});
btnOlho.addEventListener('mouseup', ocultarChave);
btnOlho.addEventListener('mouseleave', ocultarChave);
document.addEventListener('mouseup', ocultarChave); // soltou o clique fora do ícone

// Anti-spam: bloqueia o botão por 3 segundos após salvar
document.addEventListener('salvoComSucesso', () => {
  bloqueado = true;
  btnSalvar.disabled = true;
  btnSalvar.textContent = 'Aguarde 3s...';

  setTimeout(() => {
    bloqueado = false;
    btnSalvar.textContent = 'Salvar';
    validarFormulario();
  }, 3000);
});

validarFormulario();



// ===== PARTE 3: Tema, Pomodoro e ciclos =====

// Modo escuro
const btnTema = document.getElementById('btnTema');
let escuro = false;

btnTema.addEventListener('click', () => {
  document.body.classList.toggle('modo-escuro');
  escuro = !escuro;
  btnTema.textContent = escuro ? 'Voltar ao Claro' : 'Ativar Escuro';
});

// Pomodoro
const visor = document.getElementById('visor');
const spanCiclos = document.getElementById('ciclos');

let tempoTotal = 25 * 60;
let segundos = tempoTotal;
let intervalo = null; // guarda o id do setInterval
let ciclos = 0;       // fora das funções: não zera a cada clique

function formatar(totalSegundos) {
  const min = Math.floor(totalSegundos / 60);
  const seg = totalSegundos % 60;
  return (min < 10 ? '0' : '') + min + ':' + (seg < 10 ? '0' : '') + seg;
}

function mostrarTempo() {
  visor.textContent = formatar(segundos);
}

function iniciar() {
  if (intervalo !== null) return; // já está rodando: não cria outro setInterval
  if (segundos <= 0) return;

  intervalo = setInterval(() => {
    segundos--;
    mostrarTempo();

    if (segundos <= 0) {
      clearInterval(intervalo);
      intervalo = null;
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

// Botões de duração (25 min / 1 min)
document.querySelectorAll('.btn-tempo').forEach((botao) => {
  botao.addEventListener('click', () => {
    tempoTotal = Number(botao.dataset.minutos) * 60;
    reiniciar();
  });
});

mostrarTempo();

