import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import { FaExchangeAlt } from 'react-icons/fa';
import './ModalStyles.css';

const Evolucion = () => {
  const [evoluciones, setEvoluciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState({ tabla: '', registro_id: '' });
  const [showModalEntrega, setShowModalEntrega] = useState(false);
  const [entregando, setEntregando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState(null);

  useEffect(() => {
    loadEvoluciones();
  }, []);

  const loadEvoluciones = async () => {
    try {
      const response = await api.get('/api/evolucion?limit=100');
      setEvoluciones(response.data.data || []);
    } catch (error) {
      console.error('Error al cargar evolución:', error);
    } finally {
      setLoading(false);
    }
  };

  const buscarEvolucion = async () => {
    if (!filtro.tabla || !filtro.registro_id) {
      alert('Por favor complete ambos campos');
      return;
    }

    try {
      const response = await api.get(`/api/evolucion/${filtro.tabla}/${filtro.registro_id}`);
      setEvoluciones(response.data.data || []);
    } catch (error) {
      console.error('Error al buscar evolución:', error);
      alert('Error al buscar evolución');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('es-ES');
  };

  const handleConfirmarEntrega = async () => {
    setEntregando(true);
    try {
      const response = await api.post('/api/entregar-turno', {}, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const contentDisposition = response.headers['content-disposition'];
      const filename = contentDisposition
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '').trim() || `entrega_turno_${new Date().toISOString().slice(0, 10)}.xlsx`
        : `entrega_turno_${new Date().toISOString().slice(0, 10)}.xlsx`;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      setShowModalEntrega(false);
      setMensajeExito('Turno entregado correctamente. La información se guardó en el historial y se descargó el Excel. Los datos del día se han borrado para que el siguiente turno pueda cargar su información.');
      setTimeout(() => setMensajeExito(null), 8000);
    } catch (error) {
      console.error('Error al entregar turno:', error);
      let msg = 'Error al entregar turno';
      if (error.response?.data) {
        if (typeof error.response.data === 'object' && error.response.data.message) {
          msg = error.response.data.message;
        } else if (error.response.data instanceof Blob) {
          try {
            const text = await error.response.data.text();
            const json = JSON.parse(text);
            msg = json.message || msg;
          } catch (_) {}
        }
      } else if (error.message) msg = error.message;
      alert(msg);
    } finally {
      setEntregando(false);
    }
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div className="modal-container">
      <div className="modal-content large">
        <h2>EVOLUCIÓN / HISTORIAL DE CAMBIOS</h2>

        <div style={{ marginBottom: '2rem', padding: '1rem', background: '#f8f9fa', borderRadius: '5px' }}>
          <h3>Buscar Evolución Específica</h3>
          <div className="form-row">
            <label>Tabla:</label>
            <input
              type="text"
              value={filtro.tabla}
              onChange={(e) => setFiltro(prev => ({ ...prev, tabla: e.target.value }))}
              placeholder="Ej: entregas_camas"
            />
          </div>
          <div className="form-row">
            <label>ID Registro:</label>
            <input
              type="number"
              value={filtro.registro_id}
              onChange={(e) => setFiltro(prev => ({ ...prev, registro_id: e.target.value }))}
              placeholder="Ej: 1"
            />
          </div>
          <button onClick={buscarEvolucion} className="btn-primary" style={{ marginTop: '1rem' }}>
            Buscar
          </button>
          <button onClick={loadEvoluciones} className="btn-secondary" style={{ marginTop: '1rem', marginLeft: '1rem' }}>
            Ver Todas
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Fecha/Hora</th>
                <th>Tabla</th>
                <th>ID Registro</th>
                <th>Acción</th>
                <th>Usuario</th>
                <th>Detalles</th>
              </tr>
            </thead>
            <tbody>
              {evoluciones.map(evol => (
                <tr key={evol.id}>
                  <td>{formatDate(evol.created_at)}</td>
                  <td>{evol.tabla}</td>
                  <td>{evol.registro_id}</td>
                  <td>
                    <span style={{
                      padding: '0.25rem 0.5rem',
                      borderRadius: '3px',
                      background: evol.accion === 'CREATE' ? '#27ae60' : evol.accion === 'UPDATE' ? '#3498db' : '#e74c3c',
                      color: 'white',
                      fontSize: '0.85rem'
                    }}>
                      {evol.accion}
                    </span>
                  </td>
                  <td>{evol.usuario_nombre || evol.username}</td>
                  <td>
                    <details>
                      <summary style={{ cursor: 'pointer', color: '#3498db' }}>Ver cambios</summary>
                      <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: '#f8f9fa', borderRadius: '3px' }}>
                        {evol.datos_anteriores && (
                          <div style={{ marginBottom: '0.5rem' }}>
                            <strong>Datos Anteriores:</strong>
                            <pre style={{ fontSize: '0.85rem', overflow: 'auto' }}>
                              {JSON.stringify(evol.datos_anteriores, null, 2)}
                            </pre>
                          </div>
                        )}
                        {evol.datos_nuevos && (
                          <div>
                            <strong>Datos Nuevos:</strong>
                            <pre style={{ fontSize: '0.85rem', overflow: 'auto' }}>
                              {JSON.stringify(evol.datos_nuevos, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    </details>
                  </td>
                </tr>
              ))}
              {evoluciones.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center' }}>No hay registros de evolución</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="entrega-turno-section">
          <h3>Entrega de turno</h3>
          <p>Al entregar el turno se guardará la información del día en el historial (PgAdmin), se descargará un Excel y se borrarán los datos del día para que el siguiente turno pueda cargar su información.</p>
          <button
            type="button"
            className="btn-primary btn-entregar-turno"
            onClick={() => setShowModalEntrega(true)}
          >
            <FaExchangeAlt /> Entregar turno
          </button>
        </div>

        {mensajeExito && (
          <div className="mensaje-exito-entrega" role="alert">
            {mensajeExito}
          </div>
        )}

        {showModalEntrega && (
          <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && !entregando && setShowModalEntrega(false)}>
            <div className="modal-confirmacion-entrega">
              <h3>¿Está seguro de entregar turno?</h3>
              <p>Se guardará la información en el historial, se descargará el Excel y se borrarán los datos del día.</p>
              <div className="modal-confirmacion-botones">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => !entregando && setShowModalEntrega(false)}
                  disabled={entregando}
                >
                  No
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleConfirmarEntrega}
                  disabled={entregando}
                >
                  {entregando ? 'Entregando...' : 'Sí'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Evolucion;



