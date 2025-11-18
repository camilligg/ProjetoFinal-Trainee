const express = require('express');
const router = express.Router();
const Task = require('../models/Task'); // Importa o "molde" de Tarefa
const auth = require('../middleware/auth');


// ENDPOINT: POST /tarefas (Baseado no requisito "Criação de Tarefa")
// ROTA PROTEGIDA: Só funciona se o usuário enviar um token válido


router.post('/', auth, async (req, res) => {
  
  // 1. Pega os dados da tarefa enviados pelo front-end
  const { nomeDescricao, prazo } = req.body;
  
  // 2. Pega o ID do usuário que o "segurança" (auth) injetou
  const userId = req.userId;

  if (!nomeDescricao || !prazo) {
    return res.status(400).json({ message: 'Nome/Descrição e Prazo são obrigatórios.' });
  }

  try {
    // 3. Cria a nova tarefa
    const novaTarefa = new Task({
      nomeDescricao: nomeDescricao,
      prazo: prazo,
      status: 'Em andamento', // Status padrão
      usuario: userId // Associa a tarefa ao usuário logado
    });

    // 4. Salva no MongoDB
    await novaTarefa.save();

    res.status(201).json({ message: 'Tarefa criada com sucesso!', tarefa: novaTarefa });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro no servidor ao criar tarefa.' });
  }
});

// ENDPOINT: GET /tarefas (Baseado nos requisitos "Visualização", "Filtragem" e "Tarefa Atrasada")
// ROTA PROTEGIDA: Só funciona se o usuário enviar um token válido

router.get('/', auth, async (req, res) => {
  try {
    const userId = req.userId; // ID do usuário logado (vem do middleware auth)
    const { status } = req.query; // Pega o filtro, ex: /tarefas?status=Concluídas

    // 1. LÓGICA DE TAREFA ATRASADA (Requisito 7)
    // Pega a data/hora atual
    const agora = new Date();
    
    // Procura por tarefas do usuário que estão "Em andamento" E cujo prazo já passou
    // e atualiza o status delas para "Atrasada"
    await Task.updateMany(
      { usuario: userId, status: 'Em andamento', prazo: { $lt: agora } },
      { $set: { status: 'Atrasada' } }
    );

    // 2. CONSTRUÇÃO DA CONSULTA (Filtragem - Requisito 5)
    
    // Objeto base da consulta: sempre filtra pelo usuário logado
    const query = { usuario: userId };

    // Se o front-end enviou um filtro de status (Em andamento, Concluídas, Atrasadas)
    if (status) {
      query.status = status; // Adiciona o status à consulta
    }

    // 3. BUSCA NO BANCO DE DADOS (Visualização - Requisito 4)
    // Busca todas as tarefas que batem com a 'query' (usuário + status opcional)
    const tarefas = await Task.find(query);

    // 4. Resposta
    res.status(200).json(tarefas); // Envia a lista de tarefas para o front-end

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro no servidor ao buscar tarefas.' });
  }
});


// (Baseado no requisito "Edição de Tarefa")
// ROTA PROTEGIDA

router.put('/:id', auth, async (req, res) => {
  try {
    const taskId = req.params.id; // ID da tarefa que vem da URL
    const userId = req.userId;     // ID do usuário logado
    
    // Pega os novos dados que o front-end enviou
    const { nomeDescricao, prazo } = req.body;

    if (!nomeDescricao || !prazo) {
      return res.status(400).json({ message: 'Nome/Descrição e Prazo são obrigatórios.' });
    }

    // Procura a tarefa pelo ID dela E pelo ID do usuário
    // Isso garante que um usuário não possa editar a tarefa de outro
    const tarefa = await Task.findOne({ _id: taskId, usuario: userId });

    if (!tarefa) {
      return res.status(404).json({ message: 'Tarefa não encontrada ou não pertence ao usuário.' });
    }

    // Atualiza os dados da tarefa
    tarefa.nomeDescricao = nomeDescricao;
    tarefa.prazo = prazo;
    // (A lógica de 'Atrasada' vai rodar na próxima vez que o GET for chamado)

    await tarefa.save(); // Salva a tarefa atualizada

    res.status(200).json({ message: 'Tarefa atualizada com sucesso!', tarefa: tarefa });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro no servidor ao atualizar tarefa.' });
  }
});


// ENDPOINT: PUT /tarefas/:id/concluir (Baseado no requisito "Marcação de Concluído")
// ROTA PROTEGIDA

router.put('/:id/concluir', auth, async (req, res) => {
  try {
    const taskId = req.params.id;
    const userId = req.userId;

    const tarefa = await Task.findOne({ _id: taskId, usuario: userId });

    if (!tarefa) {
      return res.status(404).json({ message: 'Tarefa não encontrada.' });
    }

    // Alterna o status: se estiver 'Concluída', volta para 'Em andamento'
    // Se estiver 'Em andamento' ou 'Atrasada', marca como 'Concluída'
    tarefa.status = (tarefa.status === 'Concluída') ? 'Em andamento' : 'Concluída';

    await tarefa.save();

    res.status(200).json({ message: 'Status da tarefa atualizado!', tarefa: tarefa });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro no servidor ao marcar tarefa.' });
  }
});


// ENDPOINT: DELETE /tarefas/:id (Baseado no requisito "Exclusão de Tarefa")
// ROTA PROTEGIDA

router.delete('/:id', auth, async (req, res) => {
  try {
    const taskId = req.params.id;
    const userId = req.userId;

    // Acha e deleta a tarefa que tenha o ID e pertença ao usuário
    const resultado = await Task.findOneAndDelete({ _id: taskId, usuario: userId });

    if (!resultado) {
      return res.status(404).json({ message: 'Tarefa não encontrada ou não pertence ao usuário.' });
    }

    res.status(200).json({ message: 'Tarefa excluída com sucesso!' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro no servidor ao excluir tarefa.' });
  }
});


module.exports = router;