import { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import logoSvg from '../assets/logo.svg';

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-area">
        <header className="topbar-mobile">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 800 }}>
            <img src={logoSvg} alt="HabitHub" width={30} height={30} />
            <span>HabitHub</span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            ☰ Menu
          </button>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
