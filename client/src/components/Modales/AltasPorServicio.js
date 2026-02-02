import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import Notification from '../Common/Notification';
import StatsCard from '../Common/StatsCard';
import { FaHospital, FaUserMd, FaBaby, FaCalculator, FaPlus, FaTrash, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import './ModalStyles.css';

const AltasPorServicio = () => {
  const [altasServicio, setAltasServicio] = useState({
    mq1: 0, mq2: 0, mq3: 0, ce_150_157: 0,
    gine_41_48: 0, uti_uci: 0, pediatria: 0
  });
  const [altasUEA, setAltasUEA] = useState({
    uea: 0, cma_m1_m6: 0, maternidad: 0
  });
  const [totalEgresos, setTotalEgresos] = useState({
    medicina: 0, quirurgico: 0, urologia: 0,
    traumatologia: 0, mater_gine: 0, total: 0
  });
  const [camasPorServicio, setCamasPorServicio] = useState({
    mq1: [],
    mq2: [],
    mq3: [],
    ce_150_157: [],
    gine_41_48: [],
    uti_uci: [],
    pediatria: [],
    uea: [],
    cma_m1_m6: [],
    maternidad: []
  });
  const [serviciosExpandidos, setServiciosExpandidos] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ids, setIds] = useState({});
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [servicio, uea, egresos] = await Promise.all([
        api.get('/api/altas/por-servicio/hoy'),
        api.get('/api/altas/uea-cma-maternidad/hoy'),
        api.get('/api/altas/total-egresos/hoy')
      ]);

      if (servicio.data.success && servicio.data.data) {
        const data = servicio.data.data;
        const cleanData = {
          mq1: typeof data.mq1 === 'number' ? data.mq1 : parseInt(data.mq1) || 0,
          mq2: typeof data.mq2 === 'number' ? data.mq2 : parseInt(data.mq2) || 0,
          mq3: typeof data.mq3 === 'number' ? data.mq3 : parseInt(data.mq3) || 0,
          ce_150_157: typeof data.ce_150_157 === 'number' ? data.ce_150_157 : parseInt(data.ce_150_157) || 0,
          gine_41_48: typeof data.gine_41_48 === 'number' ? data.gine_41_48 : parseInt(data.gine_41_48) || 0,
          uti_uci: typeof data.uti_uci === 'number' ? data.uti_uci : parseInt(data.uti_uci) || 0,
          pediatria: typeof data.pediatria === 'number' ? data.pediatria : parseInt(data.pediatria) || 0
        };
        setAltasServicio(cleanData);
        setIds(prev => ({ ...prev, servicio: data.id }));
      }
      if (uea.data.success && uea.data.data) {
        const data = uea.data.data;
        const cleanData = {
          uea: typeof data.uea === 'number' ? data.uea : parseInt(data.uea) || 0,
          cma_m1_m6: typeof data.cma_m1_m6 === 'number' ? data.cma_m1_m6 : parseInt(data.cma_m1_m6) || 0,
          maternidad: typeof data.maternidad === 'number' ? data.maternidad : parseInt(data.maternidad) || 0
        };
        setAltasUEA(cleanData);
        setIds(prev => ({ ...prev, uea: data.id }));
      }
      if (egresos.data.success && egresos.data.data) {
        const data = egresos.data.data;
        const cleanData = {
          medicina: typeof data.medicina === 'number' ? data.medicina : parseInt(data.medicina) || 0,
          quirurgico: typeof data.quirurgico === 'number' ? data.quirurgico : parseInt(data.quirurgico) || 0,
          urologia: typeof data.urologia === 'number' ? data.urologia : parseInt(data.urologia) || 0,
          traumatologia: typeof data.traumatologia === 'number' ? data.traumatologia : parseInt(data.traumatologia) || 0,
          mater_gine: typeof data.mater_gine === 'number' ? data.mater_gine : parseInt(data.mater_gine) || 0,
          total: typeof data.total === 'number' ? data.total : parseInt(data.total) || 0
        };
        setTotalEgresos(cleanData);
        setIds(prev => ({ ...prev, egresos: data.id }));
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const promises = [];

      if (ids.servicio) {
        promises.push(api.put(`/api/altas/por-servicio/${ids.servicio}`, altasServicio));
      }

      if (ids.uea) {
        promises.push(api.put(`/api/altas/uea-cma-maternidad/${ids.uea}`, altasUEA));
      }

      if (ids.egresos) {
        promises.push(api.put(`/api/altas/total-egresos/${ids.egresos}`, totalEgresos));
      }

      await Promise.all(promises);
      setNotification({ message: 'Datos guardados correctamente', type: 'success' });
    } catch (error) {
      console.error('Error al guardar:', error);
      setNotification({ message: 'Error al guardar los datos', type: 'error' });
    } finally {
      setSaving(false);
    }
  };


  const addCama = (servicio) => {
    setCamasPorServicio(prev => ({
      ...prev,
      [servicio]: [...prev[servicio], {
        id: Date.now(),
        numero_cama: '',
        tipo_alta: 'alta', // ALTA, ALTA HD, TRASLADO
        especialidad_egreso: 'medicina' // medicina, quirurgico, urologia, traumatologia, mater_gine
      }]
    }));
  };

  const removeCama = (servicio, id) => {
    setCamasPorServicio(prev => ({
      ...prev,
      [servicio]: prev[servicio].filter(cama => cama.id !== id)
    }));
  };

  const updateCama = (servicio, id, field, value) => {
    setCamasPorServicio(prev => ({
      ...prev,
      [servicio]: prev[servicio].map(cama => 
        cama.id === id ? { ...cama, [field]: value } : cama
      )
    }));
  };

  const calcularTotalPorServicio = (servicio) => {
    return camasPorServicio[servicio].length;
  };

  const calculateTotalDotacion = () => {
    const total = Object.values(altasServicio).reduce((sum, val) => {
      const num = typeof val === 'number' ? val : parseInt(val) || 0;
      return sum + num;
    }, 0);
    // También sumar las camas detalladas
    const totalCamas = Object.values(camasPorServicio).reduce((sum, camas) => {
      return sum + camas.length;
    }, 0);
    return total + totalCamas;
  };

  const calculateTotalUEA = () => {
    const total = Object.values(altasUEA).reduce((sum, val) => {
      const num = typeof val === 'number' ? val : parseInt(val) || 0;
      return sum + num;
    }, 0);
    // También sumar las camas detalladas de UEA, CMA y Maternidad
    const totalCamas = calcularTotalPorServicio('uea') + 
                       calcularTotalPorServicio('cma_m1_m6') + 
                       calcularTotalPorServicio('maternidad');
    return total + totalCamas;
  };

  // Calcular egresos automáticamente desde las camas
  const calcularEgresosDesdeCamas = () => {
    const egresos = {
      medicina: 0,
      quirurgico: 0,
      urologia: 0,
      traumatologia: 0,
      mater_gine: 0
    };

    // Recorrer todas las camas de todos los servicios
    Object.values(camasPorServicio).forEach(camas => {
      camas.forEach(cama => {
        if (cama.especialidad_egreso && cama.tipo_alta) {
          // Solo contar si tiene tipo de alta y especialidad definidos
          if (egresos.hasOwnProperty(cama.especialidad_egreso)) {
            egresos[cama.especialidad_egreso]++;
          }
        }
      });
    });

    return egresos;
  };

  // Obtener totales de egresos (manuales + automáticos desde camas)
  const getTotalEgresosCalculado = () => {
    const egresosCamas = calcularEgresosDesdeCamas();
    return {
      medicina: (typeof totalEgresos.medicina === 'number' ? totalEgresos.medicina : parseInt(totalEgresos.medicina) || 0) + egresosCamas.medicina,
      quirurgico: (typeof totalEgresos.quirurgico === 'number' ? totalEgresos.quirurgico : parseInt(totalEgresos.quirurgico) || 0) + egresosCamas.quirurgico,
      urologia: (typeof totalEgresos.urologia === 'number' ? totalEgresos.urologia : parseInt(totalEgresos.urologia) || 0) + egresosCamas.urologia,
      traumatologia: (typeof totalEgresos.traumatologia === 'number' ? totalEgresos.traumatologia : parseInt(totalEgresos.traumatologia) || 0) + egresosCamas.traumatologia,
      mater_gine: (typeof totalEgresos.mater_gine === 'number' ? totalEgresos.mater_gine : parseInt(totalEgresos.mater_gine) || 0) + egresosCamas.mater_gine
    };
  };

  const calculateTotalEgresos = () => {
    const egresos = getTotalEgresosCalculado();
    return egresos.medicina + egresos.quirurgico + egresos.urologia + egresos.traumatologia + egresos.mater_gine;
  };

  const toggleServicio = (servicioKey) => {
    setServiciosExpandidos(prev => ({
      ...prev,
      [servicioKey]: !prev[servicioKey]
    }));
  };

  const renderServicioCamas = (servicioKey, servicioLabel) => {
    const isExpanded = serviciosExpandidos[servicioKey];
    const totalCamas = calcularTotalPorServicio(servicioKey);
    
    return (
      <div className={`servicio-camas-container ${isExpanded ? 'expanded' : ''}`}>
        <div 
          className="servicio-header-row servicio-clickable"
          onClick={() => toggleServicio(servicioKey)}
        >
          <label>{servicioLabel}:</label>
          <div className="servicio-actions">
            <span className="camas-count">{totalCamas} camas</span>
            {isExpanded ? (
              <FaChevronUp className="chevron-icon" />
            ) : (
              <FaChevronDown className="chevron-icon" />
            )}
            <button 
              onClick={(e) => {
                e.stopPropagation();
                addCama(servicioKey);
                if (!isExpanded) {
                  setServiciosExpandidos(prev => ({ ...prev, [servicioKey]: true }));
                }
              }} 
              className="btn-add-cama" 
              title="Agregar cama"
            >
              <FaPlus /> Agregar
            </button>
          </div>
        </div>
        {isExpanded && (
          <div className="camas-list-container">
            {totalCamas === 0 ? (
              <div className="empty-camas-message">
                No hay camas registradas. Haz clic en "Agregar" para comenzar.
              </div>
            ) : (
              camasPorServicio[servicioKey].map(cama => (
                <div key={cama.id} className="cama-row">
                  <input
                    type="text"
                    value={cama.numero_cama || ''}
                    onChange={(e) => updateCama(servicioKey, cama.id, 'numero_cama', e.target.value)}
                    placeholder="Número de cama"
                    className="input-cama-numero"
                  />
                  <select
                    value={cama.tipo_alta || 'alta'}
                    onChange={(e) => updateCama(servicioKey, cama.id, 'tipo_alta', e.target.value)}
                    className="select-tipo-alta"
                  >
                    <option value="alta">ALTA</option>
                    <option value="alta_hd">ALTA HD</option>
                    <option value="traslado">TRASLADO</option>
                  </select>
                  <select
                    value={cama.especialidad_egreso || 'medicina'}
                    onChange={(e) => updateCama(servicioKey, cama.id, 'especialidad_egreso', e.target.value)}
                    className="select-especialidad-egreso"
                  >
                    <option value="medicina">Medicina</option>
                    <option value="quirurgico">Quirúrgico</option>
                    <option value="urologia">Urología</option>
                    <option value="traumatologia">Traumatología</option>
                    <option value="mater_gine">Mater/Gine</option>
                  </select>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      removeCama(servicioKey, cama.id);
                    }} 
                    className="btn-delete-cama" 
                    title="Eliminar"
                  >
                    <FaTrash />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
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
    <div className="modal-container altas-container altas-full-width">
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
      <div className="modal-content altas-content-full-width">
        <div className="modal-header-altas">
          <h2>ALTAS POR SERVICIO</h2>
          <p className="modal-subtitle">Hospital de Quilpué - Gestión de Altas</p>
        </div>

        {/* Estadísticas rápidas */}
        <div className="stats-grid-altas-full">
          <StatsCard
            title="Total Dotación"
            value={calculateTotalDotacion()}
            icon={<FaHospital />}
            color="#3498db"
          />
          <StatsCard
            title="Total UEA/CMA/Maternidad"
            value={calculateTotalUEA()}
            icon={<FaBaby />}
            color="#9b59b6"
          />
          <StatsCard
            title="Total Egresos"
            value={calculateTotalEgresos()}
            icon={<FaCalculator />}
            color="#27ae60"
          />
          <StatsCard
            title="Total General"
            value={calculateTotalDotacion() + calculateTotalUEA() + calculateTotalEgresos()}
            icon={<FaUserMd />}
            color="#e74c3c"
          />
        </div>

        <div className="altas-grid-full-width">
          <div className="altas-section altas-section-dotacion">
            <h3 className="section-title">
              <FaHospital className="section-icon" />
              Altas por Servicio (Dotación)
            </h3>
            <div className="section-subtotal">
              Subtotal: <strong>{calcularTotalPorServicio('mq1') + calcularTotalPorServicio('mq2') + calcularTotalPorServicio('mq3') + calcularTotalPorServicio('ce_150_157') + calcularTotalPorServicio('gine_41_48') + calcularTotalPorServicio('uti_uci') + calcularTotalPorServicio('pediatria')}</strong>
            </div>
            {renderServicioCamas('mq1', 'MQ1')}
            {renderServicioCamas('mq2', 'MQ2')}
            {renderServicioCamas('mq3', 'MQ3')}
            {renderServicioCamas('ce_150_157', 'CE (150-157)')}
            {renderServicioCamas('gine_41_48', 'GINE (41-48)')}
            {renderServicioCamas('uti_uci', 'UTI/UCI')}
            {renderServicioCamas('pediatria', 'PEDIATRIA')}
          </div>

          <div className="altas-section altas-section-uea">
            <h3 className="section-title">
              <FaBaby className="section-icon" />
              UEA / CMA / MATERNIDAD
            </h3>
            <div className="section-subtotal">
              Subtotal: <strong>{calcularTotalPorServicio('uea') + calcularTotalPorServicio('cma_m1_m6') + calcularTotalPorServicio('maternidad')}</strong>
            </div>
            {renderServicioCamas('uea', 'UEA')}
            {renderServicioCamas('cma_m1_m6', 'CMA (M1-M6)')}
            {renderServicioCamas('maternidad', 'MATERNIDAD')}
          </div>

          <div className="altas-section altas-section-egresos">
            <h3 className="section-title">
              <FaCalculator className="section-icon" />
              TOTAL DE EGRESOS
            </h3>
            <div className="form-row">
              <label>Medicina:</label>
              <input
                type="number"
                value={getTotalEgresosCalculado().medicina}
                readOnly
                className="total-input-readonly"
                title="Calculado automáticamente desde las camas agregadas"
              />
            </div>
            <div className="form-row">
              <label>Quirúrgico:</label>
              <input
                type="number"
                value={getTotalEgresosCalculado().quirurgico}
                readOnly
                className="total-input-readonly"
                title="Calculado automáticamente desde las camas agregadas"
              />
            </div>
            <div className="form-row">
              <label>Urología:</label>
              <input
                type="number"
                value={getTotalEgresosCalculado().urologia}
                readOnly
                className="total-input-readonly"
                title="Calculado automáticamente desde las camas agregadas"
              />
            </div>
            <div className="form-row">
              <label>Traumatología:</label>
              <input
                type="number"
                value={getTotalEgresosCalculado().traumatologia}
                readOnly
                className="total-input-readonly"
                title="Calculado automáticamente desde las camas agregadas"
              />
            </div>
            <div className="form-row">
              <label>Mater/Gine:</label>
              <input
                type="number"
                value={getTotalEgresosCalculado().mater_gine}
                readOnly
                className="total-input-readonly"
                title="Calculado automáticamente desde las camas agregadas"
              />
            </div>
            <div className="form-row total-row">
              <label>
                <FaCalculator style={{ marginRight: '0.5rem' }} />
                TOTAL:
              </label>
              <input
                type="number"
                value={calculateTotalEgresos()}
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
    </div>
  );
};

export default AltasPorServicio;


