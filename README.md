# DevFlow

**Aluno:** Evandro Benedetti
**Turma:** TDESI - 2026
**Curso:** Técnico em Desenvolvimento de Sistemas — SENAI/SC
**Unidade Curricular:** Programação de Aplicativos

## Descrição

DevFlow é uma aplicação web full-stack de gestão de projetos e produtividade. Permite cadastrar, listar, editar e excluir projetos (CRUD) em um banco MySQL, com controle de orçamento, validações em tempo real, modo escuro e cronômetro Pomodoro.

## Tecnologias

* HTML, CSS e JavaScript (front-end)
* Node.js, Express, CORS e mysql2 (back-end)
* MySQL (banco de dados)
* Git e GitHub

## Como executar

### 1\. Importar o banco de dados

No terminal (ou pelo MySQL Workbench):

```bash
mysql -u root -p < database.sql
```

### 2\. Configurar a conexão

Em `backend/server.js`, ajuste `user` e `password` conforme o seu MySQL.

### 3\. Instalar dependências e iniciar o servidor

```bash
cd backend
npm install
node server.js
```

O servidor roda em `http://localhost:3000`.

### 4\. Abrir o front-end

Abra o arquivo `frontend/index.html` no navegador.

## Funcionalidades

* CRUD de projetos com formulário único (criar e editar)
* Tratamento de código duplicado (erro 409)
* Contador de caracteres da descrição (1 a 140)
* Revelador da chave de acesso e medidor de força
* Controle de orçamento (limite de R$ 5.000,00) com alerta em 80%
* Proteção anti-spam de 3 segundos no botão salvar
* Modo claro e modo escuro
* Cronômetro Pomodoro com contador de ciclos

## Prints

### Modo claro

!\[Modo claro](prints/modo-claro.png)

### Modo escuro

!\[Modo escuro](prints/modo-escuro.png)

## Observações

A chave de acesso é salva em texto puro, conforme pedido no enunciado. Em um sistema real, seria necessário usar hash.

