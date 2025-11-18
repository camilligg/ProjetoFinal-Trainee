import React, { useState } from 'react';

function EditarPerfil({ perfilAtual, aoSalvar, aoExcluir }) {
  
  const [dadosForm, setDadosForm] = useState(perfilAtual);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setDadosForm({ 
      ...dadosForm,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault(); 
    aoSalvar(dadosForm);
  };

  return (
    <form onSubmit={handleSubmit} className="task-create-form">

      <input 
        type="text" 
        name="nome" 
        className="input-field"
        placeholder="Nome Completo"
        value={dadosForm.nome || ''} 
        onChange={handleInputChange} 
      />
      
      {/* Tratamento especial para data no input type="date" */}
      <input 
        type="date" 
        name="dataNascimento" 
        className="input-field"
        placeholder="Data de nascimento"
        value={dadosForm.dataNascimento ? dadosForm.dataNascimento.split('T')[0] : ''} 
        onChange={handleInputChange} 
      />

      <input 
        type="text"
        name="cpf" 
        className="input-field"
        placeholder="CPF"
        value={dadosForm.cpf || ''} 
        onChange={handleInputChange} 
      />

      <input 
        type="email" 
        name="email" 
        className="input-field"
        placeholder="Email"
        value={dadosForm.email || ''} 
        onChange={handleInputChange} 
      />

      <div className="task-detail-footer" style={{ marginTop: '20px' }}>
        <button type="submit" className="btn btn-save-task">
          Salvar
        </button>
        
        <button 
          type="button" 
          className="btn-delete-task"
          onClick={aoExcluir} 
          aria-label="Excluir conta"
          title="Excluir conta"
        >
          🗑️
        </button>
      </div>

    </form>
  );
}

export default EditarPerfil;