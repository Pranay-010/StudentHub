import { useEffect, useState } from 'react';

function Sidebar() {
  const [activeSection, setActiveSection] = useState(window.location.hash || '#dashboard');

  useEffect(() => {
    function updateActiveSection() {
      setActiveSection(window.location.hash || '#dashboard');
    }

    window.addEventListener('hashchange', updateActiveSection);
    return () => window.removeEventListener('hashchange', updateActiveSection);
  }, []);

  const menuItems = [
    { icon: '⌂', label: 'Dashboard', link: '#dashboard' },
    { icon: '▣', label: 'Courses', link: '#courses' },
    { icon: '♙', label: 'Students', link: '#students' },
    { icon: '♧', label: 'Teachers', link: '#teachers' },
    { icon: '▤', label: 'Reports & Analytics', link: '#reports' },
  ];

  return (
    <aside className="sidebar">
      <h2 className="logo">
        Student<span>Hub.</span>
      </h2>

      <div className="sidebar-divider"></div>

      <p className="menu-label">MAIN MENU</p>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <a
            href={item.link}
            key={item.label}
            className={`nav-link ${item.link === activeSection ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <a href="#settings" className={`nav-link ${activeSection === '#settings' ? 'active' : ''}`}>
          <span className="nav-icon">⚙</span>
          Settings
        </a>

        <button type="button" className="nav-link nav-disabled logout" disabled title="No authentication is required">
          <span className="nav-icon">↪</span>
          Log Out
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
