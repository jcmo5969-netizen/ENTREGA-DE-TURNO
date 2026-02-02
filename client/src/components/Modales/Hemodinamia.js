import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import './ModalStyles.css';

const Hemodinamia = () => {
  const [pacientes, setPacientes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    paciente_nombre: '',
    diagnostico_procedimiento: '',
    edad: '',
    requerimiento: '',
    fecha_procedimiento: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    loadPacientes();
  }, []);

  const loadPacientes = async () => {
    try {
      const response = await api.get('/api/pacientes/por-servicio?servicio=HEMODINAMIA');
      setPacientes(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar pacientes:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSave = {
        servicio: 'HEMODINAMIA',
        paciente_nombre: formData.paciente_nombre,
        diagnostico: formData.diagnostico_procedimiento,
        edad: formData.edad,
        observaciones: formData.requerimiento,
        fecha_ingreso: formData.fecha_procedimiento
      };

      if (editing) {
        await api.put(`/api/pacientes/por-servicio/${editing.id}`, dataToSave);
      } else {
        await api.post('/api/pacientes/por-servicio', dataToSave);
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
      paciente_nombre: '',
      diagnostico_procedimiento: '',
      edad: '',
      requerimiento: '',
      fecha_procedimiento: new Date().toISOString().split('T')[0]
    });
  };

  const handleEdit = (paciente) => {
    setEditing(paciente);
    setFormData({
      paciente_nombre: paciente.paciente_nombre || '',
      diagnostico_procedimiento: paciente.diagnostico || '',
      edad: paciente.edad || '',
      requerimiento: paciente.observaciones || '',
      fecha_procedimiento: paciente.fecha_ingreso || new Date().toISOString().split('T')[0]
    });
    setShowModal(true);
  };

  return (
    <div className="modal-container">
      <div className="modal-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2>PACIENTES HEMODINAMIA</h2>
          <button onClick={() => { setShowModal(true); setEditing(null); resetForm(); }} className="btn-primary">
            Nuevo Paciente
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Diagnóstico/Procedimiento</th>
                <th>Edad</th>
                <th>Requerimiento</th>
                <th>Fecha Procedimiento</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pacientes.map(paciente => (
                <tr key={paciente.id}>
                  <td>{paciente.paciente_nombre || '-'}</td>
                  <td>{paciente.diagnostico || '-'}</td>
                  <td>{paciente.edad || '-'}</td>
                  <td>{paciente.observaciones || '-'}</td>
                  <td>{paciente.fecha_ingreso || '-'}</td>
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
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <h3>{editing ? 'Editar Paciente' : 'Nuevo Paciente'}</h3>
            <form onSubmit={handleSubmit}>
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
                <label>Diagnóstico/Procedimiento:</label>
                <textarea
                  value={formData.diagnostico_procedimiento}
                  onChange={(e) => setFormData(prev => ({ ...prev, diagnostico_procedimiento: e.target.value }))}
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
                <label>Requerimiento:</label>
                <textarea
                  value={formData.requerimiento}
                  onChange={(e) => setFormData(prev => ({ ...prev, requerimiento: e.target.value }))}
                  rows="3"
                />
              </div>
              <div className="form-row">
                <label>Fecha Procedimiento:</label>
                <input
                  type="date"
                  value={formData.fecha_procedimiento}
                  onChange={(e) => setFormData(prev => ({ ...prev, fecha_procedimiento: e.target.value }))}
                  required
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

export default Hemodinamia;



