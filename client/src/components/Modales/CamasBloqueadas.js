import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import './ModalStyles.css';

const CamasBloqueadas = () => {
  const [camas, setCamas] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    numero_cama: '',
    fecha_bloqueo: new Date().toISOString().split('T')[0],
    fecha_desbloqueo: '',
    motivo: ''
  });

  useEffect(() => {
    loadCamas();
  }, []);

  const loadCamas = async () => {
    try {
      const response = await api.get('/api/camas/bloqueadas');
      setCamas(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar camas:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/api/camas/bloqueadas/${editing.id}`, formData);
      } else {
        await api.post('/api/camas/bloqueadas', formData);
      }
      setShowModal(false);
      setEditing(null);
      setFormData({
        numero_cama: '',
        fecha_bloqueo: new Date().toISOString().split('T')[0],
        fecha_desbloqueo: '',
        motivo: ''
      });
      loadCamas();
      alert('Cama bloqueada guardada correctamente');
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al guardar');
    }
  };

  const handleEdit = (cama) => {
    setEditing(cama);
    setFormData({
      numero_cama: cama.numero_cama,
      fecha_bloqueo: cama.fecha_bloqueo,
      fecha_desbloqueo: cama.fecha_desbloqueo || '',
      motivo: cama.motivo
    });
    setShowModal(true);
  };

  return (
    <div className="modal-container">
      <div className="modal-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2>CAMAS BLOQUEADAS</h2>
          <button onClick={() => { setShowModal(true); setEditing(null); }} className="btn-primary">
            Nueva Cama Bloqueada
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Nº Cama</th>
                <th>Fecha Bloqueo</th>
                <th>F. DESB</th>
                <th>Motivo</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {camas.map(cama => (
                <tr key={cama.id}>
                  <td>{cama.numero_cama}</td>
                  <td>{cama.fecha_bloqueo}</td>
                  <td>{cama.fecha_desbloqueo || '-'}</td>
                  <td>{cama.motivo}</td>
                  <td>
                    <button onClick={() => handleEdit(cama)} className="btn-small btn-primary">Editar</button>
                  </td>
                </tr>
              ))}
              {camas.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center' }}>No hay camas bloqueadas</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditing(null); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <h3>{editing ? 'Editar Cama Bloqueada' : 'Nueva Cama Bloqueada'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label>Nº Cama:</label>
                <input
                  type="text"
                  value={formData.numero_cama}
                  onChange={(e) => setFormData(prev => ({ ...prev, numero_cama: e.target.value }))}
                  required
                  placeholder="Ej: UTI-13"
                />
              </div>
              <div className="form-row">
                <label>Fecha Bloqueo:</label>
                <input
                  type="date"
                  value={formData.fecha_bloqueo}
                  onChange={(e) => setFormData(prev => ({ ...prev, fecha_bloqueo: e.target.value }))}
                  required
                />
              </div>
              <div className="form-row">
                <label>Fecha Desbloqueo:</label>
                <input
                  type="date"
                  value={formData.fecha_desbloqueo}
                  onChange={(e) => setFormData(prev => ({ ...prev, fecha_desbloqueo: e.target.value }))}
                />
              </div>
              <div className="form-row">
                <label>Motivo:</label>
                <textarea
                  value={formData.motivo}
                  onChange={(e) => setFormData(prev => ({ ...prev, motivo: e.target.value }))}
                  rows="3"
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Guardar</button>
                <button type="button" onClick={() => { setShowModal(false); setEditing(null); }} className="btn-secondary">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CamasBloqueadas;



