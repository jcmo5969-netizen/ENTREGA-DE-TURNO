import React, { useState } from 'react';
import Sidebar from './Sidebar';
import MainContent from './MainContent';
import { useAuth } from '../../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const [activeModal, setActiveModal] = useState('entregas');
  const { user, logout } = useAuth();

  return (
    <div className="dashboard">
      <Sidebar activeModal={activeModal} setActiveModal={setActiveModal} />
      <div className="dashboard-main">
        <header className="dashboard-header">
          <h1>Gestión de Camas - Hospital de Quilpué</h1>
          <div className="user-info">
            <span>Bienvenido, {user?.nombre || user?.username}</span>
            <button onClick={logout} className="logout-btn">Cerrar Sesión</button>
          </div>
        </header>
        <MainContent activeModal={activeModal} />
      </div>
    </div>
  );
};

export default Dashboard;



