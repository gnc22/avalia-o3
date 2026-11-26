# Avaliação 3 - PRW2 (Node.js + Express + JWT)

API RESTful para gerenciamento de alunos com autenticação via JSON Web Token (JWT).

## Como executar localmente

1. Instale as dependências:
```bash
npm install
```

2. Inicie o servidor:
```bash
npm start
```

O servidor iniciará em `http://localhost:3000`.

## Endpoints Disponíveis

### Autenticação (Públicas)
- `POST /register` — Cadastra um usuário (`{ "username": "...", "password": "..." }`)
- `POST /login` — Autentica o usuário e retorna o token JWT

### Alunos (Protegidas — enviar header `Authorization: Bearer <token>`)
- `GET /alunos` — Lista todos os alunos cadastrados (já inicia com 3 alunos mockados)
- `GET /alunos/:id` — Busca um aluno pelo `id`
- `GET /alunos/medias` — Retorna `nome` e `media` de cada aluno
- `GET /alunos/aprovados` — Retorna `nome` e `status` (`"aprovado"` se média >= 6, `"reprovado"` se média < 6)
- `POST /alunos` — Cria um novo aluno (`id`, `nome`, `ra`, `nota1`, `nota2`)
- `PUT /alunos/:id` — Atualiza os dados de um aluno pelo `id`
- `DELETE /alunos/:id` — Remove um aluno pelo `id`
