import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import './ModalStyles.css';

const COVID = () => {
  const [pacientes, setPacientes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    servicio: 'MQ1',
    numero_cama: '',
    paciente_nombre: '',
    paciente_edad: '',
    paciente_rut: '',
    estado: '',
    diagnostico: '',
    categoria: 'COVID' // 'COVID' o 'COVID RECUPERADOS'
  });

  const servicios = ['MQ1', 'MQ2', 'MQ3', 'CE', 'GINE', 'UEA', 'CMA', 'MATERNIDAD', 'PEDIATRIA', 'TRAUMATOLOGIA', 'HEMODINAMIA', 'OTRO'];
  const categoriasList = ['COVID', 'COVID RECUPERADOS'];

  useEffect(() => {
    loadPacientes();
  }, []);

  const loadPacientes = async () => {
    try {
      const response = await api.get('/api/pacientes/covid-individuales');
      setPacientes(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar pacientes COVID:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/api/pacientes/covid-individuales/${editing.id}`, formData);
      } else {
        await api.post('/api/pacientes/covid-individuales', formData);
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
      servicio: 'MQ1',
      numero_cama: '',
      paciente_nombre: '',
      paciente_edad: '',
      paciente_rut: '',
      estado: '',
      diagnostico: '',
      categoria: 'COVID'
    });
  };

  const handleEdit = (paciente) => {
    setEditing(paciente);
    setFormData({
      servicio: paciente.servicio,
      numero_cama: paciente.numero_cama,
      paciente_nombre: paciente.paciente_nombre || '',
      paciente_edad: paciente.paciente_edad || '',
      paciente_rut: paciente.paciente_rut || '',
      estado: paciente.estado || '',
      diagnostico: paciente.diagnostico || '',
      categoria: paciente.categoria || 'COVID'
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este paciente?')) {
      try {
        await api.delete(`/api/pacientes/covid-individuales/${id}`);
        loadPacientes();
        alert('Paciente eliminado correctamente');
      } catch (error) {
        console.error('Error al eliminar:', error);
        alert('Error al eliminar');
      }
    }
  };

  // Calcular categorías automáticamente desde los pacientes
  const calcularCategorias = () => {
    const covid = pacientes.filter(p => p.categoria === 'COVID').length;
    const covidRecuperados = pacientes.filter(p => p.categoria === 'COVID RECUPERADOS').length;

    return {
      'COVID': covid,
      'COVID RECUPERADOS': covidRecuperados
    };
  };

  // Agrupar pacientes por servicio
  const pacientesPorServicio = servicios.reduce((acc, servicio) => {
    acc[servicio] = pacientes.filter(p => p.servicio === servicio).sort((a, b) => a.numero_cama.localeCompare(b.numero_cama));
    return acc;
  }, {});

  return (
    <div className="modal-container uciuti-container">
      <div className="modal-content uciuti-content-full">
        <div className="modal-header-altas">
          <h2>COVID-19</h2>
          <p className="modal-subtitle">Hospital de Quilpué - Gestión de Pacientes COVID-19</p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
          <button onClick={() => { setShowModal(true); setEditing(null); resetForm(); }} className="btn-primary">
            Nuevo Paciente
          </button>
        </div>

        {/* Tablas por Servicio */}
        <div className="table-container" style={{ width: '100%', maxWidth: '1400px', margin: '0 auto' }}>
          {servicios.map(servicio => {
            const pacientesServicio = pacientesPorServicio[servicio];
            if (pacientesServicio.length === 0) return null;

            return (
              <div key={servicio} style={{ marginBottom: '2rem' }}>
                <h3 style={{ 
                  background: '#f39c12', 
                  color: 'white', 
                  padding: '0.75rem 1.5rem', 
                  marginBottom: '1rem',
                  borderRadius: '8px 8px 0 0',
                  textAlign: 'center',
                  fontSize: '1.2rem',
                  fontWeight: '700'
                }}>
                  {servicio}
                </h3>
                <table style={{ width: '100%', marginBottom: '2rem' }}>
                  <thead>
                    <tr>
                      <th>Servicio</th>
                      <th>Nº Cama</th>
                      <th>Paciente</th>
                      <th>Edad</th>
                      <th>RUT</th>
                      <th>Estado</th>
                      <th>Diagnóstico</th>
                      <th>Categoría</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pacientesServicio.map(paciente => (
                      <tr key={paciente.id} style={{ 
                        background: paciente.categoria === 'COVID RECUPERADOS' ? '#e2d9f3' : '#cfe2ff' 
                      }}>
                        <td>{paciente.servicio}</td>
                        <td>{paciente.numero_cama}</td>
                        <td>{paciente.paciente_nombre || '-'}</td>
                        <td>{paciente.paciente_edad || '-'}</td>
                        <td>{paciente.paciente_rut || '-'}</td>
                        <td>{paciente.estado || '-'}</td>
                        <td>{paciente.diagnostico || '-'}</td>
                        <td>{paciente.categoria}</td>
                        <td>
                          <button onClick={() => handleEdit(paciente)} className="btn-small btn-primary" style={{ marginRight: '0.5rem' }}>Editar</button>
                          <button onClick={() => handleDelete(paciente.id)} className="btn-small btn-secondary">Eliminar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>

        {/* Secciones de Categorías - Solo Lectura */}
        <div style={{ marginTop: '3rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h2 style={{ marginBottom: '2rem', color: '#2c3e50', textAlign: 'center', fontSize: '1.8rem', fontWeight: '700' }}>Categorías</h2>
          <div className="covid-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem', width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
            {categoriasList.map(categoria => {
              const cantidad = calcularCategorias()[categoria];
              const bgColors = {
                'COVID': '#cfe2ff',
                'COVID RECUPERADOS': '#e2d9f3'
              };

              return (
                <div
                  key={categoria}
                  className="covid-card"
                  style={{ 
                    background: bgColors[categoria] || '#f8f9fa',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center'
                  }}
                >
                  <h3 style={{ 
                    marginBottom: '1.5rem', 
                    color: '#2c3e50', 
                    fontSize: '1.2rem',
                    fontWeight: '700',
                    textTransform: 'uppercase'
                  }}>
                    {categoria}
                  </h3>
                  <div className="form-row" style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center',
                    width: '100%',
                    marginBottom: '1rem'
                  }}>
                    <label style={{ 
                      marginBottom: '0.5rem', 
                      fontWeight: '600',
                      fontSize: '1rem',
                      color: '#2c3e50'
                    }}>
                      Cantidad:
                    </label>
                    <input
                      type="number"
                      value={cantidad}
                      readOnly
                      style={{ 
                        width: '120px', 
                        padding: '0.75rem',
                        fontSize: '1.5rem',
                        fontWeight: '700',
                        textAlign: 'center',
                        border: '2px solid #3498db',
                        borderRadius: '8px',
                        background: 'white',
                        color: '#2c3e50',
                        cursor: 'not-allowed'
                      }}
                    />
                  </div>
                  <div style={{
                    fontSize: '0.9rem',
                    color: '#666',
                    fontStyle: 'italic',
                    marginTop: '0.5rem'
                  }}>
                    Calculado automáticamente
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modal para Pacientes COVID */}
      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditing(null); resetForm(); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <h3>{editing ? 'Editar Paciente COVID' : 'Nuevo Paciente COVID'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label>Servicio:</label>
                <select
                  value={formData.servicio}
                  onChange={(e) => setFormData(prev => ({ ...prev, servicio: e.target.value }))}
                  required
                >
                  {servicios.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <label>Nº Cama:</label>
                <input
                  type="text"
                  value={formData.numero_cama}
                  onChange={(e) => setFormData(prev => ({ ...prev, numero_cama: e.target.value }))}
                  required
                  placeholder="Ej: 01, 02, etc."
                />
              </div>
              <div className="form-row">
                <label>Paciente:</label>
                <input
                  type="text"
                  value={formData.paciente_nombre}
                  onChange={(e) => setFormData(prev => ({ ...prev, paciente_nombre: e.target.value }))}
                />
              </div>
              <div className="form-row">
                <label>Edad:</label>
                <input
                  type="number"
                  value={formData.paciente_edad}
                  onChange={(e) => setFormData(prev => ({ ...prev, paciente_edad: e.target.value }))}
                />
              </div>
              <div className="form-row">
                <label>RUT:</label>
                <input
                  type="text"
                  value={formData.paciente_rut}
                  onChange={(e) => setFormData(prev => ({ ...prev, paciente_rut: e.target.value }))}
                />
              </div>
              <div className="form-row">
                <label>Estado:</label>
                <input
                  type="text"
                  value={formData.estado}
                  onChange={(e) => setFormData(prev => ({ ...prev, estado: e.target.value }))}
                  placeholder="Ej: Estable, Grave, etc."
                />
              </div>
              <div className="form-row">
                <label>Diagnóstico:</label>
                <textarea
                  value={formData.diagnostico}
                  onChange={(e) => setFormData(prev => ({ ...prev, diagnostico: e.target.value }))}
                  rows="3"
                />
              </div>
              <div className="form-row">
                <label>Categoría:</label>
                <select
                  value={formData.categoria}
                  onChange={(e) => setFormData(prev => ({ ...prev, categoria: e.target.value }))}
                  required
                >
                  <option value="COVID">COVID</option>
                  <option value="COVID RECUPERADOS">COVID RECUPERADOS</option>
                </select>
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

export default COVID;
