import React from 'react';
import EntregasCamas from '../Modales/EntregasCamas';
import AltasPorServicio from '../Modales/AltasPorServicio';
import Traslados from '../Modales/Traslados';
import Turnos from '../Modales/Turnos';
import Disponibilidad from '../Modales/Disponibilidad';
import CamasBloqueadas from '../Modales/CamasBloqueadas';
import UCIUTI from '../Modales/UCIUTI';
import COVID from '../Modales/COVID';
import SaludMental from '../Modales/SaludMental';
import Maternidad from '../Modales/Maternidad';
import Hemodinamia from '../Modales/Hemodinamia';
import InformacionGeneral from '../Modales/InformacionGeneral';
import Evolucion from '../Modales/Evolucion';
import './MainContent.css';

const MainContent = ({ activeModal }) => {
  const renderContent = () => {
    switch (activeModal) {
      case 'entregas':
        return <EntregasCamas />;
      case 'altas':
        return <AltasPorServicio />;
      case 'traslados':
        return <Traslados />;
      case 'turnos':
        return <Turnos />;
      case 'disponibilidad':
        return <Disponibilidad />;
      case 'bloqueadas':
        return <CamasBloqueadas />;
      case 'uci-uti':
        return <UCIUTI />;
      case 'covid':
        return <COVID />;
      case 'salud-mental':
        return <SaludMental />;
      case 'maternidad':
        return <Maternidad />;
      case 'hemodinamia':
        return <Hemodinamia />;
      case 'informacion':
        return <InformacionGeneral />;
      case 'evolucion':
        return <Evolucion />;
      default:
        return (
          <div className="welcome-screen">
            <div className="welcome-content">
              <h1>Bienvenido al Sistema de Gestión de Camas</h1>
              <p>Hospital de Quilpué</p>
              <div className="welcome-features">
                <div className="feature-card">
                  <h3>📊 Gestión Completa</h3>
                  <p>Administra todas las camas del hospital</p>
                </div>
                <div className="feature-card">
                  <h3>🔄 Seguimiento en Tiempo Real</h3>
                  <p>Monitorea entregas, traslados y disponibilidad</p>
                </div>
                <div className="feature-card">
                  <h3>📝 Historial Completo</h3>
                  <p>Sistema de evolución para todos los cambios</p>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <main className="main-content">
      {renderContent()}
    </main>
  );
};

export default MainContent;
