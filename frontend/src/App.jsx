import React from 'react'; 
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, ProtectedRoute } from './AuthContext'; 

import Cadastro from './Cadastro';
import Login from './Login';
import Tarefas from './Tarefas';
import CriarTarefa from './CriarTarefa';
import DetalheTarefa from './DetalheTarefa'; 
import EditarTarefa from './EditarTarefa'; 
import DetalhePerfil from './DetalhePerfil';

function App() {
  return (
    <AuthProvider> 
      <BrowserRouter>
        <Routes>
          
          <Route path="/" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          
          
          <Route 
            path="/tarefas" 
            element={<ProtectedRoute element={<Tarefas />} />} 
          />
          
          <Route 
            path="/criar-tarefa" 
            element={<ProtectedRoute element={<CriarTarefa />} />} 
          />

          <Route 
            path="/tarefa/:id" 
            element={<ProtectedRoute element={<DetalheTarefa />} />} 
          />

          <Route 
            path="/tarefa/:id/editar" 
            element={<ProtectedRoute element={<EditarTarefa />} />} 
          />

          <Route 
            path="/perfil/:id" 
            element={<ProtectedRoute element={<DetalhePerfil />} />} 
          />

          <Route path="*" element={<Navigate to="/tarefas" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;