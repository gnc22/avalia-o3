import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "asdrubaltopolinsk";

// Array local para armazenar usuários cadastrados
const users = [];

// Array local com dados iniciais mockados de alunos
let alunos = [
  {
    id: 1,
    nome: "Ana Silva",
    ra: "SC300101",
    nota1: 8.5,
    nota2: 7.5
  },
  {
    id: 2,
    nome: "Bruno Souza",
    ra: "SC300102",
    nota1: 4.5,
    nota2: 5.0
  },
  {
    id: 3,
    nome: "Carla Oliveira",
    ra: "SC300103",
    nota1: 6.0,
    nota2: 6.5
  }
];

// Middleware para validar o token JWT
const authenticateJWT = (req, res, next) => {
  const authHeader = req.header("Authorization");
  let token;

  if (authHeader) {
    const parts = authHeader.split(" ");
    if (parts.length === 2 && /^Bearer$/i.test(parts[0])) {
      token = parts[1];
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Acesso negado. Token não fornecido." });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      if (err.name === "TokenExpiredError") {
        return res.status(401).json({ message: "Acesso negado. Token expirado." });
      }
      return res.status(403).json({ message: "Acesso negado. Token inválido." });
    }

    req.user = user;
    next();
  });
};

// ==========================================
// ROTAS DE AUTENTICAÇÃO (PÚBLICAS)
// ==========================================

// POST /register - Cria um novo usuário
app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Informe username e password." });
  }

  const userExists = users.find((u) => u.username === username);
  if (userExists) {
    return res.status(400).json({ message: "Usuário já cadastrado." });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  users.push({ username, password: hashedPassword });

  return res.status(201).json({ message: "Usuário registrado com sucesso!" });
});

// POST /login - Autentica o usuário e retorna o token JWT
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = users.find((u) => u.username === username);

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Login Incorreto!" });
  }

  const token = jwt.sign(
    { username: user.username },
    JWT_SECRET,
    { expiresIn: "1h", algorithm: "HS256" }
  );

  return res.status(200).json({ token });
});

// ==========================================
// ROTAS DE ALUNOS (PROTEGIDAS POR JWT)
// ==========================================
app.use(authenticateJWT);

// GET /alunos - Retorna todos os alunos cadastrados
app.get("/alunos", (req, res) => {
  return res.status(200).json(alunos);
});

// GET /alunos/medias - Retorna nome e média das notas de cada aluno
app.get("/alunos/medias", (req, res) => {
  const medias = alunos.map((aluno) => ({
    nome: aluno.nome,
    media: Number(((aluno.nota1 + aluno.nota2) / 2).toFixed(2))
  }));

  return res.status(200).json(medias);
});

// GET /alunos/aprovados - Retorna nome e status de aprovação (média >= 6: aprovado, < 6: reprovado)
app.get("/alunos/aprovados", (req, res) => {
  const resultado = alunos.map((aluno) => {
    const media = (aluno.nota1 + aluno.nota2) / 2;
    return {
      nome: aluno.nome,
      status: media >= 6 ? "aprovado" : "reprovado"
    };
  });

  return res.status(200).json(resultado);
});

// GET /alunos/:id - Retorna os dados de um aluno específico
app.get("/alunos/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const aluno = alunos.find((a) => a.id === id);

  if (!aluno) {
    return res.status(404).json({ message: "Aluno não encontrado!" });
  }

  return res.status(200).json(aluno);
});

// POST /alunos - Cadastra um novo aluno
app.post("/alunos", (req, res) => {
  const { id, nome, ra, nota1, nota2 } = req.body;

  if (id === undefined || !nome || !ra || nota1 === undefined || nota2 === undefined) {
    return res.status(400).json({ message: "Todos os campos (id, nome, ra, nota1, nota2) são obrigatórios!" });
  }

  const idNum = parseInt(id, 10);
  if (alunos.some((a) => a.id === idNum)) {
    return res.status(400).json({ message: "Já existe um aluno cadastrado com este ID!" });
  }

  const novoAluno = {
    id: idNum,
    nome: String(nome),
    ra: String(ra),
    nota1: Number(nota1),
    nota2: Number(nota2)
  };

  alunos.push(novoAluno);

  return res.status(201).json({
    message: "Aluno cadastrado com sucesso!",
    aluno: novoAluno
  });
});

// PUT /alunos/:id - Atualiza os dados de um aluno existente
app.put("/alunos/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = alunos.findIndex((a) => a.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Aluno não encontrado!" });
  }

  const { nome, ra, nota1, nota2 } = req.body;

  alunos[index] = {
    ...alunos[index],
    nome: nome !== undefined ? String(nome) : alunos[index].nome,
    ra: ra !== undefined ? String(ra) : alunos[index].ra,
    nota1: nota1 !== undefined ? Number(nota1) : alunos[index].nota1,
    nota2: nota2 !== undefined ? Number(nota2) : alunos[index].nota2
  };

  return res.status(200).json({
    message: "Dados do aluno atualizados com sucesso!",
    aluno: alunos[index]
  });
});

// DELETE /alunos/:id - Remove um aluno pelo ID
app.delete("/alunos/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = alunos.findIndex((a) => a.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Aluno não encontrado!" });
  }

  alunos.splice(index, 1);

  return res.status(200).json({ message: "Aluno excluído com sucesso!" });
});

app.listen(PORT, () => {
  console.log(`Servidor ativo e aguardando requisições na porta ${PORT}...`);
});
