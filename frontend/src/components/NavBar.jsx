import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CalendarPlus, ClipboardList, LogOut, Stethoscope } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="brand">
          <Stethoscope size={24} className="brand-icon" />
          <span>MediSlot</span>
        </Link>

        <nav className="nav-links">
          {!token && (
            <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
              Sign In
            </Link>
          )}

          {token && role === 'patient' && (
            <>
              <Link
                to="/book"
                className={`nav-link ${location.pathname === '/book' ? 'active' : ''}`}
              >
                <CalendarPlus size={16} />
                <span>Book Appointment</span>
              </Link>
              <Link
                to="/my-appointments"
                className={`nav-link ${location.pathname === '/my-appointments' ? 'active' : ''}`}
              >
                <ClipboardList size={16} />
                <span>My Appointments</span>
              </Link>
            </>
          )}

          {token && role === 'doctor' && (
            <Link
              to="/doctor"
              className={`nav-link ${location.pathname === '/doctor' ? 'active' : ''}`}
            >
              <Stethoscope size={16} />
              <span>Doctor Panel</span>
            </Link>
          )}
        </nav>

        {token && (
          <div className="nav-user">
            <span className="user-badge">
              {user?.name} ({role})
            </span>
            <button type="button" onClick={handleLogout} className="btn btn-outline-sm">
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default NavBar;
