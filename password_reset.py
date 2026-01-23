import smtplib
import random
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr, constr
from database import get_db
from models import Worker
from security import hash_password
from datetime import datetime, timedelta

router = APIRouter(prefix="/password-reset", tags=["Password Reset"])

reset_codes = {}

class ResetRequest(BaseModel):
    email: EmailStr

class ResetConfirm(BaseModel):
    email: EmailStr
    code: str
    new_password: constr(min_length=6)

GMAIL_USER = "yadla.nagaraju9999@gmail.com"
GMAIL_APP_PASSWORD = "kjeitoywmggakfpe"

def send_email(to_email: str, code: str):
    subject = "Password Reset Code"
    body = f"Your reset code is {code}. Valid for 10 minutes."
    message = f"Subject: {subject}\n\n{body}"

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as smtp:
        smtp.login(GMAIL_USER, GMAIL_APP_PASSWORD)
        smtp.sendmail(GMAIL_USER, to_email, message)

@router.post("/request")
def request_reset(data: ResetRequest, db: Session = Depends(get_db)):
    user = db.query(Worker).filter(Worker.email == data.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="Email not found")

    code = str(random.randint(100000, 999999))
    reset_codes[data.email] = {
        "code": code,
        "expires": datetime.utcnow() + timedelta(minutes=10)
    }

    send_email(data.email, code)
    return {"message": "Reset code sent"}

@router.post("/confirm")
def confirm_reset(data: ResetConfirm, db: Session = Depends(get_db)):
    record = reset_codes.get(data.email)

    if not record:
        raise HTTPException(status_code=400, detail="No reset request")

    if datetime.utcnow() > record["expires"]:
        del reset_codes[data.email]
        raise HTTPException(status_code=400, detail="Code expired")

    if record["code"] != data.code:
        raise HTTPException(status_code=400, detail="Invalid code")

    user = db.query(Worker).filter(Worker.email == data.email).first()
    user.password = hash_password(data.new_password)
    db.commit()

    del reset_codes[data.email]
    return {"message": "Password reset successful"}
