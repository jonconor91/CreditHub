import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { 
  LayoutDashboard, 
  Users, 
  Store, 
  Building2, 
  FileText, 
  FilePlus,
  History,
  LogOut,
  Menu,
  X,
  CreditCard,
  ChevronRight
} from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { 
      path: '/dashboard', 
      label: 'Dashboard', 
      icon: LayoutDashboard,
      roles: ['admin', 'advisor']
    },
    { 
      path: '/credit-application/new', 
      label: 'Nueva Solicitud', 
      icon: FilePlus,
      roles: ['admin', 'advisor']
    },
    { 
      path: '/credit-applications', 
      label: 'Historial', 
      icon: History,
      roles: ['admin', 'advisor']
    },
    { 
      path: '/users', 
      label: 'Usuarios', 
      icon: Users,
      roles: ['admin']
    },
    { 
      path: '/stores', 
      label: 'Tiendas', 
      icon: Store,
      roles: ['admin']
    },
    { 
      path: '/financial-entities', 
      label: 'Financieras', 
      icon: Building2,
      roles: ['admin']
    },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40
        w-64 bg-gradient-to-b from-[#0056D2] to-[#0044A5]
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo - Fondo blanco */}
          <div className="flex items-center justify-between p-4 bg-white">
            <Link to="/dashboard" className="flex items-center gap-3">
              <img 
                src="https://customer-assets.emergentagent.com/job_unified-credit-hub/artifacts/jhihxt7o_DistelsaLog.png" 
                alt="Grupo Distelsa" 
                className="h-10 object-contain"
              />
              <div className="border-l border-slate-300 pl-3">
                <h1 className="text-sm font-bold text-[#0056D2]" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  CreditHub
                </h1>
                <p className="text-[10px] text-slate-500">Plataforma Unificada</p>
              </div>
            </Link>
            <button 
              className="md:hidden text-slate-600 hover:text-slate-800"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  data-testid={`nav-${item.path.replace(/\//g, '-').slice(1)}`}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg
                    transition-all duration-200 group
                    ${isActive 
                      ? 'bg-white/20 text-white' 
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                  {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
                </Link>
              );
            })}
          </nav>

          {/* User Info */}
          <div className="p-4 border-t border-white/10">
            <div className="flex items-center gap-3 px-4 py-3 bg-white/10 rounded-lg mb-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-sm">
                  {user?.full_name?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user?.full_name}</p>
                <p className="text-xs text-white/60 capitalize">{user?.role === 'admin' ? 'Administrador' : 'Asesor'}</p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              data-testid="logout-btn"
              variant="ghost"
              className="w-full justify-start gap-3 text-white/70 hover:text-white hover:bg-white/10"
            >
              <LogOut className="w-5 h-5" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button
              className="md:hidden text-slate-600 hover:text-slate-800"
              onClick={() => setSidebarOpen(true)}
              data-testid="mobile-menu-btn"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h2 className="text-xl font-semibold text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
                {navItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Store className="w-4 h-4" />
            <span className="hidden sm:inline">MAX • TECNOFACIL</span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
