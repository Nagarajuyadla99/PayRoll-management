from sqlalchemy import Column, Integer, String,DateTime,ForeignKey
from database import Base
from sqlalchemy import Float
from datetime import datetime


class Worker(Base):
    __tablename__ = "worker"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, index=True, nullable=False)
    age = Column(Integer, nullable=False)
    password = Column(String(200), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    role = Column(String(50), default="employee")
    salary = Column(Float, default=0)  



