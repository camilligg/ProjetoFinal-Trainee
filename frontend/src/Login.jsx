import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from './AuthContext'; 

function Login() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext); 
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const handleLogin = async (e) => { 
    e.preventDefault();
    
    if (email && senha) {
      const resultado = await login(email, senha);
      
      if (resultado.success) {
        navigate('/tarefas');
      } else {
        alert(resultado.message); 
      }
    } else {
      alert('Por favor, preencha o email/CPF e a senha!');
    }
  };

  return (
    <div className="login-container">
      
      <h1 className="app-title">Gerenciador de Tarefas</h1>

      <div className="login-form">
        <h2 className="form-title">Login</h2>
        <p className="form-subtitle">Use seu email ou CPF para entrar</p>

        <input 
          type="text" 
          className="input-field" 
          placeholder="Email ou CPF"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input 
          type="password" 
          className="input-field" 
          placeholder="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />

        <button 
          className="btn btn-primary"
          onClick={handleLogin} 
        >
          Continuar
        </button>

        <div className="separator">
          <span>ou</span>
        </div>

        <button 
          className="btn btn-secondary"
          onClick={() => navigate('/cadastro')}
        >
          Criar nova conta
        </button>
      </div>

      <div className="social-login">
        <button className="btn btn-social">
          <span>G</span> Continuar com Google
        </button>
        <button className="btn btn-social">
          <span>🍎</span> Continuar com Apple
        </button>
      </div>

      <p className="terms-text">
        Ao clicar em continuar, você concorda com nossos <strong>Termos de Serviço</strong> e <strong>Política de Privacidade</strong>
      </p>
    </div>
  );
}

export default Login;