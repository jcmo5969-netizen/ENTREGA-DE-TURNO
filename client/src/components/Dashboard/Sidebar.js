import React from 'react';
import { 
  FaBed, FaUserMd, FaAmbulance, FaHospital, 
  FaBan, FaVirus, FaHeartbeat, FaBrain, 
  FaBaby, FaStethoscope, FaInfoCircle, FaHistory 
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
      </nav>
    </aside>
  );
};

export default Sidebar;



