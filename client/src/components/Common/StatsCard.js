import React, { useState, useEffect } from 'react';
import './StatsCard.css';

const StatsCard = ({ title, value, icon, color = '#3498db', trend, editable = false, onValueChange }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);

  // Asegurar que value sea un número
  const numericValue = typeof value === 'number' ? value : 
                       typeof value === 'string' ? (parseInt(value) || 0) : 0;
  
  // Sincronizar editValue cuando value cambia desde fuera (solo si no está editando)
  useEffect(() => {
    if (!isEditing) {
      setEditValue(numericValue);
    }
  }, [numericValue, isEditing]);
  
  // Formatear el número con separadores de miles si es necesario
  const formattedValue = numericValue.toLocaleString('es-CL');

  const handleClick = () => {
    if (editable) {
      setIsEditing(true);
      setEditValue(numericValue);
    }
  };

  const handleBlur = () => {
    if (editable && onValueChange) {
      const newValue = parseInt(editValue) || 0;
      onValueChange(newValue);
      setEditValue(newValue); // Actualizar editValue con el valor final
    }
    setIsEditing(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleBlur();
    } else if (e.key === 'Escape') {
      setEditValue(numericValue);
      setIsEditing(false);
    }
  };

  return (
    <div 
      className="stats-card" 
      style={{ borderTopColor: color, cursor: editable ? 'pointer' : 'default' }}
      onClick={handleClick}
    >
      <div className="stats-icon" style={{ background: `${color}20`, color: color }}>
        {icon}
      </div>
      <div className="stats-content">
        <h3 className="stats-title">{title}</h3>
        {isEditing && editable ? (
          <input
            type="number"
            value={editValue === '' ? '' : editValue}
            onChange={(e) => {
              const val = e.target.value;
              setEditValue(val === '' ? '' : val);
            }}
            onBlur={handleBlur}
            onKeyDown={handleKeyPress}
            onClick={(e) => e.stopPropagation()}
            autoFocus
            style={{
              width: '75%',
              maxWidth: '90px',
              fontSize: '1.5rem',
              fontWeight: '800',
              textAlign: 'center',
              border: `2px solid ${color}`,
              borderRadius: '8px',
              padding: '0.3rem',
              background: 'white',
              color: color
            }}
          />
        ) : (
          <p className="stats-value">{formattedValue}</p>
        )}
        {trend && !isEditing && (
          <span className={`stats-trend ${trend > 0 ? 'positive' : 'negative'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
        {editable && !isEditing && (
          <span style={{ fontSize: '0.6rem', color: '#999', fontStyle: 'italic', marginTop: '0.2rem' }}>
            Click para editar
          </span>
        )}
      </div>
    </div>
  );
};

export default StatsCard;

