import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import './ModalStyles.css';

const InformacionGeneral = () => {
  const [informacion, setInformacion] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [posiblesAltas, setPosiblesAltas] = useState(null);
  const [formData, setFormData] = useState({
    categoria: '',
    titulo: '',
    contenido: '',
    color: 'blue'
  });

  useEffect(() => {
    loadInformacion();
    loadPosiblesAltas();
  }, []);

  const loadInformacion = async () => {
    try {
      const response = await api.get('/api/pacientes/informacion-general');
      setInformacion(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar información:', error);
    }
  };

  const loadPosiblesAltas = async () => {
    try {
      const [servicio, uea, egresos] = await Promise.all([
        api.get('/api/altas/por-servicio/hoy'),
        api.get('/api/altas/uea-cma-maternidad/hoy'),
        api.get('/api/altas/total-egresos/hoy')
      ]);

      let textoAltas = 'POSIBLES ALTAS:\n\n';
      
      // Altas por Servicio (Dotación)
      if (servicio.data.success && servicio.data.data) {
        const data = servicio.data.data;
        textoAltas += 'ALTAS POR SERVICIO (DOTACIÓN):\n';
        textoAltas += `MQ1: ${data.mq1 || 0}\n`;
        textoAltas += `MQ2: ${data.mq2 || 0}\n`;
        textoAltas += `MQ3: ${data.mq3 || 0}\n`;
        textoAltas += `CE (150-157): ${data.ce_150_157 || 0}\n`;
        textoAltas += `GINE (41-48): ${data.gine_41_48 || 0}\n`;
        textoAltas += `UTI/UCI: ${data.uti_uci || 0}\n`;
        textoAltas += `PEDIATRIA: ${data.pediatria || 0}\n\n`;
      }

      // Altas UEA/CMA/Maternidad
      if (uea.data.success && uea.data.data) {
        const data = uea.data.data;
        textoAltas += 'UEA / CMA / MATERNIDAD:\n';
        textoAltas += `UEA: ${data.uea || 0}\n`;
        textoAltas += `CMA (M1-M6): ${data.cma_m1_m6 || 0}\n`;
        textoAltas += `MATERNIDAD: ${data.maternidad || 0}\n\n`;
      }

      // Total de Egresos
      if (egresos.data.success && egresos.data.data) {
        const data = egresos.data.data;
        textoAltas += 'TOTAL DE EGRESOS:\n';
        textoAltas += `Medicina: ${data.medicina || 0}\n`;
        textoAltas += `Quirúrgico: ${data.quirurgico || 0}\n`;
        textoAltas += `Urología: ${data.urologia || 0}\n`;
        textoAltas += `Traumatología: ${data.traumatologia || 0}\n`;
        textoAltas += `Mater/Gine: ${data.mater_gine || 0}\n`;
        textoAltas += `TOTAL: ${data.total || 0}\n`;
      }

      setPosiblesAltas(textoAltas);
    } catch (error) {
      console.error('Error al cargar posibles altas:', error);
      setPosiblesAltas('Error al cargar posibles altas');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/api/pacientes/informacion-general/${editing.id}`, formData);
      } else {
        await api.post('/api/pacientes/informacion-general', formData);
      }
      setShowModal(false);
      setEditing(null);
      resetForm();
      loadInformacion();
      alert('Información guardada correctamente');
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al guardar');
    }
  };

  const resetForm = () => {
    setFormData({
      categoria: '',
      titulo: '',
      contenido: '',
      color: 'blue'
    });
  };

  const handleEdit = (item) => {
    setEditing(item);
    setFormData({
      categoria: item.categoria,
      titulo: item.titulo || '',
      contenido: item.contenido || '',
      color: item.color || 'blue'
    });
    setShowModal(true);
  };

  const categorias = [
    'DOTACION CAMAS',
    'REPORTE CAMAS',
    'SERVICIOS',
    'INFORMACION GENERAL',
    'CONTACTOS',
    'PROCEDIMIENTOS'
  ];

  return (
    <div className="modal-container">
      <div className="modal-content large">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2>INFORMACIÓN GENERAL</h2>
          <button onClick={() => { setShowModal(true); setEditing(null); resetForm(); }} className="btn-primary">
            Nueva Información
          </button>
        </div>

        <div className="informacion-grid">
          {categorias.map(categoria => {
            const items = informacion.filter(i => i.categoria === categoria);
            const esDotacionCamas = categoria === 'DOTACION CAMAS';
            
            return (
              <div key={categoria} className="informacion-section">
                <h3>{categoria}</h3>
                
                {/* Mostrar posibles altas automáticamente en DOTACION CAMAS */}
                {esDotacionCamas && posiblesAltas && (
                  <div
                    className="informacion-item"
                    style={{ borderLeft: '4px solid #3498db', marginBottom: '1rem', background: '#f8f9fa', padding: '1rem' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ marginBottom: '0.5rem', color: '#2c3e50' }}>Posibles Altas (Actualizado automáticamente)</h4>
                        <p style={{ color: '#3498db', whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                          {posiblesAltas}
                        </p>
                      </div>
                      <button
                        onClick={loadPosiblesAltas}
                        className="btn-small btn-secondary"
                        style={{ marginLeft: '1rem' }}
                        title="Actualizar"
                      >
                        🔄
                      </button>
                    </div>
                  </div>
                )}
                
                {items.map(item => (
                  <div
                    key={item.id}
                    className="informacion-item"
                    style={{ borderLeft: `4px solid ${item.color === 'blue' ? '#3498db' : '#95a5a6'}` }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div style={{ flex: 1 }}>
                        {item.titulo && <h4>{item.titulo}</h4>}
                        <p style={{ color: item.color === 'blue' ? '#3498db' : '#333', whiteSpace: 'pre-wrap' }}>
                          {item.contenido}
                        </p>
                      </div>
                      <button
                        onClick={() => handleEdit(item)}
                        className="btn-small btn-primary"
                        style={{ marginLeft: '1rem' }}
                      >
                        Editar
                      </button>
                    </div>
                  </div>
                ))}
                {items.length === 0 && !esDotacionCamas && (
                  <p style={{ color: '#999', fontStyle: 'italic' }}>No hay información registrada</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditing(null); resetForm(); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
            <h3>{editing ? 'Editar Información' : 'Nueva Información'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label>Categoría:</label>
                <select
                  value={formData.categoria}
                  onChange={(e) => setFormData(prev => ({ ...prev, categoria: e.target.value }))}
                  required
                >
                  <option value="">Seleccione...</option>
                  {categorias.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <label>Título:</label>
                <input
                  type="text"
                  value={formData.titulo}
                  onChange={(e) => setFormData(prev => ({ ...prev, titulo: e.target.value }))}
                />
              </div>
              <div className="form-row">
                <label>Contenido:</label>
                <textarea
                  value={formData.contenido}
                  onChange={(e) => setFormData(prev => ({ ...prev, contenido: e.target.value }))}
                  rows="10"
                  required
                  placeholder="Ingrese la información (las letras azules se mostrarán en azul)"
                />
              </div>
              <div className="form-row">
                <label>Color del texto:</label>
                <select
                  value={formData.color}
                  onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                >
                  <option value="blue">Azul</option>
                  <option value="black">Negro</option>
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

export default InformacionGeneral;


