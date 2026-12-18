import { useEffect, useState } from 'react';

function Header({ onNotice }) {
  const [activeSection, setActiveSection] = useState(window.location.hash || '#dashboard');

  useEffect(() => {
    function updateActiveSection() {
      setActiveSection(window.location.hash || '#dashboard');
    }

    window.addEventListener('hashchange', updateActiveSection);
    return () => window.removeEventListener('hashchange', updateActiveSection);
  }, []);

  return (
    <header className="top-header">
      <div className="top-nav">
        <a href="#dashboard" className={`top-nav-link ${activeSection === '#dashboard' ? 'active' : ''}`}>
          Dashboard
        </a>

        <a href="#students" className={`top-nav-link ${activeSection === '#students' ? 'active' : ''}`}>
          Students
        </a>

        <a href="#calendar" className={`top-nav-link ${activeSection === '#calendar' ? 'active' : ''}`}>
          Calendar
        </a>
      </div>

      <div className="header-actions">
        <button className="header-icon" aria-label="Notifications" type="button" onClick={() => onNotice('Notifications')}>
          <span aria-hidden="true">●</span>
        </button>

        <button className="header-icon" aria-label="Messages" type="button" onClick={() => onNotice('Messages')}>
          <span aria-hidden="true">✉</span>
        </button>

        <div className="profile">
          <div className="avatar">A</div>

          <div className="profile-info">
            <h4>Administrator</h4>
            <small>admin@studenthub.com</small>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
