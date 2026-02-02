import React, { useState, useEffect } from 'react';
import api from '../../config/api';
import './ModalStyles.css';

const Turnos = () => {
  const [medicos, setMedicos] = useState({});
  const [enfermeros, setEnfermeros] = useState({});
  const [loading, setLoading] = useState(true);

  const categoriasMedicos = [
    'JEFE UEA',
    'MEDICOS DE TURNO',
    'URGENCIA PEDIATRICA'
  ];

  const categoriasEnfermeros = [
    'JEFE DE TURNO/ GESTORA',
    'SELECTOR',
    'SALA OBS',
    'BOARDING',
    'REA NORMAL',
    'APOYO / BOX',
    'UEA B',
    'FAST TRACK/CMA/APOYO'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [medicosRes, enfermerosRes] = await Promise.all([
        api.get('/api/turnos/hoy?tipo=medico'),
        api.get('/api/turnos/hoy?tipo=enfermero')
      ]);

      const medicosData = {};
      medicosRes.data.data.forEach(item => {
        medicosData[item.categoria] = item.nombre || '';
      });
      setMedicos(medicosData);

      const enfermerosData = {};
      enfermerosRes.data.data.forEach(item => {
        enfermerosData[item.categoria] = item.nombre || '';
      });
      setEnfermeros(enfermerosData);
    } catch (error) {
      console.error('Error al cargar turnos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (tipo, categoria, nombre) => {
    try {
      await api.post('/api/turnos', { tipo, categoria, nombre });
      alert('Turno guardado correctamente');
    } catch (error) {
      console.error('Error al guardar:', error);
      alert('Error al guardar el turno');
    }
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div className="modal-container">
      <div className="modal-content large">
        <h2>TURNOS</h2>

        <div className="turnos-grid">
          <div className="turnos-section">
            <h3>MÉDICOS DE URGENCIA</h3>
            {categoriasMedicos.map(categoria => (
              <div key={categoria} className="form-row">
                <label>{categoria}:</label>
                <input
                  type="text"
                  value={medicos[categoria] || ''}
                  onChange={(e) => setMedicos(prev => ({ ...prev, [categoria]: e.target.value }))}
                  onBlur={() => handleSave('medico', categoria, medicos[categoria])}
                  placeholder="Ingrese nombre(s)"
                />
              </div>
            ))}

            <h3 style={{ marginTop: '2rem' }}>RESIDENTES</h3>
            {['MEDICINA', 'CIRUGIA', 'PEDIATRIA', 'UCI', 'UTI'].map(categoria => (
              <div key={categoria} className="form-row">
                <label>{categoria}:</label>
                <input
                  type="text"
                  value={medicos[categoria] || ''}
                  onChange={(e) => setMedicos(prev => ({ ...prev, [categoria]: e.target.value }))}
                  onBlur={() => handleSave('medico', categoria, medicos[categoria])}
                  placeholder="Ingrese nombre(s)"
                />
              </div>
            ))}
          </div>

          <div className="turnos-section">
            <h3>ENFERMEROS URGENCIA</h3>
            {categoriasEnfermeros.map(categoria => (
              <div key={categoria} className="form-row">
                <label>{categoria}:</label>
                <input
                  type="text"
                  value={enfermeros[categoria] || ''}
                  onChange={(e) => setEnfermeros(prev => ({ ...prev, [categoria]: e.target.value }))}
                  onBlur={() => handleSave('enfermero', categoria, enfermeros[categoria])}
                  placeholder="Ingrese nombre(s)"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Turnos;



