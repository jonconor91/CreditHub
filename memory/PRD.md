# CreditHub - Plataforma Unificada de Crédito

## Problem Statement
Plataforma web responsive para retail (MAX y TECNOFACIL) que unifica solicitudes de crédito con 3 financieras aliadas (TU CREDITO, BANCO DE ANTIGUA, INTERCONSUMO), reduciendo tiempos de espera y mejorando la experiencia del cliente.

## User Personas
1. **Administrador**: Gestiona usuarios, tiendas y configuración de financieras
2. **Asesor de Ventas**: Crea y procesa solicitudes de crédito para clientes

## Core Requirements (Static)
- Autenticación JWT con roles (Admin/Asesor)
- CRUD de usuarios con asignación de tiendas
- Catálogo de 180 tiendas (170 TECNOFACIL + 10 MAX)
- Configuración de financieras con API futura
- Formulario de solicitud de crédito con carga de fotos
- Procesamiento simultáneo con 3 financieras
- Visualización de respuestas en 3 columnas
- Historial de solicitudes

## What's Been Implemented (Jan 2026)

### Backend (FastAPI + MongoDB)
- ✅ Autenticación JWT completa
- ✅ CRUD Usuarios, Tiendas, Financieras
- ✅ Solicitudes de crédito con fotos (base64)
- ✅ Simulación de respuestas de financieras
- ✅ Dashboard con estadísticas

### Frontend (React + Shadcn UI)
- ✅ Login con credenciales de prueba
- ✅ Dashboard con métricas y accesos rápidos
- ✅ Gestión de usuarios (Admin only)
- ✅ Catálogo de tiendas con filtros por segmento
- ✅ Configuración de financieras
- ✅ Formulario de solicitud de crédito completo
- ✅ Pantalla de procesamiento con animación
- ✅ Resultados en 3 columnas (aprobado/rechazado)
- ✅ Historial de solicitudes con detalles

### Datos Iniciales
- Usuario admin (admin/admin123)
- 170 tiendas TECNOFACIL + 10 tiendas MAX
- 3 financieras configuradas

## Prioritized Backlog

### P0 (Crítico)
- [x] MVP completo con todos los módulos

### P1 (Alta Prioridad)
- [ ] Integración real con APIs de financieras
- [ ] Validación de DPI con RENAP
- [ ] Notificaciones por email al cliente

### P2 (Media)
- [ ] Reportes y exportación a Excel
- [ ] Dashboard con gráficos de tendencias
- [ ] Modo offline para asesores

### P3 (Baja)
- [ ] App móvil nativa
- [ ] Integración con WhatsApp para notificaciones
- [ ] Multi-idioma (español/inglés)

## Next Tasks
1. Integrar APIs reales de financieras cuando estén disponibles
2. Agregar validación de documentos con OCR
3. Implementar sistema de notificaciones
4. Agregar reportes gerenciales

## Tech Stack
- Backend: FastAPI, MongoDB, JWT
- Frontend: React 19, Shadcn UI, Tailwind CSS
- Deployment: Kubernetes (Emergent Platform)
