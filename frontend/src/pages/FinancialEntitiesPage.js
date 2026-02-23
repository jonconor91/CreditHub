import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Textarea } from '../components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
  Plus, 
  Pencil, 
  Trash2, 
  Building2, 
  Loader2,
  Settings,
  Link as LinkIcon,
  Key,
  Upload,
  ImageIcon,
  X
} from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const FinancialEntitiesPage = () => {
  const [entities, setEntities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    logo_url: '',
    api_url: '',
    api_key: ''
  });
  const [saving, setSaving] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchEntities();
  }, []);

  const fetchEntities = async () => {
    try {
      const response = await axios.get(`${API_URL}/financial-entities`);
      setEntities(response.data);
    } catch (error) {
      toast.error('Error al cargar entidades financieras');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (entity = null) => {
    if (entity) {
      setSelectedEntity(entity);
      setFormData({
        name: entity.name,
        code: entity.code,
        description: entity.description || '',
        logo_url: entity.logo_url || '',
        api_url: entity.api_url || '',
        api_key: ''
      });
      setLogoPreview(entity.logo_url || null);
    } else {
      setSelectedEntity(null);
      setFormData({
        name: '',
        code: '',
        description: '',
        logo_url: '',
        api_url: '',
        api_key: ''
      });
      setLogoPreview(null);
    }
    setIsDialogOpen(true);
  };

  const handleLogoUpload = useCallback((event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Por favor seleccione un archivo de imagen');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('El logo no debe superar los 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setLogoPreview(e.target.result);
      setFormData(prev => ({ ...prev, logo_url: e.target.result }));
    };
    reader.readAsDataURL(file);
  }, []);

  const removeLogo = () => {
    setLogoPreview(null);
    setFormData(prev => ({ ...prev, logo_url: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = async () => {
    if (!formData.name || !formData.code) {
      toast.error('Por favor complete los campos requeridos');
      return;
    }

    setSaving(true);
    try {
      const dataToSend = { ...formData };
      if (!dataToSend.api_key) delete dataToSend.api_key;
      
      if (selectedEntity) {
        await axios.put(`${API_URL}/financial-entities/${selectedEntity.id}`, dataToSend);
        toast.success('Entidad actualizada exitosamente');
      } else {
        await axios.post(`${API_URL}/financial-entities`, dataToSend);
        toast.success('Entidad creada exitosamente');
      }
      setIsDialogOpen(false);
      fetchEntities();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al guardar entidad');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API_URL}/financial-entities/${selectedEntity.id}`);
      toast.success('Entidad eliminada exitosamente');
      setIsDeleteDialogOpen(false);
      fetchEntities();
    } catch (error) {
      toast.error('Error al eliminar entidad');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-[#0056D2] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in" data-testid="financial-entities-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#0056D2]/10 rounded-xl flex items-center justify-center">
            <Building2 className="w-6 h-6 text-[#0056D2]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Entidades Financieras
            </h1>
            <p className="text-sm text-slate-500">Configure las financieras aliadas</p>
          </div>
        </div>
        <Button 
          onClick={() => handleOpenDialog()}
          data-testid="add-entity-btn"
          className="bg-[#0056D2] hover:bg-[#0044A5]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Financiera
        </Button>
      </div>

      {/* Info Card */}
      <Card className="border-blue-200 bg-blue-50/50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Settings className="w-5 h-5 text-[#0056D2] mt-0.5" />
            <div>
              <h3 className="font-medium text-slate-800">Configuración de Integraciones</h3>
              <p className="text-sm text-slate-600 mt-1">
                Este módulo permite configurar las entidades financieras aliadas. Puede agregar la URL de la API y las credenciales para futuras integraciones reales con cada financiera.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Entities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {entities.map((entity) => (
          <Card 
            key={entity.id} 
            className="border-slate-200 hover:border-blue-200 transition-all duration-300"
            data-testid={`entity-card-${entity.id}`}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                {entity.logo_url ? (
                  <div className="w-14 h-14 bg-white rounded-xl border border-slate-200 flex items-center justify-center overflow-hidden p-1">
                    <img src={entity.logo_url} alt={entity.name} className="w-full h-full object-contain" />
                  </div>
                ) : (
                  <div className="w-14 h-14 bg-gradient-to-br from-[#0056D2] to-[#0EA5E9] rounded-xl flex items-center justify-center">
                    <Building2 className="w-7 h-7 text-white" />
                  </div>
                )}
                <Badge className={entity.active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}>
                  {entity.active ? 'Activa' : 'Inactiva'}
                </Badge>
              </div>
              
              <h3 className="text-lg font-semibold text-slate-800 mb-1">{entity.name}</h3>
              <p className="text-sm text-slate-500 font-mono mb-3">{entity.code}</p>
              
              {entity.description && (
                <p className="text-sm text-slate-600 mb-4 line-clamp-2">{entity.description}</p>
              )}
              
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
                <LinkIcon className="w-3 h-3" />
                <span>{entity.api_url ? 'API Configurada' : 'Sin API configurada'}</span>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleOpenDialog(entity)}
                  data-testid={`edit-entity-${entity.id}`}
                >
                  <Pencil className="w-4 h-4 mr-1" />
                  Editar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedEntity(entity);
                    setIsDeleteDialogOpen(true);
                  }}
                  data-testid={`delete-entity-${entity.id}`}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {entities.length === 0 && (
        <Card className="border-slate-200">
          <CardContent className="p-12 text-center">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-600 mb-2">No hay entidades financieras</h3>
            <p className="text-sm text-slate-500 mb-4">
              Agregue su primera entidad financiera para comenzar
            </p>
            <Button onClick={() => handleOpenDialog()} className="bg-[#0056D2] hover:bg-[#0044A5]">
              <Plus className="w-4 h-4 mr-2" />
              Agregar Financiera
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {selectedEntity ? 'Editar Entidad Financiera' : 'Nueva Entidad Financiera'}
            </DialogTitle>
            <DialogDescription>
              {selectedEntity 
                ? 'Modifica los datos de la entidad financiera' 
                : 'Configure una nueva entidad financiera para las solicitudes de crédito'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Logo Upload */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <ImageIcon className="w-3 h-3" />
                Logo de la Financiera
              </Label>
              {logoPreview ? (
                <div className="relative inline-block">
                  <div className="w-24 h-24 border-2 border-slate-200 rounded-xl overflow-hidden bg-white p-2">
                    <img src={logoPreview} alt="Logo preview" className="w-full h-full object-contain" />
                  </div>
                  <button
                    type="button"
                    onClick={removeLogo}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <label className="block w-full">
                  <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all">
                    <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm text-slate-600">Subir logo</p>
                    <p className="text-xs text-slate-400">PNG, JPG hasta 2MB</p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoUpload}
                  />
                </label>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nombre *</Label>
                <Input
                  data-testid="entity-name-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Nombre de la financiera"
                />
              </div>
              <div className="space-y-2">
                <Label>Código *</Label>
                <Input
                  data-testid="entity-code-input"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="TC, BA, IC"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Descripción</Label>
              <Textarea
                data-testid="entity-description-input"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Descripción de la entidad financiera"
                rows={2}
              />
            </div>
            <div className="pt-4 border-t border-slate-200">
              <h4 className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Configuración de Integración (Opcional)
              </h4>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <LinkIcon className="w-3 h-3" />
                    URL de la API
                  </Label>
                  <Input
                    data-testid="entity-api-url-input"
                    value={formData.api_url}
                    onChange={(e) => setFormData({ ...formData, api_url: e.target.value })}
                    placeholder="https://api.financiera.com/v1"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Key className="w-3 h-3" />
                    API Key {selectedEntity && '(dejar vacío para no cambiar)'}
                  </Label>
                  <Input
                    type="password"
                    data-testid="entity-api-key-input"
                    value={formData.api_key}
                    onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                    placeholder="••••••••••••"
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={saving}
              data-testid="save-entity-btn"
              className="bg-[#0056D2] hover:bg-[#0044A5]"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {selectedEntity ? 'Guardar Cambios' : 'Crear Financiera'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Eliminación</DialogTitle>
            <DialogDescription>
              ¿Está seguro de eliminar la entidad "{selectedEntity?.name}"? Las solicitudes existentes mantendrán su historial.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleDelete}
              data-testid="confirm-delete-entity-btn"
              className="bg-red-600 hover:bg-red-700"
            >
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FinancialEntitiesPage;
