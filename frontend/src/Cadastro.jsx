import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Cadastro() {
  const navigate = useNavigate();
  const [nome, setNome] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const handleCadastro = async (e) => { 
    e.preventDefault();
    
    if (!nome || !email || !cpf || !senha || !dataNascimento) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    if (senha !== confirmarSenha) {
      alert('As senhas não coincidem!');
      return;
    }
    
    const userData = {
      nome,
      dataNascimento, 
      cpf,
      email,
      senha
    };

    try {
      const response = await fetch('http://localhost:3001/usuarios/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Usuário cadastrado com sucesso!');
        navigate('/'); 
      } else {
        alert(`Erro no cadastro: ${data.message}`);
      }
    } catch (error) {
      console.error(error); 
      alert('Erro ao conectar com o servidor. Verifique se o back-end está rodando.');
    }
  }; 

  return (
    <div className="login-container">
      <h1 className="app-title">Gerenciador de Tarefas</h1>

      <div className="login-form">
        <h2 className="form-title">Criar Conta</h2>
        
        <p 
          className="form-subtitle-link"
          onClick={() => navigate('/')}
          style={{ cursor: 'pointer' }}
        >
          Já tem conta? <strong>Faça login</strong>
        </p>

        <input 
          type="text" 
          className="input-field" 
          placeholder="Nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
        
        <input 
          type="text" 
          className="input-field" 
          placeholder="Data de nascimento"
          value={dataNascimento}
          onChange={(e) => setDataNascimento(e.target.value)}
          onFocus={(e) => (e.target.type = 'date')} 
          onBlur={(e) => (e.target.type = 'text')}  
        />
        
        <input 
          type="email" 
          className="input-field" 
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input 
          type="text" 
          className="input-field" 
          placeholder="CPF"
          value={cpf}
          onChange={(e) => setCpf(e.target.value)}
        />

        <input 
          type="password" 
          className="input-field" 
          placeholder="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
        <input 
          type="password" 
          className="input-field" 
          placeholder="Confirmar senha"
          value={confirmarSenha}
          onChange={(e) => setConfirmarSenha(e.target.value)}
        />

        <button 
          className="btn btn-primary"
          onClick={handleCadastro}
        >
          Cadastrar
        </button>
      </div>

      <p className="terms-text">
        Ao clicar em Cadastrar, você concorda com nossos <strong>Termos de Serviço</strong> e <strong>Política de Privacidade</strong>
      </p>
    </div>
  );
}

export default Cadastro;