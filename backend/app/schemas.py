from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Literal
from datetime import datetime

class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserOut(BaseModel):
    id: str
    email: EmailStr
    role: str
    model_config = ConfigDict(from_attributes=True)

class CustomerCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=160)
    phone: str = Field(min_length=7, max_length=40)
    email: EmailStr | None = None

class StampChange(BaseModel):
    operation: Literal["add", "remove"]
    quantity: int = Field(default=1, ge=1, le=8)
    note: str | None = Field(default=None, max_length=250)

class CustomerOut(BaseModel):
    id: str
    full_name: str
    phone: str
    email: str | None
    stamps: int
    stamps_required: int
    reward_available: bool

class RewardRedemptionOut(BaseModel):
    id: str
    customer_id: str
    reward_name: str
    performed_by: str
    redeemed_at: datetime

    model_config = ConfigDict(from_attributes=True)


class StaffCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)


class StaffOut(BaseModel):
    id: str
    email: EmailStr
    role: str
    active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class StaffStatusUpdate(BaseModel):
    active: bool
