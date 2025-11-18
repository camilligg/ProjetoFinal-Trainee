import React, { useState, useEffect, useContext } from 'react';
import EditarPerfil from './EditarPerfil.jsx'; 
import { useNavigate } from 'react-router-dom';
import { AuthContext } from './AuthContext'; 
import { format, parseISO } from 'date-fns';
import './DetalhePerfil.css'; 

function DetalhePerfil() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate(); 

  const [perfil, setPerfil] = useState(null);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Busca dados do perfil
  useEffect(() => {
    const fetchPerfil = async () => {
      if (!user?.token) return;

      try {
        const response = await fetch('http://localhost:3001/usuarios/perfil', {
          headers: { 'Authorization': `Bearer ${user.token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setPerfil(data);
        } else {
          console.error("Erro ao buscar perfil");
        }
      } catch (error) {
        console.error("Erro de conexão:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPerfil();
  }, [user]);

  // Salva edição
  const salvarEdicao = async (novosDados) => {
    try {
      const response = await fetch('http://localhost:3001/usuarios/perfil', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(novosDados)
      });

      if (response.ok) {
        const data = await response.json();
        setPerfil(data.user); 
        setModoEdicao(false); 
        alert("Perfil atualizado com sucesso!");
      } else {
        alert("Erro ao atualizar perfil.");
      }
    } catch (error) {
      console.error("Erro de conexão:", error);
      alert("Erro ao conectar com o servidor.");
    }
  };

  // Exclui conta
  const handleExcluir = async () => {
    if (!window.confirm("Tem certeza? Esta ação excluirá sua conta e todas as tarefas permanentemente.")) {
        return;
    }

    try {
      const response = await fetch('http://localhost:3001/usuarios/perfil', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });

      if (response.ok) {
        alert("Conta excluída com sucesso.");
        logout(); 
        navigate("/"); 
      } else {
        alert("Erro ao excluir conta.");
      }
    } catch (error) {
        console.error("Erro:", error);
    }
  };

  const handleSair = () => {
    if (window.confirm("Deseja sair da conta?")) {
        logout();
        navigate("/");
    }
  };

  if (loading) return <div className="login-container"><p>A carregar perfil...</p></div>;
  
  if (!perfil) return (
    <div className="login-container">
      <p>Perfil não encontrado.</p>
      <button className="btn btn-secondary" onClick={() => navigate("/tarefas")}>Voltar</button>
    </div>
  );

  const dataFormatada = perfil.dataNascimento 
    ? format(parseISO(perfil.dataNascimento), 'dd/MM/yyyy') 
    : '';

  // Estilos Inline - SEM LINHAS
  const cardStyle = {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
    marginTop: '20px',
    border: 'none' // Garante sem borda
  };

  const labelStyle = {
    fontSize: '0.85rem',
    fontWeight: 'bold',
    color: '#6c757d',
    marginBottom: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  };

  const valueStyle = {
    fontSize: '1.1rem',
    color: '#212529',
    marginBottom: '20px',
    paddingBottom: '8px'
    // REMOVIDO: borderBottom: '1px solid #e9ecef'
  };

  return (
    <div className="login-container" style={{ border: 'none' }}>
      <div className="task-create-header" style={{ borderBottom: 'none' }}>
        <button className="back-btn" onClick={() => modoEdicao ? setModoEdicao(false) : navigate('/tarefas')}>&lt;</button>
        <h1 className="task-create-title">
          {modoEdicao ? 'Editar Perfil' : 'Meu Perfil'}
        </h1>
        <div className="header-placeholder"></div>
      </div>

      <div style={cardStyle}> 
        { modoEdicao ? (
            <EditarPerfil 
              perfilAtual={perfil}
              aoSalvar={salvarEdicao}
              aoExcluir={handleExcluir} 
            />
        ) : (
            <div>
              <div>
                <div>
                  <div style={labelStyle}>Nome</div>
                  <div style={valueStyle}>{perfil.nome}</div>
                </div>
                
                <div>
                  <div style={labelStyle}>Data de Nascimento</div>
                  <div style={valueStyle}>{dataFormatada}</div>
                </div>
                
                <div>
                  <div style={labelStyle}>CPF</div>
                  <div style={valueStyle}>{perfil.cpf}</div>
                </div>
                
                <div>
                  <div style={labelStyle}>Email</div>
                  <div style={valueStyle}>{perfil.email}</div>
                </div>
              </div>

              <div style={{ 
                display: 'flex', 
                gap: '12px', 
                marginTop: '30px',
                borderTop: 'none', // Garante sem linha acima dos botões
                paddingTop: '0'
              }}>
                <button 
                    onClick={handleSair}
                    style={{
                        flex: 1,
                        padding: '12px',
                        backgroundColor: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        cursor: 'pointer',
                        fontWeight: '500',
                        transition: 'background 0.2s'
                    }}
                >
                  Sair
                </button>
                
                <button 
                    onClick={() => setModoEdicao(true)}
                    style={{
                        flex: 1,
                        padding: '12px',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        cursor: 'pointer',
                        fontWeight: '500',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px'
                    }}
                >
                  <span>✎</span> Editar
                </button>
              </div>
            </div>
        )}
      </div>
    </div>
  );
}

export default DetalhePerfil;