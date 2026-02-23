# CreditHub - Guía de Instalación Local

## Requisitos Previos
- Python 3.11+
- Node.js 18+
- MongoDB 6.0+ (local o Atlas)
- Git

## 1. Clonar el Proyecto
Si usaste "Save to GitHub":
```bash
git clone https://github.com/TU_USUARIO/TU_REPO.git
cd TU_REPO
```

## 2. Configurar Backend

```bash
cd backend

# Crear entorno virtual
python -m venv venv
source venv/bin/activate  # Linux/Mac
# o en Windows: venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Crear archivo .env
cat > .env << EOF
MONGO_URL=mongodb://localhost:27017
DB_NAME=credithub
CORS_ORIGINS=http://localhost:3000
JWT_SECRET=tu-clave-secreta-aqui
EOF

# Ejecutar servidor
uvicorn server:app --reload --port 8001
```

## 3. Configurar Frontend

```bash
cd frontend

# Instalar dependencias
yarn install

# Crear archivo .env
cat > .env << EOF
REACT_APP_BACKEND_URL=http://localhost:8001
EOF

# Ejecutar
yarn start
```

## 4. Importar Base de Datos

```bash
# Asegúrate de que MongoDB esté corriendo
# Importar colecciones desde la carpeta exports/

mongoimport --db credithub --collection users --file exports/users.json
mongoimport --db credithub --collection stores --file exports/stores.json
mongoimport --db credithub --collection financial_entities --file exports/financial_entities.json
mongoimport --db credithub --collection credit_applications --file exports/credit_applications.json
```

## 5. Acceder a la Aplicación

- Frontend: http://localhost:3000
- Backend API: http://localhost:8001/api

### Credenciales de Prueba
- Usuario: `admin`
- Contraseña: `admin123`

## Estructura del Proyecto

```
/
├── backend/
│   ├── server.py          # API FastAPI
│   ├── requirements.txt   # Dependencias Python
│   └── .env               # Variables de entorno
├── frontend/
│   ├── src/
│   │   ├── App.js         # Componente principal
│   │   ├── pages/         # Páginas de la app
│   │   ├── components/    # Componentes reutilizables
│   │   └── contexts/      # Context de autenticación
│   ├── package.json       # Dependencias Node
│   └── .env               # Variables de entorno
└── exports/               # Datos exportados de MongoDB
    ├── users.json
    ├── stores.json
    ├── financial_entities.json
    └── credit_applications.json
```

## Tecnologías Utilizadas

| Componente | Tecnología |
|------------|------------|
| Backend | Python 3.11 + FastAPI |
| Frontend | React 19 + Tailwind CSS + Shadcn UI |
| Base de Datos | MongoDB |
| Autenticación | JWT |

## Soporte
Para dudas o problemas, contacta al equipo de desarrollo.
