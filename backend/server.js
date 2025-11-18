const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const userRoutes = require('./routes/userRoutes');
const taskRoutes = require('./routes/taskRoutes');

const MONGO_URI = 'mongodb+srv://user_camilli_projeto:8XVt_%23tqG9AZH_9@cluster0.lycjln5.mongodb.net/?appName=Cluster0'; 

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Conectado ao MongoDB Atlas com sucesso!');
    app.listen(PORT, () => {
      console.log(`Servidor back-end rodando na porta ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Erro ao conectar ao MongoDB:', err.message);
  });

// Define os prefixos das rotas
app.use('/usuarios', userRoutes);
app.use('/tarefas', taskRoutes);

app.get('/', (req, res) => {
  res.send('Back-end conectado ao MongoDB!');
});