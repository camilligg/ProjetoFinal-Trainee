const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Este é o "molde" do usuário, baseado nos requisitos do PDF
const userSchema = new Schema({
  nome: {
    type: String,
    required: true // O campo é obrigatório
  },
  dataNascimento: {
    type: Date,
    required: true
  },
  cpf: {
    type: String,
    required: true,
    unique: true // Garante que não existam dois CPFs iguais no banco
  },
  email: {
    type: String,
    required: true,
    unique: true // Garante que não existam dois emails iguais
  },
  senha: {
    type: String,
    required: true
  }
});

// Isso cria e exporta o "Modelo" que o resto do nosso back-end usará
// O Mongoose vai criar uma coleção chamada "users" (no plural) no banco
module.exports = mongoose.model('User', userSchema);