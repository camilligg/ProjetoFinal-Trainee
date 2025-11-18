import React, { useState, useContext } from 'react'; 
import { useNavigate } from 'react-router-dom';
import { AuthContext } from './AuthContext'; 
import './CriarTarefa.css';
import './Login.css'; 
import OverlaySelecao from './OverlaySelecao'; 

import DatePicker from 'react-datepicker';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import 'react-datepicker/dist/react-datepicker.css'; 

function CriarTarefa() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext); 

  const [nome, setNome] = useState('');
  const [dataHora, setDataHora] = useState(null);
  
  const [colaboradores, setColaboradores] = useState('');
  const [areas, setAreas] = useState([]);
  const [setores, setSetores] = useState([]);
  const [descricao, setDescricao] = useState('');

  const [showAreaOverlay, setShowAreaOverlay] = useState(false);
  const [showSetorOverlay, setShowSetorOverlay] = useState(false);

  const areasOptions = [{ id: 'comp', name: 'Computação' }, { id: 'estat', name: 'Estatística' }];
  const setoresOptions = [
    { id: 'jurfin', name: 'Jur-Fin' }, { id: 'gp', name: 'Gestão de Pessoas' },
    { id: 'pi', name: 'Projetos Internos' }, { id: 'pe', name: 'Projetos Externos' },
    { id: 'mkt', name: 'Marketing' }, { id: 'vendas', name: 'Vendas' },
  ];
  
  const handleSelectArea = (selectedArea) => {
    setAreas(prev => prev.includes(selectedArea) ? prev.filter(a => a !== selectedArea) : [...prev, selectedArea]);
  };
  const handleSelectSetor = (selectedSetor) => {
    setSetores(prev => prev.includes(selectedSetor) ? prev.filter(s => s !== selectedSetor) : [...prev, selectedSetor]);
  };

  const handleSubmit = async (e) => { 
    e.preventDefault();
    
    // 1. Validação
    if (!user || !user.token) {
        alert('Você precisa estar logado para criar tarefas.');
        navigate('/');
        return;
    }

    if (!nome.trim() || !dataHora) {
      alert('O Nome da Tarefa e o Prazo são obrigatórios!');
      return;
    }

    const prazoISO = dataHora.toISOString(); 

    const dadosTarefa = {
      nomeDescricao: nome, 
      prazo: prazoISO,     
    };

    try {
        const response = await fetch('http://localhost:3001/tarefas', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${user.token}` 
            },
            body: JSON.stringify(dadosTarefa),
        });

        const data = await response.json();

        if (response.ok) {
            alert('Tarefa criada com sucesso!');
            navigate('/tarefas'); 
        } else if (response.status === 401) {
            alert('Sessão expirada. Faça login novamente.');
            navigate('/');
        } else {
            alert(`Erro ao criar tarefa: ${data.message}`);
        }
    } catch (error) {
        console.error("Erro de conexão:", error);
        alert('Erro ao conectar com o servidor. Verifique se o back-end está rodando.');
    }
  };

  return (
    <div className="login-container task-create-container">
      <div className="task-create-header">
        <button onClick={() => navigate(-1)} className="back-btn">
          &lt; 
        </button>
        <h1 className="task-create-title">Criar nova tarefa</h1>
        <div className="header-placeholder"></div>
      </div>

      <form className="task-create-form" onSubmit={handleSubmit}>
        <input 
          type="text"
          className="input-field"
          placeholder="Nome da Tarefa"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
        
        <DatePicker
          locale={ptBR}
          selected={dataHora}
          onChange={(date) => setDataHora(date)}
          showTimeSelect
          className="input-field"
          placeholderText="Data e Hora"
          dateFormat="dd/MM/yyyy - HH:mm"
          wrapperClassName="date-picker-wrapper" 
        />
        
        <input 
          type="text"
          className="input-field"
          placeholder="Emails (separados por vírgula)"
          value={colaboradores}
          onChange={(e) => setColaboradores(e.target.value)}
        />
        
        <div className="input-field clickable-input" onClick={() => setShowAreaOverlay(true)}>
          {areas.length > 0 ? areas.join(', ') : 'Área'}
        </div>
        <div className="input-field clickable-input" onClick={() => setShowSetorOverlay(true)}>
          {setores.length > 0 ? setores.join(', ') : 'Setor'}
        </div>

        <textarea
          className="input-field task-description"
          placeholder="Descrição da Tarefa"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
        ></textarea>
      </form>

      <div className="task-create-footer">
        <button className="btn btn-save-task" onClick={handleSubmit}>
          Salvar alterações
        </button>
      </div>

      {showAreaOverlay && ( <OverlaySelecao title="Qual(is) área(s)?" options={areasOptions} onSelect={handleSelectArea} onClose={() => setShowAreaOverlay(false)} selectedOptions={areas} /> )}
      {showSetorOverlay && ( <OverlaySelecao title="Qual(is) setor(es)?" options={setoresOptions} onSelect={handleSelectSetor} onClose={() => setShowSetorOverlay(false)} selectedOptions={setores} /> )}
    </div>
  );
}

export default CriarTarefa;