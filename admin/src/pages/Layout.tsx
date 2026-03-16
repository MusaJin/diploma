import { Outlet, NavLink, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function Layout() {
  const { user, logout, isAuthenticated } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div className="admin-layout">
      <header className="admin-header">
        <nav className="admin-nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Новости
          </NavLink>
          <NavLink to="/resources" className={({ isActive }) => (isActive ? 'active' : '')}>
            Ресурсы
          </NavLink>
        </nav>
        <span className="admin-header-user">{user?.email}</span>
        <button type="button" onClick={logout} className="admin-logout">
          Выйти
        </button>
      </header>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
