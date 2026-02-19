from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Depends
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
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import base64
from PIL import Image
import io

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

JWT_SECRET = os.environ.get('JWT_SECRET', 'ewm-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'

class RegisterRequest(BaseModel):
    name: str
    phone: str
    telegram: str
    password: str

class LoginRequest(BaseModel):
    phone: str
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    uid: str
    name: str
    phone: str
    telegram: str
    photoUrl: Optional[str] = None
    upiId: Optional[str] = None
    upiName: Optional[str] = None
    totalIncome: float = 0
    totalPaid: float = 0
    totalPending: float = 0
    isAdmin: bool = False

class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    telegram: Optional[str] = None
    upiId: Optional[str] = None
    upiName: Optional[str] = None

class DashboardResponse(BaseModel):
    lifetimeEarning: float
    todayIncome: float
    yesterdayIncome: float
    pendingIncome: float

class EarningResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    userId: str
    type: str
    amount: float
    date: str
    status: str
    createdAt: str

class AddEarningRequest(BaseModel):
    userId: str
    type: str
    amount: float
    date: str

class PaymentRequest(BaseModel):
    userId: str
    earningIds: List[str]

class NotificationRequest(BaseModel):
    title: str
    message: str

class UpdateEarningRequest(BaseModel):
    amount: float

class AdminDashboardResponse(BaseModel):
    totalUsers: int
    totalEarningsAdded: float
    totalPendingPayment: float
    totalPaidAmount: float
    todayTotalPayable: float

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(uid: str, phone: str, isAdmin: bool = False) -> str:
    payload = {
        'uid': uid,
        'phone': phone,
        'isAdmin': isAdmin,
        'exp': datetime.now(timezone.utc) + timedelta(days=30)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = decode_token(token)
    user = await db.users.find_one({"uid": payload['uid']}, {"_id": 0, "passwordHash": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

async def get_admin_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    user = await get_current_user(credentials)
    if not user.get('isAdmin', False):
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

async def generate_unique_uid() -> str:
    # Get the count of all users to generate sequential UID
    user_count = await db.users.count_documents({})
    next_number = user_count + 1
    
    # Format with leading zeros (EWM01, EWM02, etc.)
    uid = f"EWM{str(next_number).zfill(2)}"
    
    # Check if UID already exists (in case of deletions)
    existing = await db.users.find_one({"uid": uid})
    if existing:
        # If exists, find the highest number by querying only UIDs
        all_uids = await db.users.find({}, {"uid": 1, "_id": 0}).limit(1000).to_list(1000)
        existing_numbers = []
        for user in all_uids:
            try:
                # Extract number from EWMxx format
                num = int(user['uid'].replace('EWM', ''))
                existing_numbers.append(num)
            except:
                pass
        
        if existing_numbers:
            next_number = max(existing_numbers) + 1
        else:
            next_number = 1
        
        uid = f"EWM{str(next_number).zfill(2)}"
    
    return uid

@api_router.post("/auth/register")
async def register(req: RegisterRequest):
    existing = await db.users.find_one({"phone": req.phone})
    if existing:
        raise HTTPException(status_code=400, detail="Phone number already registered")
    
    uid = await generate_unique_uid()
    
    is_first_user = await db.users.count_documents({}) == 0
    is_admin = is_first_user or req.phone == "9999999999"
    
    user_doc = {
        "uid": uid,
        "name": req.name,
        "phone": req.phone,
        "telegram": req.telegram,
        "passwordHash": hash_password(req.password),
        "photoUrl": None,
        "upiId": None,
        "upiName": None,
        "totalIncome": 0,
        "totalPaid": 0,
        "totalPending": 0,
        "isAdmin": is_admin,
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    token = create_token(uid, req.phone, is_admin)
    
    return {
        "token": token,
        "user": UserResponse(**{k: v for k, v in user_doc.items() if k != 'passwordHash'})
    }

@api_router.post("/auth/login")
async def login(req: LoginRequest):
    user = await db.users.find_one({"phone": req.phone})
    if not user or not verify_password(req.password, user['passwordHash']):
        raise HTTPException(status_code=401, detail="Invalid phone or password")
    
    token = create_token(user['uid'], user['phone'], user.get('isAdmin', False))
    user_data = {k: v for k, v in user.items() if k not in ['passwordHash', '_id']}
    
    return {
        "token": token,
        "user": UserResponse(**user_data)
    }

@api_router.get("/user/profile", response_model=UserResponse)
async def get_profile(user = Depends(get_current_user)):
    return UserResponse(**user)

@api_router.put("/user/profile")
async def update_profile(req: UpdateProfileRequest, user = Depends(get_current_user)):
    update_data = {k: v for k, v in req.model_dump().items() if v is not None}
    
    if update_data:
        await db.users.update_one(
            {"uid": user['uid']},
            {"$set": update_data}
        )
    
    updated_user = await db.users.find_one({"uid": user['uid']}, {"_id": 0, "passwordHash": 0})
    return UserResponse(**updated_user)

@api_router.post("/user/upload-photo")
async def upload_photo(file: UploadFile = File(...), user = Depends(get_current_user)):
    contents = await file.read()
    
    try:
        image = Image.open(io.BytesIO(contents))
        image.thumbnail((400, 400))
        
        buffer = io.BytesIO()
        image.save(buffer, format='JPEG', quality=85)
        image_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
        photo_url = f"data:image/jpeg;base64,{image_base64}"
        
        await db.users.update_one(
            {"uid": user['uid']},
            {"$set": {"photoUrl": photo_url}}
        )
        
        return {"photoUrl": photo_url}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid image: {str(e)}")

@api_router.get("/user/dashboard", response_model=DashboardResponse)
async def get_dashboard(user = Depends(get_current_user)):
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    yesterday_start = today_start - timedelta(days=1)
    
    # Limit earnings query to last 1000 records for performance
    earnings = await db.earnings.find({"userId": user['uid']}).limit(1000).to_list(1000)
    
    lifetime_earning = sum(e['amount'] for e in earnings)
    
    today_income = 0
    yesterday_income = 0
    for e in earnings:
        try:
            e_date = datetime.fromisoformat(e['date'])
            if e_date.tzinfo is None:
                e_date = e_date.replace(tzinfo=timezone.utc)
            
            if e_date >= today_start:
                today_income += e['amount']
            elif yesterday_start <= e_date < today_start:
                yesterday_income += e['amount']
        except:
            pass
    
    pending_income = sum(e['amount'] for e in earnings if e['status'] == 'pending')
    
    return DashboardResponse(
        lifetimeEarning=lifetime_earning,
        todayIncome=today_income,
        yesterdayIncome=yesterday_income,
        pendingIncome=pending_income
    )

@api_router.get("/user/earnings", response_model=List[EarningResponse])
async def get_earnings(work_type: Optional[str] = None, skip: int = 0, limit: int = 500, user = Depends(get_current_user)):
    query = {"userId": user['uid']}
    if work_type and work_type != 'all':
        query['type'] = work_type
    
    earnings = await db.earnings.find(query, {"_id": 0}).sort("createdAt", -1).skip(skip).limit(limit).to_list(limit)
    return [EarningResponse(**e) for e in earnings]

@api_router.get("/user/reports")
async def get_reports(
    filter_type: str = 'all',
    work_type: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    limit: int = 1000,
    user = Depends(get_current_user)
):
    query = {"userId": user['uid']}
    
    if work_type and work_type != 'all':
        query['type'] = work_type
    
    if filter_type == 'daily':
        today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
        start_date = today_start.isoformat()
    elif filter_type == 'monthly':
        month_start = datetime.now(timezone.utc).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        start_date = month_start.isoformat()
    
    if start_date:
        query['date'] = {"$gte": start_date}
    if end_date:
        if 'date' not in query:
            query['date'] = {}
        query['date']['$lte'] = end_date
    
    earnings = await db.earnings.find(query, {"_id": 0}).limit(limit).to_list(limit)
    
    total_earnings = sum(e['amount'] for e in earnings)
    total_paid = sum(e['amount'] for e in earnings if e['status'] == 'paid')
    total_pending = sum(e['amount'] for e in earnings if e['status'] == 'pending')
    
    return {
        "earnings": [EarningResponse(**e) for e in earnings],
        "totalEarnings": total_earnings,
        "totalPaid": total_paid,
        "totalPending": total_pending
    }

@api_router.get("/user/payment-history")
async def get_payment_history(skip: int = 0, limit: int = 100, user = Depends(get_current_user)):
    earnings = await db.earnings.find(
        {"userId": user['uid'], "status": "paid"},
        {"_id": 0}
    ).sort("createdAt", -1).skip(skip).limit(limit).to_list(limit)
    
    return [EarningResponse(**e) for e in earnings]

@api_router.get("/admin/dashboard", response_model=AdminDashboardResponse)
async def admin_dashboard(user = Depends(get_admin_user)):
    total_users = await db.users.count_documents({"isAdmin": False})
    
    # Use aggregation pipeline for better performance
    pipeline = [
        {"$group": {
            "_id": None,
            "totalEarnings": {"$sum": "$amount"},
            "totalPending": {
                "$sum": {
                    "$cond": [{"$eq": ["$status", "pending"]}, "$amount", 0]
                }
            },
            "totalPaid": {
                "$sum": {
                    "$cond": [{"$eq": ["$status", "paid"]}, "$amount", 0]
                }
            }
        }}
    ]
    
    result = await db.earnings.aggregate(pipeline).to_list(1)
    
    if result:
        total_earnings_added = result[0].get('totalEarnings', 0)
        total_pending = result[0].get('totalPending', 0)
        total_paid = result[0].get('totalPaid', 0)
    else:
        total_earnings_added = 0
        total_pending = 0
        total_paid = 0
    
    # Calculate today's payable using aggregation
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    today_pipeline = [
        {"$match": {
            "status": "pending",
            "date": {"$gte": today_start.isoformat()}
        }},
        {"$group": {
            "_id": None,
            "todayPayable": {"$sum": "$amount"}
        }}
    ]
    
    today_result = await db.earnings.aggregate(today_pipeline).to_list(1)
    today_payable = today_result[0]['todayPayable'] if today_result else 0
    
    return AdminDashboardResponse(
        totalUsers=total_users,
        totalEarningsAdded=total_earnings_added,
        totalPendingPayment=total_pending,
        totalPaidAmount=total_paid,
        todayTotalPayable=today_payable
    )

@api_router.get("/admin/users")
async def get_all_users(skip: int = 0, limit: int = 100, user = Depends(get_admin_user)):
    # Add pagination support with default limit of 100
    users = await db.users.find(
        {"isAdmin": False},
        {"_id": 0, "passwordHash": 0}
    ).skip(skip).limit(limit).to_list(limit)
    return [UserResponse(**u) for u in users]

@api_router.post("/admin/earnings")
async def add_earning(req: AddEarningRequest, user = Depends(get_admin_user)):
    target_user = await db.users.find_one({"uid": req.userId})
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    earning_doc = {
        "id": str(uuid.uuid4()),
        "userId": req.userId,
        "type": req.type,
        "amount": req.amount,
        "date": req.date,
        "status": "pending",
        "addedBy": user['uid'],
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    
    await db.earnings.insert_one(earning_doc)
    
    new_total_income = target_user.get('totalIncome', 0) + req.amount
    new_total_pending = target_user.get('totalPending', 0) + req.amount
    
    await db.users.update_one(
        {"uid": req.userId},
        {"$set": {
            "totalIncome": new_total_income,
            "totalPending": new_total_pending
        }}
    )
    
    return {"message": "Earning added successfully", "earning": EarningResponse(**earning_doc)}

@api_router.get("/admin/earnings")
async def get_all_earnings(
    work_type: Optional[str] = None,
    status: Optional[str] = None,
    userId: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    user = Depends(get_admin_user)
):
    query = {}
    if work_type and work_type != 'all':
        query['type'] = work_type
    if status and status != 'all':
        query['status'] = status
    if userId:
        query['userId'] = userId
    
    earnings = await db.earnings.find(query, {"_id": 0}).sort("createdAt", -1).skip(skip).limit(limit).to_list(limit)
    return [EarningResponse(**e) for e in earnings]

@api_router.get("/admin/user/{userId}/earnings")
async def get_user_earnings(userId: str, limit: int = 500, user = Depends(get_admin_user)):
    earnings = await db.earnings.find({"userId": userId}, {"_id": 0}).sort("createdAt", -1).limit(limit).to_list(limit)
    
    total_payable = sum(e['amount'] for e in earnings if e['status'] == 'pending')
    
    target_user = await db.users.find_one({"uid": userId}, {"_id": 0, "passwordHash": 0})
    
    return {
        "user": UserResponse(**target_user) if target_user else None,
        "earnings": [EarningResponse(**e) for e in earnings],
        "totalPayable": total_payable
    }

@api_router.post("/admin/pay")
async def process_payment(req: PaymentRequest, user = Depends(get_admin_user)):
    earnings = await db.earnings.find(
        {"userId": req.userId, "id": {"$in": req.earningIds}, "status": "pending"},
        {"_id": 0}
    ).to_list(None)
    
    if not earnings:
        raise HTTPException(status_code=404, detail="No pending earnings found")
    
    total_amount = sum(e['amount'] for e in earnings)
    
    await db.earnings.update_many(
        {"userId": req.userId, "id": {"$in": req.earningIds}},
        {"$set": {"status": "paid"}}
    )
    
    target_user = await db.users.find_one({"uid": req.userId})
    new_total_paid = target_user.get('totalPaid', 0) + total_amount
    new_total_pending = max(0, target_user.get('totalPending', 0) - total_amount)
    
    await db.users.update_one(
        {"uid": req.userId},
        {"$set": {
            "totalPaid": new_total_paid,
            "totalPending": new_total_pending
        }}
    )
    
    return {
        "message": "Payment processed successfully",
        "totalAmount": total_amount,
        "earningsUpdated": len(earnings)
    }

@api_router.delete("/admin/user/{userId}")
async def delete_user(userId: str, user = Depends(get_admin_user)):
    target_user = await db.users.find_one({"uid": userId})
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if target_user.get('isAdmin', False):
        raise HTTPException(status_code=400, detail="Cannot delete admin user")
    
    await db.users.delete_one({"uid": userId})
    await db.earnings.delete_many({"userId": userId})
    
    return {"message": "User deleted successfully"}

@api_router.put("/admin/earning/{earningId}")
async def update_earning(earningId: str, req: UpdateEarningRequest, user = Depends(get_admin_user)):
    earning = await db.earnings.find_one({"id": earningId})
    if not earning:
        raise HTTPException(status_code=404, detail="Earning not found")
    
    old_amount = earning['amount']
    amount_diff = req.amount - old_amount
    
    await db.earnings.update_one(
        {"id": earningId},
        {"$set": {"amount": req.amount}}
    )
    
    target_user = await db.users.find_one({"uid": earning['userId']})
    new_total_income = target_user.get('totalIncome', 0) + amount_diff
    
    if earning['status'] == 'pending':
        new_total_pending = target_user.get('totalPending', 0) + amount_diff
        await db.users.update_one(
            {"uid": earning['userId']},
            {"$set": {
                "totalIncome": new_total_income,
                "totalPending": max(0, new_total_pending)
            }}
        )
    else:
        new_total_paid = target_user.get('totalPaid', 0) + amount_diff
        await db.users.update_one(
            {"uid": earning['userId']},
            {"$set": {
                "totalIncome": new_total_income,
                "totalPaid": max(0, new_total_paid)
            }}
        )
    
    return {"message": "Earning updated successfully", "newAmount": req.amount}

@api_router.post("/admin/broadcast-notification")
async def broadcast_notification(req: NotificationRequest, user = Depends(get_admin_user)):
    notification_doc = {
        "id": str(uuid.uuid4()),
        "title": req.title,
        "message": req.message,
        "sentBy": user['uid'],
        "sentAt": datetime.now(timezone.utc).isoformat(),
        "type": "broadcast"
    }
    
    await db.notifications.insert_one(notification_doc)
    
    # Fetch users in batches of 100 for better performance
    batch_size = 100
    skip = 0
    total_notified = 0
    
    while True:
        users = await db.users.find(
            {"isAdmin": False}, 
            {"_id": 0, "uid": 1}
        ).skip(skip).limit(batch_size).to_list(batch_size)
        
        if not users:
            break
        
        # Prepare batch insert
        user_notifications = []
        for u in users:
            user_notifications.append({
                "id": str(uuid.uuid4()),
                "userId": u['uid'],
                "notificationId": notification_doc['id'],
                "title": req.title,
                "message": req.message,
                "read": False,
                "createdAt": datetime.now(timezone.utc).isoformat()
            })
        
        # Batch insert for better performance
        if user_notifications:
            await db.user_notifications.insert_many(user_notifications)
            total_notified += len(user_notifications)
        
        skip += batch_size
    
    return {
        "message": "Notification broadcasted successfully",
        "usersNotified": total_notified
    }

@api_router.get("/user/notifications")
async def get_user_notifications(user = Depends(get_current_user)):
    notifications = await db.user_notifications.find(
        {"userId": user['uid']},
        {"_id": 0}
    ).sort("createdAt", -1).limit(50).to_list(50)
    
    return notifications

@api_router.put("/user/notifications/{notificationId}/read")
async def mark_notification_read(notificationId: str, user = Depends(get_current_user)):
    await db.user_notifications.update_one(
        {"id": notificationId, "userId": user['uid']},
        {"$set": {"read": True}}
    )
    return {"message": "Notification marked as read"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()