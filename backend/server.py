from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import jwt
import bcrypt
import random
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'credit-platform-secret-key-2024')
JWT_ALGORITHM = "HS256"

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI(title="Plataforma de Crédito Unificada")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserCreate(BaseModel):
    username: str
    password: str
    role: str = "advisor"  # admin or advisor
    store_id: Optional[str] = None
    full_name: str

class UserUpdate(BaseModel):
    username: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None
    store_id: Optional[str] = None
    full_name: Optional[str] = None
    active: Optional[bool] = None

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    username: str
    role: str
    store_id: Optional[str] = None
    full_name: str
    active: bool
    created_at: str

class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    token: str
    user: UserResponse

class StoreCreate(BaseModel):
    name: str
    segment: str  # MAX or TECNOFACIL
    code: str
    address: Optional[str] = None

class StoreUpdate(BaseModel):
    name: Optional[str] = None
    segment: Optional[str] = None
    code: Optional[str] = None
    address: Optional[str] = None
    active: Optional[bool] = None

class StoreResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    segment: str
    code: str
    address: Optional[str] = None
    active: bool
    created_at: str

class FinancialEntityCreate(BaseModel):
    name: str
    code: str
    description: Optional[str] = None
    logo_url: Optional[str] = None
    api_url: Optional[str] = None
    api_key: Optional[str] = None

class FinancialEntityUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    api_url: Optional[str] = None
    api_key: Optional[str] = None
    active: Optional[bool] = None

class FinancialEntityResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    code: str
    description: Optional[str] = None
    logo_url: Optional[str] = None
    api_url: Optional[str] = None
    active: bool
    created_at: str

class PhotoDocument(BaseModel):
    type: str  # DPI, RECIBO_LUZ, ESTADO_CUENTA, CARTA_INGRESOS, CONSTANCIA_LABORAL
    filename: str
    data: str  # base64 encoded

class FinancialResponse(BaseModel):
    entity_id: str
    entity_name: str
    entity_logo: Optional[str] = None
    status: str  # APPROVED or REJECTED
    client_name: str
    client_dpi: str
    approved_amount: Optional[float] = None
    monthly_payment: Optional[float] = None
    application_id: str
    processed_at: str

class CreditApplicationCreate(BaseModel):
    dpi: str
    nit: str
    credit_amount: float
    down_payment: float = 0
    product_category: str  # LINEA_BLANCA, CELULARES, MOTOCICLETAS, DISPOSITIVOS
    contract_type: str  # SALARIADO_FORMAL, SALARIADO_INFORMAL, INDEPENDIENTE, INDEPENDIENTE_PROFESIONAL
    photos: List[PhotoDocument] = []
    client_name: Optional[str] = None  # Se genera si no se proporciona

class CreditApplicationResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    dpi: str
    nit: str
    credit_amount: float
    down_payment: float
    product_category: str
    contract_type: str
    photos: List[PhotoDocument] = []
    store_id: Optional[str] = ""
    store_name: Optional[str] = ""
    client_name: Optional[str] = ""
    user_id: str
    financial_responses: List[FinancialResponse] = []
    status: str  # PENDING, PROCESSED
    created_at: str

# ==================== HELPERS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_token(user_id: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc).timestamp() + 86400  # 24 hours
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="Usuario no encontrado")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")

def generate_random_name():
    first_names = ["Juan", "María", "Carlos", "Ana", "Pedro", "Lucía", "Miguel", "Sofia", "José", "Carmen", "Roberto", "Patricia", "Fernando", "Laura", "Luis"]
    last_names = ["García", "López", "Martínez", "Rodríguez", "Hernández", "González", "Pérez", "Sánchez", "Ramírez", "Torres", "Flores", "Rivera", "Gómez", "Díaz", "Reyes"]
    return f"{random.choice(first_names)} {random.choice(last_names)} {random.choice(last_names)}"

def simulate_financial_response(entity: dict, dpi: str, amount: float, client_name: str, force_reject: bool = False) -> FinancialResponse:
    """Simula respuesta aleatoria de una financiera"""
    # Si force_reject es True, siempre rechaza
    if force_reject:
        is_approved = False
    else:
        is_approved = random.choice([True, False])
    
    if is_approved:
        # Monto aprobado entre 50% y 100% del solicitado
        approved_amount = round(random.uniform(amount * 0.5, amount), 2)
        # Cuota mensual (simulando plazo de 12-36 meses)
        months = random.choice([12, 18, 24, 36])
        monthly_payment = round(approved_amount / months * 1.15, 2)  # 15% interés
    else:
        approved_amount = None
        monthly_payment = None
    
    return FinancialResponse(
        entity_id=entity["id"],
        entity_name=entity["name"],
        entity_logo=entity.get("logo_url"),
        status="APPROVED" if is_approved else "REJECTED",
        client_name=client_name,
        client_dpi=dpi,
        approved_amount=approved_amount,
        monthly_payment=monthly_payment,
        application_id=str(uuid.uuid4())[:8].upper(),
        processed_at=datetime.now(timezone.utc).isoformat()
    )

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    user = await db.users.find_one({"username": request.username}, {"_id": 0})
    if not user or not verify_password(request.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Credenciales inválidas")
    if not user.get("active", True):
        raise HTTPException(status_code=401, detail="Usuario desactivado")
    
    token = create_token(user["id"], user["role"])
    return LoginResponse(
        token=token,
        user=UserResponse(
            id=user["id"],
            username=user["username"],
            role=user["role"],
            store_id=user.get("store_id"),
            full_name=user["full_name"],
            active=user.get("active", True),
            created_at=user["created_at"]
        )
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user["id"],
        username=current_user["username"],
        role=current_user["role"],
        store_id=current_user.get("store_id"),
        full_name=current_user["full_name"],
        active=current_user.get("active", True),
        created_at=current_user["created_at"]
    )

# ==================== USERS ENDPOINTS ====================

@api_router.get("/users", response_model=List[UserResponse])
async def get_users(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Acceso denegado")
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return [UserResponse(**u) for u in users]

@api_router.post("/users", response_model=UserResponse)
async def create_user(user: UserCreate, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    existing = await db.users.find_one({"username": user.username})
    if existing:
        raise HTTPException(status_code=400, detail="El usuario ya existe")
    
    user_doc = {
        "id": str(uuid.uuid4()),
        "username": user.username,
        "password_hash": hash_password(user.password),
        "role": user.role,
        "store_id": user.store_id,
        "full_name": user.full_name,
        "active": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    del user_doc["password_hash"]
    del user_doc["_id"]
    return UserResponse(**user_doc)

@api_router.put("/users/{user_id}", response_model=UserResponse)
async def update_user(user_id: str, user: UserUpdate, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    update_data = {k: v for k, v in user.model_dump().items() if v is not None}
    if "password" in update_data:
        update_data["password_hash"] = hash_password(update_data.pop("password"))
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")
    
    result = await db.users.update_one({"id": user_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    updated = await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0})
    return UserResponse(**updated)

@api_router.delete("/users/{user_id}")
async def delete_user(user_id: str, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    result = await db.users.delete_one({"id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return {"message": "Usuario eliminado"}

# ==================== STORES ENDPOINTS ====================

@api_router.get("/stores", response_model=List[StoreResponse])
async def get_stores(segment: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if segment:
        query["segment"] = segment
    stores = await db.stores.find(query, {"_id": 0}).to_list(1000)
    return [StoreResponse(**s) for s in stores]

@api_router.post("/stores", response_model=StoreResponse)
async def create_store(store: StoreCreate, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    existing = await db.stores.find_one({"code": store.code})
    if existing:
        raise HTTPException(status_code=400, detail="El código de tienda ya existe")
    
    store_doc = {
        "id": str(uuid.uuid4()),
        "name": store.name,
        "segment": store.segment,
        "code": store.code,
        "address": store.address,
        "active": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.stores.insert_one(store_doc)
    del store_doc["_id"]
    return StoreResponse(**store_doc)

@api_router.put("/stores/{store_id}", response_model=StoreResponse)
async def update_store(store_id: str, store: StoreUpdate, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    update_data = {k: v for k, v in store.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")
    
    result = await db.stores.update_one({"id": store_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Tienda no encontrada")
    
    updated = await db.stores.find_one({"id": store_id}, {"_id": 0})
    return StoreResponse(**updated)

@api_router.delete("/stores/{store_id}")
async def delete_store(store_id: str, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    result = await db.stores.delete_one({"id": store_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Tienda no encontrada")
    return {"message": "Tienda eliminada"}

# ==================== FINANCIAL ENTITIES ENDPOINTS ====================

@api_router.get("/financial-entities", response_model=List[FinancialEntityResponse])
async def get_financial_entities(current_user: dict = Depends(get_current_user)):
    entities = await db.financial_entities.find({}, {"_id": 0, "api_key": 0}).to_list(100)
    return [FinancialEntityResponse(**e) for e in entities]

@api_router.post("/financial-entities", response_model=FinancialEntityResponse)
async def create_financial_entity(entity: FinancialEntityCreate, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    existing = await db.financial_entities.find_one({"code": entity.code})
    if existing:
        raise HTTPException(status_code=400, detail="El código de entidad ya existe")
    
    entity_doc = {
        "id": str(uuid.uuid4()),
        "name": entity.name,
        "code": entity.code,
        "description": entity.description,
        "logo_url": entity.logo_url,
        "api_url": entity.api_url,
        "api_key": entity.api_key,
        "active": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.financial_entities.insert_one(entity_doc)
    del entity_doc["_id"]
    del entity_doc["api_key"]
    return FinancialEntityResponse(**entity_doc)

@api_router.put("/financial-entities/{entity_id}", response_model=FinancialEntityResponse)
async def update_financial_entity(entity_id: str, entity: FinancialEntityUpdate, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    update_data = {k: v for k, v in entity.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")
    
    result = await db.financial_entities.update_one({"id": entity_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Entidad no encontrada")
    
    updated = await db.financial_entities.find_one({"id": entity_id}, {"_id": 0, "api_key": 0})
    return FinancialEntityResponse(**updated)

@api_router.delete("/financial-entities/{entity_id}")
async def delete_financial_entity(entity_id: str, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    result = await db.financial_entities.delete_one({"id": entity_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Entidad no encontrada")
    return {"message": "Entidad financiera eliminada"}

# ==================== CREDIT APPLICATIONS ENDPOINTS ====================

@api_router.get("/credit-applications", response_model=List[CreditApplicationResponse])
async def get_credit_applications(current_user: dict = Depends(get_current_user)):
    query = {}
    if current_user["role"] != "admin":
        query["user_id"] = current_user["id"]
    
    applications = await db.credit_applications.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return [CreditApplicationResponse(**a) for a in applications]

@api_router.get("/credit-applications/{app_id}", response_model=CreditApplicationResponse)
async def get_credit_application(app_id: str, current_user: dict = Depends(get_current_user)):
    app = await db.credit_applications.find_one({"id": app_id}, {"_id": 0})
    if not app:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada")
    
    if current_user["role"] != "admin" and app["user_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Acceso denegado")
    
    return CreditApplicationResponse(**app)

@api_router.post("/credit-applications", response_model=CreditApplicationResponse)
async def create_credit_application(application: CreditApplicationCreate, current_user: dict = Depends(get_current_user)):
    # Obtener nombre de tienda si existe
    store_name = ""
    store_id = current_user.get("store_id") or ""
    if store_id:
        store = await db.stores.find_one({"id": store_id}, {"_id": 0})
        if store:
            store_name = store.get("name", "")
    
    # Generar nombre del cliente si no se proporciona
    client_name = application.client_name or generate_random_name()
    
    app_doc = {
        "id": str(uuid.uuid4()),
        "dpi": application.dpi,
        "nit": application.nit,
        "credit_amount": application.credit_amount,
        "down_payment": application.down_payment,
        "product_category": application.product_category,
        "contract_type": application.contract_type,
        "photos": [p.model_dump() for p in application.photos],
        "store_id": store_id,
        "store_name": store_name,
        "client_name": client_name,
        "user_id": current_user["id"],
        "financial_responses": [],
        "status": "PENDING",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.credit_applications.insert_one(app_doc)
    del app_doc["_id"]
    return CreditApplicationResponse(**app_doc)

@api_router.post("/credit-applications/{app_id}/process", response_model=CreditApplicationResponse)
async def process_credit_application(app_id: str, current_user: dict = Depends(get_current_user)):
    """Procesa la solicitud con todas las financieras activas"""
    app = await db.credit_applications.find_one({"id": app_id}, {"_id": 0})
    if not app:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada")
    
    # Get active financial entities
    entities = await db.financial_entities.find({"active": True}, {"_id": 0}).to_list(100)
    
    if not entities:
        raise HTTPException(status_code=400, detail="No hay entidades financieras activas")
    
    # Usar el nombre del cliente guardado o generar uno nuevo
    client_name = app.get("client_name") or generate_random_name()
    
    # 20% de probabilidad de que TODAS las financieras rechacen
    force_all_reject = random.random() < 0.2
    
    # Simulate responses from each entity
    responses = []
    for entity in entities:
        response = simulate_financial_response(
            entity, 
            app["dpi"], 
            app["credit_amount"], 
            client_name,
            force_reject=force_all_reject
        )
        responses.append(response.model_dump())
    
    # Update application
    await db.credit_applications.update_one(
        {"id": app_id},
        {"$set": {"financial_responses": responses, "status": "PROCESSED", "client_name": client_name}}
    )
    
    app["financial_responses"] = responses
    app["status"] = "PROCESSED"
    app["client_name"] = client_name
    return CreditApplicationResponse(**app)

# ==================== DASHBOARD STATS ====================

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    query = {}
    if current_user["role"] != "admin":
        query["user_id"] = current_user["id"]
    
    total_apps = await db.credit_applications.count_documents(query)
    pending_apps = await db.credit_applications.count_documents({**query, "status": "PENDING"})
    processed_apps = await db.credit_applications.count_documents({**query, "status": "PROCESSED"})
    
    total_stores = await db.stores.count_documents({"active": True})
    total_users = await db.users.count_documents({"active": True})
    total_entities = await db.financial_entities.count_documents({"active": True})
    
    # Calculate approval rate
    pipeline = [
        {"$match": {**query, "status": "PROCESSED"}},
        {"$unwind": "$financial_responses"},
        {"$group": {
            "_id": None,
            "total": {"$sum": 1},
            "approved": {"$sum": {"$cond": [{"$eq": ["$financial_responses.status", "APPROVED"]}, 1, 0]}}
        }}
    ]
    approval_data = await db.credit_applications.aggregate(pipeline).to_list(1)
    approval_rate = 0
    if approval_data and approval_data[0]["total"] > 0:
        approval_rate = round((approval_data[0]["approved"] / approval_data[0]["total"]) * 100, 1)
    
    return {
        "total_applications": total_apps,
        "pending_applications": pending_apps,
        "processed_applications": processed_apps,
        "total_stores": total_stores,
        "total_users": total_users,
        "total_financial_entities": total_entities,
        "approval_rate": approval_rate
    }

# ==================== INITIALIZATION ====================

@api_router.post("/init-data")
async def init_data():
    """Initialize default data"""
    # Check if already initialized
    existing_user = await db.users.find_one({"username": "admin"})
    if existing_user:
        return {"message": "Data already initialized"}
    
    # Create admin user
    admin_user = {
        "id": str(uuid.uuid4()),
        "username": "admin",
        "password_hash": hash_password("admin123"),
        "role": "admin",
        "store_id": None,
        "full_name": "Administrador del Sistema",
        "active": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(admin_user)
    
    # Create financial entities
    financial_entities = [
        {"name": "TU CREDITO", "code": "TC", "description": "Financiera Tu Crédito - Soluciones financieras accesibles"},
        {"name": "BANCO DE ANTIGUA", "code": "BA", "description": "Banco de Antigua - Tu banco de confianza"},
        {"name": "INTERCONSUMO", "code": "IC", "description": "Interconsumo - Créditos para todos"}
    ]
    
    for entity in financial_entities:
        entity_doc = {
            "id": str(uuid.uuid4()),
            "name": entity["name"],
            "code": entity["code"],
            "description": entity["description"],
            "api_url": None,
            "api_key": None,
            "active": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.financial_entities.insert_one(entity_doc)
    
    # Create TECNOFACIL stores (170)
    departments = ["Guatemala", "Quetzaltenango", "Escuintla", "Mixco", "Villa Nueva", "Petén", "San Marcos", "Huehuetenango", "Cobán", "Chiquimula"]
    for i in range(1, 171):
        dept = departments[(i - 1) % len(departments)]
        store_doc = {
            "id": str(uuid.uuid4()),
            "name": f"TECNOFACIL {dept} {((i-1) // len(departments)) + 1}",
            "segment": "TECNOFACIL",
            "code": f"TF-{str(i).zfill(3)}",
            "address": f"Centro Comercial {dept}, Local {i}",
            "active": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.stores.insert_one(store_doc)
    
    # Create MAX stores (10)
    max_locations = ["Zona 1", "Zona 4", "Zona 9", "Zona 10", "Zona 11", "Zona 12", "Zona 14", "Zona 15", "Zona 17", "Zona 18"]
    for i in range(1, 11):
        store_doc = {
            "id": str(uuid.uuid4()),
            "name": f"MAX {max_locations[i-1]}",
            "segment": "MAX",
            "code": f"MAX-{str(i).zfill(3)}",
            "address": f"Centro Comercial {max_locations[i-1]}, Guatemala",
            "active": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.stores.insert_one(store_doc)
    
    return {"message": "Data initialized successfully"}

@api_router.get("/")
async def root():
    return {"message": "Plataforma de Crédito Unificada API"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
