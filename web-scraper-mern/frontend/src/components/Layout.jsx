import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { BrandMark, GridIcon, ClockIcon, LogoutIcon } from './Icons';
import { getUser } from '../utils';

function Layout() {
  const navigate = useNavigate();
  const user = getUser();
  const name = user?.name || 'User';

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="shell">
      <aside className="rail">
        <Link to="/dashboard" className="brand">
          <BrandMark />
          <span>Pagewise</span>
        </Link>

        <nav className="rail-nav" aria-label="Main">
          <NavLink to="/dashboard">
            <GridIcon /> <span>Dashboard</span>
          </NavLink>
          <NavLink to="/history">
            <ClockIcon /> <span>History</span>
          </NavLink>
        </nav>

        <div className="rail-user">
          <div className="avatar" aria-hidden="true">
            {name.trim().charAt(0).toUpperCase()}
          </div>
          <div className="rail-user-text">
            <strong>{name}</strong>
            <small>{user?.email || 'Signed in'}</small>
          </div>
          <button
            className="icon-btn"
            onClick={logout}
            aria-label="Log out"
            title="Log out"
          >
            <LogoutIcon />
          </button>
        </div>
      </aside>

      <main className="stage">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
