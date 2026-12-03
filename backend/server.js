const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '810421',
  database: 'devflow_db',
  allowPublicKeyRetrieval: true
});

db.query('SELECT 1', (err) => {
  console.log(err ? 'Erro ao conectar no MySQL: ' + err.message : 'Conectado ao MySQL');
});

function dadosValidos(b) {
  return Boolean(
    b.codigo && b.titulo && b.descricao && b.chave_acesso && Number(b.orcamento) > 0 &&
    b.codigo.length <= 20 && b.titulo.length <= 100 &&
    b.descricao.length <= 140 && b.chave_acesso.length <= 50
  );
}

function responderErro(err, res, mensagem) {
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ erro: 'Já existe um projeto com esse código' });
  }
  res.status(500).json({ erro: mensagem });
}

app.get('/projetos', (req, res) => {
  db.query('SELECT * FROM projetos', (err, projetos) => {
    if (err) return responderErro(err, res, 'Erro ao listar projetos');
    res.json(projetos);
  });
});

app.post('/projetos', (req, res) => {
  if (!dadosValidos(req.body)) {
    return res.status(400).json({ erro: 'Preencha todos os campos corretamente' });
  }

  const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;
  const sql = 'INSERT INTO projetos (codigo, titulo, descricao, orcamento, chave_acesso) VALUES (?, ?, ?, ?, ?)';

  db.query(sql, [codigo, titulo, descricao, orcamento, chave_acesso], (err, resultado) => {
    if (err) return responderErro(err, res, 'Erro ao cadastrar projeto');
    res.status(201).json({ id: resultado.insertId, mensagem: 'Projeto cadastrado com sucesso' });
  });
});

app.put('/projetos/:id', (req, res) => {
  if (!dadosValidos(req.body)) {
    return res.status(400).json({ erro: 'Preencha todos os campos corretamente' });
  }

  const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;
  const sql = 'UPDATE projetos SET codigo = ?, titulo = ?, descricao = ?, orcamento = ?, chave_acesso = ? WHERE id = ?';

  db.query(sql, [codigo, titulo, descricao, orcamento, chave_acesso, req.params.id], (err, resultado) => {
    if (err) return responderErro(err, res, 'Erro ao atualizar projeto');
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Projeto não encontrado' });
    }
    res.json({ mensagem: 'Projeto atualizado com sucesso' });
  });
});

app.delete('/projetos/:id', (req, res) => {
  db.query('DELETE FROM projetos WHERE id = ?', [req.params.id], (err, resultado) => {
    if (err) return responderErro(err, res, 'Erro ao excluir projeto');
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Projeto não encontrado' });
    }
    res.json({ mensagem: 'Projeto excluído com sucesso' });
  });
});

app.listen(3000, () => {
  console.log('Servidor rodando em http://localhost:3000');
});
