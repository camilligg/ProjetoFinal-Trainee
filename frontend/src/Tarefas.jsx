import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { format, parseISO } from 'date-fns'; // Para formatar a data do MongoDB (ISO)
import { AuthContext } from './AuthContext'; // Importe o Contexto de Autenticação
// import './Login.css'; // Mantenha o import se o arquivo existir
// import './Tarefas.css'; // Mantenha o import se o arquivo existir

function Tarefas() { 
  const navigate = useNavigate();
  const location = useLocation(); 
  const { user, logout } = useContext(AuthContext); // Obtém o usuário logado e token
  
  const [tarefas, setTarefas] = useState([]); // Lista de tarefas carregadas do DB
  const [abaAtiva, setAbaAtiva] = useState(location.state?.defaultTab || 'Em andamento');
  const [loading, setLoading] = useState(true);

  // Função central para buscar a lista de tarefas do Back-end
  const fetchTarefas = async () => {
    if (!user?.token) {
        setLoading(false);
        return; 
    }

    try {
      // 1. Constrói a URL com o filtro de status [cite: taskRoutes.js]
      const filtroStatus = abaAtiva === 'Em andamento' ? '' : abaAtiva;
      const url = `http://localhost:3001/tarefas${filtroStatus ? `?status=${filtroStatus}` : ''}`;
      
      const response = await fetch(url, {
        headers: {
          // 2. Envia o Token JWT no cabeçalho [cite: auth.js]
          'Authorization': `Bearer ${user.token}` 
        }
      });

      if (response.ok) {
        const data = await response.json();
        
        // 3. Formata os dados que vêm do banco (Datas e IDs)
        const tarefasFormatadas = data.map(t => ({
            id: t._id, // Usa o ID real do MongoDB
            nome: t.nomeDescricao, // Nome do campo do back-end [cite: Task.js]
            // Formata a data ISO para exibição (dd/MM - HH:mm)
            prazo: format(parseISO(t.prazo), "dd/MM - HH:mm"), 
            // O status é determinado pelo back-end [cite: taskRoutes.js]
            concluida: t.status === 'Concluída',
            atrasada: t.status === 'Atrasada',
            statusOriginal: t.status // Mantém o status original para filtro
        }));
        
        setTarefas(tarefasFormatadas);
      } else if (response.status === 401) {
        // Token expirado ou inválido
        logout(); 
        navigate('/');
      } else {
        const errorData = await response.json();
        console.error("Erro ao buscar tarefas:", errorData.message);
      }
    } catch (error) {
      console.error("Erro de conexão ao buscar tarefas:", error);
    } finally {
      setLoading(false);
    }
  };

  // Efeito para buscar tarefas quando o componente carrega ou a aba ativa muda
  useEffect(() => {
    setLoading(true);
    fetchTarefas(); 
  }, [abaAtiva, user]); 

  // 4. Lógica de toggle (Marca como Concluída/Em andamento no Back-end)
  const toggleConclusao = async (id) => {
    if (!user?.token) return;

    try {
      // Chama a rota PUT /tarefas/:id/concluir [cite: taskRoutes.js]
      await fetch(`http://localhost:3001/tarefas/${id}/concluir`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      fetchTarefas(); // Recarrega a lista atualizada do banco
    } catch (error) {
      alert("Erro ao atualizar status da tarefa.");
      console.error(error);
    }
  };

  const tarefasParaMostrar = tarefas;
  
  // --- Lógica de Navegação para o Perfil ---
  const irParaPerfil = () => {
    if (user?.userId) {
      navigate(`/perfil/${user.userId}`);
    } else {
      alert("Usuário não logado.");
    }
  };

  if (loading) {
    return (
      <div className="login-container">
        <p className="lista-vazia">A carregar tarefas...</p>
      </div>
    );
  }

  // Se não estiver carregando e não houver tarefas para mostrar (o back-end não retornou nada)
  const isListaVazia = tarefasParaMostrar.length === 0 && !loading;

  return (
    <div className="login-container">
      {/* --- HEADER --- */}
      <div className="tarefas-header">
        <div className="menu-icon">☰</div>
        <h1 className="tarefas-title">Minhas Tarefas</h1>
        <div className="perfil-icon" onClick={irParaPerfil}></div>
      </div>

      {/* Filtros */}
      <div className="tarefas-filtros">
        {/* Usamos 'abaAtiva' para disparar o fetch com o filtro [cite: taskRoutes.js] */}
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
        
        {isListaVazia && <p className="lista-vazia">Nenhuma tarefa encontrada.</p>}

        {tarefasParaMostrar.map(tarefa => (
          <div className="tarefa-card" key={tarefa.id}>
            
            <button
              onClick={() => toggleConclusao(tarefa.id)}
              className="tarefa-checkbox"
              style={{
                backgroundColor: tarefa.concluida ? '#F0F0F0' : 'transparent',
                // Atrasada é verificado pelo status do back-end
                borderColor: tarefa.concluida ? '#DDD' : (tarefa.atrasada ? '#E53E3A' : '#AAA'), 
                cursor: 'pointer'
              }}
              aria-label={tarefa.concluida ? 'Desmarcar tarefa' : 'Marcar como concluída'}
            >
              {tarefa.concluida ? '✓' : ''}
            </button>

            <div 
              className="tarefa-info" 
              onClick={() => navigate(`/tarefa/${tarefa.id}`)}
              style={{ cursor: 'pointer' }} 
            >
              <p
                className="tarefa-nome"
                style={{
                  textDecoration: tarefa.concluida ? 'line-through' : 'none',
                  color: tarefa.concluida ? '#AAA' : (tarefa.atrasada ? '#E53E3A' : '#333') 
                }}
              >
                {tarefa.nome}
              </p>
              <p 
                className="tarefa-prazo" 
                style={{ 
                  color: tarefa.concluida ? '#AAA' : (tarefa.atrasada ? '#E53E3A' : '#666') 
                }}
              >
                Prazo: {tarefa.prazo}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Botão FAB */}
      <button
        className="fab-btn"
        onClick={() => navigate('/criar-tarefa')}
        aria-label="Adicionar tarefa"
      >
        +
      </button>
    </div>
  );
}

export default Tarefas;