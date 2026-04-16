import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { materialsApi } from '../services/api';
import { clsx } from 'clsx';
import {
  LayoutDashboard, Package, ArrowLeftRight, AlertTriangle,
  LogOut, User, Droplets,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/materials', icon: Package, label: 'Materials' },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions' },
];

export default function Layout() {
  const { username, role, logout } = useAuth();
  const navigate = useNavigate();

  const { data: lowStock } = useQuery({
    queryKey: ['materials', 'low-stock'],
    queryFn: materialsApi.getLowStock,
    refetchInterval: 30000,
  });

  const lowStockCount = lowStock?.length ?? 0;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-ink-950 border-r border-ink-800 flex flex-col shrink-0">
        {/* Logo */}
        <div className="p-5 border-b border-ink-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-accent/20 rounded-lg flex items-center justify-center">
              <Droplets className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h1 className="text-base font-bold text-ink-100 tracking-tight">InkStock</h1>
              <p className="text-xs text-ink-500">Material Management</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-accent/15 text-accent'
                  : 'text-ink-400 hover:text-ink-200 hover:bg-ink-800/50'
              )}
            >
              <item.icon className="w-4.5 h-4.5" />
              {item.label}
            </NavLink>
          ))}

          {/* Low stock alert link */}
          {lowStockCount > 0 && (
            <NavLink
              to="/materials?lowStock=true"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-amber-400 bg-amber-900/20 hover:bg-amber-900/30 transition-all"
            >
              <AlertTriangle className="w-4.5 h-4.5" />
              Low Stock
              <span className="ml-auto bg-amber-600/30 text-amber-300 text-xs font-bold px-2 py-0.5 rounded-full">
                {lowStockCount}
              </span>
            </NavLink>
          )}
        </nav>

        {/* User section */}
        <div className="p-3 border-t border-ink-800">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 bg-ink-700 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-ink-300" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink-200 truncate">{username}</p>
              <p className="text-xs text-ink-500">{role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-ink-500 hover:text-red-400 transition-colors rounded"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto bg-ink-950">
        <div className="p-6 lg:p-8 max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
