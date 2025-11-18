import React, { useState } from 'react';
import './Login.css'; 
import './Tarefas.css'; 
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import 'react-datepicker/dist/react-datepicker.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

function Tarefas() {
  const [tarefas, setTarefas] = useState([
    { id: 1, nome: 'Estudar React', prazo: '25/10 - 20:00', concluida: false, atrasada: false },
    { id: 2, nome: 'Enviar projeto', prazo: '12/08 - 08:00', concluida: false, atrasada: true },
    { id: 3, nome: 'Fazer exercícios', prazo: '14/03 - 10:00', concluida: true, atrasada: false },
  ]);

  const [abaAtiva, setAbaAtiva] = useState('Em andamento');
  const [novaTarefa, setNovaTarefa] = useState('');
  const [novoPrazo, setNovoPrazo] = useState('');

  const adicionarTarefa = () => {
    if (!novaTarefa.trim()) return alert('Digite o nome da tarefa!');
    const nova = {
      id: Date.now(),
      nome: novaTarefa,
      prazo: novoPrazo || 'Sem prazo',
      concluida: false,
      atrasada: false
    };
    setTarefas([...tarefas, nova]);
    setNovaTarefa('');
    setNovoPrazo('');
  };

  const editarTarefa = (id) => {
    const novoNome = prompt('Novo nome da tarefa:');
    const novoPrazo = prompt('Novo prazo (ex: 25/12 - 10:00):');
    if (novoNome) {
      setTarefas(tarefas.map(t => 
        t.id === id ? { ...t, nome: novoNome, prazo: novoPrazo || t.prazo } : t
      ));
    }
  };

  const deletarTarefa = (id) => {
    if (window.confirm('Deseja excluir esta tarefa?')) {
      setTarefas(tarefas.filter(t => t.id !== id));
    }
  };

  const toggleConclusao = (id) => {
    setTarefas(tarefas.map(t => 
      t.id === id ? { ...t, concluida: !t.concluida } : t
    ));
  };

  const filtrarTarefas = () => {
    if (abaAtiva === 'Em andamento') return tarefas.filter(t => !t.concluida && !t.atrasada);
    if (abaAtiva === 'Concluídas') return tarefas.filter(t => t.concluida);
    if (abaAtiva === 'Atrasadas') return tarefas.filter(t => t.atrasada);
  };

  const tarefasParaMostrar = filtrarTarefas();

  return (
    <div className="login-container">
      <div className="tarefas-header">
        <div className="menu-icon">☰</div>
        <h1 className="tarefas-title">Minhas Tarefas</h1>
        <div className="perfil-icon"></div>
      </div>

      <div className="tarefas-filtros">
        {['Em andamento', 'Concluídas', 'Atrasadas'].map(f => (
          <button 
            key={f}
            className={abaAtiva === f ? 'filtro-btn active' : 'filtro-btn'}
            onClick={() => setAbaAtiva(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="tarefas-lista">
        {tarefasParaMostrar.length === 0 && <p>Nenhuma tarefa encontrada.</p>}

        {tarefasParaMostrar.map(tarefa => (
          <div className="tarefa-card" key={tarefa.id}>
            <div 
              className="tarefa-checkbox"
              onClick={() => toggleConclusao(tarefa.id)}
              style={{ 
                backgroundColor: tarefa.concluida ? '#007BFF' : 'transparent',
                borderColor: tarefa.atrasada ? '#E53E3E' : '#AAA'
              }}
            >
              {tarefa.concluida ? '✓' : ''}
            </div>
            <div className="tarefa-info" onDoubleClick={() => editarTarefa(tarefa.id)}>
              <p 
                className="tarefa-nome" 
                style={{ 
                  textDecoration: tarefa.concluida ? 'line-through' : 'none',
                  color: tarefa.atrasada ? '#E53E3E' : '#333'
                }}
              >
                {tarefa.nome}
              </p>
              <p className="tarefa-prazo">Prazo: {tarefa.prazo}</p>
            </div>
            <button 
              onClick={() => deletarTarefa(tarefa.id)} 
              style={{ border: 'none', background: 'none', color: '#888', cursor: 'pointer' }}
            >
              🗑️
            </button>
          </div>
        ))}
      </div>

      <div style={{ padding: '16px 24px' }}>
        <input 
          type="text" 
          placeholder="Nova tarefa" 
          value={novaTarefa}
          onChange={(e) => setNovaTarefa(e.target.value)}
          className="input-field"
        />
        <input 
          type="text" 
          placeholder="Prazo (opcional)" 
          value={novoPrazo}
          onChange={(e) => setNovoPrazo(e.target.value)}
          className="input-field"
        />
        <button className="btn btn-primary" onClick={adicionarTarefa}>
          Adicionar
        </button>
      </div>
    </div>
  );
}

export default Tarefas;