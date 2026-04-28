import React from 'react';
import { LayoutDashboard, FileText, CalendarDays, Users, LogOut, Menu, Settings } from 'lucide-react';
import './Sidebar.css';

function Sidebar({ currentPage, onPageChange, onLogout, isCollapsed, toggleSidebar, user }) {
  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      {/* Logo y título */}
      <div className="sidebar-header">
        <div className="sidebar-logo">
          {/* Usamos el escudo o un placeholder si no carga */}
          <img src="/escudo-universidad.png" alt="Escudo Universidad" onError={(e) => { e.target.style.display = 'none'; }} />
        </div>
        <h2 className="sidebar-title">
          Facultad Integral
          <span>De Ichilo</span>
        </h2>
        <button className="sidebar-toggle" onClick={toggleSidebar}>
          <Menu size={18} />
        </button>
      </div>

      {/* Menú de navegación */}
      <nav className="sidebar-nav">
        <button
          className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`}
          onClick={() => onPageChange('dashboard')}
        >
          <LayoutDashboard size={20} />
          <span>Inicio</span>
        </button>

        <button
          className={`nav-item ${currentPage === 'documentos' ? 'active' : ''}`}
          onClick={() => onPageChange('documentos')}
        >
          <FileText size={20} />
          <span>Documentos</span>
        </button>

        <button
          className={`nav-item ${currentPage === 'calendario' ? 'active' : ''}`}
          onClick={() => onPageChange('calendario')}
        >
          <CalendarDays size={20} />
          <span>Calendario</span>
        </button>

        {/* Solo visible para administradores */}
        {user && user.rol === 'admin' && (
          <button
            className={`nav-item ${currentPage === 'usuarios' ? 'active' : ''}`}
            onClick={() => onPageChange('usuarios')}
          >
            <Users size={20} />
            <span>Usuarios</span>
          </button>
        )}

        <button
          className={`nav-item ${currentPage === 'configuracion' ? 'active' : ''}`}
          onClick={() => onPageChange('configuracion')}
        >
          <Settings size={20} />
          <span>Configuración</span>
        </button>
      </nav>

      {/* Botón de cerrar sesión */}
      <button className="logout-btn" onClick={onLogout}>
        <LogOut size={20} />
        <span>Cerrar sesión</span>
      </button>
    </div>
  );
}

export default Sidebar;