import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from './AuthContext';
import { format, parseISO } from 'date-fns';
import './DetalheTarefa.css'; 
import './Login.css';      

function DetalheTarefa() {
  const navigate = useNavigate();
  const { id } = useParams(); 
  const { user } = useContext(AuthContext);
  
  const [tarefa, setTarefa] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTarefa = async () => {
      if (!user?.token) return;

      try {
        const response = await fetch('http://localhost:3001/tarefas', {
          headers: { 'Authorization': `Bearer ${user.token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          const tarefaEncontrada = data.find(t => t._id === id);
          setTarefa(tarefaEncontrada);
        }
      } catch (error) {
        console.error("Erro ao buscar detalhes:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTarefa();
  }, [id, user]);

  const handleConfirmDelete = async () => {
    if (!user?.token || !tarefa) return;

    try {
      const response = await fetch(`http://localhost:3001/tarefas/${tarefa._id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });

      if (response.ok) {
        alert('Tarefa excluída!');
        navigate('/tarefas');
      } else {
        alert('Erro ao excluir tarefa.');
      }
    } catch (error) {
      console.error('Erro de conexão:', error);
    }
  };

  if (loading) return (
    <div className="login-container" style={{ padding: '20px' }}>
      <p>Carregando...</p>
    </div>
  );
  
  if (!tarefa) return (
    <div className="login-container" style={{ padding: '20px' }}>
      <p>Tarefa não encontrada.</p>
      <button className="btn btn-secondary" onClick={() => navigate('/tarefas')}>Voltar</button>
    </div>
  );

  // Formatação de dados
  const dataFormatada = tarefa.prazo ? format(parseISO(tarefa.prazo), "dd/MM/yyyy") : 'Sem data';
  const horaFormatada = tarefa.prazo ? format(parseISO(tarefa.prazo), "HH:mm") : 'Sem hora';
  
  // Formata colaboradores
  const colaboradoresStr = tarefa.colaboradores 
    ? (Array.isArray(tarefa.colaboradores) 
        ? tarefa.colaboradores.join(', ') 
        : tarefa.colaboradores)
    : 'Nenhum colaborador';
  
  // Formata áreas
  const areasStr = tarefa.areas && Array.isArray(tarefa.areas) && tarefa.areas.length > 0
    ? tarefa.areas.join(', ')
    : 'Nenhuma área';
  
  // Formata setores
  const setoresStr = tarefa.setores && Array.isArray(tarefa.setores) && tarefa.setores.length > 0
    ? tarefa.setores.join(', ')
    : 'Nenhum setor';

  // Estilos
  const containerStyle = {
    maxWidth: '500px',
    margin: '2rem auto',
    padding: '2rem',
    backgroundColor: '#fff',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
  };

  const labelStyle = {
    fontSize: '0.85rem',
    fontWeight: 'bold',
    color: '#6c757d',
    marginTop: '16px',
    marginBottom: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  };

  const valueStyle = {
    fontSize: '1.1rem',
    color: '#212529',
    marginBottom: '12px',
    paddingBottom: '12px',
    borderBottom: '1px solid #e9ecef'
  };

  const descriptionStyle = {
    fontSize: '1rem',
    color: '#495057',
    backgroundColor: '#f8f9fa',
    padding: '12px',
    borderRadius: '8px',
    minHeight: '60px',
    marginBottom: '12px',
    whiteSpace: 'pre-wrap'
  };

  const statusBadgeStyle = {
    display: 'inline-block',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: '600',
    backgroundColor: 
      tarefa.status === 'Concluída' ? '#28a745' :
      tarefa.status === 'Atrasada' ? '#dc3545' : '#007bff',
    color: 'white'
  };

  return (
    <div className="login-container" style={containerStyle}>
      <div className="task-create-header" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginBottom: '24px',
        paddingBottom: '16px',
        borderBottom: '2px solid #e9ecef'
      }}>
        <button 
          onClick={() => navigate(-1)} 
          className="back-btn"
          style={{ 
            border: 'none', 
            background: 'none', 
            fontSize: '1.8rem', 
            cursor: 'pointer',
            color: '#333'
          }}
        >
          &lt;
        </button>
        <h1 className="task-create-title" style={{ 
          margin: 0, 
          fontSize: '1.5rem',
          color: '#007bff',
          fontWeight: 'bold'
        }}>
          Detalhes da Tarefa
        </h1>
        <div style={{ width: '40px' }}></div>
      </div>
      
      <div className="task-detail-form">
        <div style={labelStyle}>Nome da Tarefa</div>
        <div style={valueStyle}>{tarefa.nomeDescricao || 'Sem nome'}</div>
        
        <div style={labelStyle}>Data</div>
        <div style={valueStyle}>{dataFormatada}</div>
        
        <div style={labelStyle}>Hora</div>
        <div style={valueStyle}>{horaFormatada}</div>
        
        <div style={labelStyle}>Status</div>
        <div style={{ ...valueStyle, borderBottom: 'none', marginBottom: '16px' }}>
          <span style={statusBadgeStyle}>{tarefa.status}</span>
        </div>
        
        <div style={labelStyle}>Colaboradores</div>
        <div style={valueStyle}>{colaboradoresStr}</div>
        
        <div style={labelStyle}>Áreas</div>
        <div style={valueStyle}>{areasStr}</div>
        
        <div style={labelStyle}>Setores</div>
        <div style={valueStyle}>{setoresStr}</div>
        
        <div style={labelStyle}>Descrição</div>
        <div style={descriptionStyle}>
          {tarefa.descricao || 'Sem descrição'}
        </div>
      </div>

      <div className="task-detail-footer" style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        gap: '12px',
        marginTop: '30px',
        paddingTop: '20px',
        borderTop: '2px solid #e9ecef'
      }}>
        <button 
          className="btn btn-edit-task" 
          style={{ 
            flex: 1,
            padding: '12px 20px', 
            backgroundColor: '#007bff', 
            color: 'white', 
            border: 'none', 
            borderRadius: '8px', 
            cursor: 'pointer',
            fontSize: '1rem',
            fontWeight: '600',
            transition: 'background 0.2s'
          }}
          onClick={() => navigate(`/tarefa/${tarefa._id}/editar`)}
          onMouseOver={(e) => e.target.style.backgroundColor = '#0056b3'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#007bff'}
        >
          Editar Tarefa
        </button>
        
        <button 
          className="btn-delete-task" 
          style={{ 
            padding: '12px 16px', 
            backgroundColor: '#dc3545', 
            color: 'white', 
            border: 'none', 
            borderRadius: '8px', 
            cursor: 'pointer',
            fontSize: '1.2rem',
            transition: 'background 0.2s'
          }}
          onClick={() => {
             if (window.confirm('Deseja realmente excluir esta tarefa?')) {
               handleConfirmDelete();
             }
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#c82333'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#dc3545'}
          aria-label="Deletar Tarefa"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}

export default DetalheTarefa;