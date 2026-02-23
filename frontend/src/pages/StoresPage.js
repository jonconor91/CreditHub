import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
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
  Store, 
  Loader2,
  Search,
  Building
} from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const StoresPage = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    segment: 'TECNOFACIL',
    code: '',
    address: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      const response = await axios.get(`${API_URL}/stores`);
      setStores(response.data);
    } catch (error) {
      toast.error('Error al cargar tiendas');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (store = null) => {
    if (store) {
      setSelectedStore(store);
      setFormData({
        name: store.name,
        segment: store.segment,
        code: store.code,
        address: store.address || ''
      });
    } else {
      setSelectedStore(null);
      setFormData({
        name: '',
        segment: 'TECNOFACIL',
        code: '',
        address: ''
      });
    }
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.code || !formData.segment) {
      toast.error('Por favor complete todos los campos requeridos');
      return;
    }

    setSaving(true);
    try {
      if (selectedStore) {
        await axios.put(`${API_URL}/stores/${selectedStore.id}`, formData);
        toast.success('Tienda actualizada exitosamente');
      } else {
        await axios.post(`${API_URL}/stores`, formData);
        toast.success('Tienda creada exitosamente');
      }
      setIsDialogOpen(false);
      fetchStores();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al guardar tienda');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API_URL}/stores/${selectedStore.id}`);
      toast.success('Tienda eliminada exitosamente');
      setIsDeleteDialogOpen(false);
      fetchStores();
    } catch (error) {
      toast.error('Error al eliminar tienda');
    }
  };

  const filteredStores = stores.filter(store => {
    const matchesSearch = store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'all' || store.segment === activeTab;
    return matchesSearch && matchesTab;
  });

  const tecnofacilCount = stores.filter(s => s.segment === 'TECNOFACIL').length;
  const maxCount = stores.filter(s => s.segment === 'MAX').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-[#0056D2] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in" data-testid="stores-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-[#0056D2]/10 rounded-xl flex items-center justify-center">
            <Store className="w-6 h-6 text-[#0056D2]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Catálogo de Tiendas
            </h1>
            <p className="text-sm text-slate-500">{stores.length} tiendas registradas</p>
          </div>
        </div>
        <Button 
          onClick={() => handleOpenDialog()}
          data-testid="add-store-btn"
          className="bg-[#0056D2] hover:bg-[#0044A5]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Tienda
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-slate-200">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#0EA5E9]/10 rounded-lg flex items-center justify-center">
              <Building className="w-6 h-6 text-[#0EA5E9]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{tecnofacilCount}</p>
              <p className="text-sm text-slate-500">TECNOFACIL</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-500/10 rounded-lg flex items-center justify-center">
              <Store className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{maxCount}</p>
              <p className="text-sm text-slate-500">MAX</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs and Search */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <TabsList>
            <TabsTrigger value="all" data-testid="tab-all">
              Todas ({stores.length})
            </TabsTrigger>
            <TabsTrigger value="TECNOFACIL" data-testid="tab-tecnofacil">
              TECNOFACIL ({tecnofacilCount})
            </TabsTrigger>
            <TabsTrigger value="MAX" data-testid="tab-max">
              MAX ({maxCount})
            </TabsTrigger>
          </TabsList>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Buscar tienda..."
              data-testid="search-stores-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <TabsContent value={activeTab} className="mt-4">
          <Card className="border-slate-200">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Segmento</TableHead>
                    <TableHead>Dirección</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStores.slice(0, 50).map((store) => (
                    <TableRow key={store.id} data-testid={`store-row-${store.id}`}>
                      <TableCell className="font-mono text-sm">{store.code}</TableCell>
                      <TableCell className="font-medium">{store.name}</TableCell>
                      <TableCell>
                        <Badge 
                          className={store.segment === 'MAX' 
                            ? 'bg-amber-50 text-amber-700 border-amber-200' 
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                          }
                        >
                          {store.segment}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-500 max-w-xs truncate">
                        {store.address || '-'}
                      </TableCell>
                      <TableCell>
                        <Badge className={store.active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}>
                          {store.active ? 'Activa' : 'Inactiva'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenDialog(store)}
                            data-testid={`edit-store-${store.id}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedStore(store);
                              setIsDeleteDialogOpen(true);
                            }}
                            data-testid={`delete-store-${store.id}`}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredStores.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                        No se encontraron tiendas
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              {filteredStores.length > 50 && (
                <div className="p-4 text-center text-sm text-slate-500 border-t border-slate-100">
                  Mostrando 50 de {filteredStores.length} tiendas. Use el buscador para filtrar.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {selectedStore ? 'Editar Tienda' : 'Nueva Tienda'}
            </DialogTitle>
            <DialogDescription>
              {selectedStore ? 'Modifica los datos de la tienda' : 'Complete los datos para registrar una nueva tienda'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Código *</Label>
              <Input
                data-testid="store-code-input"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="TF-001"
              />
            </div>
            <div className="space-y-2">
              <Label>Nombre *</Label>
              <Input
                data-testid="store-name-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="TECNOFACIL Zona 1"
              />
            </div>
            <div className="space-y-2">
              <Label>Segmento *</Label>
              <Select
                value={formData.segment}
                onValueChange={(value) => setFormData({ ...formData, segment: value })}
              >
                <SelectTrigger data-testid="store-segment-select">
                  <SelectValue placeholder="Seleccionar segmento" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TECNOFACIL">TECNOFACIL</SelectItem>
                  <SelectItem value="MAX">MAX</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Dirección</Label>
              <Input
                data-testid="store-address-input"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Centro Comercial, Local 1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={saving}
              data-testid="save-store-btn"
              className="bg-[#0056D2] hover:bg-[#0044A5]"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {selectedStore ? 'Guardar Cambios' : 'Crear Tienda'}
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
              ¿Está seguro de eliminar la tienda "{selectedStore?.name}"? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleDelete}
              data-testid="confirm-delete-store-btn"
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

export default StoresPage;
