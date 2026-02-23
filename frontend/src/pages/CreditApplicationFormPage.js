import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { 
  FilePlus, 
  User, 
  CreditCard as CreditIcon, 
  Camera,
  Upload,
  X,
  FileImage,
  Loader2,
  CheckCircle2,
  Building2,
  AlertCircle,
  Plus
} from 'lucide-react';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PRODUCT_CATEGORIES = [
  { value: 'LINEA_BLANCA', label: 'Línea Blanca' },
  { value: 'CELULARES', label: 'Celulares' },
  { value: 'MOTOCICLETAS', label: 'Motocicletas' },
  { value: 'DISPOSITIVOS', label: 'Dispositivos' }
];

const CONTRACT_TYPES = [
  { value: 'SALARIADO_FORMAL', label: 'Salariado Formal' },
  { value: 'SALARIADO_INFORMAL', label: 'Salariado Informal' },
  { value: 'INDEPENDIENTE', label: 'Independiente' },
  { value: 'INDEPENDIENTE_PROFESIONAL', label: 'Independiente Profesional' }
];

const REQUIRED_PHOTOS = [
  { type: 'DPI', label: 'Foto de DPI', required: true },
  { type: 'RECIBO_LUZ', label: 'Recibo de Luz', required: true }
];

const OPTIONAL_PHOTOS = [
  { type: 'ESTADO_CUENTA', label: 'Estado de Cuenta' },
  { type: 'CARTA_INGRESOS', label: 'Carta de Ingresos' },
  { type: 'CONSTANCIA_LABORAL', label: 'Constancia Laboral' }
];

const CreditApplicationFormPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    dpi: '',
    nit: '',
    credit_amount: '',
    down_payment: '0',
    product_category: '',
    contract_type: ''
  });
  const [photos, setPhotos] = useState({});
  const [optionalPhotos, setOptionalPhotos] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const fileInputRefs = useRef({});

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileSelect = useCallback(async (type, event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor seleccione un archivo de imagen');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('El archivo no debe superar los 5MB');
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = (e) => {
      setPhotos(prev => ({
        ...prev,
        [type]: {
          type,
          filename: file.name,
          data: e.target.result
        }
      }));
    };
    reader.readAsDataURL(file);
  }, []);

  const handleOptionalFileSelect = useCallback(async (index, event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Por favor seleccione un archivo de imagen');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('El archivo no debe superar los 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setOptionalPhotos(prev => {
        const updated = [...prev];
        updated[index] = {
          ...updated[index],
          filename: file.name,
          data: e.target.result
        };
        return updated;
      });
    };
    reader.readAsDataURL(file);
  }, []);

  const removePhoto = (type) => {
    setPhotos(prev => {
      const updated = { ...prev };
      delete updated[type];
      return updated;
    });
  };

  const addOptionalPhoto = () => {
    setOptionalPhotos(prev => [...prev, { type: '', filename: '', data: '' }]);
  };

  const removeOptionalPhoto = (index) => {
    setOptionalPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const updateOptionalPhotoType = (index, type) => {
    setOptionalPhotos(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], type };
      return updated;
    });
  };

  const validateForm = () => {
    if (!formData.dpi || formData.dpi.length < 13) {
      toast.error('El DPI debe tener al menos 13 dígitos');
      return false;
    }
    if (!formData.nit) {
      toast.error('El NIT es requerido');
      return false;
    }
    if (!formData.credit_amount || parseFloat(formData.credit_amount) <= 0) {
      toast.error('El monto de crédito debe ser mayor a 0');
      return false;
    }
    if (!formData.product_category) {
      toast.error('Seleccione una categoría de producto');
      return false;
    }
    if (!formData.contract_type) {
      toast.error('Seleccione un tipo de contrato laboral');
      return false;
    }
    if (!photos.DPI) {
      toast.error('La foto del DPI es requerida');
      return false;
    }
    if (!photos.RECIBO_LUZ) {
      toast.error('La foto del recibo de luz es requerida');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    setIsProcessing(true);

    try {
      // Prepare photos array
      const allPhotos = [
        ...Object.values(photos),
        ...optionalPhotos.filter(p => p.type && p.data)
      ];

      // Create application
      const applicationData = {
        dpi: formData.dpi,
        nit: formData.nit,
        credit_amount: parseFloat(formData.credit_amount),
        down_payment: parseFloat(formData.down_payment) || 0,
        product_category: formData.product_category,
        contract_type: formData.contract_type,
        photos: allPhotos
      };

      const createResponse = await axios.post(`${API_URL}/credit-applications`, applicationData);
      const applicationId = createResponse.data.id;

      // Process with financial entities (simulate delay)
      await new Promise(resolve => setTimeout(resolve, 2000));

      const processResponse = await axios.post(`${API_URL}/credit-applications/${applicationId}/process`);
      setResults(processResponse.data);
      
      toast.success('Solicitud procesada exitosamente');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al procesar la solicitud');
      setIsProcessing(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show results if available
  if (results) {
    return (
      <div className="space-y-6 animate-fade-in" data-testid="credit-results-page">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Resultados de Precalificación
              </h1>
              <p className="text-sm text-slate-500">
                Solicitud #{results.id.slice(0, 8).toUpperCase()}
              </p>
            </div>
          </div>
          <Button onClick={() => navigate('/credit-applications')} variant="outline">
            Ver Historial
          </Button>
        </div>

        {/* Client Info */}
        <Card className="border-slate-200">
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-slate-500">DPI</p>
                <p className="font-medium text-slate-800">{results.dpi}</p>
              </div>
              <div>
                <p className="text-slate-500">Monto Solicitado</p>
                <p className="font-medium text-slate-800">Q{results.credit_amount.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-slate-500">Enganche</p>
                <p className="font-medium text-slate-800">Q{results.down_payment.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-slate-500">Categoría</p>
                <p className="font-medium text-slate-800">
                  {PRODUCT_CATEGORIES.find(c => c.value === results.product_category)?.label}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Financial Responses - 3 columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" data-testid="financial-responses">
          {results.financial_responses.map((response, index) => (
            <Card 
              key={index}
              className={`border-2 transition-all duration-300 ${
                response.status === 'APPROVED' 
                  ? 'border-emerald-200 bg-gradient-to-br from-white to-emerald-50/50' 
                  : 'border-red-200 bg-gradient-to-br from-white to-red-50/50'
              }`}
              data-testid={`response-card-${response.entity_id}`}
            >
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {response.entity_logo ? (
                      <div className="w-14 h-14 bg-white rounded-xl border border-slate-200 flex items-center justify-center overflow-hidden p-1">
                        <img src={response.entity_logo} alt={response.entity_name} className="w-full h-full object-contain" />
                      </div>
                    ) : (
                      <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                        response.status === 'APPROVED' ? 'bg-emerald-100' : 'bg-red-100'
                      }`}>
                        <Building2 className={`w-7 h-7 ${
                          response.status === 'APPROVED' ? 'text-emerald-600' : 'text-red-600'
                        }`} />
                      </div>
                    )}
                    <div>
                      <CardTitle className="text-lg">{response.entity_name}</CardTitle>
                      <p className="text-xs text-slate-500 font-mono">ID: {response.application_id}</p>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Status Badge */}
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${
                  response.status === 'APPROVED' 
                    ? 'bg-emerald-100 text-emerald-700' 
                    : 'bg-red-100 text-red-700'
                }`}>
                  {response.status === 'APPROVED' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <AlertCircle className="w-4 h-4" />
                  )}
                  {response.status === 'APPROVED' ? 'APROBADO' : 'RECHAZADO'}
                </div>

                {/* Client Identity */}
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 uppercase tracking-wider">Identidad</p>
                  <p className="font-semibold text-slate-800">{response.client_name}</p>
                  <p className="text-sm text-slate-500">DPI: {response.client_dpi}</p>
                </div>

                {response.status === 'APPROVED' && (
                  <>
                    {/* Approved Amount */}
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 uppercase tracking-wider">Monto Aprobado</p>
                      <p className="text-2xl font-bold text-emerald-600" style={{ fontFamily: 'Manrope, sans-serif' }}>
                        Q{response.approved_amount?.toLocaleString()}
                      </p>
                    </div>

                    {/* Monthly Payment */}
                    <div className="space-y-1 pt-2 border-t border-slate-200">
                      <p className="text-xs text-slate-500 uppercase tracking-wider">Cuota Mensual Máxima</p>
                      <p className="text-xl font-semibold text-slate-800">
                        Q{response.monthly_payment?.toLocaleString()} <span className="text-sm font-normal text-slate-500">/mes</span>
                      </p>
                    </div>
                  </>
                )}

                {response.status === 'REJECTED' && (
                  <div className="pt-2 border-t border-slate-200">
                    <p className="text-sm text-red-600">
                      La solicitud no cumple con los criterios de aprobación de esta financiera.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Actions */}
        <div className="flex justify-center gap-4">
          <Button
            onClick={() => {
              setResults(null);
              setFormData({
                dpi: '',
                nit: '',
                credit_amount: '',
                down_payment: '0',
                product_category: '',
                contract_type: ''
              });
              setPhotos({});
              setOptionalPhotos([]);
              setIsProcessing(false);
            }}
            className="bg-[#0056D2] hover:bg-[#0044A5]"
            data-testid="new-application-btn"
          >
            <FilePlus className="w-4 h-4 mr-2" />
            Nueva Solicitud
          </Button>
        </div>
      </div>
    );
  }

  // Show loading state
  if (isProcessing) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] animate-fade-in" data-testid="processing-state">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-[#0056D2]/20 rounded-full" />
          <div className="w-24 h-24 border-4 border-[#0056D2] border-t-transparent rounded-full animate-spin absolute top-0 left-0" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <Building2 className="w-10 h-10 text-[#0056D2]" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mt-8 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
          Procesando Solicitud
        </h2>
        <p className="text-slate-500 text-center max-w-md">
          Enviando solicitud a las 3 financieras para precalificación...
        </p>
        <div className="flex items-center gap-4 mt-6">
          {['TU CREDITO', 'BANCO DE ANTIGUA', 'INTERCONSUMO'].map((name, i) => (
            <div key={i} className="flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-lg">
              <div className="w-2 h-2 bg-[#0056D2] rounded-full animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
              <span className="text-xs text-slate-600">{name}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Show form
  return (
    <div className="space-y-6 animate-fade-in" data-testid="credit-application-form">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-[#0056D2]/10 rounded-xl flex items-center justify-center">
          <FilePlus className="w-6 h-6 text-[#0056D2]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Nueva Solicitud de Crédito
          </h1>
          <p className="text-sm text-slate-500">Complete los datos del cliente para precalificación</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Data */}
          <Card className="border-slate-200">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="w-5 h-5 text-[#0056D2]" />
                Datos del Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dpi">DPI del Cliente *</Label>
                  <Input
                    id="dpi"
                    data-testid="dpi-input"
                    type="text"
                    value={formData.dpi}
                    onChange={(e) => handleInputChange('dpi', e.target.value.replace(/\D/g, ''))}
                    placeholder="1234567890123"
                    maxLength={13}
                  />
                  <p className="text-xs text-slate-500">{formData.dpi.length}/13 dígitos</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nit">Número de NIT *</Label>
                  <Input
                    id="nit"
                    data-testid="nit-input"
                    type="text"
                    value={formData.nit}
                    onChange={(e) => handleInputChange('nit', e.target.value)}
                    placeholder="12345678-9"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Credit Data */}
          <Card className="border-slate-200">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <CreditIcon className="w-5 h-5 text-[#0056D2]" />
                Datos del Crédito
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="credit_amount">Monto de Crédito (Capital) *</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">Q</span>
                    <Input
                      id="credit_amount"
                      data-testid="credit-amount-input"
                      type="number"
                      value={formData.credit_amount}
                      onChange={(e) => handleInputChange('credit_amount', e.target.value)}
                      placeholder="10,000"
                      className="pl-8"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="down_payment">Enganche Disponible (Opcional)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">Q</span>
                    <Input
                      id="down_payment"
                      data-testid="down-payment-input"
                      type="number"
                      value={formData.down_payment}
                      onChange={(e) => handleInputChange('down_payment', e.target.value)}
                      placeholder="0"
                      className="pl-8"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Categoría de Producto *</Label>
                  <Select
                    value={formData.product_category}
                    onValueChange={(value) => handleInputChange('product_category', value)}
                  >
                    <SelectTrigger data-testid="product-category-select">
                      <SelectValue placeholder="Seleccionar categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODUCT_CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Tipo de Contrato Laboral *</Label>
                  <Select
                    value={formData.contract_type}
                    onValueChange={(value) => handleInputChange('contract_type', value)}
                  >
                    <SelectTrigger data-testid="contract-type-select">
                      <SelectValue placeholder="Seleccionar tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {CONTRACT_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Required Photos */}
          <Card className="border-slate-200">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Camera className="w-5 h-5 text-[#0056D2]" />
                Fotografías Requeridas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {REQUIRED_PHOTOS.map((photo) => (
                  <div key={photo.type} className="space-y-2">
                    <Label>{photo.label} *</Label>
                    {photos[photo.type] ? (
                      <div className="relative border-2 border-emerald-400 bg-emerald-50/50 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                            <FileImage className="w-6 h-6 text-emerald-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-800 truncate">{photos[photo.type].filename}</p>
                            <p className="text-xs text-emerald-600">Archivo cargado</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removePhoto(photo.type)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <label className="block">
                        <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all">
                          <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                          <p className="text-sm text-slate-600">
                            Haz clic para subir o tomar foto
                          </p>
                          <p className="text-xs text-slate-400 mt-1">PNG, JPG hasta 5MB</p>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          className="hidden"
                          data-testid={`upload-${photo.type}`}
                          onChange={(e) => handleFileSelect(photo.type, e)}
                        />
                      </label>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Optional Photos */}
          <Card className="border-slate-200">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileImage className="w-5 h-5 text-[#0056D2]" />
                  Documentos Opcionales
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addOptionalPhoto}
                  data-testid="add-optional-photo-btn"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Agregar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {optionalPhotos.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">
                  No hay documentos opcionales agregados. Puede agregar estados de cuenta, cartas de ingresos o constancias laborales.
                </p>
              ) : (
                <div className="space-y-4">
                  {optionalPhotos.map((photo, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
                      <div className="flex-1 space-y-3">
                        <Select
                          value={photo.type}
                          onValueChange={(value) => updateOptionalPhotoType(index, value)}
                        >
                          <SelectTrigger data-testid={`optional-photo-type-${index}`}>
                            <SelectValue placeholder="Tipo de documento" />
                          </SelectTrigger>
                          <SelectContent>
                            {OPTIONAL_PHOTOS.map((opt) => (
                              <SelectItem key={opt.type} value={opt.type}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        
                        {photo.data ? (
                          <div className="flex items-center gap-2 text-sm text-emerald-600">
                            <CheckCircle2 className="w-4 h-4" />
                            {photo.filename}
                          </div>
                        ) : (
                          <label className="block">
                            <div className="border border-dashed border-slate-300 rounded-lg p-3 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all">
                              <p className="text-sm text-slate-500">Subir archivo</p>
                            </div>
                            <input
                              type="file"
                              accept="image/*"
                              capture="environment"
                              className="hidden"
                              data-testid={`upload-optional-${index}`}
                              onChange={(e) => handleOptionalFileSelect(index, e)}
                            />
                          </label>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeOptionalPhoto(index)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Summary */}
        <div className="space-y-6">
          <Card className="border-slate-200 sticky top-6">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Resumen de Solicitud</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">DPI</span>
                  <span className="font-medium">{formData.dpi || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">NIT</span>
                  <span className="font-medium">{formData.nit || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Monto</span>
                  <span className="font-medium">
                    {formData.credit_amount ? `Q${parseFloat(formData.credit_amount).toLocaleString()}` : '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Enganche</span>
                  <span className="font-medium">
                    Q{parseFloat(formData.down_payment || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Categoría</span>
                  <span className="font-medium">
                    {PRODUCT_CATEGORIES.find(c => c.value === formData.product_category)?.label || '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Contrato</span>
                  <span className="font-medium">
                    {CONTRACT_TYPES.find(c => c.value === formData.contract_type)?.label || '-'}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <p className="text-xs text-slate-500 mb-2">Documentos cargados:</p>
                <div className="space-y-1">
                  {photos.DPI && (
                    <div className="flex items-center gap-2 text-xs text-emerald-600">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>DPI</span>
                    </div>
                  )}
                  {photos.RECIBO_LUZ && (
                    <div className="flex items-center gap-2 text-xs text-emerald-600">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Recibo de Luz</span>
                    </div>
                  )}
                  {optionalPhotos.filter(p => p.data).map((p, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-emerald-600">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{OPTIONAL_PHOTOS.find(o => o.type === p.type)?.label || p.type}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                data-testid="submit-application-btn"
                className="w-full bg-[#0056D2] hover:bg-[#0044A5] h-12"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Procesando...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    Generar Solicitud
                  </span>
                )}
              </Button>

              <p className="text-xs text-slate-500 text-center">
                La solicitud será enviada a las 3 financieras para precalificación
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CreditApplicationFormPage;
