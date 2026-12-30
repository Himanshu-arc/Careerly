
from pydantic import BaseModel, EmailStr, Field
from datetime import date
from typing import Literal
from pydantic import BaseModel, Field


ApplicationStatus = Literal[
    "Applied",
    "Interview",
    "Offer",
    "Rejected"
]


class ApplicationCreate(BaseModel):
    company: str = Field(min_length=1, max_length=150)
    role: str = Field(min_length=1, max_length=150)
    date: date
    status: ApplicationStatus = "Applied"


class ApplicationUpdate(ApplicationCreate):
    pass


class ApplicationResponse(ApplicationCreate):
    id: int

    class Config:
        from_attributes = True

class UserRegister(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
