import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import './ModalStyles.css';

const Disponibilidad = () => {
  const [disponibilidad, setDisponibilidad] = useState([]);
  const [loading, setLoading] = useState(true);

  const servicios = [
    'MQ1', 'MQ2', 'MQ3', 'UCI', 'UTI', 'MATER', 'CMA', 'NEO', 'PEDIATRIA'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const response = await api.get('/api/camas/disponibilidad');
      const data = response.data.data || [];
      // Orden fijo: MQ1, MQ2, MQ3, UCI, UTI, MATER, CMA, NEO, PEDIATRIA
      const disponibilidadMap = {};
      servicios.forEach(serv => {
        const item = data.find(d => d.servicio === serv);
        disponibilidadMap[serv] = item || { servicio: serv, disponible: 0, observaciones: '', notificar: false };
      });
      const ordered = servicios.map(serv => disponibilidadMap[serv]).filter(Boolean);
      setDisponibilidad(ordered);
    } catch (error) {
      console.error('Error al cargar disponibilidad:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (item) => {
    try {
      await api.post('/api/camas/disponibilidad', item);
      alert('Disponibilidad actualizada');
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al guardar');
    }
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div className="modal-container">
      <div className="modal-content large">
        <h2>DISPONIBILIDAD DE CAMAS</h2>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>SERVICIO</th>
                <th>DISPONIBLE</th>
                <th>OBSERVACIONES</th>
                <th>NOTIFICAR</th>
                <th>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {disponibilidad.map((item, index) => (
                <DisponibilidadRow
                  key={item.servicio}
                  item={item}
                  onSave={handleSave}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const DisponibilidadRow = ({ item, onSave }) => {
  const [localItem, setLocalItem] = useState(item);

  const handleChange = (field, value) => {
    setLocalItem(prev => ({ ...prev, [field]: value }));
  };

  return (
    <tr>
      <td><strong>{localItem.servicio}</strong></td>
      <td>
        <input
          type="number"
          value={localItem.disponible}
          onChange={(e) => handleChange('disponible', parseInt(e.target.value) || 0)}
          style={{ width: '80px', padding: '0.5rem' }}
        />
      </td>
      <td>
        <input
          type="text"
          value={localItem.observaciones || ''}
          onChange={(e) => handleChange('observaciones', e.target.value)}
          style={{ width: '100%', padding: '0.5rem' }}
          placeholder="Ej: 02-06, 16 CUPOS, etc."
        />
      </td>
      <td>
        <input
          type="checkbox"
          checked={localItem.notificar || false}
          onChange={(e) => handleChange('notificar', e.target.checked)}
        />
      </td>
      <td>
        <button
          onClick={() => onSave(localItem)}
          className="btn-small btn-primary"
        >
          Guardar
        </button>
      </td>
    </tr>
  );
};

export default Disponibilidad;



