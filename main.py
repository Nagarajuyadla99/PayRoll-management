print("🔥 MAIN.PY LOADED WITH EXTENDED ROLES 🔥")

from fastapi import FastAPI, Depends, HTTPException, Path
from sqlalchemy.orm import Session
from database import Base, engine, get_db
from models import Worker
from pydantic import BaseModel, constr, EmailStr
from security import hash_password, verify_password
from auth import create_access_token
from datetime import timedelta
from dependencies import get_current_user
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from password_reset import router as password_reset_router


# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI()
app.include_router(password_reset_router)


origins = ["http://localhost:3000"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ===================== MODELS =====================

class WorkerCreate(BaseModel):
    name: str
    age: int
    email: EmailStr
    password: constr(min_length=6, max_length=72)
    role: str | None = "employee"
    salary: int | None = 18000


class WorkerLogin(BaseModel):
    name: str
    password: str


class WorkerUpdate(BaseModel):
    name: Optional[str] = None
    password: Optional[str] = None
    age: Optional[int] = None
    email: Optional[str] = None
    salary: Optional[float] = None
    role: Optional[str] = None


# ===================== ROLE HELPERS =====================

def require_superadmin(u=Depends(get_current_user)):
    if u.role != "superadmin":
        raise HTTPException(403, "Superadmin only")
    return u


def require_admin_or_super(u=Depends(get_current_user)):
    if u.role not in ["admin", "superadmin"]:
        raise HTTPException(403, "Admin access required")
    return u


def require_hr(u=Depends(get_current_user)):
    if u.role not in ["hr", "admin", "superadmin"]:
        raise HTTPException(403, "HR access required")
    return u


def require_teamlead(u=Depends(get_current_user)):
    if u.role not in ["teamlead", "manager", "admin", "superadmin","hr"]:
        raise HTTPException(403, "Teamlead access required")
    return u


def require_auditor(u=Depends(get_current_user)):
    if u.role not in ["auditor", "admin", "superadmin"]:
        raise HTTPException(403, "Auditor access required")
    return u


# ===================== ROLE CHANGE =====================

# ===================== ROLE CHANGE =====================

@app.put("/workers/{worker_id}/role")
def change_role(
    worker_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: Worker = Depends(get_current_user)
):

    # ONLY SuperAdmin can change roles
    if current_user.role != "superadmin":
        raise HTTPException(403, "Only SuperAdmin can change roles")

    worker = db.query(Worker).filter(Worker.id == worker_id).first()

    if not worker:
        raise HTTPException(404, "Worker not found")

    # Prevent self-demotion
    if worker.id == current_user.id:
        raise HTTPException(400, "Cannot change your own role")

    worker.role = payload["role"]

    db.commit()

    return {"message": "Role updated"}

# ===================== AUTH =====================

@app.post("/workers/login/")
def worker_login(worker: WorkerLogin, db: Session = Depends(get_db)):

    user = db.query(Worker).filter(Worker.name == worker.name).first()

    if not user or not verify_password(worker.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    access_token = create_access_token(
        data={
            "user_id": user.id,
            "sub": user.name,
            "role": user.role
        },
        expires_delta=timedelta(minutes=60)
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@app.get("/me")
def read_me(current_user: Worker = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "role": current_user.role,
        "age": current_user.age,
        "email": current_user.email,
        "salary": current_user.salary,
    }


# ===================== CREATE WORKER =====================

@app.post("/workers/")
def create_worker(
    worker: WorkerCreate,
    db: Session = Depends(get_db),
    current_user: Worker = Depends(get_current_user)
):

    existing = db.query(Worker).filter(Worker.email == worker.email).first()
    if existing:
        raise HTTPException(400, "User already exists")

    # ---- ROLE CREATION RULES ----

    if worker.role == "admin" and current_user.role != "superadmin":
        raise HTTPException(403, "Only superadmin can create admin")

    if worker.role == "hr" and current_user.role not in ["admin", "superadmin"]:
        raise HTTPException(403, "Only admin/superadmin can create HR")

    if current_user.role == "hr" and worker.role != "employee":
        raise HTTPException(403, "HR can create only employees")

    if worker.role == "superadmin":
        raise HTTPException(403, "Superadmin must be created manually")

    hashed_pwd = hash_password(worker.password)

    db_worker = Worker(
        name=worker.name,
        age=worker.age,
        password=hashed_pwd,
        email=worker.email,
        role=worker.role,
        salary=worker.salary
    )

    db.add(db_worker)
    db.commit()
    db.refresh(db_worker)

    return {
        "id": db_worker.id,
        "name": db_worker.name
    }


# ===================== GET ALL =====================
@app.get("/workers/")
def get_workers(
    db: Session = Depends(get_db),
    current_user: Worker = Depends(require_teamlead)
):

    query = db.query(Worker)

    # ❗ HIDE SUPERADMIN FROM OTHERS
    if current_user.role != "superadmin":
        query = query.filter(Worker.role != "superadmin")

    workers = query.all()

    result = []

    for w in workers:

        show_salary = False

        # Only HR & Superadmin see salary
        if current_user.role in ["hr", "superadmin"]:
            show_salary = True

        data = {
            "id": w.id,
            "name": w.name,
            "age": w.age,
            "email": w.email,
            "role": w.role
        }

        if show_salary:
            data["salary"] = w.salary

        result.append(data)

    return result


# ===================== GET SINGLE =====================

@app.get("/workers/{worker_id}")
def get_worker(
    worker_id: int = Path(..., gt=0),
    db: Session = Depends(get_db),
    current_user: Worker = Depends(get_current_user)
):

    worker = db.query(Worker).filter(Worker.id == worker_id).first()

    if not worker:
        raise HTTPException(404, "Worker not found")

    if current_user.role == "employee" and current_user.id != worker_id:
        raise HTTPException(403, "Access denied")

    show_salary = False

    if current_user.role in ["hr", "superadmin"]:
        show_salary = True

    if current_user.id == worker.id:
        show_salary = True

    data = {
        "id": worker.id,
        "name": worker.name,
        "age": worker.age,
        "email": worker.email,
        "role": worker.role
    }

    if show_salary:
        data["salary"] = worker.salary

    return data


# ===================== UPDATE =====================

@app.put("/workers/{id}")
def update_worker(
    id: int,
    worker_data: WorkerUpdate,
    db: Session = Depends(get_db),
    current_user: Worker = Depends(get_current_user)
):

    worker = db.query(Worker).filter(Worker.id == id).first()

    if not worker:
        raise HTTPException(404, "Worker not found")

    # ----- ROLE BASED UPDATE RULES -----

    if current_user.role == "employee":
        if current_user.id != id:
            raise HTTPException(403)
        allowed = ["name", "email", "password"]

    elif current_user.role == "teamlead":
        allowed = ["email"]

    elif current_user.role == "manager":
        allowed = ["email"]

    elif current_user.role == "hr":
        allowed = ["name", "age", "email", "salary"]

    elif current_user.role == "admin":
        allowed = ["name", "age", "email", "role"]

    elif current_user.role == "superadmin":
        allowed = ["name", "age", "email", "salary", "role", "password"]

    elif current_user.role == "auditor":
        raise HTTPException(403, "Read only role")

    else:
        raise HTTPException(403)

    for field, value in worker_data.dict(exclude_unset=True).items():

        if field not in allowed:
            continue

        if field == "password":
            worker.password = hash_password(value)
        else:
            setattr(worker, field, value)

    db.commit()

    return {"message": "Updated successfully"}


# ===================== DELETE =====================

@app.delete("/workers/{id}")
def delete_worker(
    id: int,
    db: Session = Depends(get_db),
    current_user: Worker = Depends(get_current_user)
):

    worker = db.query(Worker).filter(Worker.id == id).first()

    if not worker:
        raise HTTPException(404, "Worker not found")

    # Admin cannot delete superadmin
    if current_user.role == "admin" and worker.role == "superadmin":
        raise HTTPException(403)

    # Only admin or superadmin can delete
    if current_user.role not in ["admin", "superadmin"]:
        raise HTTPException(403)

    db.delete(worker)
    db.commit()

    return {"message": "Account deleted successfully"}
