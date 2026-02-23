import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { 
  History, 
  Loader2,
  Search,
  Eye,
  FilePlus,
  Building2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Play,
  Store,
  User
} from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PRODUCT_CATEGORIES = {
  'LINEA_BLANCA': 'Línea Blanca',
  'CELULARES': 'Celulares',
  'MOTOCICLETAS': 'Motocicletas',
  'DISPOSITIVOS': 'Dispositivos'
};

const CreditApplicationsPage = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await axios.get(`${API_URL}/credit-applications`);
      setApplications(response.data);
    } catch (error) {
      toast.error('Error al cargar solicitudes');
    } finally {
      setLoading(false);
    }
  };

  const handleProcessApplication = async (appId) => {
    setProcessingId(appId);
    try {
      await axios.post(`${API_URL}/credit-applications/${appId}/process`);
      toast.success('Solicitud procesada exitosamente');
      fetchApplications();
    } catch (error) {
      toast.error('Error al procesar la solicitud');
    } finally {
      setProcessingId(null);
    }
  };

  const filteredApplications = applications.filter(app =>
    app.dpi.includes(searchTerm) ||
    app.nit.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (app.client_name && app.client_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (app.store_name && app.store_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStatusBadge = (app) => {
    if (app.status === 'PENDING') {
      return (
        <Badge className="bg-amber-50 text-amber-700 border-amber-200">
          <Clock className="w-3 h-3 mr-1" />
          Pendiente
        </Badge>
      );
    }
    
    const approvedCount = app.financial_responses?.filter(r => r.status === 'APPROVED').length || 0;
    const totalResponses = app.financial_responses?.length || 0;
    
    if (approvedCount === 0) {
      return (
        <Badge className="bg-red-50 text-red-700 border-red-200">
          <AlertCircle className="w-3 h-3 mr-1" />
          Rechazado
        </Badge>
      );
    }
    
    return (
      <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">
        <CheckCircle2 className="w-3 h-3 mr-1" />
        {approvedCount}/{totalResponses} Aprobado
      </Badge>
    );
  };

  const handleViewDetails = (app) => {
    setSelectedApp(app);
    setIsDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-[#0056D2] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in" data-testid="credit-applications-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#0056D2]/10 rounded-xl flex items-center justify-center">
            <History className="w-6 h-6 text-[#0056D2]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Historial de Solicitudes
            </h1>
            <p className="text-sm text-slate-500">{applications.length} solicitudes registradas</p>
          </div>
        </div>
        <Link to="/credit-application/new">
          <Button className="bg-[#0056D2] hover:bg-[#0044A5]" data-testid="new-application-btn">
            <FilePlus className="w-4 h-4 mr-2" />
            Nueva Solicitud
          </Button>
        </Link>
      </div>

      {/* Search */}
      <Card className="border-slate-200">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Buscar por DPI, NIT, cliente, tienda o ID..."
              data-testid="search-applications-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Applications Table */}
      <Card className="border-slate-200">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>DPI</TableHead>
                <TableHead>Tienda</TableHead>
                <TableHead>Monto</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredApplications.map((app) => (
                <TableRow key={app.id} data-testid={`application-row-${app.id}`}>
                  <TableCell className="font-mono text-xs">{app.id.slice(0, 8).toUpperCase()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-400" />
                      <span className="font-medium text-slate-700">{app.client_name || '-'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{app.dpi}</TableCell>
                  <TableCell>
                    {app.store_name ? (
                      <div className="flex items-center gap-2">
                        <Store className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-600 text-sm">{app.store_name}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="font-semibold">Q{app.credit_amount.toLocaleString()}</TableCell>
                  <TableCell className="text-slate-500">
                    {PRODUCT_CATEGORIES[app.product_category] || app.product_category}
                  </TableCell>
                  <TableCell>{getStatusBadge(app)}</TableCell>
                  <TableCell className="text-slate-500 text-sm">
                    {format(new Date(app.created_at), "d MMM yyyy HH:mm", { locale: es })}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {app.status === 'PENDING' && (
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleProcessApplication(app.id)}
                          disabled={processingId === app.id}
                          data-testid={`process-application-${app.id}`}
                          className="bg-emerald-600 hover:bg-emerald-700"
                        >
                          {processingId === app.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <Play className="w-4 h-4 mr-1" />
                              Procesar
                            </>
                          )}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewDetails(app)}
                        data-testid={`view-application-${app.id}`}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Ver
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredApplications.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12">
                    <div className="flex flex-col items-center">
                      <History className="w-12 h-12 text-slate-300 mb-4" />
                      <p className="text-slate-500 mb-2">No se encontraron solicitudes</p>
                      <Link to="/credit-application/new">
                        <Button variant="outline" size="sm">
                          <FilePlus className="w-4 h-4 mr-2" />
                          Crear primera solicitud
                        </Button>
                      </Link>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="w-5 h-5 text-[#0056D2]" />
              Detalles de Solicitud #{selectedApp?.id.slice(0, 8).toUpperCase()}
            </DialogTitle>
          </DialogHeader>
          
          {selectedApp && (
            <div className="space-y-6 py-4">
              {/* Client and Store Info */}
              <div className="flex flex-wrap gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-[#0056D2]" />
                  <div>
                    <p className="text-xs text-slate-500">Cliente</p>
                    <p className="font-semibold text-slate-800">{selectedApp.client_name || 'No especificado'}</p>
                  </div>
                </div>
                {selectedApp.store_name && (
                  <div className="flex items-center gap-2">
                    <Store className="w-5 h-5 text-[#0056D2]" />
                    <div>
                      <p className="text-xs text-slate-500">Tienda</p>
                      <p className="font-semibold text-slate-800">{selectedApp.store_name}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Application Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-lg">
                <div>
                  <p className="text-xs text-slate-500 uppercase">DPI</p>
                  <p className="font-medium">{selectedApp.dpi}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase">NIT</p>
                  <p className="font-medium">{selectedApp.nit}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase">Monto Solicitado</p>
                  <p className="font-medium">Q{selectedApp.credit_amount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase">Enganche</p>
                  <p className="font-medium">Q{selectedApp.down_payment.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase">Categoría</p>
                  <p className="font-medium">{PRODUCT_CATEGORIES[selectedApp.product_category]}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase">Fecha</p>
                  <p className="font-medium">
                    {format(new Date(selectedApp.created_at), "d MMM yyyy HH:mm", { locale: es })}
                  </p>
                </div>
              </div>

              {/* Financial Responses */}
              {selectedApp.financial_responses && selectedApp.financial_responses.length > 0 ? (
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-3">Respuestas de Financieras</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {selectedApp.financial_responses.map((response, index) => (
                      <Card 
                        key={index}
                        className={`border-2 ${
                          response.status === 'APPROVED' 
                            ? 'border-emerald-200 bg-emerald-50/50' 
                            : 'border-red-200 bg-red-50/50'
                        }`}
                      >
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {response.entity_logo ? (
                                <div className="w-10 h-10 bg-white rounded-lg border border-slate-200 flex items-center justify-center overflow-hidden p-1">
                                  <img src={response.entity_logo} alt={response.entity_name} className="w-full h-full object-contain" />
                                </div>
                              ) : (
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                  response.status === 'APPROVED' ? 'bg-emerald-100' : 'bg-red-100'
                                }`}>
                                  <Building2 className={`w-5 h-5 ${
                                    response.status === 'APPROVED' ? 'text-emerald-600' : 'text-red-600'
                                  }`} />
                                </div>
                              )}
                              <span className="font-semibold">{response.entity_name}</span>
                            </div>
                            <Badge className={
                              response.status === 'APPROVED' 
                                ? 'bg-emerald-100 text-emerald-700' 
                                : 'bg-red-100 text-red-700'
                            }>
                              {response.status === 'APPROVED' ? 'Aprobado' : 'Rechazado'}
                            </Badge>
                          </div>
                          
                          <div className="text-sm space-y-1">
                            <p className="text-slate-600">
                              <span className="text-slate-500">Cliente:</span> {response.client_name}
                            </p>
                            <p className="font-mono text-xs text-slate-500">
                              ID: {response.application_id}
                            </p>
                          </div>
                          
                          {response.status === 'APPROVED' && (
                            <div className="pt-2 border-t border-slate-200">
                              <p className="text-lg font-bold text-emerald-600">
                                Q{response.approved_amount?.toLocaleString()}
                              </p>
                              <p className="text-sm text-slate-500">
                                Cuota: Q{response.monthly_payment?.toLocaleString()}/mes
                              </p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-amber-400 mx-auto mb-2" />
                  <p className="text-slate-600">Solicitud pendiente de procesar</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreditApplicationsPage;
