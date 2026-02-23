import React, { useState } from 'react';
import api from '../../config/api';
import { 
  FaBed, FaUserMd, FaAmbulance, FaHospital, 
  FaBan, FaVirus, FaHeartbeat, FaBrain, 
  FaBaby, FaStethoscope, FaInfoCircle, FaHistory,
  FaFileExcel
} from 'react-icons/fa';
import './Sidebar.css';

const menuItems = [
  { id: 'entregas', label: 'Entregas de Camas', icon: FaBed },
  { id: 'altas', label: 'Altas por Servicio', icon: FaHospital },
  { id: 'traslados', label: 'Traslados', icon: FaAmbulance },
  { id: 'turnos', label: 'Turnos', icon: FaUserMd },
  { id: 'disponibilidad', label: 'Disponibilidad', icon: FaHospital },
  { id: 'bloqueadas', label: 'Camas Bloqueadas', icon: FaBan },
  { id: 'uci-uti', label: 'UCI/UTI', icon: FaHeartbeat },
  { id: 'covid', label: 'COVID-19', icon: FaVirus },
  { id: 'salud-mental', label: 'Salud Mental', icon: FaBrain },
  { id: 'maternidad', label: 'Maternidad', icon: FaBaby },
  { id: 'hemodinamia', label: 'Hemodinamia', icon: FaStethoscope },
  { id: 'informacion', label: 'Información General', icon: FaInfoCircle },
  { id: 'evolucion', label: 'Evolución', icon: FaHistory },
];

const Sidebar = ({ activeModal, setActiveModal }) => {
  const [downloading, setDownloading] = useState(false);

  const handleDownloadExcel = async () => {
    setDownloading(true);
    try {
      const response = await api.get('/api/export/excel', { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gestion_camas_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (error) {
      console.error('Error al descargar Excel:', error);
      alert('Error al descargar el archivo. Comprueba que hayas iniciado sesión.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Menú</h2>
      </div>
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`sidebar-item ${activeModal === item.id ? 'active' : ''}`}
              onClick={() => setActiveModal(item.id)}
            >
              <Icon className="sidebar-icon" />
              <span>{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          className="sidebar-item sidebar-item-excel"
          onClick={handleDownloadExcel}
          disabled={downloading}
        >
          <FaFileExcel className="sidebar-icon" />
          <span>{downloading ? 'Descargando...' : 'Descargar Excel'}</span>
        </button>
      </nav>
    </aside>
  );
};

export default Sidebar;



