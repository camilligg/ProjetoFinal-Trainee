import React from 'react';
import './OverlaySelecao.css';

function OverlaySelecao({ title, options, onSelect, onClose, selectedOptions = [] }) {
  return (
    <div className="overlay-backdrop" onClick={onClose}> 
      <div className="overlay-container" onClick={(e) => e.stopPropagation()}> 
        <h2 className="overlay-title">{title}</h2>
        <div className="options-grid">
          {options.map((option) => (
            <button 
              key={option.id || option.name || option} 
              className={`option-btn ${selectedOptions.includes(option.name || option) ? 'selected' : ''}`}
              onClick={() => onSelect(option.name || option)} 
            >
              {option.name || option}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default OverlaySelecao;