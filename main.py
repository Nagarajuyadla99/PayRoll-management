print("🔥 MAIN.PY LOADED 🔥")

from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from database import Base, engine, get_db
from models import Worker
from pydantic import BaseModel, constr
from security import hash_password, verify_password
from auth import create_access_token
from datetime import timedelta
from dependencies import get_current_user
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Path
from pydantic import BaseModel, EmailStr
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

from pydantic import BaseModel
from typing import Optional

class WorkerUpdate(BaseModel):
    name: Optional[str] = None
    password: Optional[str] = None
    age: Optional[int] = None
    email: Optional[str] = None
    salary: Optional[float] = None
    role: Optional[str] = None

def require_admin(current_user:Worker=Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access only")
    return current_user

def manager_or_admin(current_user:Worker = Depends(get_current_user)):
    if current_user.role not in ["manager","admin"]:
        raise HTTPException(status_code=403,detail="Manager or Admin access required")
    return current_user



@app.post("/workers/")
def create_worker(worker: WorkerCreate, 
                  db: Session = Depends(get_db),
                  current_user: Worker = Depends(require_admin)):
    existing = db.query(Worker).filter(Worker.email == worker.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="User already exists")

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


@app.post("/workers/login/")
def worker_login(worker: WorkerLogin, db: Session = Depends(get_db)):
    user = db.query(Worker).filter(Worker.name == worker.name).first()

    if not user or not verify_password(worker.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    access_token = create_access_token(
        data={"user_id": user.id,
              "sub": user.name,
              "role":user.role},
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
 

# ---------- Get all workers ----------
@app.get("/workers/")
def get_workers(db: Session = Depends(get_db),
                current_user: Worker = Depends(manager_or_admin)):
    workers = db.query(Worker).all()
    return [{"id": w.id,
              "name": w.name, 
              "age": w.age, 
             "email": w.email, 
             "role": w.role,
              }
                 for w in workers]



@app.get("/workers/{worker_id}")
def get_worker(worker_id: int =  Path(..., gt=0),
                db: Session = Depends(get_db),
                current_user: Worker = Depends(get_current_user)):
    worker = db.query(Worker).filter(Worker.id == worker_id).first()
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")
    if current_user.role == "employee" and current_user.id != worker_id:
        raise HTTPException(status_code=403, detail="Access denied")
    return {"id": worker.id,
             "name": worker.name,
               "age": worker.age,
               "email": worker.email,
               "role":worker.role
               }


# ---------- Update worker ----------
@app.put("/workers/{id}")
def update_worker(
    id: int,
    worker_data: WorkerUpdate,
    db: Session = Depends(get_db),
    current_user: Worker = Depends(get_current_user)
):
    worker = db.query(Worker).filter(Worker.id == id).first()
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")

    # EMPLOYEE: can update only own basic fields
    if current_user.role == "employee":
        if current_user.id != id:
            raise HTTPException(status_code=403, detail="Access denied")

        if worker_data.name:
            worker.name = worker_data.name
        if worker_data.email:
            worker.email = worker_data.email
        if worker_data.password:
            worker.password = hash_password(worker_data.password)

 # MANAGER → salary only
    elif current_user.role == "manager":
        if worker_data.salary is not None:
            worker.salary = worker_data.salary
            worker.email = worker_data.email

    # ADMIN: full control
    elif current_user.role == "admin":
        for field, value in worker_data.dict(exclude_unset=True).items():
            if field == "password":
                worker.password = hash_password(value)
            else:
                setattr(worker, field, value)

    

    db.commit()
    return {"message": "Updated successfully"}


# ---------- Delete worker ----------
@app.delete("/workers/{id}")
def delete_worker(
    id: int,
    db: Session = Depends(get_db),
    current_user: Worker = Depends(get_current_user)
):
    worker = db.query(Worker).filter(Worker.id == id).first()
    if not worker:
        raise HTTPException(status_code=404, detail="Worker not found")

    if current_user.role != "admin" and current_user.id != id:
        raise HTTPException(status_code=403, detail="Access denied")

    db.delete(worker)
    db.commit()
    return {"message": "Account deleted successfully"}


