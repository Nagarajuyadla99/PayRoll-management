from passlib.context import CryptContext
import secrets
from datetime import datetime

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)
print(pwd_context.hash("admin123"))
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

