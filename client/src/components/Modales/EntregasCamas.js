import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import SearchBar from '../Common/SearchBar';
import StatsCard from '../Common/StatsCard';
import Notification from '../Common/Notification';
import { FaBed, FaAmbulance, FaUserInjured, FaExclamationTriangle } from 'react-icons/fa';
import './ModalStyles.css';

const EntregasCamas = () => {
  const [data, setData] = useState({
    uea: 0, uei: 0, uci: 0, uti: 0,
    uea_cma: 0, uea_mater_gine: 0, egreso_cma_mater_ped: 0,
    rescates_lu_ugcc: 0, rescates_red_hd: 0,
    traslados_desde_uea: 0, traslados_red_desde_serv: 0,
    traslados_hd_desde_ue: 0, traslado_hd_desde_serv: 0,
    fallecidos: 0, altas_desde_urgencia: 0,
    traslados_ugcc: 0, pacientes_fugados: 0,
    pacientes_entregados_urgencia: 0
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showFallecidosModal, setShowFallecidosModal] = useState(false);
  const [showFugasModal, setShowFugasModal] = useState(false);
  const [recordId, setRecordId] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const response = await api.get('/api/entregas/hoy');
      if (response.data.success && response.data.data) {
        const loadedData = response.data.data;
        // Asegurar que todos los campos tengan valores numéricos, no undefined
        setData({
          uea: loadedData.uea || 0,
          uei: loadedData.uei || 0,
          uci: loadedData.uci || 0,
          uti: loadedData.uti || 0,
          uea_cma: loadedData.uea_cma || 0,
          uea_mater_gine: loadedData.uea_mater_gine || 0,
          egreso_cma_mater_ped: loadedData.egreso_cma_mater_ped || 0,
          rescates_lu_ugcc: loadedData.rescates_lu_ugcc || 0,
          rescates_red_hd: loadedData.rescates_red_hd || 0,
          traslados_desde_uea: loadedData.traslados_desde_uea || 0,
          traslados_red_desde_serv: loadedData.traslados_red_desde_serv || 0,
          traslados_hd_desde_ue: loadedData.traslados_hd_desde_ue || 0,
          traslado_hd_desde_serv: loadedData.traslado_hd_desde_serv || 0,
          fallecidos: loadedData.fallecidos || 0,
          altas_desde_urgencia: loadedData.altas_desde_urgencia || 0,
          traslados_ugcc: loadedData.traslados_ugcc || 0,
          pacientes_fugados: loadedData.pacientes_fugados || 0,
          pacientes_entregados_urgencia: loadedData.pacientes_entregados_urgencia || 0
        });
        setRecordId(loadedData.id);
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    return data.uea + data.uei + data.uci + data.uti + 
           data.uea_cma + data.uea_mater_gine + data.egreso_cma_mater_ped +
           data.rescates_lu_ugcc + data.rescates_red_hd;
  };

  const calculateTotalResultados = () => {
    return data.traslados_desde_uea + data.traslados_red_desde_serv +
           data.traslados_hd_desde_ue + data.traslado_hd_desde_serv +
           data.fallecidos + data.altas_desde_urgencia + 
           data.traslados_ugcc + data.pacientes_fugados +
           data.pacientes_entregados_urgencia;
  };

  const handleChange = (field, value) => {
    const numValue = parseInt(value) || 0;
    setData(prev => ({ ...prev, [field]: numValue }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (recordId) {
        await api.put(`/api/entregas/${recordId}`, {
          ...data,
          total_camas_entregadas: calculateTotal()
        });
      } else {
        const response = await api.post('/api/entregas', {
          ...data,
          total_camas_entregadas: calculateTotal()
        });
        setRecordId(response.data.data.id);
      }
      setNotification({ message: 'Datos guardados correctamente', type: 'success' });
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al guardar los datos');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="modal-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Cargando datos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-container entregas-full-page">
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
      <div className="modal-content entregas-content-full">
        <div className="modal-header-entregas">
          <h2>ENTREGAS DE CAMAS H. QUILPUE</h2>
          <p className="modal-subtitle">Sistema de Gestión de Entregas</p>
        </div>
        
        {/* Estadísticas rápidas */}
        <div className="stats-grid-entregas">
          <StatsCard
            title="Total Entregadas"
            value={calculateTotal()}
            icon={<FaBed />}
            color="#3498db"
          />
          <StatsCard
            title="Pacientes Entregados Urgencia"
            value={data.pacientes_entregados_urgencia}
            icon={<FaUserInjured />}
            color="#9b59b6"
            editable={true}
            onValueChange={(newValue) => handleChange('pacientes_entregados_urgencia', newValue)}
          />
          <StatsCard
            title="Fallecidos"
            value={data.fallecidos}
            icon={<FaUserInjured />}
            color="#e74c3c"
          />
          <StatsCard
            title="Fugados"
            value={data.pacientes_fugados}
            icon={<FaExclamationTriangle />}
            color="#f39c12"
          />
          <StatsCard
            title="Traslados"
            value={data.traslados_desde_uea + data.traslados_red_desde_serv}
            icon={<FaAmbulance />}
            color="#27ae60"
          />
        </div>
        
        <div className="entregas-grid-full">
          <div className="entregas-section entregas-left">
            <h3 className="section-title-entregas">
              <FaBed className="section-icon" />
              Entregas de Camas
            </h3>
            <div className="form-row">
              <label>UEA:</label>
              <input
                type="number"
                value={data.uea}
                onChange={(e) => handleChange('uea', e.target.value)}
                className="green-input"
              />
            </div>
            <div className="form-row">
              <label>UEI:</label>
              <input
                type="number"
                value={data.uei}
                onChange={(e) => handleChange('uei', e.target.value)}
                className="green-input"
              />
            </div>
            <div className="form-row">
              <label>UCI:</label>
              <input
                type="number"
                value={data.uci}
                onChange={(e) => handleChange('uci', e.target.value)}
                className="green-input"
              />
            </div>
            <div className="form-row">
              <label>UTI:</label>
              <input
                type="number"
                value={data.uti}
                onChange={(e) => handleChange('uti', e.target.value)}
                className="green-input"
              />
            </div>
            <div className="form-row">
              <label>UEA/CMA:</label>
              <input
                type="number"
                value={data.uea_cma}
                onChange={(e) => handleChange('uea_cma', e.target.value)}
                className="green-input"
              />
            </div>
            <div className="form-row">
              <label>UEA A MATERNIDAD/GINE:</label>
              <input
                type="number"
                value={data.uea_mater_gine}
                onChange={(e) => handleChange('uea_mater_gine', e.target.value)}
                className="green-input"
              />
            </div>
            <div className="form-row">
              <label>EGRESO CMA/MATER/PED:</label>
              <input
                type="number"
                value={data.egreso_cma_mater_ped}
                onChange={(e) => handleChange('egreso_cma_mater_ped', e.target.value)}
                className="green-input"
              />
            </div>
            <div className="form-row">
              <label>RESCATES LU/UGCC:</label>
              <input
                type="number"
                value={data.rescates_lu_ugcc}
                onChange={(e) => handleChange('rescates_lu_ugcc', e.target.value)}
                className="green-input"
              />
            </div>
            <div className="form-row">
              <label>RESCATES DE LA RED/HD:</label>
              <input
                type="number"
                value={data.rescates_red_hd}
                onChange={(e) => handleChange('rescates_red_hd', e.target.value)}
                className="green-input"
              />
            </div>
            <div className="form-row total-row">
              <label>TOTAL CAMAS ENTREGADAS:</label>
              <input
                type="number"
                value={calculateTotal()}
                readOnly
                className="total-input"
              />
            </div>
          </div>

          <div className="entregas-section entregas-right">
            <h3 className="section-title-entregas">
              <FaAmbulance className="section-icon" />
              Resultados y Traslados
            </h3>
            <div className="form-row">
              <label>TRASLADOS DESDE UEA:</label>
              <input
                type="number"
                value={data.traslados_desde_uea}
                onChange={(e) => handleChange('traslados_desde_uea', e.target.value)}
              />
            </div>
            <div className="form-row">
              <label>TRASLADOS A LA RED DESDE SERV:</label>
              <input
                type="number"
                value={data.traslados_red_desde_serv}
                onChange={(e) => handleChange('traslados_red_desde_serv', e.target.value)}
              />
            </div>
            <div className="form-row">
              <label>TRASLADOS A HD desde UE:</label>
              <input
                type="number"
                value={data.traslados_hd_desde_ue}
                onChange={(e) => handleChange('traslados_hd_desde_ue', e.target.value)}
              />
            </div>
            <div className="form-row">
              <label>TRASLADO A HD desde Servicios:</label>
              <input
                type="number"
                value={data.traslado_hd_desde_serv}
                onChange={(e) => handleChange('traslado_hd_desde_serv', e.target.value)}
              />
            </div>
            <div className="form-row">
              <label>FALLECIDOS:</label>
              <input
                type="number"
                value={data.fallecidos}
                onChange={(e) => handleChange('fallecidos', e.target.value)}
                onClick={() => setShowFallecidosModal(true)}
                style={{ cursor: 'pointer' }}
              />
            </div>
            <div className="form-row">
              <label>ALTAS DESDE URGENCIA:</label>
              <input
                type="number"
                value={data.altas_desde_urgencia}
                onChange={(e) => handleChange('altas_desde_urgencia', e.target.value)}
              />
            </div>
            <div className="form-row">
              <label>TRASLADOS UGCC:</label>
              <input
                type="number"
                value={data.traslados_ugcc}
                onChange={(e) => handleChange('traslados_ugcc', e.target.value)}
              />
            </div>
            <div className="form-row">
              <label>PACIENTES FUGADOS:</label>
              <input
                type="number"
                value={data.pacientes_fugados}
                onChange={(e) => handleChange('pacientes_fugados', e.target.value)}
                onClick={() => setShowFugasModal(true)}
                style={{ cursor: 'pointer' }}
              />
            </div>
            <div className="form-row total-row">
              <label>TOTAL RESULTADOS Y TRASLADOS:</label>
              <input
                type="number"
                value={calculateTotalResultados()}
                readOnly
                className="total-input"
              />
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>

      {showFallecidosModal && (
        <FallecidosModal
          onClose={() => setShowFallecidosModal(false)}
          value={data.fallecidos}
          onChange={(val) => handleChange('fallecidos', val)}
        />
      )}

      {showFugasModal && (
        <FugasModal
          onClose={() => setShowFugasModal(false)}
          value={data.pacientes_fugados}
          onChange={(val) => handleChange('pacientes_fugados', val)}
        />
      )}
    </div>
  );
};

const FallecidosModal = ({ onClose, value, onChange }) => {
  const [count, setCount] = useState(value);

  const handleSave = () => {
    onChange(count);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>Fallecidos</h3>
        <input
          type="number"
          value={count}
          onChange={(e) => setCount(parseInt(e.target.value) || 0)}
        />
        <div className="modal-actions">
          <button onClick={handleSave} className="btn-primary">Guardar</button>
          <button onClick={onClose} className="btn-secondary">Cancelar</button>
        </div>
      </div>
    </div>
  );
};

const FugasModal = ({ onClose, value, onChange }) => {
  const [count, setCount] = useState(value);

  const handleSave = () => {
    onChange(count);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>Pacientes Fugados</h3>
        <input
          type="number"
          value={count}
          onChange={(e) => setCount(parseInt(e.target.value) || 0)}
        />
        <div className="modal-actions">
          <button onClick={handleSave} className="btn-primary">Guardar</button>
          <button onClick={onClose} className="btn-secondary">Cancelar</button>
        </div>
      </div>
    </div>
  );
};

export default EntregasCamas;


