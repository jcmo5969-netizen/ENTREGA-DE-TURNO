import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import './ModalStyles.css';

const Maternidad = () => {
  const [pacientes, setPacientes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    numero_cama: '',
    paciente_nombre: '',
    diagnostico: '',
    edad: '',
    seguimiento: ''
  });

  useEffect(() => {
    loadPacientes();
  }, []);

  const loadPacientes = async () => {
    try {
      const response = await api.get('/api/pacientes/maternidad');
      setPacientes(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar pacientes:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/api/pacientes/maternidad/${editing.id}`, formData);
      } else {
        await api.post('/api/pacientes/maternidad', formData);
      }
      setShowModal(false);
      setEditing(null);
      resetForm();
      loadPacientes();
      alert('Paciente guardado correctamente');
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al guardar');
    }
  };

  const resetForm = () => {
    setFormData({
      numero_cama: '',
      paciente_nombre: '',
      diagnostico: '',
      edad: '',
      seguimiento: ''
    });
  };

  const handleEdit = (paciente) => {
    setEditing(paciente);
    setFormData({
      numero_cama: paciente.numero_cama,
      paciente_nombre: paciente.paciente_nombre,
      diagnostico: paciente.diagnostico,
      edad: paciente.edad || '',
      seguimiento: paciente.seguimiento || ''
    });
    setShowModal(true);
  };

  return (
    <div className="modal-container">
      <div className="modal-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2>PACIENTES DE MQ (MATERNIDAD)</h2>
          <button onClick={() => { setShowModal(true); setEditing(null); resetForm(); }} className="btn-primary">
            Nuevo Paciente
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Nº Cama</th>
                <th>Paciente</th>
                <th>Diagnóstico</th>
                <th>Edad</th>
                <th>Seguimiento</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pacientes.map(paciente => (
                <tr key={paciente.id}>
                  <td>{paciente.numero_cama}</td>
                  <td>{paciente.paciente_nombre}</td>
                  <td>{paciente.diagnostico}</td>
                  <td>{paciente.edad || '-'}</td>
                  <td style={{ maxWidth: '300px', wordWrap: 'break-word' }}>{paciente.seguimiento || '-'}</td>
                  <td>
                    <button onClick={() => handleEdit(paciente)} className="btn-small btn-primary">Editar</button>
                  </td>
                </tr>
              ))}
              {pacientes.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center' }}>No hay pacientes registrados</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditing(null); resetForm(); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
            <h3>{editing ? 'Editar Paciente' : 'Nuevo Paciente'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label>Nº Cama:</label>
                <input
                  type="text"
                  value={formData.numero_cama}
                  onChange={(e) => setFormData(prev => ({ ...prev, numero_cama: e.target.value }))}
                  required
                  placeholder="Ej: MATER-45"
                />
              </div>
              <div className="form-row">
                <label>Paciente:</label>
                <input
                  type="text"
                  value={formData.paciente_nombre}
                  onChange={(e) => setFormData(prev => ({ ...prev, paciente_nombre: e.target.value }))}
                  required
                />
              </div>
              <div className="form-row">
                <label>Diagnóstico:</label>
                <textarea
                  value={formData.diagnostico}
                  onChange={(e) => setFormData(prev => ({ ...prev, diagnostico: e.target.value }))}
                  rows="3"
                  required
                />
              </div>
              <div className="form-row">
                <label>Edad:</label>
                <input
                  type="number"
                  value={formData.edad}
                  onChange={(e) => setFormData(prev => ({ ...prev, edad: e.target.value }))}
                />
              </div>
              <div className="form-row">
                <label>Seguimiento:</label>
                <textarea
                  value={formData.seguimiento}
                  onChange={(e) => setFormData(prev => ({ ...prev, seguimiento: e.target.value }))}
                  rows="5"
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Guardar</button>
                <button type="button" onClick={() => { setShowModal(false); setEditing(null); resetForm(); }} className="btn-secondary">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Maternidad;



