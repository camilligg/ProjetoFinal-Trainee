const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Task = require('../models/Task'); // Importante para deletar tarefas ao deletar usuário
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');

// --- ROTA NOVA: GET /usuarios/perfil (Para pegar os dados do usuário logado) ---
router.get('/perfil', auth, async (req, res) => {
  try {
    // Busca o usuário pelo ID (que vem do token), excluindo a senha do resultado
    const user = await User.findById(req.userId).select('-senha');
    
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }
    
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao buscar perfil.' });
  }
});

// POST /usuarios/cadastro
router.post('/cadastro', async (req, res) => {
  const { nome, dataNascimento, cpf, email, senha } = req.body;

  if (!nome || !email || !cpf || !senha || !dataNascimento) {
    return res.status(400).json({ message: 'Todos os campos são obrigatórios.' });
  }

  try {
    const userExists = await User.findOne({ $or: [{ email: email }, { cpf: cpf }] });
    if (userExists) {
      return res.status(400).json({ message: 'Email ou CPF já cadastrado.' });
    }

    const salt = await bcrypt.genSalt(10);
    const senhaHash = await bcrypt.hash(senha, salt);

    const novoUsuario = new User({
      nome,
      dataNascimento,
      cpf,
      email,
      senha: senhaHash,
    });

    await novoUsuario.save();
    res.status(201).json({ message: 'Usuário cadastrado com sucesso!' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro no servidor ao cadastrar.' });
  }
});

// POST /usuarios/login
router.post('/login', async (req, res) => {
  const { emailOuCpf, senha } = req.body;

  if (!emailOuCpf || !senha) {
    return res.status(400).json({ message: 'Email/CPF e senha são obrigatórios.' });
  }

  try {
    const user = await User.findOne({
      $or: [{ email: emailOuCpf }, { cpf: emailOuCpf }]
    });

    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }

    const senhaCorreta = await bcrypt.compare(senha, user.senha);

    if (!senhaCorreta) {
      return res.status(400).json({ message: 'Senha incorreta.' });
    }

    const token = jwt.sign(
      { userId: user._id }, 
      'SEGREDO_DO_JWT', 
      { expiresIn: '1h' } 
    );
    
    res.status(200).json({ message: 'Login bem-sucedido!', token: token, userId: user._id });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro no servidor ao fazer login.' });
  }
});

// PUT /usuarios/perfil (Edição)
router.put('/perfil', auth, async (req, res) => {
  const userId = req.userId;
  const { nome, dataNascimento, cpf, email } = req.body;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }

    user.nome = nome || user.nome;
    user.dataNascimento = dataNascimento || user.dataNascimento;
    user.cpf = cpf || user.cpf;
    user.email = email || user.email;

    await user.save();

    res.status(200).json({ message: 'Perfil atualizado com sucesso!', user: user });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao atualizar perfil.' });
  }
});

// DELETE /usuarios/perfil (Exclusão)
router.delete('/perfil', auth, async (req, res) => {
  try {
    const userId = req.userId;
    const resultado = await User.findByIdAndDelete(userId);

    if (!resultado) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }
    
    await Task.deleteMany({ usuario: userId });

    res.status(200).json({ message: 'Conta excluída com sucesso!' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao excluir conta.' });
  }
});

module.exports = router;