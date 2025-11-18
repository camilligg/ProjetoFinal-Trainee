import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import './CriarTarefa.css';
import './DetalheTarefa.css';
import './Login.css'; 
import OverlaySelecao from './OverlaySelecao'; 
import OverlayConfirmacao from './OverlayConfirmacao'; 
import DatePicker from 'react-datepicker';
import { format, parse } from 'date-fns'; 
import { ptBR } from 'date-fns/locale';
import 'react-datepicker/dist/react-datepicker.css';
import { BsTrash } from 'react-icons/bs'; 

function EditarTarefa({ tarefas, setTarefas }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const tarefaParaEditar = tarefas.find(t => t.id.toString() === id);

  const [nome, setNome] = useState('');
  const [dataHora, setDataHora] = useState(null); 
  const [colaboradores, setColaboradores] = useState('');
  const [areas, setAreas] = useState([]);
  const [setores, setSetores] = useState([]);
  const [descricao, setDescricao] = useState('');

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAreaOverlay, setShowAreaOverlay] = useState(false);
  const [showSetorOverlay, setShowSetorOverlay] = useState(false);

  useEffect(() => {
    if (tarefaParaEditar) {
      setNome(tarefaParaEditar.nome || '');
      setColaboradores(tarefaParaEditar.colaboradores || '');
      setAreas(tarefaParaEditar.areas || []);
      setSetores(tarefaParaEditar.setores || []);
      setDescricao(tarefaParaEditar.descricao || '');
      const prazoSalvo = tarefaParaEditar.prazo;
      let dataObjeto = null;
      if (prazoSalvo && prazoSalvo !== 'Sem prazo') {
        try { dataObjeto = parse(prazoSalvo, "dd/MM/yyyy ' - ' HH:mm", new Date()); } 
        catch (error) { console.error("Erro ao fazer parse da data:", error); }
      }
      setDataHora(dataObjeto);
    }
  }, [tarefaParaEditar]);

  if (!tarefaParaEditar) { return <Navigate to="/tarefas" replace />; }

  const areasOptions = [{ id: 'comp', name: 'Computação' }, { id: 'estat', name: 'Estatística' }];
  const setoresOptions = [
    { id: 'jurfin', name: 'Jur-Fin' }, { id: 'gp', name: 'Gestão de Pessoas' },
    { id: 'pi', name: 'Projetos Internos' }, { id: 'pe', name: 'Projetos Externos' },
    { id: 'mkt', name: 'Marketing' }, { id: 'vendas', name: 'Vendas' },
  ];
  const handleSelectArea = (selectedArea) => { setAreas(prev => prev.includes(selectedArea) ? prev.filter(a => a !== selectedArea) : [...prev, selectedArea]); };
  const handleSelectSetor = (selectedSetor) => { setSetores(prev => prev.includes(selectedSetor) ? prev.filter(s => s !== selectedSetor) : [...prev, selectedSetor]); };
  const handleConfirmDelete = () => {
    setTarefas(prev => prev.filter(t => t.id !== tarefaParaEditar.id));
    setShowDeleteConfirm(false); 
    navigate('/tarefas');
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nome.trim()) { alert('O nome da tarefa é obrigatório!'); return; }
    const prazoFormatado = dataHora ? format(dataHora, "dd/MM/yyyy ' - ' HH:mm", { locale: ptBR }) : 'Sem prazo';
    const tarefaAtualizada = {
      id: tarefaParaEditar.id, nome: nome, prazo: prazoFormatado, concluida: tarefaParaEditar.concluida,
      atrasada: tarefaParaEditar.atrasada, colaboradores: colaboradores, areas: areas, setores: setores, descricao: descricao,
    };
    setTarefas(prevTarefas => prevTarefas.map(t => t.id === tarefaParaEditar.id ? tarefaAtualizada : t));
    let targetTab = 'Em andamento';
    if (tarefaAtualizada.concluida) { targetTab = 'Concluídas'; } 
    else if (tarefaAtualizada.atrasada) { targetTab = 'Atrasadas'; }
    navigate('/tarefas', { state: { defaultTab: targetTab } });
  };


  return (
    <div className="login-container task-create-container">
      {/* ... (Header e Formulário) ... */}
      <div className="task-create-header">
        <button onClick={() => navigate(-1)} className="back-btn">&lt;</button>
        <h1 className="task-create-title">Editar tarefa</h1>
        <div className="header-placeholder"></div>
      </div>
      <form className="task-create-form" onSubmit={handleSubmit}>
        <input type="text" className="input-field" placeholder="Nome da Tarefa" value={nome} onChange={(e) => setNome(e.target.value)} />
        <DatePicker locale={ptBR} selected={dataHora} onChange={(date) => setDataHora(date)} showTimeSelect className="input-field" placeholderText="Data e Hora" dateFormat="dd/MM/yyyy - HH:mm" wrapperClassName="date-picker-wrapper" />
        <input type="text" className="input-field" placeholder="Emails (separados por vírgula)" value={colaboradores} onChange={(e) => setColaboradores(e.target.value)} />
        <div className="input-field clickable-input" onClick={() => setShowAreaOverlay(true)}> {areas.length > 0 ? areas.join(', ') : 'Área'} </div>
        <div className="input-field clickable-input" onClick={() => setShowSetorOverlay(true)}> {setores.length > 0 ? setores.join(', ') : 'Setor'} </div>
        <textarea className="input-field task-description" placeholder="Descrição da Tarefa" value={descricao} onChange={(e) => setDescricao(e.target.value)} ></textarea>
      </form>

      <div className="task-detail-footer">
        <button className="btn btn-save-task" onClick={handleSubmit}>
          Salvar alterações
        </button>
        <button 
          className="btn-delete-task" 
          onClick={() => setShowDeleteConfirm(true)} 
          aria-label="Deletar Tarefa"
        >
          <BsTrash />
        </button>
      </div>

      {showAreaOverlay && ( <OverlaySelecao title="Qual(is) área(s)?" options={areasOptions} onSelect={handleSelectArea} onClose={() => setShowAreaOverlay(false)} selectedOptions={areas} /> )}
      {showSetorOverlay && ( <OverlaySelecao title="Qual(is) setor(es)?" options={setoresOptions} onSelect={handleSelectSetor} onClose={() => setShowSetorOverlay(false)} selectedOptions={setores} /> )}
      {showDeleteConfirm && ( <OverlayConfirmacao title="Deseja excluir a tarefa?" onConfirm={handleConfirmDelete} onCancel={() => setShowDeleteConfirm(false)} /> )}
    </div>
  );
}

export default EditarTarefa;