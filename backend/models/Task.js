const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Este é o "molde" da tarefa
const taskSchema = new Schema({
  // Campo para "Nome/Descrição da tarefa" [cite: 251]
  nomeDescricao: {
    type: String,
    required: true
  },
  
  // Campo para "Prazo (data e hora)" [cite: 252]
  prazo: {
    type: Date,
    required: true
  },
  
  // Campo para "Filtragem" (Em andamento, Concluídas, Atrasadas) [cite: 256]
  // e "Marcação de Concluído" [cite: 257]
  status: {
    type: String,
    required: true,
    // 'enum' limita o campo a apenas estas três opções
    enum: ['Em andamento', 'Concluída', 'Atrasada'],
    default: 'Em andamento' // Define 'Em andamento' como o valor padrão
  },
  
  // Campo para saber QUEM é o dono desta tarefa.
  // Isso é crucial para que um usuário só veja as suas próprias tarefas.
  // Ele armazena uma referência ao 'ID' de um documento da coleção 'User'.
  usuario: {
    type: Schema.Types.ObjectId,
    ref: 'User', // Refere-se ao modelo 'User' que criamos
    required: true
  }
});

// O Mongoose vai criar uma coleção chamada "tasks" (no plural) no banco
module.exports = mongoose.model('Task', taskSchema);