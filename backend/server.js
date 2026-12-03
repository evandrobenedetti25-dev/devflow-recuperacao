const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());

// Ajuste usuário e senha conforme o seu MySQL
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '810421',
  database: 'devflow_db'
});

db.connect((err) => {
  if (err) {
    console.log('Erro ao conectar no MySQL:', err.message);
    return;
  }
  console.log('Conectado ao MySQL');
});

// Lista todos os projetos
app.get('/projetos', (req, res) => {
  db.query('SELECT * FROM projetos', (err, resultado) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao listar projetos' });
    }
    res.status(200).json(resultado);
  });
});

// Cadastra um projeto
app.post('/projetos', (req, res) => {
  const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;

  if (!codigo || !titulo || !descricao || !chave_acesso || !(Number(orcamento) > 0)) {
    return res.status(400).json({ erro: 'Preencha todos os campos corretamente' });
  }

  const sql = 'INSERT INTO projetos (codigo, titulo, descricao, orcamento, chave_acesso) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [codigo, titulo, descricao, orcamento, chave_acesso], (err, resultado) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ erro: 'Já existe um projeto com esse código' });
      }
      return res.status(500).json({ erro: 'Erro ao cadastrar projeto' });
    }
    res.status(201).json({ id: resultado.insertId, mensagem: 'Projeto cadastrado com sucesso' });
  });
});

// Atualiza um projeto
app.put('/projetos/:id', (req, res) => {
  const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;
  const id = req.params.id;

  if (!codigo || !titulo || !descricao || !chave_acesso || !(Number(orcamento) > 0)) {
    return res.status(400).json({ erro: 'Preencha todos os campos corretamente' });
  }

  const sql = 'UPDATE projetos SET codigo = ?, titulo = ?, descricao = ?, orcamento = ?, chave_acesso = ? WHERE id = ?';
  const valores = [codigo, titulo, descricao, orcamento, chave_acesso];

  db.query(sql, [...valores, id], (err, resultado) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ erro: 'Já existe um projeto com esse código' });
      }
      return res.status(500).json({ erro: 'Erro ao atualizar projeto' });
    }
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Projeto não encontrado' });
    }
    res.status(200).json({ mensagem: 'Projeto atualizado com sucesso' });
  });
});

// Remove um projeto
app.delete('/projetos/:id', (req, res) => {
  db.query('DELETE FROM projetos WHERE id = ?', [req.params.id], (err, resultado) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao excluir projeto' });
    }
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Projeto não encontrado' });
    }
    res.status(200).json({ mensagem: 'Projeto excluído com sucesso' });
  });
});


app.listen(3000, () => {
  console.log('Servidor rodando em http://localhost:3000');
});
