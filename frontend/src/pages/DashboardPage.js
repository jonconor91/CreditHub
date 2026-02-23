import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { 
  FileText, 
  Clock, 
  CheckCircle2, 
  Store, 
  Users, 
  Building2,
  TrendingUp,
  FilePlus,
  ArrowRight,
  Loader2
} from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DashboardPage = () => {
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-[#0056D2] animate-spin" />
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Solicitudes',
      value: stats?.total_applications || 0,
      icon: FileText,
      color: 'bg-[#0056D2]',
      description: 'Solicitudes registradas'
    },
    {
      title: 'Pendientes',
      value: stats?.pending_applications || 0,
      icon: Clock,
      color: 'bg-amber-500',
      description: 'Sin procesar'
    },
    {
      title: 'Procesadas',
      value: stats?.processed_applications || 0,
      icon: CheckCircle2,
      color: 'bg-emerald-500',
      description: 'Con respuesta'
    },
    {
      title: 'Tasa Aprobación',
      value: `${stats?.approval_rate || 0}%`,
      icon: TrendingUp,
      color: 'bg-[#0EA5E9]',
      description: 'Promedio general'
    },
  ];

  const adminStats = [
    {
      title: 'Tiendas Activas',
      value: stats?.total_stores || 0,
      icon: Store,
      link: '/stores'
    },
    {
      title: 'Usuarios',
      value: stats?.total_users || 0,
      icon: Users,
      link: '/users'
    },
    {
      title: 'Financieras',
      value: stats?.total_financial_entities || 0,
      icon: Building2,
      link: '/financial-entities'
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in" data-testid="dashboard-page">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-[#0056D2] to-[#0EA5E9] rounded-2xl p-8 text-white">
        <h1 className="text-2xl md:text-3xl font-bold mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
          Bienvenido a CreditHub
        </h1>
        <p className="text-white/80 mb-6">
          Gestiona solicitudes de crédito con múltiples financieras desde una sola plataforma
        </p>
        <Link to="/credit-application/new">
          <Button 
            data-testid="new-application-btn"
            className="bg-white text-[#0056D2] hover:bg-white/90 font-medium"
          >
            <FilePlus className="w-4 h-4 mr-2" />
            Nueva Solicitud de Crédito
          </Button>
        </Link>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card 
              key={index} 
              className={`border-slate-200 hover:border-blue-200 transition-all duration-300 stagger-${index + 1}`}
              data-testid={`stat-card-${stat.title.toLowerCase().replace(/\s/g, '-')}`}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-500 mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
                      {stat.value}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">{stat.description}</p>
                  </div>
                  <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Admin Stats */}
      {isAdmin() && (
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Configuración del Sistema
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {adminStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Link to={stat.link} key={index}>
                  <Card className="border-slate-200 hover:border-blue-200 hover:shadow-lg transition-all duration-300 cursor-pointer group">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center group-hover:bg-blue-50 transition-colors">
                            <Icon className="w-6 h-6 text-slate-600 group-hover:text-[#0056D2]" />
                          </div>
                          <div>
                            <p className="text-sm text-slate-500">{stat.title}</p>
                            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                          </div>
                        </div>
                        <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-[#0056D2] group-hover:translate-x-1 transition-all" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
          Acciones Rápidas
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link to="/credit-application/new">
            <Card className="border-slate-200 hover:border-[#0056D2] hover:shadow-lg transition-all duration-300 cursor-pointer group">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-[#0056D2]/10 rounded-xl flex items-center justify-center group-hover:bg-[#0056D2]/20 transition-colors">
                    <FilePlus className="w-7 h-7 text-[#0056D2]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 group-hover:text-[#0056D2] transition-colors">
                      Crear Nueva Solicitud
                    </h3>
                    <p className="text-sm text-slate-500">
                      Inicia el proceso de precalificación con las 3 financieras
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-slate-400 ml-auto group-hover:text-[#0056D2] group-hover:translate-x-1 transition-all" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/credit-applications">
            <Card className="border-slate-200 hover:border-[#0EA5E9] hover:shadow-lg transition-all duration-300 cursor-pointer group">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-[#0EA5E9]/10 rounded-xl flex items-center justify-center group-hover:bg-[#0EA5E9]/20 transition-colors">
                    <FileText className="w-7 h-7 text-[#0EA5E9]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 group-hover:text-[#0EA5E9] transition-colors">
                      Ver Historial
                    </h3>
                    <p className="text-sm text-slate-500">
                      Consulta todas las solicitudes y sus resultados
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-slate-400 ml-auto group-hover:text-[#0EA5E9] group-hover:translate-x-1 transition-all" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
