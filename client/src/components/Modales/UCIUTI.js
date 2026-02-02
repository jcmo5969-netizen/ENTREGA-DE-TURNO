import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import './ModalStyles.css';

const UCIUTI = () => {
  const [pacientes, setPacientes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    unidad: 'UCI',
    numero_cama: '',
    paciente_nombre: '',
    paciente_edad: '',
    paciente_rut: '',
    estado: 'CUPO DISPONIBLE',
    diagnostico: '',
    categoria_egreso: '' // 'EGRESABLE', 'PACIENTE_PATOLOGIA_RESPIRATORIA', 'EGRESABLE_UTI', o ''
  });


  const categoriasList = [
    'PATOLOGIAS RESPIRATORIAS',
    'TRASLADO A UTI',
    'EGRESABLES'
  ];

  const unidades = ['UCI', 'UTI'];

  useEffect(() => {
    loadPacientes();
  }, []);

  const loadPacientes = async () => {
    try {
      const response = await api.get('/api/camas/uci-uti');
      setPacientes(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar pacientes:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/api/camas/uci-uti/${editing.id}`, formData);
      } else {
        await api.post('/api/camas/uci-uti', formData);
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
      unidad: 'UCI',
      numero_cama: '',
      paciente_nombre: '',
      paciente_edad: '',
      paciente_rut: '',
      estado: 'CUPO DISPONIBLE',
      diagnostico: '',
      categoria_egreso: ''
    });
  };

  const handleEdit = (paciente) => {
    setEditing(paciente);
    setFormData({
      unidad: paciente.unidad,
      numero_cama: paciente.numero_cama,
      paciente_nombre: paciente.paciente_nombre || '',
      paciente_edad: paciente.paciente_edad || '',
      paciente_rut: paciente.paciente_rut || '',
      estado: paciente.estado || 'CUPO DISPONIBLE',
      diagnostico: paciente.diagnostico || '',
      categoria_egreso: paciente.categoria_egreso || ''
    });
    setShowModal(true);
  };

  // Calcular categorías automáticamente desde los pacientes basándose en colores/estados y condiciones
  const calcularCategorias = () => {
    const todosPacientes = [...pacientesUCI, ...pacientesUTI];
    
    // PATOLOGIAS RESPIRATORIAS: 
    // - Pacientes ocupados (verde claro #d4edda) que NO son CUPO DISPONIBLE
    // - Pacientes marcados como "PACIENTE CON PATOLOGIA RESPIRATORIA"
    const patologiasRespiratorias = todosPacientes.filter(p => {
      // Si tiene condición específica
      if (p.categoria_egreso === 'PACIENTE_PATOLOGIA_RESPIRATORIA') {
        return true;
      }
      // Si no tiene condición, usar lógica por estado
      if (!p.estado || !p.paciente_nombre) return false;
      const estadoUpper = p.estado.toUpperCase().trim();
      const tienePaciente = p.paciente_nombre.trim() !== '';
      // Excluir CUPO DISPONIBLE y estados morados (VMI, CNAF)
      // Excluir si está marcado como Egresable o Egresable a UTI
      return estadoUpper !== 'CUPO DISPONIBLE' && 
             estadoUpper !== 'VMI' && 
             estadoUpper !== 'VMI X TQT' && 
             estadoUpper !== 'CNAF' &&
             tienePaciente &&
             p.categoria_egreso !== 'EGRESABLE' &&
             p.categoria_egreso !== 'EGRESABLE_UTI';
    }).length;

    // TRASLADO A UTI: 
    // - Solo pacientes marcados explícitamente como "EGRESABLE A UTI"
    // - NO cuenta automáticamente por estado si no tiene condición
    const trasladoUTI = todosPacientes.filter(p => {
      // Solo cuenta si tiene la condición específica "EGRESABLE_UTI"
      return p.categoria_egreso === 'EGRESABLE_UTI';
    }).length;

    // EGRESABLES: 
    // - Pacientes marcados como "EGRESABLE" (NO incluye EGRESABLE_UTI)
    // - Pacientes con estados que indican que pueden ser dados de alta
    const egresables = todosPacientes.filter(p => {
      // Si tiene condición de egreso (solo EGRESABLE, NO EGRESABLE_UTI)
      if (p.categoria_egreso === 'EGRESABLE') {
        return true;
      }
      // Excluir EGRESABLE_UTI de egresables
      if (p.categoria_egreso === 'EGRESABLE_UTI') {
        return false;
      }
      // Si no tiene condición, usar lógica por estado
      if (!p.estado) return false;
      const estadoUpper = p.estado.toUpperCase().trim();
      return estadoUpper === 'AMBIENTAL' ||
             estadoUpper.includes('EGRESO') || 
             estadoUpper.includes('ALTA');
    }).length;

    return {
      'PATOLOGIAS RESPIRATORIAS': patologiasRespiratorias,
      'TRASLADO A UTI': trasladoUTI,
      'EGRESABLES': egresables
    };
  };

  // Función helper para obtener el color de fondo según la condición de egreso
  const getRowBackgroundColor = (paciente) => {
    // Prioridad 1: Si tiene condición de egreso, usar ese color
    if (paciente.categoria_egreso === 'EGRESABLE') {
      return '#f8d7da'; // Rosa claro (Egresables)
    }
    if (paciente.categoria_egreso === 'EGRESABLE_UTI') {
      return '#fff3cd'; // Amarillo (Traslado a UTI)
    }
    if (paciente.categoria_egreso === 'PACIENTE_PATOLOGIA_RESPIRATORIA') {
      return '#d4edda'; // Verde claro (Patologías Respiratorias)
    }
    
    // Prioridad 2: Si no tiene condición, usar lógica por estado
    if (paciente.estado === 'CUPO DISPONIBLE') {
      return '#e8e8e8'; // Gris claro
    }
    
    // Por defecto: verde claro para pacientes ocupados
    return '#d4edda';
  };

  // Función helper para obtener el color del estado
  const getEstadoBackgroundColor = (paciente) => {
    // Si tiene condición EGRESABLE_UTI, mostrar amarillo
    if (paciente.categoria_egreso === 'EGRESABLE_UTI') {
      return '#fff3cd';
    }
    
    // Si el estado contiene "VMI" (case-insensitive), mostrar morado
    if (paciente.estado) {
      const estadoUpper = paciente.estado.toUpperCase();
      if (estadoUpper.includes('VMI') || estadoUpper === 'CNAF') {
        return '#9b59b6';
      }
    }
    
    // Si el estado es CUPO DISPONIBLE, mostrar gris
    if (paciente.estado === 'CUPO DISPONIBLE') {
      return '#e8e8e8';
    }
    
    return 'transparent';
  };

  // Función helper para obtener el color del texto del estado
  const getEstadoTextColor = (paciente) => {
    // Si tiene condición EGRESABLE_UTI, texto negro sobre amarillo
    if (paciente.categoria_egreso === 'EGRESABLE_UTI') {
      return 'black';
    }
    
    // Si el estado contiene "VMI" (case-insensitive) o es CNAF, texto blanco sobre morado
    if (paciente.estado) {
      const estadoUpper = paciente.estado.toUpperCase();
      if (estadoUpper.includes('VMI') || estadoUpper === 'CNAF') {
        return 'white';
      }
    }
    
    if (paciente.estado === 'CUPO DISPONIBLE') {
      return '#666';
    }
    return 'black';
  };

  const pacientesUCI = pacientes.filter(p => p.unidad === 'UCI').sort((a, b) => a.numero_cama.localeCompare(b.numero_cama));
  const pacientesUTI = pacientes.filter(p => p.unidad === 'UTI').sort((a, b) => a.numero_cama.localeCompare(b.numero_cama));

  return (
    <div className="modal-container uciuti-container">
      <div className="modal-content uciuti-content-full">
        <div className="modal-header-altas">
          <h2>UCI / UTI</h2>
          <p className="modal-subtitle">Hospital de Quilpué - Gestión de Unidades de Cuidados Intensivos</p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
          <button onClick={() => { setShowModal(true); setEditing(null); resetForm(); }} className="btn-primary">
            Nuevo Paciente
          </button>
        </div>

        <div className="table-container" style={{ width: '100%', maxWidth: '1400px', margin: '0 auto' }}>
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
            UCI
          </h3>
          <table style={{ width: '100%', marginBottom: '2rem' }}>
            <thead>
              <tr>
                <th>Unidad</th>
                <th>Nº Cama</th>
                <th>Paciente</th>
                <th>Edad</th>
                <th>RUT</th>
                <th>Estado</th>
                <th>Diagnóstico</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pacientesUCI.map(paciente => (
                <tr key={paciente.id} style={{ background: getRowBackgroundColor(paciente) }}>
                  <td>{paciente.unidad}</td>
                  <td>{paciente.numero_cama}</td>
                  <td>{paciente.paciente_nombre || '-'}</td>
                  <td>{paciente.paciente_edad || '-'}</td>
                  <td>{paciente.paciente_rut || '-'}</td>
                  <td style={{ 
                    background: getEstadoBackgroundColor(paciente),
                    color: getEstadoTextColor(paciente)
                  }}>
                    {paciente.estado}
                  </td>
                  <td>{paciente.diagnostico || '-'}</td>
                  <td>
                    <button onClick={() => handleEdit(paciente)} className="btn-small btn-primary">Editar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3 style={{ 
            background: '#f39c12', 
            color: 'white', 
            padding: '0.75rem 1.5rem', 
            marginTop: '2rem', 
            marginBottom: '1rem',
            borderRadius: '8px 8px 0 0',
            textAlign: 'center',
            fontSize: '1.2rem',
            fontWeight: '700'
          }}>
            UTI
          </h3>
          <table style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Unidad</th>
                <th>Nº Cama</th>
                <th>Paciente</th>
                <th>Edad</th>
                <th>RUT</th>
                <th>Estado</th>
                <th>Diagnóstico</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pacientesUTI.map(paciente => (
                <tr key={paciente.id} style={{ background: getRowBackgroundColor(paciente) }}>
                  <td>{paciente.unidad}</td>
                  <td>{paciente.numero_cama}</td>
                  <td>{paciente.paciente_nombre || '-'}</td>
                  <td>{paciente.paciente_edad || '-'}</td>
                  <td>{paciente.paciente_rut || '-'}</td>
                  <td style={{ 
                    background: getEstadoBackgroundColor(paciente),
                    color: getEstadoTextColor(paciente)
                  }}>
                    {paciente.estado}
                  </td>
                  <td>{paciente.diagnostico || '-'}</td>
                  <td>
                    <button onClick={() => handleEdit(paciente)} className="btn-small btn-primary">Editar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Secciones de Categorías - Solo Lectura */}
        <div style={{ marginTop: '3rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h2 style={{ marginBottom: '2rem', color: '#2c3e50', textAlign: 'center', fontSize: '1.8rem', fontWeight: '700' }}>Categorías</h2>
          <div className="covid-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
            {categoriasList.map(categoria => {
              const cantidad = calcularCategorias()[categoria];
              const bgColors = {
                'PATOLOGIAS RESPIRATORIAS': '#d4edda',
                'TRASLADO A UTI': '#fff3cd',
                'EGRESABLES': '#f8d7da'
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

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditing(null); resetForm(); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <h3>{editing ? 'Editar Paciente' : 'Nuevo Paciente'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label>Unidad:</label>
                <select
                  value={formData.unidad}
                  onChange={(e) => setFormData(prev => ({ ...prev, unidad: e.target.value }))}
                  required
                >
                  {unidades.map(u => (
                    <option key={u} value={u}>{u}</option>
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
                  placeholder="Ej: CUPO DISPONIBLE, AMBIENTAL, VMI, etc."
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
                <label>Condición:</label>
                <select
                  value={formData.categoria_egreso}
                  onChange={(e) => setFormData(prev => ({ ...prev, categoria_egreso: e.target.value }))}
                >
                  <option value="">Ninguna</option>
                  <option value="EGRESABLE">Egresable</option>
                  <option value="PACIENTE_PATOLOGIA_RESPIRATORIA">Paciente con Patología Respiratoria</option>
                  <option value="EGRESABLE_UTI">Egresable a UTI</option>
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

export default UCIUTI;


