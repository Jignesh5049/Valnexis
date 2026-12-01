import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-10 border-b border-[#7A9E7E]/25 bg-[#001A23]/85 backdrop-blur-md shadow-[0_10px_30px_rgba(0,26,35,0.28)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/dashboard" className="flex items-center gap-3 text-xl font-semibold tracking-tight text-[#E8F1F2]">
          <img src="/Logo.svg" alt="Valnexis" className="h-9 w-9 rounded-xl object-contain" />
          <span className="bg-gradient-to-r from-[#E8F1F2] via-[#B3EFB2] to-[#7A9E7E] bg-clip-text text-transparent">
            Valnexis
          </span>
        </Link>
        {user ? (
          <nav className="flex items-center gap-3">
            <NavLink to="/dashboard" className="rounded-lg px-3 py-2 text-sm text-[#E8F1F2]/80 transition hover:bg-[#31493C]/50 hover:text-[#E8F1F2]">
              Dashboard
            </NavLink>
            {user.role === 'admin' ? (
              <NavLink to="/admin" className="rounded-lg px-3 py-2 text-sm text-[#E8F1F2]/80 transition hover:bg-[#31493C]/50 hover:text-[#E8F1F2]">
                Admin
              </NavLink>
            ) : null}
            <NotificationBell />
            <div className="hidden rounded-full border border-[#7A9E7E]/20 bg-[#31493C]/35 px-3 py-1.5 text-sm text-[#E8F1F2]/80 md:block">
              {user.name}
            </div>
            <button
              onClick={logout}
              className="rounded-lg border border-[#B3EFB2]/25 px-3 py-2 text-sm text-[#E8F1F2] transition hover:bg-[#7A9E7E]/15 hover:border-[#B3EFB2]/50"
            >
              Logout
            </button>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
