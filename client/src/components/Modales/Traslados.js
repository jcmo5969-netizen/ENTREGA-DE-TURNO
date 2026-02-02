import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import { FaPlus, FaTrash, FaExchangeAlt, FaBaby } from 'react-icons/fa';
import './ModalStyles.css';

const Traslados = () => {
  // Estado para Traslados Generales
  const [traslados, setTraslados] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    origen: '',
    destino: '',
    cama_destino: '',
    paciente_nombre: '',
    paciente_rut: '',
    diagnostico: '',
    observaciones: ''
  });

  // Estado para Traslados Internos
  const [trasladosInternos, setTrasladosInternos] = useState([]);
  const [showModalInternos, setShowModalInternos] = useState(false);
  const [editingInterno, setEditingInterno] = useState(null);
  const [formDataInternos, setFormDataInternos] = useState({
    traslado: '',
    cama: '',
    paciente_nombre: '',
    paciente_rut: '',
    observaciones: ''
  });

  // Estado para Pediatría
  const [trasladosPediatria, setTrasladosPediatria] = useState([]);
  const [showModalPediatria, setShowModalPediatria] = useState(false);
  const [editingPediatria, setEditingPediatria] = useState(null);
  const [formDataPediatria, setFormDataPediatria] = useState({
    camilla_uei: '',
    servicio_ped: '',
    paciente_nombre: '',
    paciente_rut: '',
    edad: '',
    diagnostico: '',
    observaciones: ''
  });

  useEffect(() => {
    loadTraslados();
    loadTrasladosInternos();
    loadTrasladosPediatria();
  }, []);

  // ========== TRASLADOS GENERALES ==========
  const loadTraslados = async () => {
    try {
      const response = await api.get('/api/traslados/hoy');
      setTraslados(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar traslados:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const dataToSend = {
        ...formData,
        tipo: 'GENERAL' // Tipo por defecto para traslados generales
      };
      if (editing) {
        await api.put(`/api/traslados/${editing.id}`, dataToSend);
      } else {
        await api.post('/api/traslados', dataToSend);
      }
      setShowModal(false);
      setEditing(null);
      setFormData({
        origen: '',
        destino: '',
        cama_destino: '',
        paciente_nombre: '',
        paciente_rut: '',
        diagnostico: '',
        observaciones: ''
      });
      loadTraslados();
      alert('Traslado guardado correctamente');
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al guardar el traslado');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de eliminar este traslado?')) {
      try {
        await api.delete(`/api/traslados/${id}`);
        loadTraslados();
      } catch (error) {
        console.error('Error al eliminar:', error);
        alert('Error al eliminar el traslado');
      }
    }
  };

  const handleEdit = (traslado) => {
    setEditing(traslado);
    setFormData({
      origen: traslado.origen,
      destino: traslado.destino,
      cama_destino: traslado.cama_destino || '',
      paciente_nombre: traslado.paciente_nombre || '',
      paciente_rut: traslado.paciente_rut || '',
      diagnostico: traslado.diagnostico || '',
      observaciones: traslado.observaciones || ''
    });
    setShowModal(true);
  };

  // ========== TRASLADOS INTERNOS ==========
  const loadTrasladosInternos = async () => {
    try {
      const response = await api.get('/api/traslados/internos/hoy');
      if (response.data.success) {
        setTrasladosInternos(response.data.data || []);
      }
    } catch (error) {
      // Si no existe el endpoint, inicializar con array vacío
      setTrasladosInternos([]);
    }
  };

  const handleEditInterno = (item) => {
    setEditingInterno(item);
    setFormDataInternos({
      traslado: item.traslado || '',
      cama: item.cama || '',
      paciente_nombre: item.paciente_nombre || '',
      paciente_rut: item.paciente_rut || '',
      observaciones: item.observaciones || ''
    });
    setShowModalInternos(true);
  };

  const handleSubmitInternos = async (e) => {
    e.preventDefault();
    try {
      if (editingInterno) {
        const updated = trasladosInternos.map(item =>
          item.id === editingInterno.id ? { ...item, ...formDataInternos } : item
        );
        setTrasladosInternos(updated);
        // Guardar en backend
        await saveTrasladosInternos();
      } else {
        const newItem = {
          id: Date.now(),
          ...formDataInternos
        };
        setTrasladosInternos(prev => [...prev, newItem]);
        // Guardar en backend
        await saveTrasladosInternos();
      }
      setShowModalInternos(false);
      setEditingInterno(null);
      setFormDataInternos({
        traslado: '',
        cama: '',
        paciente_nombre: '',
        paciente_rut: '',
        observaciones: ''
      });
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al guardar el traslado interno');
    }
  };

  const removeTrasladoInterno = (id) => {
    setTrasladosInternos(prev => prev.filter(item => item.id !== id));
  };

  const saveTrasladosInternos = async () => {
    try {
      await api.post('/api/traslados/internos', { traslados: trasladosInternos });
      alert('Traslados internos guardados correctamente');
    } catch (error) {
      console.error('Error al guardar traslados internos:', error);
      alert('Error al guardar traslados internos');
    }
  };

  // ========== PEDIATRÍA ==========
  const loadTrasladosPediatria = async () => {
    try {
      const response = await api.get('/api/traslados/pediatria/hoy');
      if (response.data.success) {
        setTrasladosPediatria(response.data.data || []);
      }
    } catch (error) {
      // Si no existe el endpoint, inicializar con array vacío
      setTrasladosPediatria([]);
    }
  };

  const handleEditPediatria = (item) => {
    setEditingPediatria(item);
    setFormDataPediatria({
      camilla_uei: item.camilla_uei || '',
      servicio_ped: item.servicio_ped || '',
      paciente_nombre: item.paciente_nombre || '',
      paciente_rut: item.paciente_rut || '',
      edad: item.edad || '',
      diagnostico: item.diagnostico || '',
      observaciones: item.observaciones || ''
    });
    setShowModalPediatria(true);
  };

  const handleSubmitPediatria = async (e) => {
    e.preventDefault();
    try {
      if (editingPediatria) {
        const updated = trasladosPediatria.map(item =>
          item.id === editingPediatria.id ? { ...item, ...formDataPediatria } : item
        );
        setTrasladosPediatria(updated);
        // Guardar en backend
        await saveTrasladosPediatria();
      } else {
        const newItem = {
          id: Date.now(),
          ...formDataPediatria
        };
        setTrasladosPediatria(prev => [...prev, newItem]);
        // Guardar en backend
        await saveTrasladosPediatria();
      }
      setShowModalPediatria(false);
      setEditingPediatria(null);
      setFormDataPediatria({
        camilla_uei: '',
        servicio_ped: '',
        paciente_nombre: '',
        paciente_rut: '',
        edad: '',
        diagnostico: '',
        observaciones: ''
      });
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al guardar el traslado de pediatría');
    }
  };

  const removeTrasladoPediatria = (id) => {
    setTrasladosPediatria(prev => prev.filter(item => item.id !== id));
  };

  const saveTrasladosPediatria = async () => {
    try {
      await api.post('/api/traslados/pediatria', { traslados: trasladosPediatria });
      alert('Traslados de pediatría guardados correctamente');
    } catch (error) {
      console.error('Error al guardar traslados de pediatría:', error);
      alert('Error al guardar traslados de pediatría');
    }
  };

  const origenes = ['EXTRASISTEMA (LU,GRD)', 'PABELLON', 'UEA', 'HD', 'RED', 'OTRO'];
  const destinos = ['MQ1', 'MQ2', 'MQ3', 'UCI', 'UTI', 'PEDIATRIA', 'MATERNIDAD', 'UEA', 'OTRO'];

  return (
    <div className="modal-container traslados-container">
      <div className="modal-content traslados-content-full">
        <div className="modal-header-altas">
          <h2>TRASLADOS</h2>
          <p className="modal-subtitle">Hospital de Quilpué - Gestión de Traslados</p>
        </div>

        {/* Sección 1: Traslados Generales */}
        <div className="traslados-section">
          <div className="section-header-traslados">
            <h3 className="section-title">
              <FaExchangeAlt className="section-icon" />
              Traslados Generales
            </h3>
            <button onClick={() => { setShowModal(true); setEditing(null); }} className="btn-primary">
              <FaPlus /> Nuevo Traslado
            </button>
          </div>

          <div className="table-container">
            <table className="traslados-table">
              <thead>
                <tr>
                  <th>Origen</th>
                  <th>Destino</th>
                  <th>Cama Destino</th>
                  <th>Paciente</th>
                  <th>RUT</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {traslados.map(traslado => (
                  <tr key={traslado.id}>
                    <td>{traslado.origen}</td>
                    <td>{traslado.destino}</td>
                    <td>{traslado.cama_destino}</td>
                    <td>{traslado.paciente_nombre}</td>
                    <td>{traslado.paciente_rut}</td>
                    <td>
                      <button onClick={() => handleEdit(traslado)} className="btn-small btn-primary">Editar</button>
                      <button onClick={() => handleDelete(traslado.id)} className="btn-small btn-danger" style={{ marginLeft: '0.5rem' }}>Eliminar</button>
                    </td>
                  </tr>
                ))}
                {traslados.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center' }}>No hay traslados registrados</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sección 2: Traslados Internos */}
        <div className="traslados-section">
          <div className="section-header-traslados">
            <h3 className="section-title">
              <FaExchangeAlt className="section-icon" />
              Traslados Internos
            </h3>
            <button onClick={() => { setShowModalInternos(true); setEditingInterno(null); }} className="btn-primary">
              <FaPlus /> Nuevo Traslado Interno
            </button>
          </div>

          <div className="table-container">
            <table className="traslados-internos-table">
              <thead>
                <tr>
                  <th>Traslado</th>
                  <th>Cama</th>
                  <th>Paciente</th>
                  <th>RUT</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {trasladosInternos.map(item => (
                  <tr key={item.id}>
                    <td>{item.traslado}</td>
                    <td>{item.cama}</td>
                    <td>{item.paciente_nombre}</td>
                    <td>{item.paciente_rut}</td>
                    <td>
                      <button onClick={() => handleEditInterno(item)} className="btn-small btn-primary">Editar</button>
                      <button onClick={() => removeTrasladoInterno(item.id)} className="btn-small btn-danger" style={{ marginLeft: '0.5rem' }}>Eliminar</button>
                    </td>
                  </tr>
                ))}
                {trasladosInternos.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center' }}>No hay traslados internos registrados</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sección 3: Pediatría */}
        <div className="traslados-section">
          <div className="section-header-traslados">
            <h3 className="section-title">
              <FaBaby className="section-icon" />
              Pediatría
            </h3>
            <button onClick={() => { setShowModalPediatria(true); setEditingPediatria(null); }} className="btn-primary">
              <FaPlus /> Nuevo Traslado Pediatría
            </button>
          </div>

          <div className="table-container">
            <table className="traslados-pediatria-table">
              <thead>
                <tr>
                  <th>Camilla UEI</th>
                  <th>Servicio PED</th>
                  <th>Paciente</th>
                  <th>RUT</th>
                  <th>Edad</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {trasladosPediatria.map(item => (
                  <tr key={item.id}>
                    <td>{item.camilla_uei}</td>
                    <td>{item.servicio_ped}</td>
                    <td>{item.paciente_nombre}</td>
                    <td>{item.paciente_rut}</td>
                    <td>{item.edad}</td>
                    <td>
                      <button onClick={() => handleEditPediatria(item)} className="btn-small btn-primary">Editar</button>
                      <button onClick={() => removeTrasladoPediatria(item.id)} className="btn-small btn-danger" style={{ marginLeft: '0.5rem' }}>Eliminar</button>
                    </td>
                  </tr>
                ))}
                {trasladosPediatria.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center' }}>No hay traslados de pediatría registrados</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal para Traslados Generales */}
      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditing(null); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <h3>{editing ? 'Editar Traslado General' : 'Nuevo Traslado General'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label>Origen:</label>
                <select
                  value={formData.origen}
                  onChange={(e) => setFormData(prev => ({ ...prev, origen: e.target.value }))}
                  required
                >
                  <option value="">Seleccione...</option>
                  {origenes.map(origen => (
                    <option key={origen} value={origen}>{origen}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <label>Destino:</label>
                <select
                  value={formData.destino}
                  onChange={(e) => setFormData(prev => ({ ...prev, destino: e.target.value }))}
                  required
                >
                  <option value="">Seleccione...</option>
                  {destinos.map(destino => (
                    <option key={destino} value={destino}>{destino}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <label>Cama Destino:</label>
                <input
                  type="text"
                  value={formData.cama_destino}
                  onChange={(e) => setFormData(prev => ({ ...prev, cama_destino: e.target.value }))}
                  placeholder="Ej: MQ1-15, UCI-8"
                />
              </div>
              <div className="form-row">
                <label>Paciente:</label>
                <input
                  type="text"
                  value={formData.paciente_nombre}
                  onChange={(e) => setFormData(prev => ({ ...prev, paciente_nombre: e.target.value }))}
                  placeholder="Nombre del paciente"
                />
              </div>
              <div className="form-row">
                <label>RUT:</label>
                <input
                  type="text"
                  value={formData.paciente_rut}
                  onChange={(e) => setFormData(prev => ({ ...prev, paciente_rut: e.target.value }))}
                  placeholder="RUT del paciente"
                />
              </div>
              <div className="form-row">
                <label>Diagnóstico:</label>
                <input
                  type="text"
                  value={formData.diagnostico}
                  onChange={(e) => setFormData(prev => ({ ...prev, diagnostico: e.target.value }))}
                  placeholder="Diagnóstico del paciente"
                />
              </div>
              <div className="form-row">
                <label>Observaciones:</label>
                <textarea
                  value={formData.observaciones}
                  onChange={(e) => setFormData(prev => ({ ...prev, observaciones: e.target.value }))}
                  rows="3"
                  placeholder="Observaciones adicionales"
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

      {/* Modal para Traslados Internos */}
      {showModalInternos && (
        <div className="modal-overlay" onClick={() => { setShowModalInternos(false); setEditingInterno(null); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <h3>{editingInterno ? 'Editar Traslado Interno' : 'Nuevo Traslado Interno'}</h3>
            <form onSubmit={handleSubmitInternos}>
              <div className="form-row">
                <label>Traslado:</label>
                <input
                  type="text"
                  value={formDataInternos.traslado}
                  onChange={(e) => setFormDataInternos(prev => ({ ...prev, traslado: e.target.value }))}
                  placeholder="Ej: PABELLON, UEA DANIELA"
                  required
                />
              </div>
              <div className="form-row">
                <label>Cama:</label>
                <input
                  type="text"
                  value={formDataInternos.cama}
                  onChange={(e) => setFormDataInternos(prev => ({ ...prev, cama: e.target.value }))}
                  placeholder="Ej: CMA 156, MATER 41"
                  required
                />
              </div>
              <div className="form-row">
                <label>Paciente:</label>
                <input
                  type="text"
                  value={formDataInternos.paciente_nombre}
                  onChange={(e) => setFormDataInternos(prev => ({ ...prev, paciente_nombre: e.target.value }))}
                  placeholder="Nombre del paciente"
                />
              </div>
              <div className="form-row">
                <label>RUT:</label>
                <input
                  type="text"
                  value={formDataInternos.paciente_rut}
                  onChange={(e) => setFormDataInternos(prev => ({ ...prev, paciente_rut: e.target.value }))}
                  placeholder="RUT del paciente"
                />
              </div>
              <div className="form-row">
                <label>Observaciones:</label>
                <textarea
                  value={formDataInternos.observaciones}
                  onChange={(e) => setFormDataInternos(prev => ({ ...prev, observaciones: e.target.value }))}
                  rows="3"
                  placeholder="Observaciones adicionales"
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Guardar</button>
                <button type="button" onClick={() => { setShowModalInternos(false); setEditingInterno(null); }} className="btn-secondary">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal para Pediatría */}
      {showModalPediatria && (
        <div className="modal-overlay" onClick={() => { setShowModalPediatria(false); setEditingPediatria(null); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <h3>{editingPediatria ? 'Editar Traslado de Pediatría' : 'Nuevo Traslado de Pediatría'}</h3>
            <form onSubmit={handleSubmitPediatria}>
              <div className="form-row">
                <label>Camilla UEI:</label>
                <input
                  type="text"
                  value={formDataPediatria.camilla_uei}
                  onChange={(e) => setFormDataPediatria(prev => ({ ...prev, camilla_uei: e.target.value }))}
                  placeholder="Ej: CAMILLA 1, CAMILLA 2"
                  required
                />
              </div>
              <div className="form-row">
                <label>Servicio PED:</label>
                <input
                  type="text"
                  value={formDataPediatria.servicio_ped}
                  onChange={(e) => setFormDataPediatria(prev => ({ ...prev, servicio_ped: e.target.value }))}
                  placeholder="Ej: PED 10, PED 15"
                  required
                />
              </div>
              <div className="form-row">
                <label>Paciente:</label>
                <input
                  type="text"
                  value={formDataPediatria.paciente_nombre}
                  onChange={(e) => setFormDataPediatria(prev => ({ ...prev, paciente_nombre: e.target.value }))}
                  placeholder="Nombre del paciente"
                />
              </div>
              <div className="form-row">
                <label>RUT:</label>
                <input
                  type="text"
                  value={formDataPediatria.paciente_rut}
                  onChange={(e) => setFormDataPediatria(prev => ({ ...prev, paciente_rut: e.target.value }))}
                  placeholder="RUT del paciente"
                />
              </div>
              <div className="form-row">
                <label>Edad:</label>
                <input
                  type="text"
                  value={formDataPediatria.edad}
                  onChange={(e) => setFormDataPediatria(prev => ({ ...prev, edad: e.target.value }))}
                  placeholder="Edad del paciente"
                />
              </div>
              <div className="form-row">
                <label>Diagnóstico:</label>
                <input
                  type="text"
                  value={formDataPediatria.diagnostico}
                  onChange={(e) => setFormDataPediatria(prev => ({ ...prev, diagnostico: e.target.value }))}
                  placeholder="Diagnóstico del paciente"
                />
              </div>
              <div className="form-row">
                <label>Observaciones:</label>
                <textarea
                  value={formDataPediatria.observaciones}
                  onChange={(e) => setFormDataPediatria(prev => ({ ...prev, observaciones: e.target.value }))}
                  rows="3"
                  placeholder="Observaciones adicionales"
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary">Guardar</button>
                <button type="button" onClick={() => { setShowModalPediatria(false); setEditingPediatria(null); }} className="btn-secondary">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Traslados;
