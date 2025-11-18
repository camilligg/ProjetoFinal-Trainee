import React from 'react';
import './OverlayConfirmacao.css'; 

function OverlayConfirmacao({ title, message, onConfirm, onCancel }) {
  return (
    <div className="confirm-backdrop" onClick={onCancel}>
      <div className="confirm-container" onClick={(e) => e.stopPropagation()}>
        
        <h2 className="confirm-title">{title || 'Confirmar Ação'}</h2>
        
        {message && <p className="confirm-message">{message}</p>}

        <div className="confirm-actions">
          <button 
            className="confirm-btn btn-no" 
            onClick={onCancel}
          >
            Não
          </button>
          <button 
            className="confirm-btn btn-yes-delete" 
            onClick={onConfirm}
          >
            Sim
          </button>
        </div>
      </div>
    </div>
  );
}

export default OverlayConfirmacao;
